import { describe, expect, it } from "vitest";
import { TEXT_TEMPLATES, buildBilingualText } from "./texts";

describe("short-text catalogue", () => {
  it("contains hundreds of distinct, complete short works with honest language coverage", () => {
    expect(TEXT_TEMPLATES.length).toBeGreaterThan(600);
    expect(new Set(TEXT_TEMPLATES.map(t=>t.id)).size).toBe(TEXT_TEMPLATES.length);
    expect(TEXT_TEMPLATES.some(t=>t.id==="little-prince-1")).toBe(false);
    expect(TEXT_TEMPLATES.filter(t=>t.translations.fr && t.translations.en).length).toBeGreaterThanOrEqual(90);
    for (const text of TEXT_TEMPLATES) {
      const translations=Object.values(text.translations).filter((value): value is string[] => !!value);
      expect(translations.length, text.id).toBeGreaterThan(0);
      for (const passages of translations) {
        expect(passages.length, text.id).toBeGreaterThan(0);
        expect(passages.every(p=>p.trim().length>0), text.id).toBe(true);
        expect(passages.join(" ").split(/\s+/).length, text.id).toBeLessThanOrEqual(1000);
        expect(passages.length, text.id).toBe(translations[0].length);
      }
      if (text.id.startsWith("asp-") || text.id.startsWith("aesop-")) {
        expect(text.source?.url).toMatch(/^https:\/\//);
        expect(text.source?.license).toBeTruthy();
      }
    }
  });
  it("preserves per-language source license versions and excludes conflicting NC entries", () => {
    const tall=TEXT_TEMPLATES.find(t=>t.id==="asp-0001")!;
    expect(tall.translationCredits?.en.license).toBe("CC BY 3.0");
    expect(tall.translationCredits?.en.licenseUrl).toBe("https://creativecommons.org/licenses/by/3.0/");
    expect(tall.translationCredits?.fr.license).toBe("CC BY 4.0");
    expect(TEXT_TEMPLATES.find(t=>t.id==="asp-0010")?.translationCredits?.en.license).toBe("CC BY 4.0");
    expect(TEXT_TEMPLATES.find(t=>t.id==="asp-0319")?.translations.en).toBeUndefined();
    expect(TEXT_TEMPLATES.find(t=>t.id==="asp-0360")?.translations.en).toBeUndefined();
  });
  it("never invents a translation for a monolingual story", () => {
    const text=TEXT_TEMPLATES.find(t=>t.translations.en && !t.translations.fr)!;
    const result=buildBilingualText(text,"en","fr");
    expect(result?.hasKnownTranslation).toBe(false);
    expect(result?.sentences.every(s=>s.learn.length>0 && s.known==="")).toBe(true);
    expect(buildBilingualText(text,"fr","en")).toBeNull();
  });
});
