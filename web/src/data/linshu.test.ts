import machineArchive from './generatedMandarin.json';
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import texts from "./linshu.json";
import english from "./aesop.json";
import provenance from "../../../scripts/sources/linshu-provenance.json";
import { TEXT_TEMPLATES, buildBilingualText } from "./texts";
import { catalogueMetadata } from "./catalogueMetadata";

it("archives complete historical Chinese editions with pinned evidence and honest coverage", () => {
  expect(texts).toHaveLength(298);
  expect(new Set(texts.map((t) => t.id)).size).toBe(298);
  for (const source of provenance.snapshots) {
    const bytes = readFileSync(
      new URL(`../../../${source.path}`, import.meta.url),
    );
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(
      source.sha256,
    );
  }
  expect(provenance.sourceNarrativeUnits).toBe(
    texts.length + provenance.excluded.length,
  );
  expect(provenance.excluded).toHaveLength(1);
  expect(provenance.excluded[0].text).toContain("□");
  for (const entry of texts) {
    const text = entry as import("./texts").TextTemplate;
    expect(TEXT_TEMPLATES.some(t => t.id === entry.id)).toBe(false);
    expect(text.translations.en).toBeUndefined();
    expect(text.translations.zh!.join("")).not.toMatch(/[□�]/);
    expect(text.translationCredits?.zh.translator).toBe("林纾、严培南、严璩");
    expect(text.translationCredits?.zh.note).toContain(
      "Historical Classical Chinese",
    );
    expect(text.translationCredits?.zh.url).toContain("oldid=2516645");
    expect(catalogueMetadata(text).labels).toContain("Classical Chinese");
    expect(buildBilingualText(text, "zh", "en")?.hasKnownTranslation).toBe(
      false,
    );
    expect(
      buildBilingualText(text, "zh", "en")?.sentences.every(
        (s) => s.known === "",
      ),
    ).toBe(true);
  }
});
it("retains translator commentary as credited notes rather than fable audio or a false English pairing", () => {
  const first = texts[0];
  expect(first.translations.zh.join("")).toContain("有狮卧于丛莽");
  expect(first.translations.zh.join("")).not.toContain("畏庐曰");
  expect(first.translationCredits.zh.note).toContain("畏庐曰");
  expect(first.publication).not.toHaveProperty("firstPublished");
  expect(first.publication.editionLabel).toContain("preface dated 1902");
});
it("does not rewrite or repurpose existing English editions to create fictional aligned translations", () => {
  for (const original of english) {
    expect(
      TEXT_TEMPLATES.find((t) => t.id === original.id)?.translations.en,
    ).toEqual(original.translations.en);
  }
  const redcap = TEXT_TEMPLATES.find((t) => t.title === "Little Red-Cap")!;
  const original = machineArchive.works['classic-grimm-little-red-cap-6fd57228'];
  expect(createHash('sha256').update(JSON.stringify(original.sourcePassages)).digest('hex'))
    .toBe('89bff96b2ddb4e873e137c0fec48f71f6c6ccb5c93ea66058d03b82d91fbbb9c');
  expect(redcap.translations.en!.join(' ')).toBe(original.sourcePassages.join(' '));
});
