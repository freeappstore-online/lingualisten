import { useCallback, useEffect, useState } from "react";
import { getPreference, setPreference, watchPreference } from "@freeappstore/sdk/persist";
import { LANG_TO_LOCALE, SUPPORTED_LANGUAGES } from "../data/languages";

export function readDeviceVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  return window.speechSynthesis.getVoices?.() ?? [];
}

/** A Mandarin request must never silently select an English or Cantonese default. */
export function matchingDeviceVoices(voices: SpeechSynthesisVoice[], language: string) {
  const locale = (LANG_TO_LOCALE[language] ?? language).toLowerCase();
  const normalize = (lang: string) => lang.toLowerCase().replace(/_/g, "-");
  return voices.filter(voice => {
    const lang = normalize(voice.lang);
    if (language === "zh") return lang === "zh" || lang.startsWith("cmn") ||
      /^zh-(cn|sg|tw)(-|$)/.test(lang) || /^zh-han[st](-|$)/.test(lang) && !/(?:^|-)(hk|mo)(?:-|$)/.test(lang);
    return lang.split("-")[0] === locale.split("-")[0];
  });
}

/** This is a device fallback preference, not a ranking of neural recording models. */
export function selectDeviceVoice(voices: SpeechSynthesisVoice[], language: string, preferredURI?: string) {
  const candidates = matchingDeviceVoices(voices, language);
  const selected = preferredURI && candidates.find(voice => voice.voiceURI === preferredURI);
  if (selected) return selected;
  const normalize = (lang: string) => lang.toLowerCase().replace(/_/g, "-");
  const locale = (LANG_TO_LOCALE[language] ?? language).toLowerCase();
  if (language === "zh") {
    // Apple's character voices can appear first in getVoices(). Prefer ordinary
    // Mandarin system voices; listeners can still explicitly choose any voice.
    const ordinary = ["tingting", "limu", "yushu", "meijia", "hanyuhan", "siri", "google"];
    const character = /\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
    const rank = (voice: SpeechSynthesisVoice) => {
      const name = voice.name.toLowerCase().replace(/[-_ ]/g, "");
      const named = ordinary.findIndex(item => name.includes(item));
      const style = named >= 0 ? named : character.test(voice.name) ? 1000 : 100;
      return style * 10 + (normalize(voice.lang) === locale ? 0 : 2) + (voice.localService ? 0 : 1);
    };
    return [...candidates].sort((a, b) => rank(a) - rank(b))[0];
  }
  const exact = candidates.filter(voice => normalize(voice.lang) === locale);
  const preferred = exact.length ? exact : candidates;
  return preferred.find(voice => voice.default) ?? preferred.find(voice => voice.localService) ?? preferred[0];
}

export type DeviceVoiceChoices = Record<string, string>;
function isVoiceChoices(value: unknown): value is DeviceVoiceChoices {
  return typeof value === "object" && value !== null && !Array.isArray(value) &&
    Object.entries(value).every(([language, uri]) => SUPPORTED_LANGUAGES.some(item => item.code === language) &&
      typeof uri === "string" && uri.length > 0 && uri.length <= 2048);
}
const voicePreferences = () => getPreference<DeviceVoiceChoices>("lingualisten", "deviceVoices", isVoiceChoices);

export function useDeviceVoicePreferences() {
  const [choices, setChoices] = useState<DeviceVoiceChoices>(() => {
    const stored = voicePreferences();
    return stored.ok ? stored.value ?? {} : {};
  });
  const [error, setError] = useState<string | null>(null);
  useEffect(() => watchPreference("lingualisten", "deviceVoices", () => {
    const stored = voicePreferences();
    if (stored.ok) setChoices(stored.value ?? {});
    else setError("Saved device voices could not be read.");
  }), []);
  const saveChoice = useCallback((language: string, voiceURI: string) => {
    const stored = voicePreferences();
    if (!stored.ok) { setError("Saved device voices could not be read; existing data was preserved."); return stored; }
    if (!SUPPORTED_LANGUAGES.some(item => item.code === language) || typeof voiceURI !== "string" || voiceURI.length > 2048) {
      setError("That voice preference is invalid.");
      return { ok: false as const, reason: "validation" as const };
    }
    const next = { ...stored.value };
    if (voiceURI) next[language] = voiceURI;
    else delete next[language];
    const saved = setPreference("lingualisten", "deviceVoices", next, isVoiceChoices);
    if (saved.ok) { setChoices(saved.value); setError(null); }
    else setError("The device voice preference could not be saved.");
    return saved;
  }, []);
  return { choices, saveChoice, error };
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
