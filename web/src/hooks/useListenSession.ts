import { useCallback, useEffect, useRef, useState } from "react";
import { LANG_TO_LOCALE } from "../data/texts";
import type { BilingualSentence } from "../data/texts";

export type PlayMode = "alternating" | "reversed" | "learnOnly";

export interface ListenSessionOptions {
  sentences: BilingualSentence[];
  learnLang: string;
  knownLang: string;
  mode: PlayMode;
  rate: number;
  pauseMs: number;
  /** Optional pre-recorded audio clips keyed by sentence index + half */
  audioClips?: Record<string, string>;
}

export type SessionState = "idle" | "playing" | "paused" | "done";

export interface ListenSession {
  state: SessionState;
  /** Index of the sentence currently highlighted (0-based) */
  activeSentenceIndex: number;
  /** Which "half" of the pair is active: learn or known */
  activeHalf: "learn" | "known";
  /** Non-null when the session encountered a recoverable error */
  error: string | null;
  play: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  replaySentence: (index: number, half: "learn" | "known") => void;
}

export function useListenSession(opts: ListenSessionOptions): ListenSession {
  const [state, setState] = useState<SessionState>("idle");
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number>(0);
  const [activeHalf, setActiveHalf] = useState<"learn" | "known">("learn");
  const [error, setError] = useState<string | null>(null);

  // Keep opts in a ref so the sequencer always uses latest values
  const optsRef = useRef<ListenSessionOptions>(opts);
  useEffect(() => {
    optsRef.current = opts;
  }, [opts]);

  const cancelRef = useRef<boolean>(false);
  const pauseRef = useRef<boolean>(false);
  const pauseResolveRef = useRef<(() => void) | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Resolves the current sleep() promise early (used by pause/stop)
  const sleepResolveRef = useRef<(() => void) | null>(null);

  const clearTimer = () => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    // Wake the sleeping promise so the sequence can proceed to waitWhilePaused
    const sr = sleepResolveRef.current;
    sleepResolveRef.current = null;
    sr?.();
  };

  // Speak a single utterance, returns a Promise that resolves when done
  const speakOne = useCallback(
    (text: string, lang: string, rate: number): Promise<void> => {
      return new Promise<void>((resolve) => {
        if (cancelRef.current) {
          resolve();
          return;
        }
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
          resolve();
          return;
        }
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang;
        utter.rate = rate;
        utter.onend = () => resolve();
        utter.onerror = () => resolve();
        window.speechSynthesis.speak(utter);
      });
    },
    []
  );

  // Sleep that can be cancelled or interrupted by pause/stop
  const sleep = useCallback((ms: number): Promise<void> => {
    return new Promise<void>((resolve) => {
      if (cancelRef.current) {
        resolve();
        return;
      }
      sleepResolveRef.current = resolve;
      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = null;
        sleepResolveRef.current = null;
        resolve();
      }, ms);
    });
  }, []);

  // Wait while paused
  const waitWhilePaused = useCallback((): Promise<void> => {
    return new Promise<void>((resolve) => {
      if (!pauseRef.current) {
        resolve();
        return;
      }
      pauseResolveRef.current = resolve;
    });
  }, []);

  const runSequence = useCallback(
    async (startIndex: number) => {
      cancelRef.current = false;
      pauseRef.current = false;
      setState("playing");

      // Read sentences/languages/mode once at start (they don't change mid-play);
      // rate and pauseMs are read per-step from optsRef so live slider changes apply.
      const { sentences, learnLang, knownLang, mode } = optsRef.current;
      const learnLocale = LANG_TO_LOCALE[learnLang] ?? learnLang;
      const knownLocale = LANG_TO_LOCALE[knownLang] ?? knownLang;

      for (let i = startIndex; i < sentences.length; i++) {
        if (cancelRef.current) break;
        await waitWhilePaused();
        if (cancelRef.current) break;

        const sentence = sentences[i];
        if (!sentence) continue;

        // Read live rate/pauseMs on each iteration
        const { rate, pauseMs } = optsRef.current;

        if (mode === "learnOnly") {
          setActiveSentenceIndex(i);
          setActiveHalf("learn");
          await speakOne(sentence.learn, learnLocale, rate);
          if (cancelRef.current) break;
          await waitWhilePaused();
          if (cancelRef.current) break;
          await sleep(pauseMs);
        } else if (mode === "alternating") {
          // learn first, then known
          setActiveSentenceIndex(i);
          setActiveHalf("learn");
          await speakOne(sentence.learn, learnLocale, rate);
          if (cancelRef.current) break;
          await waitWhilePaused();
          if (cancelRef.current) break;
          await sleep(pauseMs);
          if (cancelRef.current) break;
          setActiveHalf("known");
          await speakOne(sentence.known, knownLocale, rate);
          if (cancelRef.current) break;
          await waitWhilePaused();
          if (cancelRef.current) break;
          await sleep(pauseMs);
        } else {
          // reversed: known first, then learn
          setActiveSentenceIndex(i);
          setActiveHalf("known");
          await speakOne(sentence.known, knownLocale, rate);
          if (cancelRef.current) break;
          await waitWhilePaused();
          if (cancelRef.current) break;
          await sleep(pauseMs);
          if (cancelRef.current) break;
          setActiveHalf("learn");
          await speakOne(sentence.learn, learnLocale, rate);
          if (cancelRef.current) break;
          await waitWhilePaused();
          if (cancelRef.current) break;
          await sleep(pauseMs);
        }
      }

      if (!cancelRef.current) {
        setState("done");
        setActiveSentenceIndex(0);
        setActiveHalf("learn");
      }
    },
    [speakOne, sleep, waitWhilePaused]
  );

  const play = useCallback(() => {
    setError(null);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    clearTimer();
    runSequence(0).catch((e: unknown) => {
      setError(e instanceof Error ? e.message : String(e));
      setState("idle");
    });
  }, [runSequence]);

  const pause = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.pause();
    }
    clearTimer();
    pauseRef.current = true;
    setState("paused");
  }, []);

  const resume = useCallback(() => {
    pauseRef.current = false;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.resume();
    }
    setState("playing");
    const resolve = pauseResolveRef.current;
    pauseResolveRef.current = null;
    resolve?.();
  }, []);

  const stop = useCallback(() => {
    cancelRef.current = true;
    clearTimer();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    // Unblock any waiting promise
    pauseRef.current = false;
    const resolve = pauseResolveRef.current;
    pauseResolveRef.current = null;
    resolve?.();
    setState("idle");
    setActiveSentenceIndex(0);
    setActiveHalf("learn");
  }, []);

  const replaySentence = useCallback(
    (index: number, half: "learn" | "known") => {
      const { sentences, learnLang, knownLang, rate } = optsRef.current;
      const sentence = sentences[index];
      if (!sentence) return;
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const locale =
        half === "learn"
          ? (LANG_TO_LOCALE[learnLang] ?? learnLang)
          : (LANG_TO_LOCALE[knownLang] ?? knownLang);
      const utter = new SpeechSynthesisUtterance(
        half === "learn" ? sentence.learn : sentence.known
      );
      utter.lang = locale;
      utter.rate = rate;
      window.speechSynthesis.speak(utter);
    },
    []
  );

  // Cancel on unmount
  useEffect(() => {
    return () => {
      cancelRef.current = true;
      clearTimer();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    state,
    activeSentenceIndex,
    activeHalf,
    error,
    play,
    pause,
    resume,
    stop,
    replaySentence,
  };
}
