export const SUPPORTED_LANGUAGES: { code: string; name: string; nativeName: string }[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "zh", name: "Mandarin (Simplified Chinese)", nativeName: "普通话（简体中文）" },
  { code: "ru", name: "Russian", nativeName: "Русский" },
  { code: "fr", name: "French", nativeName: "Français" },
  { code: "es", name: "Spanish", nativeName: "Español" },
  { code: "de", name: "German", nativeName: "Deutsch" },
  { code: "pt", name: "Portuguese", nativeName: "Português" },
  { code: "it", name: "Italian", nativeName: "Italiano" },
];

/** BCP-47 locale tags for TTS */
export const LANG_TO_LOCALE: Record<string, string> = {
  en: "en-US",
  zh: "zh-CN",
  ru: "ru-RU",
  fr: "fr-FR",
  es: "es-ES",
  de: "de-DE",
  pt: "pt-PT",
  it: "it-IT",
};

