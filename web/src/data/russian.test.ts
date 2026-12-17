import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import archivedData from "./catalogue.json";
import { LANG_TO_LOCALE, SUPPORTED_LANGUAGES } from "./languages";
import { buildBilingualText, TEXT_TEMPLATES } from "./texts";
import { PREFERENCES } from "../settings";
import { selectDeviceVoice, voiceUnavailableMessage } from "../hooks/useDeviceVoices";

const catalogue = archivedData as import("./texts").TextTemplate[];
it("offers Russian in either language role and preserves page correspondence in both directions", () => {
  expect(SUPPORTED_LANGUAGES.find((l) => l.code === "ru")?.nativeName).toBe("Русский");
  expect(LANG_TO_LOCALE.ru).toBe("ru-RU");
  for (const key of ["learnLang", "knownLang"]) {
    const setting = PREFERENCES.find((p) => p.key === key);
    expect(setting?.type).toBe("select");
    expect(setting?.type === "select" ? setting.options : []).toContainEqual({ value: "ru", label: "Русский" });
  }
  const russian = catalogue.filter((t) => t.translations.ru);
  expect(russian).toHaveLength(19);
  for (const story of russian) {
    expect(story.translations.ru?.length).toBe(story.translations.en?.length);
    const credit = story.translationCredits!.ru;
    expect(credit.url).toContain("37aa41c3bf929b09adaebbefb763d8c6770ff2bf/ru/");
    expect(credit.translator).toBeTruthy();
    expect(credit.license).toMatch(/^CC BY (3|4)\.0$/);
    expect(credit.licenseUrl).toMatch(/^https:\/\/creativecommons.org\/licenses\/by\/(3|4)\.0\/$/);
    for (const [learn, known] of [["ru", "en"], ["en", "ru"]]) {
      const text = buildBilingualText(story, learn, known)!;
      expect(text.hasKnownTranslation).toBe(true);
      expect(text.sentences.map((s) => s.learn)).toEqual(story.translations[learn]);
      expect(text.sentences.map((s) => s.known)).toEqual(story.translations[known]);
    }
  }
  for (const id of ["asp-0002", "asp-0003", "asp-0009", "asp-0030", "asp-0067"])
    expect(TEXT_TEMPLATES.find((t) => t.id === id)?.translations.ru).toBeUndefined();
});

it("does not change any previously imported story, translation, or source credit", () => {
  const original = catalogue.map((story) => ({
    ...story,
    translations: Object.fromEntries(Object.entries(story.translations).filter(([lang]) => lang !== "ru")),
    translationCredits: Object.fromEntries(Object.entries(story.translationCredits!).filter(([lang]) => lang !== "ru")),
  }));
  expect(createHash("sha256").update(JSON.stringify(original)).digest("hex")).toBe("e6e7c345b68bfb3ebc01ecf7623a3c335d27c1e3a2b6259cd47fbafcfe9f0771");
});

it("selects a Russian device voice without accepting an English default or preferred voice", () => {
  const english = { lang: "en-US", name: "English", default: true, voiceURI: "english" } as SpeechSynthesisVoice;
  const russian = { lang: "ru-RU", name: "Russian", voiceURI: "russian", localService: true } as SpeechSynthesisVoice;
  expect(selectDeviceVoice([english], "ru", "english")).toBeUndefined();
  expect(selectDeviceVoice([english, russian], "ru", "english")).toBe(russian);
  expect(selectDeviceVoice([{ ...russian, lang: "ru_RU" }], "ru")?.name).toBe("Russian");
  expect(voiceUnavailableMessage("ru")).toContain("No Russian speech voice");
});
