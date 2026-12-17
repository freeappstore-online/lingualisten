import { usePlaybackUpdateGuard } from '../hooks/usePlaybackUpdateGuard';
import { readingPlaybackRates } from "../hooks/readingPlaybackRates";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { PageHeader, useSetting, useToast } from "@freeappstore/sdk/ui";
import { getPreference, setPreference } from "@freeappstore/sdk/persist";
import {
  TEXT_TEMPLATES,
  SUPPORTED_LANGUAGES,
  buildBilingualText,
  type BilingualText,
} from "../data/texts";
import { usePlaybackRateMigration } from "../hooks/usePlaybackRateMigration";
import { StoryDetails } from "../components/StoryDetails";
import { readingLanguages } from "../data/readingLanguages";
import { StoryFavouriteButton } from "../components/StoryFavouriteButton";
import { useStoryCollections } from "../hooks/useStoryCollections";
import transcripts from "../reading/pinyin.json";
import { useNarration } from "../narration/useNarration";
import {
  selectDeviceVoice,
  useDeviceVoices,
  useDeviceVoicePreferences,
} from "../hooks/useDeviceVoices";
import { clipIdentity } from "../narration/useNarration";
import { useListenSession, type PlayMode } from "../hooks/useListenSession";

// ── Persist helpers ───────────────────────────────────────────────────────────
function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

function markListened(templateId: string): boolean {
  const result = getPreference<string[]>(
    "lingualisten",
    "listenedIds",
    isStringArray,
  );
  if (!result.ok) return false;
  const current = result.value ?? [];
  if (current.includes(templateId)) return true;
  return setPreference(
    "lingualisten",
    "listenedIds",
    [...current, templateId],
    isStringArray,
  ).ok;
}

// ── Main component ────────────────────────────────────────────────────────────
interface PlayerScreenProps {
  templateId: string;
  onBack: () => void;
  active?: boolean;
  readingLanguage?: string;
  onAuthor?: (id: string) => void;
}

