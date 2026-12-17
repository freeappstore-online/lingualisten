import { narrationBacklog } from "../narration/backlog";
import { expect, it } from "vitest";
import { TEXT_TEMPLATES } from "../data/texts";
import { ALIGNED_PASSAGES } from "../data/alignedPassages";
import transcripts from "./pinyin.json";
import { transcribeMandarin } from "./transcribe";
import { splitVoicedPassage } from "./passageChunks";

it("ships a complete reproducible offline transcript for every Mandarin passage", () => {
  const passages = new Set(
    [...narrationBacklog(TEXT_TEMPLATES, "zh").map(clip => clip.text),
      ...Object.values(ALIGNED_PASSAGES.works).flatMap(work => Object.values(work.passages).flatMap(passage => passage.parts.map(part => part.target)))].flatMap((text) => [text, ...splitVoicedPassage(text)]).map((text) =>
      text.normalize("NFC").trim(),
    ),
  );
  expect(Object.keys(transcripts).sort()).toEqual([...passages].sort());
  for (const text of passages) {
    expect((transcripts as Record<string, string>)[text]).toBe(
      transcribeMandarin(text),
    );
  }
});

it("uses tone marks and context-sensitive polyphonic readings, preserving other text", () => {
  const text = transcribeMandarin("银行行长喜欢音乐，今天很快乐。 A-2048");
  expect(text).toContain("yín háng háng zhǎng");
  expect(text).toContain("yīn yuè");
  expect(text).toContain("kuài lè");
  expect(text).toContain("A-2048");
});
