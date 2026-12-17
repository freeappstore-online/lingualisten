import { useCallback, useEffect, useRef, useState } from "react";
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
  voiceChoices?: Record<string, string>;
  /** Called only when audio actually starts, including a passage replay. */
  onPlaybackStarted?: () => void;
}
export type SessionState = "idle" | "playing" | "paused" | "done" | "error";
export interface ListenSession {
  state: SessionState;
  error: string | null;
  activeSentenceIndex: number;
  activeHalf: "learn" | "known";
  activeChunkIndex: number;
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

export function useListenSession(opts: ListenSessionOptions): ListenSession {
  const [state, setState] = useState<SessionState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState(0);
  const [activeHalf, setActiveHalf] = useState<"learn" | "known">("learn");
  const [activeChunkIndex, setActiveChunkIndex] = useState(0);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  // A new run invalidates all callbacks and continuations from the previous one.
  const generation = useRef(0);
  const paused = useRef(false);
  const releasePause = useRef<(() => void) | null>(null);
  const releasePending = useRef<(() => void) | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  const cancel = useCallback(() => {
    generation.current++;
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
      if (!supported())
        return reject(
          new Error(
            "No generated narration is ready for this passage, and device speech is unavailable.",
          ),
        );
      const voice = selectDeviceVoice(
        readDeviceVoices(),
        lang,
        optsRef.current.voiceChoices?.[lang],
      );
      if (!voice) return reject(new Error(voiceUnavailableMessage(lang)));
      const current = new SpeechSynthesisUtterance(text);
      current.lang = voice.lang;
      current.voice = voice;
      current.rate = rate;
      utterance.current = current;
      const finish = (failure?: string) => {
        if (utterance.current !== current) return;
        utterance.current = null;
        releasePending.current = null;
        failure ? reject(new Error(failure)) : resolve();
      };
      releasePending.current = resolve;
      current.onstart = () => {
        if (generation.current === run && utterance.current === current)
          optsRef.current.onPlaybackStarted?.();
      };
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
        const current = new Audio(url);
        current.playbackRate = rate;
        audio.current = current;
        const finish = (failure = false) => {
          if (audio.current !== current) return;
          current.onended = null;
          current.onerror = null;
          current.onplaying = null;
          current.pause();
          audio.current = null;
          releasePending.current = null;
          failure ? reject(new Error("Narration playback failed")) : resolve();
        };
        current.onplaying = () => {
          if (generation.current === run && audio.current === current)
            optsRef.current.onPlaybackStarted?.();
        };
        current.onended = () => finish();
        current.onerror = () => finish(true);
        releasePending.current = resolve;
        void current.play().catch(() => finish(true));
      });
    } catch {
      // Offline/unavailable clips can still be heard through the device's voice.
      await waitForResume(run);
      if (generation.current === run) await speak(text, language, rate, run);
    }
  };

  const delay = (ms: number, run: number) =>
    new Promise<void>((resolve) => {
      if (generation.current !== run) return resolve();
      const timer = setTimeout(() => {
        releasePending.current = null;
        resolve();
      }, ms);
      releasePending.current = () => {
        clearTimeout(timer);
        resolve();
      };
    });

  const start = useCallback(
    (replay?: { index: number; half: "learn" | "known"; chunkIndex?: number }) => {
      cancel();
      setError(null);
      const run = generation.current;
      setState("playing");
      const sequence = async () => {
        const sentences = optsRef.current.sentences;
        for (let i = replay?.index ?? 0; i < sentences.length; i++) {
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
          for (let chunkIndex = replay?.chunkIndex ?? 0; chunkIndex < plan.parts.length; chunkIndex++) {
            for (const half of halves) {
              await waitForResume(run);
              if (generation.current !== run) return;
              const latest = optsRef.current;
              setActiveSentenceIndex(i);
              setActiveHalf(half);
              setActiveChunkIndex(chunkIndex);
              await playPassage(
                plan.parts[chunkIndex][half],
                half === "learn" ? latest.learnLang : latest.knownLang,
                half === "learn"
                  ? (latest.learningRate ?? latest.rate ?? 0.85)
                  : (latest.knownRate ?? latest.rate ?? 1),
                run,
              );
              if (generation.current !== run) return;
              await waitForResume(run);
              if (generation.current !== run) return;
              if (!replay) await delay(optsRef.current.pauseMs, run);
            }
            if (replay?.chunkIndex !== undefined) break;
          }
          if (replay) break;
        }
        await waitForResume(run);
        if (generation.current === run) setState(replay ? "idle" : "done");
      };
      void sequence().catch((failure: Error) => {
        if (generation.current !== run) return;
        setError(failure.message);
        setState("error");
      });
    },
    [cancel],
  );

  const play = useCallback(() => start(), [start]);
  const replaySentence = useCallback(
    (index: number, half: "learn" | "known", chunkIndex?: number) => {
      if (optsRef.current.sentences[index]) start({ index, half, chunkIndex });
    },
    [start],
  );
  const pause = useCallback(() => {
    paused.current = true;
    if (audio.current) audio.current.pause();
    else if (supported()) window.speechSynthesis.pause();
    setState("paused");
  }, []);
  const resume = useCallback(() => {
    paused.current = false;
    if (audio.current) {
      const current = audio.current;
      void current.play().catch(() => {
        if (audio.current === current) current.onerror?.(new Event("error"));
      });
    } else if (supported()) window.speechSynthesis.resume();
    releasePause.current?.();
    releasePause.current = null;
    setState("playing");
  }, []);
  const stop = useCallback(() => {
    cancel();
    setState("idle");
    setError(null);
    setActiveSentenceIndex(0);
    setActiveHalf("learn");
    setActiveChunkIndex(0);
  }, [cancel]);

  useEffect(() => cancel, [cancel]);
  // A changed reading plan cannot resume a sequence built with the old content or order.
  useEffect(() => {
    stop();
  }, [opts.sentences, opts.learnLang, opts.knownLang, opts.mode, opts.passageLimits?.maxWords, opts.passageLimits?.maxCharacters, stop]);

  return {
    state,
    error,
    activeSentenceIndex,
    activeHalf,
    activeChunkIndex,
    play,
    pause,
    resume,
    stop,
    replaySentence,
  };
}
