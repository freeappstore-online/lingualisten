import { SpokenText } from '../components/SpokenText';
import { PinyinText } from '../components/PinyinText';
import { useBottomStatusBarHeight } from '../hooks/useBottomStatusBarHeight';
import { storySegments } from '../narration/storyAudio';
import { usePreparedStoryAudio } from '../hooks/usePreparedStoryAudio';
import { storyIllustration } from "../data/storyIllustrations";
import { StoryIllustration } from "../components/StoryIllustration";
import { usePlaybackUpdateGuard } from '../hooks/usePlaybackUpdateGuard';
import { scrollReadingSection } from "../reading/scrollSection";
import { readingPlaybackRates } from "../hooks/readingPlaybackRates";
import { useCallback, useEffect, useMemo, useRef, type CSSProperties } from "react";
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
import { readingLanguages } from "../data/readingLanguages";
import { StoryFavouriteButton } from "../components/StoryFavouriteButton";
import { useStoryCollections } from "../hooks/useStoryCollections";
import { sanitizePassageLimits } from "../reading/passageChunks";
import { planPairedPassage, alignmentUnavailableMessage } from "../reading/pairedPassages";
import { usePassageTranscription } from "../hooks/usePassageTranscription";
import { useReadingTypography } from "../hooks/useReadingTypography";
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
  const bottomStatusBarHeight = useBottomStatusBarHeight();
  const availableTranslations = TEXT_TEMPLATES.find(text => text.id === templateId)?.translations;
  const effectiveReadingLanguage = !localTranslation && !readingLanguage && availableTranslations &&
    !availableTranslations[preferredLearn] && availableTranslations[preferredKnown]
      ? preferredKnown : readingLanguage;
  const reading = readingLanguages(
    preferredLearn,
    preferredKnown,
    effectiveReadingLanguage,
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
  const [showIpa] = useSetting<boolean>("showIpa");
  const learnTypography = useReadingTypography(learnLang);
  const knownTypography = useReadingTypography(knownLang);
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
  const learnTranscripts = usePassageTranscription(pinyinInputs, learnLang, learnLang !== (localTranslation?.knownLang ?? preferredKnown) && (learnLang === "zh" ? showPinyin : showIpa));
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
  const session = useListenSession({
    storyId: templateId,
    active,
    title: template?.title,
    preparedStory: wholeStory.prepared,
    author: template?.author,
    sentences,
    learnLang,
    knownLang,
    mode: effectiveMode,
    audioClips: narration.clips,
    audioWordTimings: narration.wordTimings,
    localVoicesOnly: !!localTranslation,
    voiceChoices,
    learningRate: sessionLearningRate,
    knownRate: sessionKnownRate,
    pauseMs,
    passageLimits,
    onPlaybackStarted: () => { if (!localTranslation) recordPlayed(templateId); },
  });
  usePlaybackUpdateGuard(session.state, wholeStory.busy);

  // Retry quietly when the reader returns online or comes back to this story.
  // Never refresh an active session or turn preparation into a user task.
  useEffect(() => {
    if (localTranslation) return;
    const retry = () => {
      if (document.visibilityState === "hidden" || navigator.onLine === false ||
        session.state === "playing" || session.state === "paused" ||
        narration.loading || wholeStory.busy || wholeStory.prepared) return;
      if (wholeStoryPlan.segments) void wholeStory.prepare();
      else narration.refresh();
    };
    window.addEventListener("online", retry);
    window.addEventListener("focus", retry);
    document.addEventListener("visibilitychange", retry);
    return () => {
      window.removeEventListener("online", retry);
      window.removeEventListener("focus", retry);
      document.removeEventListener("visibilitychange", retry);
    };
  }, [localTranslation, session.state, narration.loading, narration.refresh,
    wholeStory.busy, wholeStory.prepared, wholeStory.prepare, wholeStoryPlan.segments]);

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
  const scrolledSection = useRef<string | null>(null);
  const scrollState = useRef(session.state);
  useEffect(() => {
    const previousState = scrollState.current;
    scrollState.current = session.state;
    if (!active) return;
    const key = `${templateId}:${session.activeSentenceIndex}:${session.activeHalf}:${session.activeChunkIndex}`;
    const el = chunkRefs.current[`${session.activeSentenceIndex}:${session.activeHalf}:${session.activeChunkIndex}`] ?? sentenceRefs.current[session.activeSentenceIndex];
    const starting = session.state === "playing" && (previousState === "idle" || previousState === "done");
    const selected = session.state === "playing" || session.state === "paused" || (session.state === "idle" && session.activeSentenceIndex > 0);
    if (el && selected && (key !== scrolledSection.current || starting)) {
      scrolledSection.current = key;
      scrollReadingSection(el);
    }
  }, [active, templateId, session.activeSentenceIndex, session.activeHalf, session.activeChunkIndex, session.state]);

  const ttsSupported = (!localTranslation || missingLanguages.length === 0) && (
    Object.keys(narration.clips).length > 0 ||
    (typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      "SpeechSynthesisUtterance" in window));

  // Keep the first native Play inside a fresh user gesture. Starting foreground
  // speech while a complete recording is loading would strand that session on
  // iOS when the screen locks; readiness must not auto-start playback later.
  const playbackLoading = !localTranslation && (narration.loading ||
    (!!wholeStoryPlan.segments && !wholeStory.prepared && !wholeStory.error));
  const handlePlay = useCallback(() => {
    if (!playbackLoading) session.play();
  }, [session, playbackLoading]);

  const handleSentenceClick = useCallback(
    (index: number, half: "learn" | "known", chunkIndex?: number) => {
      if (!ttsSupported) return;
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
    <div data-reading-content style={{
      "--player-bottom-chrome": `${bottomStatusBarHeight}px`,
      "--player-safe-area": bottomStatusBarHeight > 0 ? "0px" : "env(safe-area-inset-bottom,0px)",
    } as CSSProperties} className="flex flex-col gap-0 pb-[calc(5rem+var(--player-bottom-chrome)+var(--player-safe-area))] sm:pb-[calc(7rem+var(--player-bottom-chrome)+var(--player-safe-area))]">
      {/* Header */}
      <div className="sr-only">
        <PageHeader title={template?.translationCredits?.[learnLang]?.title ?? bilingualText.title} />
      </div>

      <div className="flex min-w-0 items-start gap-[8px] px-[8px] py-[4px] sm:gap-3 sm:px-4 sm:py-3">
        <div className="min-w-0 flex-1 break-words">
          <p className="text-sm text-muted">{bilingualText.author}</p>
        </div>
        {!localTranslation && <StoryFavouriteButton templateId={templateId} />}
      </div>
      {storyIllustration(templateId) && <div className="px-[8px] pb-[8px] sm:px-4 sm:pb-3"><StoryIllustration key={templateId} id={templateId} /></div>}
      {speedError && (
        <p role="alert" className="mx-[8px] mb-[8px] sm:mx-4 sm:mb-3 text-sm text-danger">
          {speedError}
        </p>
      )}
      {collectionsError && (
        <p role="alert" className="mx-[8px] mb-[8px] sm:mx-4 sm:mb-3 text-sm text-danger">
          {collectionsError}
        </p>
      )}
      {localTranslation && <p className="mx-[8px] mb-[8px] sm:mx-4 sm:mb-3 text-sm text-muted">Private machine translation. Review its meaning; sentence-by-sentence translation may miss context. Audio uses offline device voices only. Install local voices if playback is unavailable.</p>}
      {template && !localTranslation && (
        <StoryDetails
          template={template}
          learnLang={learnLang}
          knownLang={knownLang}
          onAuthor={onAuthor}
          onEdition={onEdition ? (id, language) => { session.stop(); onEdition(id, language); } : undefined}
        />
      )}
      {(template?.id.startsWith("aesop-linshu-") || template?.id.startsWith("classic-grimm-shixie-")) && (
        <p role="note" className="mx-[8px] mb-[8px] sm:mx-4 sm:mb-3 text-sm text-muted">
          Historical Classical Chinese in simplified characters. This source
          edition has no aligned English version here; it is not a modern
          Mandarin translation. Translator and edition notes are in Story details.
        </p>
      )}
      {session.error && (
        <p
          role="alert"
          className="mx-[8px] mb-[8px] sm:mx-4 sm:mb-4 rounded-xl bg-danger-soft p-4 text-danger"
        >
          {session.error}
        </p>
      )}

      {/* Sentence list */}
      <ol
        className="flex flex-col divide-y divide-line px-[8px] sm:px-4"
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
                "py-[8px] transition-colors sm:py-4",
                isActive ? "bg-accent-soft" : "bg-paper",
              ].join(" ")}
            >
              <div className="flex min-w-0 items-start gap-[4px] sm:gap-2">
                <span
                  className="text-[11px] font-bold text-[var(--muted)] mt-1 w-[16px] sm:text-xs sm:w-5 shrink-0 tabular-nums"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1 flex flex-col gap-[4px] sm:gap-2">
                  {passagePlans[i].blocked && <>
                    <p className="rounded-xl border border-line p-3 text-sm text-muted" role="note">{alignmentUnavailableMessage}</p>
                    <p className="px-[6px] sm:px-3 text-ink" style={{fontSize: `${learnTypography.text / 16}rem`}} lang={learnLang}>{learnLang === "zh" && learnTranscripts[sentence.learn.normalize("NFC").trim()] ? <PinyinText text={sentence.learn} transcript={learnTranscripts[sentence.learn.normalize("NFC").trim()]} size={learnTypography.transcription} word={null} /> : sentence.learn}</p>
                    {learnLang !== "zh" && learnTranscripts[sentence.learn.normalize("NFC").trim()] && <p lang={`${learnLang}-fonipa`} className="px-[6px] sm:px-3 text-muted leading-relaxed break-words" style={{fontSize: `${learnTypography.transcription / 16}rem`}}>{learnTranscripts[sentence.learn.normalize("NFC").trim()]}</p>}
                    <p className="px-[6px] sm:px-3 text-muted" style={{fontSize: `${knownTypography.text / 16}rem`}} lang={knownLang}>{sentence.known}</p>
                  </>}
                  {passagePlans[i].parts.map((part, chunkIndex) => <div key={chunkIndex} className="flex min-w-0 flex-col gap-[4px] sm:gap-2 sm:rounded-xl sm:border sm:border-line sm:p-2">
                    {passagePlans[i].parts.length > 1 && <span className="text-xs text-muted">Part {chunkIndex + 1} / {passagePlans[i].parts.length}</span>}
                    {((effectiveMode === "learnOnly" ? ["learn"] : effectiveMode === "reversed" ? ["known", "learn"] : ["learn", "known"]) as ("learn" | "known")[]).map(half => {
                      const language = half === "learn" ? learnLang : knownLang;
                      const label = half === "learn" ? learnLabel : knownLabel;
                      const chunk = part[half];
                      const active = isActive && session.activeHalf === half && session.activeChunkIndex === chunkIndex;
                      const typography = half === "learn" ? learnTypography : knownTypography;
                      const transcript = half === "learn" ? learnTranscripts[chunk.normalize("NFC").trim()] : undefined;
                      return <div key={half} className="flex min-w-0 flex-col gap-[4px] sm:gap-2">
                        <button
                          ref={el => { chunkRefs.current[`${i}:${half}:${chunkIndex}`] = el; }}
                          onClick={() => handleSentenceClick(i, half, chunkIndex)}
                          disabled={!ttsSupported}
                          style={{fontSize: `${typography.text / 16}rem`}}
                          aria-label={`Replay passage ${i + 1}${passagePlans[i].parts.length > 1 ? `, part ${chunkIndex + 1} of ${passagePlans[i].parts.length}` : ""} in ${label}. ${chunk}`}
                          className={`w-full min-h-[44px] break-words rounded-lg border border-line px-[6px] py-[6px] sm:min-h-11 sm:rounded-xl sm:px-3 sm:py-2 text-left text-sm transition-colors ${active ? "bg-accent text-white font-semibold" : half === "learn" ? "bg-paper text-ink hover:bg-accent-soft" : "bg-paper text-muted hover:bg-accent-soft"}`}
                        >
                          {language === "zh" && transcript ? <PinyinText text={chunk} transcript={transcript} size={typography.transcription} word={active ? session.activeWord : null} /> : <SpokenText text={chunk} language={language} word={active ? session.activeWord : null} />}
                        </button>
                        {transcript && language !== "zh" && <p aria-label={`${label} transcription`} lang={`${language}-fonipa`} className="px-[6px] sm:px-3 text-muted leading-relaxed break-words" style={{fontSize: `${typography.transcription / 16}rem`}}>{transcript}</p>}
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
      <div data-story-player className="fixed bottom-[var(--player-bottom-chrome)] left-0 right-0 z-30 flex justify-center border-t border-line bg-paper pl-[max(16px,env(safe-area-inset-left,0px))] pr-[max(16px,env(safe-area-inset-right,0px))] pb-[var(--player-safe-area)]">
        <div className="w-full max-w-3xl py-2 sm:py-3 flex flex-wrap items-center gap-[8px]">
          {/* Stop button */}
          {(isPlaying || isPaused || isDone) && (
            <button
              onClick={session.stop}
              aria-label="Stop playback"
              className="flex items-center justify-center w-[44px] h-[44px] rounded-xl bg-[var(--panel)] border border-[var(--line)] text-[var(--ink)] hover:opacity-80 transition-opacity shrink-0"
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

          <button type="button" onClick={session.previousPassage} disabled={!session.canPreviousPassage} aria-label="Previous passage" title="Previous passage" className="grid size-[44px] shrink-0 place-items-center rounded-xl border border-line text-ink disabled:opacity-35">
            <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="currentColor"><path d="M5 5h2v14H5zM19 5v14L8 12z" /></svg>
          </button>
          {/* Play / Pause / Resume */}
          <button
            disabled={!isPlaying && !isPaused && (playbackLoading || (!ttsSupported && !wholeStory.prepared))}
            aria-busy={!isPlaying && !isPaused && playbackLoading || undefined}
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
            className="flex items-center justify-center w-[48px] h-[48px] rounded-xl bg-[var(--accent)] text-white hover:opacity-90 transition-opacity shadow shrink-0"
          >
            {!isPlaying && !isPaused && playbackLoading ? (
              <svg aria-hidden="true" className="size-5 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" /><path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
            ) : isPlaying ? (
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

          <button type="button" onClick={session.nextPassage} disabled={!session.canNextPassage} aria-label="Next passage" title="Next passage" className="grid size-[44px] shrink-0 place-items-center rounded-xl border border-line text-ink disabled:opacity-35">
            <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="currentColor"><path d="M17 5h2v14h-2zM5 5l11 7-11 7z" /></svg>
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
                {session.activeSentenceIndex + 1} / {sentences.length}
              </p>
            )}
          </div>

          {/* Speed badge */}
          <span
            className="hidden text-xs font-semibold text-muted tabular-nums sm:flex sm:flex-col"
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
              Audio unavailable
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
