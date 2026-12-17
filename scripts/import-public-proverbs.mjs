// Reproduce two complete, attributed bilingual proverbs from the pinned public library response.
import { readFile, writeFile } from "node:fs/promises";
const snapshot = JSON.parse(
  await readFile(
    new URL("./sources/public-proverbs-pairs.json", import.meta.url),
    "utf8",
  ),
);
const licenseUrl = "https://creativecommons.org/licenses/by/2.0/fr/";
const stories = snapshot.pairs.map((pair) => {
  if (
    pair.sourceLang !== "eng" ||
    pair.targetLang !== "cmn" ||
    pair.targetScript !== "Hans"
  )
    throw new Error("Unexpected translation direction");
  for (const side of [pair.sourceAttribution, pair.targetAttribution]) {
    if (
      side.license !== "CC BY 2.0 FR" ||
      !side.author ||
      !side.url.startsWith("https://tatoeba.org/")
    )
      throw new Error("Missing reusable text attribution");
  }
  const note = `Direct Tatoeba translation link, reused through the FAS public translation library. FAS review status: ${pair.review}; no additional human review is claimed. Contributor names are recorded sentence owners, not asserted original authors of the traditional proverb. No source audio is imported.`;
  return {
    id: `tatoeba-proverb-${pair.sourceId}-${pair.targetId}`,
    title: pair.sourceText,
    author: "Traditional",
    category: "proverb",
    translations: { en: [pair.sourceText], zh: [pair.targetText] },
    translationCredits: {
      en: {
        title: pair.sourceText,
        author: "Traditional proverb",
        url: pair.sourceUrl,
        license: pair.sourceAttribution.license,
        licenseUrl,
        note: `${note} English sentence contributor: ${pair.sourceAttribution.author}.`,
      },
      zh: {
        title: pair.targetText,
        author: "Traditional proverb",
        translator: `Tatoeba contributor ${pair.targetAttribution.author}`,
        url: pair.targetUrl,
        license: pair.targetAttribution.license,
        licenseUrl,
        note,
      },
    },
    source: {
      name: "Tatoeba direct translation pair · FAS public translation library",
      url: pair.targetUrl,
      license: "CC BY 2.0 FR",
      licenseUrl,
      note: "A complete individual proverb, also present in the original starter anthology. That anthology and its audio keys are unchanged; only these two standalone proverbs have imported Chinese translations.",
    },
  };
});
await writeFile(
  new URL("../web/src/data/publicProverbs.json", import.meta.url),
  JSON.stringify(stories, null, 2) + "\n",
);
console.log(
  `${stories.length} complete bilingual proverbs imported with separate attribution.`,
);
