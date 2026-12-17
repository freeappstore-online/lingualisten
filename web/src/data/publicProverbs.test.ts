import { expect, it } from "vitest";
import proverbs from "./publicProverbs.json";
import snapshot from "../../../scripts/sources/public-proverbs-pairs.json";
import { TEXT_TEMPLATES, buildBilingualText } from "./texts";

it("imports only two complete existing proverbs with exact Chinese pairs and attribution", () => {
  expect(proverbs).toHaveLength(2);
  const anthology = TEXT_TEMPLATES.find(
    (text) => text.id === "proverbs-wisdom",
  )!;
  for (const story of proverbs) {
    const pair = snapshot.pairs.find(
      (pair) =>
        `tatoeba-proverb-${pair.sourceId}-${pair.targetId}` === story.id,
    )!;
    expect(story.translations).toEqual({
      en: [pair.sourceText],
      zh: [pair.targetText],
    });
    expect(anthology.translations.en).toContain(pair.sourceText);
    expect(story.translationCredits.en.note).toContain(
      pair.sourceAttribution.author,
    );
    expect(story.translationCredits.zh.translator).toContain(
      pair.targetAttribution.author,
    );
    expect(story.translationCredits.zh.note).toContain("unreviewed");
    expect(story.translationCredits.zh.license).toBe("CC BY 2.0 FR");
    expect(
      buildBilingualText(
        TEXT_TEMPLATES.find((text) => text.id === story.id)!,
        "zh",
        "en",
      )?.hasKnownTranslation,
    ).toBe(true);
  }
  expect(anthology.translations.zh).toBeUndefined();
});