export function PlayerScreen({
  templateId,
  onBack,
  active = true,
  readingLanguage,
  onAuthor,
}: PlayerScreenProps) {
  const [preferredLearn] = useSetting<string>("learnLang");
  const [preferredKnown] = useSetting<string>("knownLang");
  const { learnLang, knownLang, sourceReading } = readingLanguages(
    preferredLearn,
    preferredKnown,
    readingLanguage,
  );
  const toast = useToast();

  const [playMode] = useSetting<PlayMode>("playbackOrder");
  const [learningRate] = useSetting<number>("learningPlaybackRate");
  const [knownRate] = useSetting<number>("knownPlaybackRate");
  const speedError = usePlaybackRateMigration();
  const { learningRate: sessionLearningRate, knownRate: sessionKnownRate } =
    readingPlaybackRates({
      sourceReading,
      learnLang,
      knownLang,
      preferredLearn,
      preferredKnown,
      learningRate,
      knownRate,
    });
  const [pauseMs] = useSetting<number>("playbackPause");
  const [showPinyin] = useSetting<boolean>("showPinyin");
  const [pinyinFontSize] = useSetting<number>("pinyinFontSize");
  const { choices: voiceChoices } = useDeviceVoicePreferences();
  const { recordPlayed, error: collectionsError } = useStoryCollections();

  const template = useMemo(
    () => TEXT_TEMPLATES.find((t) => t.id === templateId) ?? null,
    [templateId],
  );

  const bilingualText = useMemo<BilingualText | null>(() => {
    if (!template) return null;
    return buildBilingualText(template, learnLang, knownLang);
  }, [template, learnLang, knownLang]);

  const sentences = useMemo(
    () => bilingualText?.sentences ?? [],
    [bilingualText],
  );

  const narration = useNarration(sentences, learnLang, knownLang);
  const deviceVoices = useDeviceVoices();
  const hasKnownTranslation = bilingualText?.hasKnownTranslation ?? false;
  const effectiveMode = hasKnownTranslation ? playMode : "learnOnly";
  const requiredLanguages =
    effectiveMode === "learnOnly"
      ? [learnLang]
      : [...new Set([learnLang, knownLang])];
  const missingLanguages = requiredLanguages.filter(
    (language) =>
      !selectDeviceVoice(
        deviceVoices.voices,
        language,
        voiceChoices[language],
      ) &&
      sentences.some((sentence) => {
        const text = language === learnLang ? sentence.learn : sentence.known;
        return text && !narration.clips[clipIdentity(language, text)];
      }),
  );
  const languageName = (language: string) =>
    SUPPORTED_LANGUAGES.find((item) => item.code === language)?.name ??
    language;
  const session = useListenSession({
    sentences,
    learnLang,
    knownLang,
    mode: effectiveMode,
    audioClips: narration.clips,
    voiceChoices,
    learningRate: sessionLearningRate,
    knownRate: sessionKnownRate,
    pauseMs,
    onPlaybackStarted: () => recordPlayed(templateId),
  });
  usePlaybackUpdateGuard(session.state);

  useEffect(() => {
    if (!active && session.state === "playing") session.pause();
  }, [active, session.state, session.pause]);

  // Mark as listened when session finishes
  const prevState = useRef(session.state);
  useEffect(() => {
    if (prevState.current !== "done" && session.state === "done") {
      if (!markListened(templateId)) {
        toast.show(
          "Finished listening, but progress could not be saved on this device.",
          { variant: "error" },
        );
      }
    }
    prevState.current = session.state;
  }, [session.state, templateId, toast]);

  // Auto-scroll active sentence into view
  const sentenceRefs = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    const el = sentenceRefs.current[session.activeSentenceIndex];
    if (el && session.state === "playing") {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [session.activeSentenceIndex, session.state]);

  const ttsSupported =
    Object.keys(narration.clips).length > 0 ||
    (typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      "SpeechSynthesisUtterance" in window);

  const handlePlay = useCallback(() => session.play(), [session]);

  const handleSentenceClick = useCallback(
    (index: number, half: "learn" | "known") => {
      if (!ttsSupported) return;
      session.replaySentence(index, half);
    },
    [session, ttsSupported],
  );

  const learnLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === learnLang)?.nativeName ??
    learnLang;
  const knownLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === knownLang)?.nativeName ??
    knownLang;

  if (!bilingualText) {
    return (
      <div className="flex flex-col gap-4 pb-8">
        <PageHeader title="Player" />
        <div className="mx-4 rounded-2xl bg-[var(--panel)] border border-[var(--line)] p-8 text-center">
          <p className="text-[var(--muted)]">
            Text not available for this language pair.
          </p>
          <button
            onClick={onBack}
            className="mt-4 rounded-xl bg-[var(--accent)] text-white px-5 py-2 font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            ← Back to Library
          </button>
        </div>
      </div>
    );
  }

  const isPlaying = session.state === "playing";
  const isPaused = session.state === "paused";
  const isDone = session.state === "done";

  return (
    <div className="flex flex-col gap-0 pb-[calc(7rem+env(safe-area-inset-bottom,0px))]">
      {/* Header */}
      <div className="sr-only">
        <PageHeader title={bilingualText.title} />
      </div>

      <div className="flex min-w-0 items-start gap-3 px-4 py-3">
        <div className="min-w-0 flex-1 break-words">
          <p className="font-semibold text-ink">{bilingualText.title}</p>
          <p className="text-sm text-muted">{bilingualText.author}</p>
        </div>
        <StoryFavouriteButton templateId={templateId} />
      </div>
      {speedError && (
        <p role="alert" className="mx-4 mb-3 text-sm text-danger">
          {speedError}
        </p>
      )}
      {collectionsError && (
        <p role="alert" className="mx-4 mb-3 text-sm text-danger">
          {collectionsError}
        </p>
      )}
      {sourceReading && (
        <p className="mx-4 mb-3 text-sm text-muted">
          Reading the {languageName(learnLang)} source text. Your saved learning
          language is unchanged.
        </p>
      )}
      {template && (
        <StoryDetails
          template={template}
          learnLang={learnLang}
          knownLang={knownLang}
          onAuthor={onAuthor}
        />
      )}
      {!hasKnownTranslation && (
        <p className="mx-4 mb-3 text-sm text-muted">
          Translation unavailable in {knownLabel}; listen in {learnLabel}.
        </p>
      )}
      {template?.id.startsWith("aesop-linshu-") && (
        <p role="note" className="mx-4 mb-3 text-sm text-muted">
          Historical Classical Chinese in simplified characters. This source
          edition has no aligned English version here; it is not a modern
          Mandarin translation. Translator notes are in Story details.
        </p>
      )}
      <details className="mx-4 mb-3 text-sm text-muted">
        <summary className="min-h-11 cursor-pointer py-3">
          Audio availability
        </summary>
        <p role="status">
          {narration.loading || deviceVoices.loading
            ? "Checking narration and device voices…"
            : missingLanguages.length > 0
              ? `Device speech unavailable for ${missingLanguages.map(languageName).join(", ")}. Shared recordings are not available for every passage. Install the missing speech voice in your device’s language settings, then reload.`
              : Object.keys(narration.clips).length > 0
                ? "Generated narration when available; device voice for other passages."
                : `Device voices: ${requiredLanguages.map((language) => `${languageName(language)} — ${selectDeviceVoice(deviceVoices.voices, language, voiceChoices[language])?.name}`).join("; ")}. Shared narration is still pending.`}
        </p>
      </details>
      {session.error && (
        <p
          role="alert"
          className="mx-4 mb-4 rounded-xl bg-danger-soft p-4 text-danger"
        >
          {session.error}
        </p>
      )}

      {/* Sentence list */}
      <ol
        className="flex flex-col divide-y divide-line px-4"
        aria-label="Text passages"
      >
        {sentences.map((sentence, i) => {
          const isActive =
            session.activeSentenceIndex === i && (isPlaying || isPaused);
          const learnActive = isActive && session.activeHalf === "learn";
          const knownActive = isActive && session.activeHalf === "known";
          const pinyin =
            showPinyin && learnLang === "zh"
              ? (transcripts as Record<string, string>)[
                  sentence.learn.normalize("NFC").trim()
                ]
              : undefined;

          return (
            <li
              key={i}
              ref={(el: HTMLLIElement | null) => {
                sentenceRefs.current[i] = el;
              }}
              className={[
                "py-4 transition-colors",
                isActive ? "bg-accent-soft" : "bg-paper",
              ].join(" ")}
            >
              <div className="flex min-w-0 items-start gap-2">
                <span
                  className="text-xs font-bold text-[var(--muted)] mt-1 w-5 shrink-0 tabular-nums"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1 flex flex-col gap-2">
                  {/* Learning language */}
                  <button
                    onClick={() => handleSentenceClick(i, "learn")}
                    disabled={!ttsSupported}
                    aria-label={`Replay passage ${i + 1} in ${learnLabel}. ${sentence.learn}`}
                    className={[
                      "text-left w-full min-h-11 break-words rounded-xl px-3 py-2 text-sm transition-colors",
                      learnActive
                        ? "bg-[var(--accent)] text-white font-semibold shadow-sm"
                        : "bg-[var(--paper)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]",
                      !ttsSupported
                        ? "cursor-default opacity-70"
                        : "cursor-pointer",
                    ].join(" ")}
                  >
                    <span className="flex min-w-0 items-start gap-2">
                      <span
                        className={[
                          "inline-block w-2 h-2 rounded-full shrink-0 mt-1",
                          learnActive ? "bg-white" : "bg-[var(--accent)]",
                        ].join(" ")}
                        aria-hidden="true"
                      />
                      <span lang={learnLang}>{sentence.learn}</span>
                    </span>
                  </button>

                  {pinyin && (
                    <p
                      lang="zh-Latn-pinyin"
                      className="px-3 text-muted leading-relaxed break-words"
                      style={{
                        fontSize: `${Math.max(12, Math.min(32, pinyinFontSize)) / 16}rem`,
                      }}
                    >
                      {pinyin}
                    </p>
                  )}

                  {/* Known language — hidden in learnOnly mode */}
                  {effectiveMode !== "learnOnly" && (
                    <button
                      onClick={() => handleSentenceClick(i, "known")}
                      disabled={!ttsSupported}
                      aria-label={`Replay passage ${i + 1} in ${knownLabel}. ${sentence.known}`}
                      className={[
                        "text-left w-full min-h-11 break-words rounded-xl px-3 py-2 text-sm transition-colors",
                        knownActive
                          ? "bg-[var(--accent)] text-white font-semibold shadow-sm"
                          : "bg-[var(--paper)] text-[var(--muted)] border border-[var(--line)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--ink)]",
                        !ttsSupported
                          ? "cursor-default opacity-70"
                          : "cursor-pointer",
                      ].join(" ")}
                    >
                      <span className="flex min-w-0 items-start gap-2">
                        <span
                          className={[
                            "inline-block w-2 h-2 rounded-full shrink-0 mt-1 opacity-50",
                            knownActive
                              ? "bg-white opacity-100"
                              : "bg-[var(--accent)]",
                          ].join(" ")}
                          aria-hidden="true"
                        />
                        <span lang={knownLang}>{sentence.known}</span>
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* ── Sticky playback bar ───────────────────────────────────────────── */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center border-t border-line bg-paper px-4 pb-[env(safe-area-inset-bottom,0px)]">
        <div className="w-full max-w-3xl py-3 flex flex-wrap items-center gap-3">
          {/* Stop button */}
          {(isPlaying || isPaused || isDone) && (
            <button
              onClick={session.stop}
              aria-label="Stop playback"
              className="flex items-center justify-center w-11 h-11 rounded-xl bg-[var(--panel)] border border-[var(--line)] text-[var(--ink)] hover:opacity-80 transition-opacity shrink-0"
            >
              <svg
                aria-hidden="true"
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="5" y="5" width="14" height="14" rx="2" />
              </svg>
            </button>
          )}

          {/* Play / Pause / Resume */}
          <button
            disabled={deviceVoices.loading && missingLanguages.length > 0}
            onClick={
              isPlaying ? session.pause : isPaused ? session.resume : handlePlay
            }
            aria-label={
              isPlaying
                ? "Pause"
                : isPaused
                  ? "Resume"
                  : isDone
                    ? "Play again"
                    : "Play"
            }
            className="flex items-center justify-center w-12 h-12 rounded-xl bg-[var(--accent)] text-white hover:opacity-90 transition-opacity shadow shrink-0"
          >
            {isPlaying ? (
              <svg
                aria-hidden="true"
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          {/* Status */}
          <div className="flex-1 min-w-0">
            {isPlaying && (
              <p className="text-sm font-medium text-[var(--ink)] truncate">
                {session.activeSentenceIndex + 1} / {sentences.length}
                <span className="text-[var(--muted)] font-normal ml-1">
                  · {session.activeHalf === "learn" ? learnLabel : knownLabel}
                </span>
              </p>
            )}
            {isPaused && (
              <p className="text-sm font-medium text-[var(--muted)] truncate">
                Paused
              </p>
            )}
            {isDone && (
              <p className="text-sm font-semibold text-[var(--accent)] truncate">
                ✓ Finished!
              </p>
            )}
            {session.state === "idle" && (
              <p className="text-sm text-[var(--muted)] truncate">
                {sentences.length} passages · tap ▶ to listen
              </p>
            )}
          </div>

          {/* Speed badge */}
          <span
            className="order-last flex basis-full justify-center gap-4 text-xs font-semibold text-muted tabular-nums sm:order-none sm:basis-auto sm:flex-col sm:gap-0"
            aria-label={`${sourceReading ? "Source-text" : "Learning-language"} speed ${sessionLearningRate} times${effectiveMode !== "learnOnly" ? `; known-language speed ${sessionKnownRate} times` : ""}`}
          >
            <span>
              {learnLang.toUpperCase()} {Number(sessionLearningRate.toFixed(2))}
              ×
            </span>
            {effectiveMode !== "learnOnly" && (
              <span>
                {knownLang.toUpperCase()} {Number(sessionKnownRate.toFixed(2))}×
              </span>
            )}
          </span>

          {!ttsSupported && (
            <span className="text-xs text-[var(--muted)] font-medium shrink-0">
              No TTS
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
