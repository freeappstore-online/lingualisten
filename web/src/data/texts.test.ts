import { describe, expect, it } from "vitest";
import { TEXT_TEMPLATES, buildBilingualText } from "./texts";
import archivedData from "./catalogue.json";
import { LANG_TO_LOCALE, SUPPORTED_LANGUAGES } from "./languages";
import mandarinBacklog from "../../../docs/mandarin-translation-backlog.json";
const archivedStorybooks = archivedData as import("./texts").TextTemplate[];
const generationPriority = (item: object): number => 'generationPriority' in item ? Number(item.generationPriority) : 0;

describe("short-text catalogue", () => {
  it("offers credited aligned Mandarin stories and an honest ordered translation backlog", () => {
    const paired = TEXT_TEMPLATES.filter(
      (text) => text.translations.zh && text.translations.en,
    );
    expect(paired).toHaveLength(mandarinBacklog.alignedMandarinWorks);
    expect(paired).toHaveLength(11);
    expect(
      SUPPORTED_LANGUAGES.find((language) => language.code === "zh")?.name,
    ).toContain("Mandarin");
    expect(LANG_TO_LOCALE.zh).toBe("zh-CN");
    const sample = paired.find(text => text.id === "classic-russian-tolstoy-en-fc5442dc")!;
    expect(buildBilingualText(sample, "zh", "en")?.hasKnownTranslation).toBe(true);
    expect(buildBilingualText(sample, "en", "zh")?.hasKnownTranslation).toBe(true);
    expect(mandarinBacklog.readyIds).toEqual(
      paired.map((text) => text.id).sort(),
    );
    expect(mandarinBacklog.items).toHaveLength(
      TEXT_TEMPLATES.filter((t) => t.translations.en && !t.translations.zh)
        .length,
    );
    expect(mandarinBacklog.englishWorks).toBe(
      paired.length + mandarinBacklog.items.length,
    );
    const scheduled = mandarinBacklog.items.filter(item => generationPriority(item));
    if (scheduled.some(item => item.id === 'classic-grimm-little-red-cap-6fd57228')) expect(scheduled[0].id).toBe('classic-grimm-little-red-cap-6fd57228');
    for (let index = 1; index < mandarinBacklog.items.length; index++) {
      expect(generationPriority(mandarinBacklog.items[index])).toBeLessThanOrEqual(generationPriority(mandarinBacklog.items[index - 1]));
    }
    mandarinBacklog.items.forEach((item, index) => {
      const text = TEXT_TEMPLATES.find((text) => text.id === item.id)!;
      expect(text.translations.en).toBeDefined();
      expect(text.translations.zh).toBeUndefined();
      expect(item.status).toBe("awaiting_translation");
      expect(item.rank).toBe(index + 1);
      if (index && generationPriority(item) === generationPriority(mandarinBacklog.items[index - 1]))
        expect(item.englishWords).toBeGreaterThanOrEqual(
          mandarinBacklog.items[index - 1].englishWords,
        );
    });
  });
  it("contains hundreds of distinct, complete short works with honest language coverage", () => {
    expect(TEXT_TEMPLATES).toHaveLength(606);
    expect(TEXT_TEMPLATES.some(t => t.id.startsWith("asp-") || t.id.startsWith("aesop-linshu-") || t.id === "proverbs-wisdom")).toBe(false);
    expect(new Set(TEXT_TEMPLATES.map((t) => t.id)).size).toBe(
      TEXT_TEMPLATES.length,
    );
    expect(TEXT_TEMPLATES.some((t) => t.id === "little-prince-1")).toBe(false);
    expect(
      TEXT_TEMPLATES.filter((t) => t.translations.fr && t.translations.en)
        .length,
    ).toBeGreaterThanOrEqual(2);
    for (const text of TEXT_TEMPLATES) {
      const translations = Object.values(text.translations).filter(
        (value): value is string[] => !!value,
      );
      expect(translations.length, text.id).toBeGreaterThan(0);
      for (const passages of translations) {
        expect(passages.length, text.id).toBeGreaterThan(0);
        expect(
          passages.every((p) => p.trim().length > 0),
          text.id,
        ).toBe(true);
        expect(
          passages.join(" ").split(/\s+/).length,
          text.id,
        ).toBeLessThanOrEqual(text.id.startsWith("classic-famous-") ? 5000 : text.id.startsWith("classic-") ? 3000 : 1000);
        expect(passages.length, text.id).toBe(translations[0].length);
      }
      if (text.id.startsWith("asp-") || text.id.startsWith("aesop-")) {
        expect(text.source?.url).toMatch(/^https:\/\//);
        expect(text.source?.license).toBeTruthy();
      }
    }
  });
  it("preserves per-language source license versions and excludes conflicting NC entries", () => {
    const tall = archivedStorybooks.find((t) => t.id === "asp-0001")!;
    expect(tall.translationCredits?.en.license).toBe("CC BY 3.0");
    expect(tall.translationCredits?.en.licenseUrl).toBe(
      "https://creativecommons.org/licenses/by/3.0/",
    );
    expect(tall.translationCredits?.fr.license).toBe("CC BY 4.0");
    expect(
      archivedStorybooks.find((t) => t.id === "asp-0010")?.translationCredits?.en
        .license,
    ).toBe("CC BY 4.0");
    expect(
      archivedStorybooks.find((t) => t.id === "asp-0319")?.translations.en,
    ).toBeUndefined();
    expect(
      archivedStorybooks.find((t) => t.id === "asp-0360")?.translations.en,
    ).toBeUndefined();
  });
  it("never invents a translation for a monolingual story", () => {
    const text = TEXT_TEMPLATES.find(
      (t) => t.translations.en && !t.translations.fr,
    )!;
    const result = buildBilingualText(text, "en", "fr");
    expect(result?.hasKnownTranslation).toBe(false);
    expect(
      result?.sentences.every((s) => s.learn.length > 0 && s.known === ""),
    ).toBe(true);
    expect(buildBilingualText(text, "fr", "en")).toBeNull();
  });
});
