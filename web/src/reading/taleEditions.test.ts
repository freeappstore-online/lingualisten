import { expect, it } from "vitest";
import { relatedTaleEditions } from "./taleEditions";
import { buildBilingualText } from "../data/texts";
it("links the two Snow White editions without inventing aligned passages", () => {
  const editions = relatedTaleEditions("classic-grimm-shixie-snow-white");
  expect(editions.map((entry) => entry.id)).toEqual(["classic-grimm-shixie-snow-white", "classic-famous-grimm-snow-white"]);
  for (const edition of editions) {
    const language = Object.keys(edition.translations)[0];
    expect(buildBilingualText(edition, language, language === "en" ? "zh" : "en")?.hasKnownTranslation).toBe(false);
  }
  expect(relatedTaleEditions("classic-grimm-snow-white-and-rose-red-9978ad69")).toEqual([]);
  expect(relatedTaleEditions("unrecorded")).toEqual([]);
});
it("uses explicit source-edition groups for related retellings", () => {
  expect(relatedTaleEditions("classic-grimm-briar-rose-e5c6ad57")).toHaveLength(3);
  const red = relatedTaleEditions("classic-grimm-little-red-cap-6fd57228");
  expect(red).toHaveLength(3);
  expect(red[0].translations.en).toBeDefined();
  expect(red[0].translations.zh).toBeDefined();
  expect(red.some(edition => edition.translations.ru)).toBe(true);
});
