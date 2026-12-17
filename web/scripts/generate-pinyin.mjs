import { narrationBacklog } from "../src/narration/backlog.ts";
import { readFile, writeFile } from "node:fs/promises";
import { TEXT_TEMPLATES } from "../src/data/texts.ts";
import { transcribeMandarin } from "../src/reading/transcribe.ts";
import { ALIGNED_PASSAGES } from "../src/data/alignedPassages.ts";
import { splitVoicedPassage } from "../src/reading/passageChunks.ts";

const passages = [
  ...new Set(
    [...narrationBacklog(TEXT_TEMPLATES, "zh").map(clip => clip.text),
      ...Object.values(ALIGNED_PASSAGES.works).flatMap(work => Object.values(work.passages).flatMap(passage => passage.parts.map(part => part.target)))].flatMap((text) => [text, ...splitVoicedPassage(text)]).map((text) =>
      text.normalize("NFC").trim(),
    ),
  ),
].sort();
const content =
  JSON.stringify(
    Object.fromEntries(
      passages.map((text) => [text, transcribeMandarin(text)]),
    ),
    null,
    2,
  ) + "\n";
const file = new URL("../src/reading/pinyin.json", import.meta.url);
if (process.argv.includes("--check")) {
  if ((await readFile(file, "utf8")) !== content)
    throw new Error(
      "Pinyin transcripts are stale; run pnpm --filter @lingualisten/web generate:pinyin",
    );
} else {
  await writeFile(file, content);
}
console.log(
  `${passages.length} Mandarin pinyin transcripts ${process.argv.includes("--check") ? "verified" : "generated"}`,
);
