import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PageHeader, useSetting, useToast } from "@freeappstore/sdk/ui";
import { getPreference, setPreference } from "@freeappstore/sdk/persist";
import {
  TEXT_TEMPLATES,
  SUPPORTED_LANGUAGES,
  buildBilingualText,
  type BilingualText,
} from "../data/texts";
import { SourceCredits } from "../components/SourceCredits";
import { useNarration } from "../narration/useNarration";
import { selectDeviceVoice, useDeviceVoices } from "../hooks/useDeviceVoices";
import { clipIdentity } from "../narration/useNarration";
import { useListenSession, type PlayMode } from "../hooks/useListenSession";

// ── Persist helpers ───────────────────────────────────────────────────────────
function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

function markListened(templateId: string): boolean {
  const result = getPreference<string[]>("lingualisten", "listenedIds", isStringArray);
  if (!result.ok) return false;
  const current = result.value ?? [];
  if (current.includes(templateId)) return true;
  return setPreference("lingualisten", "listenedIds", [...current, templateId], isStringArray).ok;
}

// ── Sub-components ────────────────────────────────────────────────────────────
function SpeedLabel({ rate }: { rate: number }) {
  return <span className="tabular-nums">{rate.toFixed(1)}×</span>;
}

const PLAY_MODE_LABELS: Record<PlayMode, string> = {
  alternating: "Learning → Native",
  reversed: "Native → Learning",
  learnOnly: "Learning only",
};

const PLAY_MODE_ICONS: Record<PlayMode, string> = {
  alternating: "🔁",
  reversed: "🔄",
  learnOnly: "🎯",
};

// ── Main component ────────────────────────────────────────────────────────────
interface PlayerScreenProps {
  templateId: string;
  onBack: () => void;
}

