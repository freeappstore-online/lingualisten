import { boundaryWord, wordAt, type WordTiming, type WordRange } from '../narration/wordTimings';
import { positionKey, readPosition, savePosition, type StoryPosition } from './storyPosition';
import type { PreparedStory } from '../narration/storyAudio';
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { silenceUrl } from "../narration/silence";
import { type PassageLimits } from "../reading/passageChunks";
import { planPairedPassage, alignmentUnavailableMessage } from "../reading/pairedPassages";
import { clipIdentity } from "../narration/useNarration";
import type { BilingualSentence } from "../data/texts";
import {
  readDeviceVoices,
  selectDeviceVoice,
  voiceUnavailableMessage,
} from "./useDeviceVoices";

export type PlayMode = "alternating" | "reversed" | "learnOnly";
export interface ListenSessionOptions {
  /** Reading-route ownership only; a locked/hidden document remains active. */
  active?: boolean;
  storyId?: string;
  title?: string;
  preparedStory?: PreparedStory | null;
  author?: string;
  sentences: BilingualSentence[];
  learnLang: string;
  knownLang: string;
  mode: PlayMode;
  /** Legacy shared rate for callers that have not adopted role speeds. */
  rate?: number;
  learningRate?: number;
  knownRate?: number;
  pauseMs: number;
  passageLimits?: PassageLimits;
  audioClips?: Record<string, string>;
  audioWordTimings?: Record<string, WordTiming[]>;
  voiceChoices?: Record<string, string>;
  /** Reject remote speech services for private, local-only text. */
  localVoicesOnly?: boolean;
  /** Called only when audio actually starts, including a passage replay. */
  onPlaybackStarted?: () => void;
}
export type SessionState = "idle" | "playing" | "paused" | "done" | "error";
export interface ListenSession {
  activeWord: WordRange | null;
  state: SessionState;
  error: string | null;
  activeSentenceIndex: number;
  activeHalf: "learn" | "known";
  activeChunkIndex: number;
  seekPassage: (index: number) => void;
  previousPassage: () => void;
  nextPassage: () => void;
  canPreviousPassage: boolean;
  canNextPassage: boolean;
  play: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  replaySentence: (index: number, half: "learn" | "known", chunkIndex?: number) => void;
}

const supported = () =>
  typeof window !== "undefined" &&
  "speechSynthesis" in window &&
  "SpeechSynthesisUtterance" in window;

// Media Session belongs to the active reading route, even while its page is locked.
let mediaSessionOwner: symbol | null = null;

