import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import classics from "./classics.json";
import provenance from "../../../scripts/sources/classics-provenance.json";
import { TEXT_TEMPLATES, buildBilingualText } from "./texts";
import { catalogueMetadata } from "./catalogueMetadata";

it("adds complete British and European short classics from verifiable snapshots", () => {
  expect(classics).toHaveLength(259);
  expect(new Set(classics.map((t) => t.id)).size).toBe(classics.length);
  for (const source of provenance.sources) {
    const bytes = readFileSync(
      new URL(`../../../${source.snapshot}`, import.meta.url),
    );
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(
      source.sha256,
    );
    expect(classics.filter((t) => t.author === source.author)).toHaveLength(
      source.included,
    );
    expect(source.included + source.excluded.length).toBe(source.sourceWorks);
  }
  for (const story of classics) {
    const words = story.translations.en.join(" ").split(/\s+/u).length;
    expect(words).toBeGreaterThan(10);
    expect(words).toBeLessThanOrEqual(3000);
    expect(story.translations.en.join(" ")).not.toMatch(
      /Project Gutenberg|\[\d+\]|<\/?(?:p|span|div)\b/i,
    );
    expect(story.source.license).toBe("Public domain");
    expect(story.translationCredits.en.url).toMatch(
      /^https:\/\/www.gutenberg.org\//,
    );
    const text = TEXT_TEMPLATES.find((t) => t.id === story.id)!;
    expect(catalogueMetadata(text).labels).toContain("Classics");
    expect(catalogueMetadata(text).origin?.sourceUrl).toBe(story.source.url);
    expect(buildBilingualText(text, "en", "zh")?.hasKnownTranslation).toBe(
      text.translations.zh?.length === text.translations.en?.length,
    );
  }
  const untranslated = TEXT_TEMPLATES.find(text => text.id === 'classic-grimm-briar-rose-e5c6ad57')!;
  expect(untranslated.translations.zh).toBeUndefined();
  expect(buildBilingualText(untranslated, 'en', 'zh')?.hasKnownTranslation).toBe(false);
});
it("keeps complete boundaries, named translators and edition dates honest", () => {
  const window = classics.find((t) => t.title === "The Open Window")!;
  expect(window.author).toBe("Saki");
  expect(window.translations.en[0]).toContain("Mr. Nuttel");
  expect(window.translations.en.at(-1)).toBe(
    "Romance at short notice was her speciality.",
  );
  expect(window.publication.editionYear).toBe(1914);
  expect(window.publication).not.toHaveProperty("firstPublished");
  expect(
    catalogueMetadata(TEXT_TEMPLATES.find((t) => t.id === window.id)!).labels,
  ).toContain("British classics");
  const giant = classics.find((t) => t.title === "The Selfish Giant")!;
  expect(giant.translations.en[0]).toContain("Every afternoon");
  expect(giant.translations.en.at(-1)).toContain("white blossoms");
  expect(giant.publication.editionYear).toBe(1910);
  expect(
    classics.find((t) => t.title === "The Jew Among Thorns"),
  ).toBeUndefined();
  expect(classics.find((t) => t.title === "What the Moon Saw")).toBeUndefined();
  expect(classics.some((t) => t.title === "First Evening")).toBe(false);
  expect(
    classics
      .filter((t) => t.author === "Brothers Grimm")
      .every((t) => t.translationCredits.en.translator === "Margaret Hunt"),
  ).toBe(true);
  expect(
    classics
      .filter((t) => t.author === "Hans Christian Andersen")
      .every(
        (t) =>
          t.translationCredits.en.translator === "H. W. Dulcken" &&
          t.publication.editionYear === 1866,
      ),
  ).toBe(true);
});

it("retains songs outside paragraph tags in their complete narrative order", () => {
  const story = classics.find(
    (t) => t.author === "Hans Christian Andersen" && t.title === "Something",
  )!;
  const text = story.translations.en.join(" ");
  const song = `"While I am young I'll wander, from place to place I'll roam, And everywhere build houses, until I come back home; And youth will give me courage, and my true love won't forget: Hurrah then for a workman's life! I'll be a master yet!"`;
  expect(text).toContain(song);
  expect(text.split(song)).toHaveLength(2);
  expect(text.indexOf("sang the journeyman's song:")).toBeLessThan(
    text.indexOf(song),
  );
  expect(text.indexOf(song)).toBeLessThan(
    text.indexOf("And he carried his idea into effect."),
  );
});
