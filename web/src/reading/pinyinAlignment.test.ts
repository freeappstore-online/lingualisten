import { expect, it } from "vitest";
import transcripts from "./pinyin.json";
import { alignPinyin } from "./pinyinAlignment";
import { transcribeMandarin } from "./transcribe";

it("maps every bundled contextual transcript without dropping or shifting source characters", () => {
  for (const [text, transcript] of Object.entries(transcripts)) {
    const characters = alignPinyin(text, transcript);
    expect(characters, text).not.toBeNull();
    expect(characters!.map(character => character.text).join(""), text).toBe(text);
  }
});

it("retains contextual polyphones and maps punctuation, mixed script and Unicode offsets", () => {
  const text = "😀 银行行长喜欢音乐，够不着 A-2048。";
  const characters = alignPinyin(text, transcribeMandarin(text))!;
  expect(characters.filter(character => character.pinyin).map(character => character.pinyin)).toEqual([
    "yín", "háng", "háng", "zhǎng", "xǐ", "huan", "yīn", "yuè", "gòu", "bù", "zháo",
  ]);
  expect(characters[0]).toEqual({ text: "😀", pinyin: "", from: 0, to: 2 });
  expect(characters.filter(character => !/\p{Script=Han}/u.test(character.text)).every(character => !character.pinyin)).toBe(true);
  expect(characters.map(character => character.text).join("")).toBe(text);
});

it("refuses incomplete or mismatched transcripts rather than shifting annotations", () => {
  expect(alignPinyin("她回答。", "tā huí 。")).toBeNull();
  expect(alignPinyin("她回答。", "tā huí dá ，")).toBeNull();
  expect(alignPinyin("她。", "tā 。 huí")).toBeNull();
});

it("puts neutral de under Rapunzel's complement 得 and retains dé in 万不得已", () => {
  for (const [text, expected] of [
    ["她立刻把菜拌成沙拉，吃得津津有味。", "de"],
    ["他回答：“唉，请您开恩，不要惩罚我，我是万不得已才决定这么做的。", "dé"],
  ]) {
    const characters = alignPinyin(text, transcribeMandarin(text))!;
    expect(characters.find(character => character.text === "得")?.pinyin).toBe(expected);
  }
});