export function useListenSession(opts: ListenSessionOptions): ListenSession {
  const [activeWord, updateActiveWord] = useState<WordRange | null>(null);
  const setActiveWord = (next: WordRange | null) => updateActiveWord(old => old?.from === next?.from && old?.to === next?.to ? old : next);
  const wordFrame = useRef<number | null>(null);
  const stopWordFrames = () => { if (wordFrame.current !== null) cancelAnimationFrame(wordFrame.current); wordFrame.current = null; };
  const followWords = (current: HTMLAudioElement, updateWord: () => void) => {
    stopWordFrames();
    const tick = () => { if (audio.current !== current || current.paused || current.ended) return; updateWord(); wordFrame.current = requestAnimationFrame(tick); };
    wordFrame.current = requestAnimationFrame(tick);
  };
  const [state, setState] = useState<SessionState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState(0);
  const [activeHalf, setActiveHalf] = useState<"learn" | "known">("learn");
  const [activeChunkIndex, setActiveChunkIndex] = useState(0);
  const cursor = useRef(0);
  const selectedWhilePaused = useRef(false);
  const nativeTrack = useRef<PreparedStory | null>(null);
  const pendingNativeTime = useRef(0);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  // A new run invalidates all callbacks and continuations from the previous one.
  const generation = useRef(0);
  const paused = useRef(false);
  const releasePause = useRef<(() => void) | null>(null);
  const releasePending = useRef<(() => void) | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  // Safari grants playback to an element, not to every new Audio instance.
  const mediaOperation = useRef(0);
  const mediaPlayAttempt = useRef(0);
  const mediaElement = useRef<HTMLAudioElement | null>(null);
  const stateRef = useRef(state); stateRef.current = state;
  const element = () => mediaElement.current ??= new Audio();
  const planKey = useMemo(() => positionKey(opts.storyId ?? '_transient', [opts.sentences, opts.learnLang, opts.knownLang, opts.mode, opts.passageLimits]), [opts.storyId, opts.sentences, opts.learnLang, opts.knownLang, opts.mode, opts.passageLimits]);
  const storageKey = opts.storyId ? planKey : undefined;
  const storedFor = useRef(storageKey);
  const point = useRef<StoryPosition>({ index: 0, chunk: 0, half: opts.mode === 'reversed' ? 'known' : 'learn', fraction: 0, complete: false });
  const lastWrite = useRef(0);
  const remember = (next: StoryPosition, force = false) => {
    const changed = point.current.index !== next.index || point.current.chunk !== next.chunk || point.current.half !== next.half;
    point.current = next;
    if (force || changed || Date.now() - lastWrite.current >= 1000) {
      savePosition(storedFor.current, next); lastWrite.current = Date.now();
    }
  };
  const flushPosition = () => {
    const track = nativeTrack.current, current = audio.current;
    if (track && current) {
      const part = track.timeline.find(p => current.currentTime >= p.start && current.currentTime < p.end);
      if (part) point.current = { index: part.index, chunk: part.chunk, half: part.half, fraction: (current.currentTime - part.start) / (part.end - part.start), complete: false };
    } else if (current && Number.isFinite(current.duration) && current.duration > 0 && !current.src.includes('blob:')) {
      point.current = { ...point.current, fraction: Math.min(1, current.currentTime / current.duration) };
    }
    savePosition(storedFor.current, point.current);
  };
  const flushRef = useRef(flushPosition); flushRef.current = flushPosition;


  const requestMediaPlay = (
    current: HTMLAudioElement, run: number, operation: number, onFailure: () => void,
  ) => {
    const attempt = ++mediaPlayAttempt.current;
    void current.play().catch((failure) => {
      // Audio is reused, and each clip can also have several pending Play/Resume
      // attempts. Only the latest attempt still owning this clip may fail it.
      if (generation.current !== run || mediaOperation.current !== operation ||
        mediaPlayAttempt.current !== attempt || audio.current !== current) return;
      if (failure?.name === 'AbortError' && paused.current) return;
      onFailure();
    });
  };

  const cancel = useCallback(() => {
    stopWordFrames();
    setActiveWord(null);
    nativeTrack.current = null;
    generation.current++;
    mediaOperation.current++;
    paused.current = false;
    releasePause.current?.();
    releasePause.current = null;
    releasePending.current?.();
    releasePending.current = null;
    utterance.current = null;
    if (audio.current) {
      audio.current.onended = null;
      audio.current.onerror = null;
      audio.current.onplaying = null;
      audio.current.onpause = null;
      audio.current.ontimeupdate = null;
      audio.current.onloadedmetadata = null;
      audio.current.pause();
      audio.current.removeAttribute("src");
      audio.current = null;
    }
    if (supported()) {
      window.speechSynthesis.cancel();
      // Some browsers retain the paused flag across cancel().
      window.speechSynthesis.resume();
    }
  }, []);

  const waitForResume = async (run: number) => {
    if (paused.current && generation.current === run) {
      await new Promise<void>((resolve) => {
        releasePause.current = resolve;
      });
      releasePause.current = null;
    }
  };

  const speak = (text: string, lang: string, rate: number, run: number) =>
    new Promise<void>((resolve, reject) => {
      if (generation.current !== run) return resolve();
      if (document.visibilityState === "hidden")
        return reject(new Error("A recording is not ready for this passage. Device speech needs the screen open; unlock and replay this passage."));
      if (!supported())
        return reject(
          new Error(
            "No generated narration is ready for this passage, and device speech is unavailable.",
          ),
        );
      const voice = selectDeviceVoice(
        readDeviceVoices().filter(voice => !optsRef.current.localVoicesOnly || voice.localService === true),
        lang,
        optsRef.current.voiceChoices?.[lang],
      );
      if (!voice) return reject(new Error(optsRef.current.localVoicesOnly ? `No local device voice is available for ${lang}. Install an offline voice to listen to private text.` : voiceUnavailableMessage(lang)));
      const current = new SpeechSynthesisUtterance(text);
      current.lang = voice.lang;
      current.voice = voice;
      current.rate = rate;
      utterance.current = current;
      const finish = (failure?: string) => {
        if (utterance.current !== current) return;
        utterance.current = null;
        setActiveWord(null);
        releasePending.current = null;
        document.removeEventListener("visibilitychange", onVisibility);
        failure ? reject(new Error(failure)) : resolve();
      };
      const onVisibility = () => {
        if (document.visibilityState !== "hidden" || utterance.current !== current) return;
        finish("Device speech stopped when the screen closed. Unlock and replay this passage, or use a text with ready recordings.");
        window.speechSynthesis.cancel();
      };
      document.addEventListener("visibilitychange", onVisibility);
      releasePending.current = () => { document.removeEventListener("visibilitychange", onVisibility); resolve(); };
      current.onstart = () => {
        if (generation.current === run && utterance.current === current)
          optsRef.current.onPlaybackStarted?.();
      };
      current.onboundary = event => { if (generation.current === run && utterance.current === current && (!event.name || event.name === 'word')) setActiveWord(boundaryWord(text, lang, event.charIndex)); };
      current.onend = () => finish();
      current.onerror = (event) =>
        finish(
          `Speech playback failed (${event.error}). Try again or choose another language in Settings.`,
        );
      try {
        window.speechSynthesis.speak(current);
      } catch {
        finish(
          "Speech playback could not start. Try again in a browser with text-to-speech support.",
        );
      }
    });

  const playPassage = async (
    text: string,
    language: string,
    rate: number,
    run: number,
  ) => {
    const url = optsRef.current.audioClips?.[clipIdentity(language, text)];
    if (!url) return speak(text, language, rate, run);
    try {
      await new Promise<void>((resolve, reject) => {
        const current = element();
        const operation = ++mediaOperation.current;
        current.src = url;
        current.defaultPlaybackRate = current.playbackRate = rate;
        current.preservesPitch = true;
        const fraction = point.current.fraction;
        current.onloadedmetadata = () => { if (generation.current === run && mediaOperation.current === operation && fraction > 0 && Number.isFinite(current.duration)) current.currentTime = current.duration * fraction; };
        const updateWord = () => { if (generation.current === run && mediaOperation.current === operation) setActiveWord(wordAt(optsRef.current.audioWordTimings?.[url], current.currentTime)); };
        current.ontimeupdate = () => { updateWord(); if (generation.current === run && mediaOperation.current === operation && Number.isFinite(current.duration) && current.duration > 0) remember({ ...point.current, fraction: Math.min(1, current.currentTime / current.duration) }); };
        audio.current = current;
        const finish = (failure = false) => {
          if (audio.current !== current || generation.current !== run || mediaOperation.current !== operation) return;
          setActiveWord(null);
          current.onended = null;
          current.onerror = null;
          current.onplaying = null;
          current.onpause = null;
          current.ontimeupdate = current.onloadedmetadata = null;
          current.pause();
          audio.current = null;
          releasePending.current = null;
          failure ? reject(new Error("Narration playback failed")) : resolve();
        };
        current.onplaying = () => {
          followWords(current, updateWord);
          if (generation.current === run && mediaOperation.current === operation && audio.current === current)
            optsRef.current.onPlaybackStarted?.();
        };
        current.onpause = () => {
          if (generation.current === run && mediaOperation.current === operation && audio.current === current && !paused.current && current.paused && !current.ended) {
            flushRef.current();
            paused.current = true;
            setState("paused");
          }
        };
        current.onended = () => finish();
        current.onerror = () => finish(true);
        releasePending.current = resolve;
        requestMediaPlay(current, run, operation, () => finish(true));
      });
    } catch {
      // Offline/unavailable clips can still be heard through the device's voice.
      await waitForResume(run);
      if (generation.current === run) await speak(text, language, rate, run);
    }
  };

  const delay = (ms: number, run: number) =>
    new Promise<void>((resolve) => {
      if (generation.current !== run || ms <= 0) return resolve();
      let silent = false, settled = false;
      const started = Date.now();
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        document.removeEventListener("visibilitychange", visibility);
        if (silent && audio.current) {
          const current = audio.current;
          current.onended = current.onerror = current.onpause = null;
          audio.current = null;
          current.pause();
        }
        releasePending.current = null;
        resolve();
      };
      const visibility = () => {
        if (paused.current || settled || generation.current !== run) return;
        if (document.visibilityState === "hidden" && !silent) {
          const remaining = Math.max(0, ms - (Date.now() - started));
          if (!remaining) return finish();
          const current = element();
          current.src = silenceUrl(remaining);
          current.defaultPlaybackRate = current.playbackRate = 1;
          current.onended = finish;
          const interrupted = () => { if (generation.current === run && !settled) { paused.current = true; setState("paused"); } };
          current.onerror = interrupted;
          current.onpause = () => { if (!paused.current && current.paused && !current.ended) interrupted(); };
          audio.current = current; silent = true;
          requestMediaPlay(current, run, ++mediaOperation.current, interrupted);
        }
      };
      releasePending.current = finish;
      const timer = setTimeout(finish, ms);
      document.addEventListener("visibilitychange", visibility);
      visibility();
    });

  const start = useCallback(
    (replay?: { index: number; half: "learn" | "known"; chunkIndex?: number }, fromIndex = cursor.current) => {
      const saved = { ...point.current };
      if (replay || saved.complete || saved.index !== fromIndex) point.current = { index: replay?.index ?? fromIndex, chunk: replay?.chunkIndex ?? 0, half: replay?.half ?? (optsRef.current.mode === 'reversed' ? 'known' : 'learn'), fraction: 0, complete: false };
      cancel();
      selectedWhilePaused.current = false;
      setError(null);
      const run = generation.current;
      setState("playing");
      const sequence = async () => {
        const prepared = optsRef.current.preparedStory;
        if (prepared && !replay) {
          const current=element(),operation=++mediaOperation.current;
          nativeTrack.current=prepared;
          const first=prepared.timeline.find(part=>part.index===fromIndex && part.chunk===point.current.chunk && part.half===point.current.half) ?? prepared.timeline.find(part=>part.index===fromIndex);
          cursor.current=fromIndex;setActiveSentenceIndex(fromIndex);setActiveChunkIndex(first?.chunk??0);setActiveHalf(first?.half??(optsRef.current.mode==="reversed"?"known":"learn"));
          audio.current=current;current.src=prepared.url;
          pendingNativeTime.current=first ? first.start + point.current.fraction * (first.end-first.start) : 0;
          const seekStart=()=>{if(generation.current===run&&mediaOperation.current===operation)current.currentTime=pendingNativeTime.current;};
          current.onloadedmetadata=seekStart;try{seekStart();}catch{/* Safari applies the seek after metadata. */}
          current.defaultPlaybackRate=current.playbackRate=1;
          const currentPart=()=>prepared.timeline.find(p=>current.currentTime>=p.start&&current.currentTime<p.end)??prepared.timeline.at(-1);
          let highlightedPart=first;
          const updateWord=()=>{if(generation.current!==run||mediaOperation.current!==operation)return;const part=currentPart();if(part&&part!==highlightedPart){highlightedPart=part;cursor.current=part.index;setActiveSentenceIndex(part.index);setActiveChunkIndex(part.chunk);setActiveHalf(part.half);}setActiveWord(part?.recordingUrl ? wordAt(optsRef.current.audioWordTimings?.[part.recordingUrl], (current.currentTime-part.start)*(part.rate??1)) : null);};
          current.ontimeupdate=()=>{if(generation.current!==run||mediaOperation.current!==operation)return;updateWord();const part=currentPart();if(part){remember({index:part.index,chunk:part.chunk,half:part.half,fraction:(current.currentTime-part.start)/(part.end-part.start),complete:false});cursor.current=part.index;setActiveSentenceIndex(part.index);setActiveChunkIndex(part.chunk);setActiveHalf(part.half);}};
          await new Promise<void>((resolve,reject)=>{
            const finish=(failure=false)=>{if(generation.current!==run||mediaOperation.current!==operation)return;current.onended=current.onerror=current.onplaying=current.onpause=current.ontimeupdate=current.onloadedmetadata=null;setActiveWord(null);nativeTrack.current=null;audio.current=null;releasePending.current=null;failure?reject(new Error('Whole-story playback was interrupted. Tap Play to try again.')):resolve();};
            current.onended=()=>finish();current.onerror=()=>finish(true);current.onplaying=()=>{followWords(current,updateWord);if(generation.current===run&&mediaOperation.current===operation)optsRef.current.onPlaybackStarted?.();};
            current.onpause=()=>{if(generation.current===run&&mediaOperation.current===operation&&!paused.current&&current.paused&&!current.ended){flushRef.current();paused.current=true;setState('paused');}};
            releasePending.current=resolve;requestMediaPlay(current,run,operation,()=>finish(true));
          });
          if(generation.current===run){remember({...point.current,complete:true,fraction:0},true);setState('done');}return;
        }
        const sentences = optsRef.current.sentences;
        for (let i = replay?.index ?? fromIndex; i < sentences.length; i++) {
          const { mode } = optsRef.current;
          const halves: ("learn" | "known")[] = replay
            ? [replay.half]
            : mode === "learnOnly"
              ? ["learn"]
              : mode === "alternating"
                ? ["learn", "known"]
                : ["known", "learn"];
          const current = optsRef.current;
          const plan = replay?.half === "known" && mode === "learnOnly"
            ? { parts: planPairedPassage({ learn: sentences[i].known, known: "" }, current.passageLimits, true).parts.map(part => ({ learn: "", known: part.learn })), blocked: false }
            : planPairedPassage(sentences[i], current.passageLimits, mode === "learnOnly");
          if (plan.blocked) throw new Error(`Passage ${i + 1}: ${alignmentUnavailableMessage}`);
          for (let chunkIndex = replay?.chunkIndex ?? (i === fromIndex ? point.current.chunk : 0); chunkIndex < plan.parts.length; chunkIndex++) {
            const resumeHalf = !replay && i === fromIndex && chunkIndex === point.current.chunk ? point.current.half : null;
            for (const half of resumeHalf ? halves.slice(Math.max(0, halves.indexOf(resumeHalf))) : halves) {
              // Keep the first audio/speech call inside the Play gesture on iOS.
              if (paused.current) await waitForResume(run);
              if (generation.current !== run) return;
              const latest = optsRef.current;
              const fraction = point.current.index === i && point.current.chunk === chunkIndex && point.current.half === half ? point.current.fraction : 0;
              remember({index:i,chunk:chunkIndex,half,fraction,complete:false},true);
              cursor.current = i;
              setActiveSentenceIndex(i);
              setActiveHalf(half);
              setActiveChunkIndex(chunkIndex);
              if (fraction >= 1) continue;
              await playPassage(
                plan.parts[chunkIndex][half],
                half === "learn" ? latest.learnLang : latest.knownLang,
                half === "learn"
                  ? (latest.learningRate ?? latest.rate ?? 0.85)
                  : (latest.knownRate ?? latest.rate ?? 1),
                run,
              );
              if (generation.current !== run) return;
              remember({...point.current,fraction:1},true);
              await waitForResume(run);
              if (generation.current !== run) return;
              if (!replay) await delay(optsRef.current.pauseMs, run);
            }
            if (replay?.chunkIndex !== undefined) break;
          }
          if (replay) break;
        }
        await waitForResume(run);
        if (generation.current === run) { if (!replay) remember({...point.current,complete:true,fraction:0},true); setState(replay ? "idle" : "done"); }
      };
      void sequence().catch((failure: Error) => {
        if (generation.current !== run) return;
        setError(failure.message);
        setState("error");
      });
    },
    [cancel],
  );

  const play = useCallback(() => start(undefined, stateRef.current === "done" ? 0 : cursor.current), [start]);
  const seekPassage = useCallback((index: number) => {
    if (!Number.isInteger(index) || index < 0 || index >= optsRef.current.sentences.length) return;
    setActiveWord(null);
    remember({index,chunk:0,half:optsRef.current.mode === "reversed" ? "known" : "learn",fraction:0,complete:false},true);
    const wasPlaying = stateRef.current === "playing";
    const wasPaused = stateRef.current === "paused";
    const track = nativeTrack.current;
    const point = track?.timeline.find(part => part.index === index);
    if (track && point && audio.current && (wasPlaying || wasPaused)) {
      pendingNativeTime.current = point.start;
      try { audio.current.currentTime = point.start; } catch { /* Pending metadata applies the latest seek. */ }
      cursor.current = index;
      setActiveSentenceIndex(index); setActiveChunkIndex(point.chunk); setActiveHalf(point.half);
      return;
    }
    cancel();
    cursor.current = index;
    setActiveSentenceIndex(index); setActiveChunkIndex(0);
    setActiveHalf(optsRef.current.mode === "reversed" ? "known" : "learn");
    setError(null);
    if (wasPlaying) start(undefined, index);
    else {
      selectedWhilePaused.current = wasPaused;
      setState(wasPaused ? "paused" : "idle");
    }
  }, [cancel, start]);
  const previousPassage = useCallback(() => seekPassage(cursor.current - 1), [seekPassage]);
  const nextPassage = useCallback(() => seekPassage(cursor.current + 1), [seekPassage]);
  const replaySentence = useCallback(
    (index: number, half: "learn" | "known", chunkIndex?: number) => {
      if (optsRef.current.sentences[index]) start({ index, half, chunkIndex });
    },
    [start],
  );
  const pause = useCallback(() => {
    stopWordFrames();
    flushRef.current();
    paused.current = true;
    if (audio.current) audio.current.pause();
    else if (supported()) window.speechSynthesis.pause();
    setState("paused");
  }, []);
  const resume = useCallback(() => {
    if (selectedWhilePaused.current) { start(undefined, cursor.current); return; }
    paused.current = false;
    if (audio.current) {
      const current = audio.current;
      requestMediaPlay(current, generation.current, mediaOperation.current,
        () => current.onerror?.(new Event("error")));
    } else if (supported()) window.speechSynthesis.resume();
    releasePause.current?.();
    releasePause.current = null;
    setState("playing");
  }, [start]);
  const stop = useCallback(() => {
    flushRef.current();
    cancel();
    setState("idle");
    setError(null);
    cursor.current = optsRef.current.storyId ? point.current.index : 0;
    selectedWhilePaused.current = false;
    setActiveSentenceIndex(cursor.current);
    setActiveHalf(optsRef.current.storyId ? point.current.half : "learn");
    setActiveChunkIndex(optsRef.current.storyId ? point.current.chunk : 0);
  }, [cancel]);

  // A prepared file has its speeds and pauses baked in. It cannot adopt a
  // changed setting like the foreground sequence does between spoken units.
  // Keep the logical position, but release the old file before the next Play.
  useEffect(() => {
    if (nativeTrack.current) stop();
  }, [opts.learningRate ?? opts.rate ?? 0.85, opts.knownRate ?? opts.rate ?? 1, opts.pauseMs, stop]);

  const ownerToken = useRef(Symbol("listen-session"));
  const routeActive = opts.active !== false;
  const controls = useRef({ pause, resume, stop, previousPassage, nextPassage });
  controls.current = { pause, resume, stop, previousPassage, nextPassage };
  useEffect(() => {
    if (!routeActive || !("mediaSession" in navigator)) return;
    const media = navigator.mediaSession;
    const owner = ownerToken.current;
    mediaSessionOwner = owner;
    const handlers: [MediaSessionAction, () => void][] = [
      ["previoustrack", () => { if (mediaSessionOwner === owner) controls.current.previousPassage(); }],
      ["nexttrack", () => { if (mediaSessionOwner === owner) controls.current.nextPassage(); }],
      ["play", () => { if (mediaSessionOwner === owner && stateRef.current === "paused") controls.current.resume(); }],
      ["pause", () => { if (mediaSessionOwner === owner && stateRef.current === "playing") controls.current.pause(); }],
      ["stop", () => { if (mediaSessionOwner === owner) controls.current.stop(); }],
    ];
    for (const [action, handler] of handlers) { try { media.setActionHandler(action, handler); } catch { /* Optional browser action. */ } }
    return () => { if (mediaSessionOwner !== owner) return; mediaSessionOwner = null; for (const [action] of handlers) { try { media.setActionHandler(action, null); } catch { /* Optional browser action. */ } } media.metadata = null; media.playbackState = "none"; };
  }, [routeActive]);
  useEffect(() => {
    if (!routeActive || mediaSessionOwner !== ownerToken.current || !("mediaSession" in navigator)) return;
    const active = state === "playing" || state === "paused";
    navigator.mediaSession.playbackState = state === "playing" ? "playing" : state === "paused" ? "paused" : "none";
    navigator.mediaSession.metadata = active && typeof MediaMetadata !== "undefined"
      ? new MediaMetadata({ title: opts.title ?? "LinguaListen", artist: opts.author ?? "LinguaListen", album: `Passage ${activeSentenceIndex + 1} · ${activeHalf === "learn" ? opts.learnLang : opts.knownLang}` }) : null;
  }, [routeActive, state, opts.title, opts.author, opts.learnLang, opts.knownLang, activeSentenceIndex, activeHalf]);

  useEffect(() => {
    cancel();
    storedFor.current = storageKey;
    const saved = readPosition(storageKey);
    const restored = saved && saved.index < optsRef.current.sentences.length ? saved : null;
    point.current = restored ?? { index: 0, chunk: 0, half: optsRef.current.mode === 'reversed' ? 'known' : 'learn', fraction: 0, complete: false };
    cursor.current = point.current.index;
    setActiveSentenceIndex(cursor.current); setActiveChunkIndex(point.current.chunk); setActiveHalf(restored ? point.current.half : "learn");
    setState(point.current.complete ? 'done' : 'idle'); setError(null);
    const save = () => flushRef.current();
    window.addEventListener('pagehide', save); document.addEventListener('visibilitychange', save);
    return () => { save(); cancel(); window.removeEventListener('pagehide', save); document.removeEventListener('visibilitychange', save); };
  }, [planKey, cancel]);

  return {
    activeWord,
    state,
    error,
    activeSentenceIndex,
    activeHalf,
    activeChunkIndex,
    seekPassage,
    previousPassage,
    nextPassage,
    canPreviousPassage: activeSentenceIndex > 0,
    canNextPassage: activeSentenceIndex < opts.sentences.length - 1,
    play,
    pause,
    resume,
    stop,
    replaySentence,
  };
}