export function PlayerScreen({ templateId, onBack }: PlayerScreenProps) {
  const [learnLang] = useSetting<string>("learnLang");
  const [knownLang] = useSetting<string>("knownLang");
  const toast = useToast();

  const [playMode, setPlayMode] = useState<PlayMode>("alternating");
  const [rate, setRate] = useState<number>(1.0);
  const [pauseMs, setPauseMs] = useState<number>(800);

  const template = useMemo(
    () => TEXT_TEMPLATES.find((t) => t.id === templateId) ?? null,
    [templateId]
  );

  const bilingualText = useMemo<BilingualText | null>(() => {
    if (!template) return null;
    return buildBilingualText(template, learnLang, knownLang);
  }, [template, learnLang, knownLang]);

  const sentences = useMemo(
    () => bilingualText?.sentences ?? [],
    [bilingualText]
  );

  const narration = useNarration(sentences, learnLang, knownLang);
  const deviceVoices = useDeviceVoices();
  const hasKnownTranslation = bilingualText?.hasKnownTranslation ?? false;
  const effectiveMode = hasKnownTranslation ? playMode : "learnOnly";
  const requiredLanguages = effectiveMode === "learnOnly" ? [learnLang] : [...new Set([learnLang, knownLang])];
  const missingLanguages = requiredLanguages.filter(language =>
    !selectDeviceVoice(deviceVoices.voices, language) && sentences.some(sentence => {
      const text = language === learnLang ? sentence.learn : sentence.known;
      return text && !narration.clips[clipIdentity(language, text)];
    }));
  const languageName = (language: string) => SUPPORTED_LANGUAGES.find(item => item.code === language)?.name ?? language;
  const session = useListenSession({
    sentences,
    learnLang,
    knownLang,
    mode: effectiveMode,
    audioClips: narration.clips,
    rate,
    pauseMs,
  });

  // Mark as listened when session finishes
  const prevState = useRef(session.state);
  useEffect(() => {
    if (prevState.current !== "done" && session.state === "done") {
      if (!markListened(templateId)) {
        toast.show("Finished listening, but progress could not be saved on this device.", { variant: "error" });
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
    (typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window);

  const handlePlay = useCallback(() => session.play(), [session]);

  const handleSentenceClick = useCallback(
    (index: number, half: "learn" | "known") => {
      if (!ttsSupported) return;
      session.replaySentence(index, half);
    },
    [session, ttsSupported]
  );

  const learnLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === learnLang)?.nativeName ?? learnLang;
  const knownLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === knownLang)?.nativeName ?? knownLang;

  if (!bilingualText) {
    return (
      <div className="flex flex-col gap-4 pb-8">
        <PageHeader title="Player" />
        <div className="mx-4 rounded-2xl bg-[var(--panel)] border border-[var(--line)] p-8 text-center">
          <p className="text-[var(--muted)]">Text not available for this language pair.</p>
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
      <PageHeader title={bilingualText.title} />

      {/* Back + meta */}
      <div className="flex items-center gap-3 px-4 pb-3">
        <button
          onClick={() => {
            session.stop();
            onBack();
          }}
          className="flex min-h-11 items-center gap-1.5 text-sm text-[var(--accent)] font-medium hover:underline focus-visible:outline-2 focus-visible:outline-[var(--accent)] rounded"
          aria-label="Back to library"
        >
          <svg
            aria-hidden="true"
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Library
        </button>
        <span className="text-[var(--line)]" aria-hidden="true">·</span>
        <span className="text-sm text-[var(--muted)]">{bilingualText.author}</span>
      </div>

      {/* Controls panel */}
      <div className="mx-4 mb-5 rounded-2xl bg-[var(--panel)] border border-[var(--line)] p-4 flex flex-col gap-4">
        {/* Play mode toggle */}
        <div>
          <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wide mb-2">
            Playback order
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Playback order">
            {((hasKnownTranslation ? ["alternating", "reversed", "learnOnly"] : ["learnOnly"]) as PlayMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setPlayMode(m)}
                aria-pressed={effectiveMode === m}
                className={[
                  "flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium border transition-colors",
                  effectiveMode === m
                    ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                    : "bg-[var(--paper)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--accent)]",
                ].join(" ")}
              >
                <span aria-hidden="true">{PLAY_MODE_ICONS[m]}</span>
                {PLAY_MODE_LABELS[m]}
              </button>
            ))}
          </div>
        </div>

        {/* Speed + Pause sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Speed */}
          <div>
            <label
              htmlFor="speed-slider"
              className="flex items-center justify-between text-xs font-semibold text-[var(--muted)] uppercase tracking-wide mb-2"
            >
              <span>Speed</span>
              <SpeedLabel rate={rate} />
            </label>
            <input
              id="speed-slider"
              type="range"
              min="0.6"
              max="1.2"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="w-full accent-[var(--accent)] h-2 rounded-full cursor-pointer"
              aria-valuetext={`${rate.toFixed(1)} times speed`}
            />
            <div
              className="flex justify-between text-xs text-[var(--muted)] mt-1"
              aria-hidden="true"
            >
              <span>0.6×</span>
              <span>1.2×</span>
            </div>
          </div>

          {/* Pause between sentences */}
          <div>
            <label
              htmlFor="pause-slider"
              className="flex items-center justify-between text-xs font-semibold text-[var(--muted)] uppercase tracking-wide mb-2"
            >
              <span>Pause between</span>
              <span className="tabular-nums">{(pauseMs / 1000).toFixed(1)}s</span>
            </label>
            <input
              id="pause-slider"
              type="range"
              min="0"
              max="3000"
              step="200"
              value={pauseMs}
              onChange={(e) => setPauseMs(parseInt(e.target.value, 10))}
              className="w-full accent-[var(--accent)] h-2 rounded-full cursor-pointer"
              aria-valuetext={`${(pauseMs / 1000).toFixed(1)} seconds pause`}
            />
            <div
              className="flex justify-between text-xs text-[var(--muted)] mt-1"
              aria-hidden="true"
            >
              <span>0s</span>
              <span>3s</span>
            </div>
          </div>
        </div>

        {/* Language legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--muted)]">
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full bg-[var(--accent)]"
              aria-hidden="true"
            />
            {learnLabel} (learning)
          </span>
          {hasKnownTranslation && <span className="flex items-center gap-1.5">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full bg-[var(--accent)]"
              style={{ opacity: 0.45 }}
              aria-hidden="true"
            />
            {knownLabel} (known)
          </span>}
        </div>
      </div>

      {!hasKnownTranslation && <p className="mx-4 mb-3 text-sm text-muted">Translation unavailable in {knownLabel}; listen in {learnLabel}.</p>}
      <p className="mx-4 mb-4 text-sm text-muted" role="status">
        {narration.loading || deviceVoices.loading ? "Checking narration and device voices…" : missingLanguages.length > 0
          ? `Device speech unavailable for ${missingLanguages.map(languageName).join(", ")}. Shared recordings are not available for every passage. Install the missing speech voice in your device’s language settings, then reload.`
          : Object.keys(narration.clips).length > 0
          ? "Generated narration when available; device voice for other passages."
          : `Device voices: ${requiredLanguages.map(language => `${languageName(language)} — ${selectDeviceVoice(deviceVoices.voices, language)?.name}`).join("; ")}. Shared narration is still pending.`}
      </p>
      {session.error && <p role="alert" className="mx-4 mb-4 rounded-xl bg-danger-soft p-4 text-danger">{session.error}</p>}

      {/* Sentence list */}
      <ol className="flex flex-col gap-2 px-4" aria-label="Text passages">
        {sentences.map((sentence, i) => {
          const isActive = session.activeSentenceIndex === i && (isPlaying || isPaused);
          const learnActive = isActive && session.activeHalf === "learn";
          const knownActive = isActive && session.activeHalf === "known";

          return (
            <li
              key={i}
              ref={(el: HTMLLIElement | null) => {
                sentenceRefs.current[i] = el;
              }}
              className={[
                "rounded-2xl border p-4 transition-all duration-200",
                isActive
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-sm"
                  : "border-[var(--line)] bg-[var(--panel)]",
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
                      !ttsSupported ? "cursor-default opacity-70" : "cursor-pointer",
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
                        !ttsSupported ? "cursor-default opacity-70" : "cursor-pointer",
                      ].join(" ")}
                    >
                      <span className="flex min-w-0 items-start gap-2">
                        <span
                          className={[
                            "inline-block w-2 h-2 rounded-full shrink-0 mt-1 opacity-50",
                            knownActive ? "bg-white opacity-100" : "bg-[var(--accent)]",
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

      {template && <SourceCredits template={template} learnLang={learnLang} knownLang={knownLang} />}

      {/* ── Sticky playback bar ───────────────────────────────────────────── */}
      <div className="fixed bottom-[calc(18px+env(safe-area-inset-bottom,0px))] left-0 right-0 z-30 flex justify-center pointer-events-none px-4">
        <div className="pointer-events-auto w-full max-w-lg rounded-2xl bg-[var(--paper)] border border-[var(--line)] shadow-xl px-4 py-3 flex items-center gap-3">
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
              isPlaying
                ? session.pause
                : isPaused
                ? session.resume
                : handlePlay
            }
            aria-label={
              isPlaying ? "Pause" : isPaused ? "Resume" : isDone ? "Play again" : "Play"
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
              <p className="text-sm font-medium text-[var(--muted)] truncate">Paused</p>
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
          <span className="text-xs font-semibold text-[var(--muted)] shrink-0 tabular-nums">
            {rate.toFixed(1)}×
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
