import { storySegments } from '../narration/storyAudio';
import { usePreparedStoryAudio } from '../hooks/usePreparedStoryAudio';
import { storyIllustration } from "../data/storyIllustrations";
import { StoryIllustration } from "../components/StoryIllustration";
import { usePlaybackUpdateGuard } from '../hooks/usePlaybackUpdateGuard';
import { readingScrollBehavior } from "../reading/scrollBehavior";
import { readingPlaybackRates } from "../hooks/readingPlaybackRates";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PageHeader, useSetting, useToast } from "@freeappstore/sdk/ui";
import { getPreference, setPreference } from "@freeappstore/sdk/persist";
import {
  TEXT_TEMPLATES,
  SUPPORTED_LANGUAGES,
  buildBilingualText,
  type BilingualText,
  type TextTemplate,
} from "../data/texts";
import { usePlaybackRateMigration } from "../hooks/usePlaybackRateMigration";
import { StoryDetails } from "../components/StoryDetails";
import { TaleEditions } from "../components/TaleEditions";
import { readingLanguages } from "../data/readingLanguages";
import { StoryFavouriteButton } from "../components/StoryFavouriteButton";
import { useStoryCollections } from "../hooks/useStoryCollections";
import { sanitizePassageLimits } from "../reading/passageChunks";
import { planPairedPassage, alignmentUnavailableMessage } from "../reading/pairedPassages";
import { usePassagePinyin } from "../hooks/usePassagePinyin";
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
  localTranslation?: { template: TextTemplate; learnLang: string; knownLang: string };
  templateId: string;
  onBack: () => void;
  active?: boolean;
  readingLanguage?: string;
  onAuthor?: (id: string) => void;
  onEdition?: (id: string, language: string) => void;
}

