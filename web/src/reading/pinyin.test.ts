import { narrationBacklog } from "../narration/backlog";
import { expect, it } from "vitest";
import { TEXT_TEMPLATES } from "../data/texts";
import transcripts from "./pinyin.json";
import { transcribeMandarin } from "./transcribe";
import { splitVoicedPassage } from "./passageChunks";

it("ships a complete reproducible offline transcript for every Mandarin passage", () => {
  const passages = new Set(
    [...narrationBacklog(TEXT_TEMPLATES, "zh").map(clip => clip.text)].flatMap((text) => [text, ...splitVoicedPassage(text)]).map((text) =>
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

it("reads the reach complement as zháo in Fox and Crow without changing other 着 readings", () => {
  for (const text of [
    "她费了很大的劲，却还是够不着。为了排解心中的懊恼，她说道：",
    "她使尽各种办法去够葡萄，却只是白白累坏了自己，因为她够不着。",
    "到了跟前，他才难过地发现，罐里的水少得可怜，他根本够不着。",
  ]) {
    expect(transcribeMandarin(text)).toContain("gòu bù zháo");
    expect((transcripts as Record<string, string>)[text]).toContain("gòu bù zháo");
  }
  expect(transcribeMandarin("她看着他。")).toContain("kàn zhe");
  expect(transcribeMandarin("他站着。")).toContain("zhàn zhe");
  expect(transcribeMandarin("他着急了。")).toContain("zháo jí");
});

it("reads Rapunzel's complement 得 as neutral de without changing lexical dé", () => {
  const passage = "她立刻把菜拌成沙拉，吃得津津有味。";
  expect(transcribeMandarin(passage)).toContain("chī de jīn jīn yǒu wèi");
  expect((transcripts as Record<string, string>)[passage]).toBe(transcribeMandarin(passage));
  expect(transcribeMandarin("吃得津津有味")).toBe("chī de jīn jīn yǒu wèi");
  expect(transcribeMandarin("他回答：“唉，请您开恩，不要惩罚我，我是万不得已才决定这么做的。")).toContain("wàn bù dé yǐ");
  expect(transcribeMandarin("得到")).toBe("dé dào");
});
