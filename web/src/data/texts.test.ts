import { describe, expect, it } from "vitest";
import { TEXT_TEMPLATES, buildBilingualText } from "./texts";
import { LANG_TO_LOCALE, SUPPORTED_LANGUAGES } from "./languages";

describe("texts catalogue", () => {
  it("has at least one template", () => {
    expect(TEXT_TEMPLATES.length).toBeGreaterThan(0);
  });

  it("all template ids are unique", () => {
    const ids = TEXT_TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every template has a title, author, category and at least one language", () => {
    for (const t of TEXT_TEMPLATES) {
      expect(t.title).toBeTruthy();
      expect(t.author).toBeTruthy();
      expect(t.category).toBeTruthy();
      expect(Object.keys(t.translations).length).toBeGreaterThan(0);
    }
  });

  it("all language codes in translations are in SUPPORTED_LANGUAGES", () => {
    const supported = new Set(SUPPORTED_LANGUAGES.map((l) => l.code));
    for (const t of TEXT_TEMPLATES) {
      for (const lang of Object.keys(t.translations)) {
        expect(supported.has(lang), `Unknown lang "${lang}" in template "${t.id}"`).toBe(true);
      }
    }
  });

  it("LANG_TO_LOCALE covers all SUPPORTED_LANGUAGES", () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      expect(LANG_TO_LOCALE[lang.code], `Missing locale for "${lang.code}"`).toBeTruthy();
    }
  });

  it("SUPPORTED_LANGUAGES includes Mandarin Chinese", () => {
    expect(SUPPORTED_LANGUAGES.find((l) => l.code === "zh")?.name).toContain("Mandarin");
    expect(LANG_TO_LOCALE.zh).toBe("zh-CN");
  });

  it("buildBilingualText returns null for missing language pair", () => {
    const t = TEXT_TEMPLATES[0];
    expect(buildBilingualText(t, "en", "xx")).toBeNull();
    expect(buildBilingualText(t, "xx", "en")).toBeNull();
  });

  it("buildBilingualText returns a valid BilingualText for a supported pair", () => {
    const t = TEXT_TEMPLATES.find((x) => x.translations.en && x.translations.fr);
    expect(t).toBeTruthy();
    const result = buildBilingualText(t!, "fr", "en");
    expect(result).not.toBeNull();
    expect(result!.learnLang).toBe("fr");
    expect(result!.knownLang).toBe("en");
    expect(result!.sentences.length).toBeGreaterThan(0);
    expect(result!.sentences[0].learn).toBeTruthy();
    expect(result!.sentences[0].known).toBeTruthy();
    expect(result!.hasKnownTranslation).toBe(true);
  });

  it("buildBilingualText id encodes the language pair", () => {
    const t = TEXT_TEMPLATES[0];
    const langs = Object.keys(t.translations);
    if (langs.length >= 2) {
      const result = buildBilingualText(t, langs[0], langs[1]);
      expect(result?.id).toBe(`${t.id}-${langs[0]}-${langs[1]}`);
    }
  });

  it("sentence counts match between language pairs", () => {
    for (const t of TEXT_TEMPLATES) {
      const langs = Object.keys(t.translations);
      for (let i = 0; i < langs.length; i++) {
        for (let j = i + 1; j < langs.length; j++) {
          const a = t.translations[langs[i]]!.length;
          const b = t.translations[langs[j]]!.length;
          expect(a, `Sentence count mismatch in "${t.id}" between ${langs[i]} and ${langs[j]}`).toBe(b);
        }
      }
    }
  });
});