export function PlayerScreen({
  templateId,
  onBack,
  active = true,
  readingLanguage,
  onAuthor,
  onEdition,
  localTranslation,
}: PlayerScreenProps) {
  const [preferredLearn] = useSetting<string>("learnLang");
  const [preferredKnown] = useSetting<string>("knownLang");
  const reading = readingLanguages(
    preferredLearn,
    preferredKnown,
    readingLanguage,
  );
  const { learnLang, knownLang } = localTranslation ?? reading;
  const sourceReading = !localTranslation && reading.sourceReading;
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
  // Old saved word/character caps no longer affect displayed or spoken text.
  const [splitAtSemicolons] = useSetting<boolean>("splitLongAtSemicolons");
  const [preferredWords] = useSetting<number>("preferredPassageWords");
  const [preferredCharacters] = useSetting<number>("preferredPassageCharacters");
  const passageLimits = useMemo(() => ({ ...sanitizePassageLimits({maxWords:preferredWords,maxCharacters:preferredCharacters}),splitAtSemicolons }), [preferredWords,preferredCharacters,splitAtSemicolons]);
  const [pauseMs] = useSetting<number>("playbackPause");
  const [showPinyin] = useSetting<boolean>("showPinyin");
  const [pinyinFontSize] = useSetting<number>("pinyinFontSize");
  const { choices: voiceChoices } = useDeviceVoicePreferences();
  const { recordPlayed, error: collectionsError } = useStoryCollections();

  const template = useMemo(
    () => localTranslation?.template ?? TEXT_TEMPLATES.find((t) => t.id === templateId) ?? null,
    [templateId, localTranslation],
  );

  const bilingualText = useMemo<BilingualText | null>(() => {
    if (!template) return null;
    return buildBilingualText(template, learnLang, knownLang);
  }, [template, learnLang, knownLang]);

  const sentences = useMemo(
    () => bilingualText?.sentences ?? [],
    [bilingualText],
  );

  const hasKnownTranslation = bilingualText?.hasKnownTranslation ?? false;
  const effectiveMode = hasKnownTranslation ? playMode : "learnOnly";
  const passagePlans = useMemo(() => sentences.map(sentence => planPairedPassage(sentence, passageLimits, effectiveMode === "learnOnly")), [sentences, passageLimits, effectiveMode]);
  const passageChunks = useMemo(() => passagePlans.map(plan => ({
    learn: plan.parts.map(part => part.learn),
    known: plan.parts.map(part => part.known),
  })), [passagePlans]);
  const narrationInputs = useMemo(() => passageChunks.flatMap(chunks => [
    ...chunks.learn.map(learn => ({ learn, known: "" })),
    ...chunks.known.map(known => ({ learn: "", known })),
  ]), [passageChunks]);
  const pinyinInputs = useMemo(() => passagePlans.flatMap((plan, index) => plan.blocked ? [sentences[index].learn] : plan.parts.map(part => part.learn)), [passagePlans, sentences]);
  const pinyin = usePassagePinyin(pinyinInputs, showPinyin && learnLang === "zh");
  const narration = useNarration(narrationInputs, learnLang, knownLang, !localTranslation);
  const wholeStoryPlan=useMemo(()=>{if(localTranslation||narration.loading)return {segments:null,error:null};try{return {segments:storySegments(passagePlans,narration.clips,learnLang,knownLang,effectiveMode,sessionLearningRate,sessionKnownRate,pauseMs),error:null};}catch(failure){return {segments:null,error:(failure as Error).message};}},[localTranslation,narration.loading,narration.clips,passagePlans,learnLang,knownLang,effectiveMode,sessionLearningRate,sessionKnownRate,pauseMs]);
  const wholeStory=usePreparedStoryAudio(wholeStoryPlan.segments);
  const deviceVoices = useDeviceVoices();
  const requiredLanguages =
    effectiveMode === "learnOnly"
      ? [learnLang]
      : [...new Set([learnLang, knownLang])];
  const missingLanguages = requiredLanguages.filter(
    (language) =>
      !selectDeviceVoice(
        deviceVoices.voices.filter(voice => !localTranslation || voice.localService === true),
        language,
        voiceChoices[language],
      ) &&
      narrationInputs.some((sentence) => {
        const text = language === learnLang ? sentence.learn : sentence.known;
        return text && !narration.clips[clipIdentity(language, text)];
      }),
  );
  const languageName = (language: string) =>
    SUPPORTED_LANGUAGES.find((item) => item.code === language)?.name ??
    language;
  const session = useListenSession({
    active,
    title: template?.title,
    preparedStory: wholeStory.prepared,
    author: template?.author,
    sentences,
    learnLang,
    knownLang,
    mode: effectiveMode,
    audioClips: narration.clips,
    localVoicesOnly: !!localTranslation,
    voiceChoices,
    learningRate: sessionLearningRate,
    knownRate: sessionKnownRate,
    pauseMs,
    passageLimits,
    onPlaybackStarted: () => { if (!localTranslation) recordPlayed(templateId); },
  });
  usePlaybackUpdateGuard(session.state, wholeStory.busy);

  useEffect(() => {
    if (!active && session.state === "playing") session.pause();
  }, [active, session.state, session.pause]);

  // Mark as listened when session finishes
  const prevState = useRef(session.state);
  useEffect(() => {
    if (!localTranslation && prevState.current !== "done" && session.state === "done") {
      if (!markListened(templateId)) {
        toast.show(
          "Finished listening, but progress could not be saved on this device.",
          { variant: "error" },
        );
      }
    }
    prevState.current = session.state;
  }, [session.state, templateId, toast, localTranslation]);

  // Auto-scroll active sentence into view
  const sentenceRefs = useRef<(HTMLLIElement | null)[]>([]);
  const chunkRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  useEffect(() => {
    const el = chunkRefs.current[`${session.activeSentenceIndex}:${session.activeHalf}:${session.activeChunkIndex}`] ?? sentenceRefs.current[session.activeSentenceIndex];
    if (el && session.state === "playing") {
      el.scrollIntoView({ behavior: readingScrollBehavior(), block: "nearest" });
    }
  }, [session.activeSentenceIndex, session.activeHalf, session.activeChunkIndex, session.state]);

  const ttsSupported = (!localTranslation || missingLanguages.length === 0) && (
    Object.keys(narration.clips).length > 0 ||
    (typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      "SpeechSynthesisUtterance" in window));

  const [foregroundPlayback, setForegroundPlayback] = useState(false);
  const handlePlay = useCallback(() => {
    setForegroundPlayback(!wholeStory.prepared);
    session.play();
  }, [session, wholeStory.prepared]);

  const handleSentenceClick = useCallback(
    (index: number, half: "learn" | "known", chunkIndex?: number) => {
      if (!ttsSupported) return;
      setForegroundPlayback(true);
      session.replaySentence(index, half, chunkIndex);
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
          {onEdition && <TaleEditions templateId={templateId} language={learnLang} onSelect={(id, language) => { session.stop(); onEdition(id, language); }} />}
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
  const foregroundActive = foregroundPlayback && (isPlaying || isPaused);

  return (
    <div className="flex flex-col gap-0 pb-[calc(10rem+env(safe-area-inset-bottom,0px))]">
      {/* Header */}
      <div className="sr-only">
        <PageHeader title={template?.translationCredits?.[learnLang]?.title ?? bilingualText.title} />
      </div>

      <div className="flex min-w-0 items-start gap-3 px-4 py-3">
        <div className="min-w-0 flex-1 break-words">
          <p className="text-sm text-muted">{bilingualText.author}</p>
        </div>
        {!localTranslation && <StoryFavouriteButton templateId={templateId} />}
      </div>
      {storyIllustration(templateId) && <div className="px-4 pb-3"><StoryIllustration key={templateId} id={templateId} /></div>}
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
      {localTranslation && <p className="mx-4 mb-3 text-sm text-muted">Private machine translation. Review its meaning; sentence-by-sentence translation may miss context. Audio uses offline device voices only. Install local voices if playback is unavailable.</p>}
      {sourceReading && (
        <p className="mx-4 mb-3 text-sm text-muted">
          Reading the {languageName(learnLang)} source text. Your saved learning
          language is unchanged.
        </p>
      )}
      {onEdition && <TaleEditions templateId={templateId} language={learnLang} onSelect={(id, language) => { session.stop(); onEdition(id, language); }} />}
      {template && !localTranslation && (
        <StoryDetails
          template={template}
          learnLang={learnLang}
          knownLang={knownLang}
          onAuthor={onAuthor}
        />
      )}
      {!hasKnownTranslation && (
        <p className="mx-4 mb-3 text-sm text-muted">
          No aligned {knownLabel} translation for this edition; listen in {learnLabel}.
        </p>
      )}
      {(template?.id.startsWith("aesop-linshu-") || template?.id.startsWith("classic-grimm-shixie-")) && (
        <p role="note" className="mx-4 mb-3 text-sm text-muted">
          Historical Classical Chinese in simplified characters. This source
          edition has no aligned English version here; it is not a modern
          Mandarin translation. Translator and edition notes are in Story details.
        </p>
      )}
      {!localTranslation && <section aria-label="Whole-story locked-screen audio" className="mx-4 mb-3 text-sm text-muted">
        <p role="status">{wholeStory.prepared ? foregroundActive ? 'Entire story prepared. Stop and play again before locking the screen.' : 'Entire story prepared on this device. Tap Play, then lock the screen.' : wholeStory.busy ? `Preparing whole-story audio ${wholeStory.progress}… Keep the screen open.` : narration.loading ? 'Checking recordings for the entire story…' : wholeStoryPlan.error ?? 'Whole-story recordings are required to listen with the screen locked.'}</p>
        {!wholeStory.prepared && !wholeStoryPlan.segments && <button type="button" className="min-h-11 underline text-accent disabled:opacity-50" disabled={narration.loading || wholeStory.busy} onClick={()=>{session.stop();narration.refresh();}}>Check recordings again</button>}
        {!wholeStory.prepared && !wholeStory.busy && wholeStoryPlan.segments && <button type="button" className="min-h-11 underline text-accent" onClick={()=>{session.stop();void wholeStory.prepare();}}>Retry whole-story preparation</button>}
        {!wholeStory.prepared && !narration.loading && <p>Play is available now with the screen open. Device speech cannot continue when an iPhone locks; wait for the entire recording before locking.</p>}
        {wholeStory.busy && <button type="button" className="min-h-11 underline text-accent" onClick={wholeStory.cancel}>Cancel preparation</button>}
        {wholeStory.error && <p role="alert">{wholeStory.error}</p>}
      </section>}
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
        <p className="mt-2 text-sm text-muted">Ready recordings can continue with the screen locked, with play/pause controls where supported. Device speech needs the screen open; a missing recording stops background listening without skipping a passage.</p>
        {requiredLanguages.includes("ru") && <p className="mt-2 text-sm text-muted">Russian uses an installed device voice. Shared Russian narration is not currently supported.</p>}
      </details>
      {session.error && (
        <p
          role="alert"
          className="mx-4 mb-4 rounded-xl bg-danger-soft p-4 text-danger"
        >
          {session.error}
        </p>
      )}

      <p className="mx-4 mb-3 text-sm text-muted">Complete sentences stay intact by default. Optional semicolon pauses use complete clauses and matching translations. Shared recordings are reused when ready; other passages use the device voice.</p>
      {pinyin.loading && <p role="status" className="mx-4 mb-3 text-sm text-muted">Preparing pinyin…</p>}
      {pinyin.error && <p role="alert" className="mx-4 mb-3 text-sm text-danger">{pinyin.error}</p>}
      {/* Sentence list */}
      <ol
        className="flex flex-col divide-y divide-line px-4"
        aria-label="Text passages"
      >
        {sentences.map((sentence, i) => {
          const isActive =
            session.activeSentenceIndex === i && (isPlaying || isPaused);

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
                  {passagePlans[i].blocked && <>
                    <p className="rounded-xl border border-line p-3 text-sm text-muted" role="note">{alignmentUnavailableMessage}</p>
                    <p className="px-3 text-sm text-ink" lang={learnLang}>{sentence.learn}</p>
                    {pinyin.transcripts[sentence.learn.normalize("NFC").trim()] && <p lang="zh-Latn-pinyin" className="px-3 text-muted leading-relaxed break-words" style={{fontSize: `${Math.max(12, Math.min(32, pinyinFontSize)) / 16}rem`}}>{pinyin.transcripts[sentence.learn.normalize("NFC").trim()]}</p>}
                    <p className="px-3 text-sm text-muted" lang={knownLang}>{sentence.known}</p>
                  </>}
                  {passagePlans[i].parts.map((part, chunkIndex) => <div key={chunkIndex} className="flex min-w-0 flex-col gap-2 rounded-xl border border-line p-2">
                    {passagePlans[i].parts.length > 1 && <span className="text-xs text-muted">Part {chunkIndex + 1} / {passagePlans[i].parts.length}</span>}
                    {((effectiveMode === "learnOnly" ? ["learn"] : effectiveMode === "reversed" ? ["known", "learn"] : ["learn", "known"]) as ("learn" | "known")[]).map(half => {
                      const language = half === "learn" ? learnLang : knownLang;
                      const label = half === "learn" ? learnLabel : knownLabel;
                      const chunk = part[half];
                      const active = isActive && session.activeHalf === half && session.activeChunkIndex === chunkIndex;
                      const transcript = half === "learn" ? pinyin.transcripts[chunk.normalize("NFC").trim()] : undefined;
                      return <div key={half} className="flex min-w-0 flex-col gap-2">
                        <button
                          ref={el => { chunkRefs.current[`${i}:${half}:${chunkIndex}`] = el; }}
                          onClick={() => handleSentenceClick(i, half, chunkIndex)}
                          disabled={!ttsSupported}
                          aria-label={`Replay passage ${i + 1}${passagePlans[i].parts.length > 1 ? `, part ${chunkIndex + 1} of ${passagePlans[i].parts.length}` : ""} in ${label}. ${chunk}`}
                          className={`w-full min-h-11 break-words rounded-xl border border-line px-3 py-2 text-left text-sm transition-colors ${active ? "bg-accent text-white font-semibold" : half === "learn" ? "bg-paper text-ink hover:bg-accent-soft" : "bg-paper text-muted hover:bg-accent-soft"}`}
                        >
                          <span lang={language}>{chunk}</span>
                        </button>
                        {transcript && <p lang="zh-Latn-pinyin" className="px-3 text-muted leading-relaxed break-words" style={{fontSize: `${Math.max(12, Math.min(32, pinyinFontSize)) / 16}rem`}}>{transcript}</p>}
                      </div>;
                    })}
                  </div>)}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* ── Sticky playback bar ───────────────────────────────────────────── */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center border-t border-line bg-paper pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] pb-[env(safe-area-inset-bottom,0px)]">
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
            disabled={!isPlaying && !isPaused && !ttsSupported && !wholeStory.prepared}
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

          {!localTranslation && (!wholeStory.prepared || foregroundActive) && (
            <p role="status" className="order-last basis-full text-xs text-muted">
              {wholeStory.prepared ? "Audio ready · stop and play again before locking." : `Keep screen open · ${wholeStory.busy ? "preparing audio" : "whole-story audio not ready"}.`}
            </p>
          )}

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
