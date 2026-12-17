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
    label: "Show Mandarin pinyin",
    description:
      "Show a tone-marked transcript below Mandarin learning passages.",
    type: "toggle",
    default: false,
  },
  {
    key: "pinyinFontSize",
    label: "Pinyin font size",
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
    key: "maxPassageWords",
    label: "Maximum words per voiced passage",
    description: "Choose smaller amounts while learning, or larger amounts when comfortable. Both languages use matching parts; Chinese also uses the character limit.",
    type: "number", min: 5, max: 100, step: 1, default: 35,
  },
  {
    key: "maxPassageCharacters",
    label: "Maximum characters per voiced passage",
    description: "Both limits apply, including spaces and punctuation. A passage may need a larger limit until a smaller matching translation is ready.",
    type: "number", min: 40, max: 600, step: 1, default: 200,
  },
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
  ...FILTER_KEYS.map((key) => ({
    key,
    label: key,
    type: "text" as const,
    default: key === "filterCatalogueCoverage" ? "catalogue" : "all",
  })),
];
