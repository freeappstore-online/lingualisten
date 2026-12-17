import { useEffect, useState } from "react";
import { LANG_TO_LOCALE, SUPPORTED_LANGUAGES } from "../data/languages";

export function readDeviceVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  return window.speechSynthesis.getVoices?.() ?? [];
}

/** A Mandarin request must never silently select an English or Cantonese default. */
export function selectDeviceVoice(voices: SpeechSynthesisVoice[], language: string) {
  const locale = (LANG_TO_LOCALE[language] ?? language).toLowerCase();
  const normalize = (lang: string) => lang.toLowerCase().replace(/_/g, "-");
  const candidates = voices.filter(voice => {
    const lang = normalize(voice.lang);
    if (language === "zh") return lang === "zh" || lang.startsWith("cmn") ||
      /^zh-(cn|sg|tw)(-|$)/.test(lang) || /^zh-han[st](-|$)/.test(lang) && !/(?:^|-)(hk|mo)(?:-|$)/.test(lang);
    return lang.split("-")[0] === locale.split("-")[0];
  });
  const exact = candidates.filter(voice => normalize(voice.lang) === locale);
  const preferred = exact.length ? exact : candidates;
  return preferred.find(voice => voice.default) ?? preferred.find(voice => voice.localService) ?? preferred[0];
}

export function voiceUnavailableMessage(language: string) {
  const name = SUPPORTED_LANGUAGES.find(item => item.code === language)?.name ?? language;
  return `No ${name} speech voice is available on this device for this passage. Install that voice in your device’s language settings, then reload. Shared narration will play when a usable recording is available.`;
}

export function useDeviceVoices() {
  const [voices, setVoices] = useState(readDeviceVoices);
  const [loading, setLoading] = useState(() => readDeviceVoices().length === 0 &&
    typeof window !== "undefined" && "speechSynthesis" in window);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const update = () => {
      const current = readDeviceVoices();
      setVoices(current);
      if (current.length) setLoading(false);
    };
    update();
    window.speechSynthesis.addEventListener?.("voiceschanged", update);
    // Some browsers deliver an empty list first; retain the listener for later installs.
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => {
      clearTimeout(timer);
      window.speechSynthesis.removeEventListener?.("voiceschanged", update);
    };
  }, []);
  return { voices, loading };
}
