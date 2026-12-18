import type { SettingDefinition } from "@freeappstore/sdk/ui";
import { SUPPORTED_LANGUAGES } from "./data/languages";
export const PREFERENCES: SettingDefinition[] = [
  {
    key: "learnLang",
    label: "Language I'm learning",
    type: "select",
    options: SUPPORTED_LANGUAGES.map((l) => ({
      value: l.code,
      label: l.nativeName,
    })),
    default: "fr",
  },
  {
    key: "knownLang",
    label: "Language I know",
    type: "select",
    options: SUPPORTED_LANGUAGES.map((l) => ({
      value: l.code,
      label: l.nativeName,
    })),
    default: "en",
  },
  {
    key: "showPinyin",
    label: "Show pinyin",
    description: "For Mandarin when it is your learning language.",
    type: "toggle",
    default: false,
  },
  {
    key: "showIpa",
    label: "Show IPA",
    description: "For learning languages other than Mandarin.",
    type: "toggle",
    default: false,
  },
  {
    key: "pinyinFontSize",
    label: "Default transcription size",
    description: "Base size in pixels; follows your app text-size preference.",
    type: "number",
    min: 12,
    max: 32,
    step: 1,
    default: 16,
  },
  {
    key: "playbackOrder",
    label: "Playback order",
    type: "select",
    default: "alternating",
    options: [
      { value: "alternating", label: "Learning → Known" },
      { value: "reversed", label: "Known → Learning" },
      { value: "learnOnly", label: "Learning only" },
    ],
  },
  {
    key: "learningPlaybackRate",
    label: "Learning-language speed",
    type: "number",
    min: 0.6,
    max: 1.2,
    step: 0.05,
    default: 0.85,
  },
  {
    key: "knownPlaybackRate",
    label: "Known-language speed",
    type: "number",
    min: 0.6,
    max: 1.2,
    step: 0.05,
    default: 1,
  },
  {
    key: "splitLongAtSemicolons", label: "Use semicolon pauses in long sentences", type: "toggle", default: false,
    description: "Optional: use complete semicolon clauses for shorter listening turns. Words and names are never cut.",
  },
  { key: "preferredPassageWords", label: "Preferred listening length (words)", type: "number", min: 5, max: 100, step: 1, default: 35,
    description: "A soft preference for optional semicolon pauses, never a sentence limit." },
  { key: "preferredPassageCharacters", label: "Preferred listening length (characters)", type: "number", min: 40, max: 600, step: 1, default: 200,
    description: "A soft preference for optional semicolon pauses. Complete clauses may be longer." },
  {
    key: "playbackPause",
    label: "Pause between passages (ms)",
    type: "number",
    min: 0,
    max: 3000,
    step: 100,
    default: 800,
  },
];
export const FILTER_KEYS = [
  "filterType",
  "filterCatalogueCoverage",
  "filterLength",
  "filterAuthor",
  "filterLabel",
  "filterOrigin",
] as const;
export const SETTINGS: SettingDefinition[] = [
  ...PREFERENCES,
  ...SUPPORTED_LANGUAGES.flatMap(language => [{key: `textSize-${language.code}`, label: `${language.nativeName} text size`, type: "number" as const, min: 12, max: 40, step: 1, default: 18}, {key: `transcriptionSize-${language.code}`, label: `${language.nativeName} transcription size`, type: "number" as const, min: 0, max: 40, step: 1, default: 0}]),
  ...FILTER_KEYS.map((key) => ({
    key,
    label: key,
    type: "text" as const,
    default: key === "filterCatalogueCoverage" ? "catalogue" : "all",
  })),
];
