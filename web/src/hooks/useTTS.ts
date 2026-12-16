import { useCallback, useEffect, useRef, useState } from "react";

export type TTSStatus = "idle" | "speaking" | "paused" | "unsupported";

interface SpeakOptions {
  text: string;
  lang: string;
  rate: number;
  onEnd?: () => void;
  onError?: () => void;
}

export function useTTS() {
  const [status, setStatus] = useState<TTSStatus>(() =>
    typeof window !== "undefined" && "speechSynthesis" in window ? "idle" : "unsupported"
  );
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const onEndRef = useRef<(() => void) | null>(null);

  // Cancel on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const cancel = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    onEndRef.current = null;
    setStatus("idle");
  }, []);

  const speak = useCallback(({ text, lang, rate, onEnd, onError }: SpeakOptions) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = rate;

    onEndRef.current = onEnd ?? null;

    utter.onstart = () => setStatus("speaking");
    utter.onend = () => {
      setStatus("idle");
      onEndRef.current?.();
    };
    utter.onerror = () => {
      setStatus("idle");
      onError?.();
    };

    utteranceRef.current = utter;
    setStatus("speaking");
    window.speechSynthesis.speak(utter);
  }, []);

  const pause = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.pause();
    setStatus("paused");
  }, []);

  const resume = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.resume();
    setStatus("speaking");
  }, []);

  return { status, speak, cancel, pause, resume };
}
