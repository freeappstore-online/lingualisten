import { useMemo, type CSSProperties } from "react";
import type { WordRange } from "../narration/wordTimings";
import { alignPinyin } from "../reading/pinyinAlignment";
import { SpokenText } from "./SpokenText";

export function PinyinText({ text, transcript, size, word }: {
  text: string;
  transcript: string;
  size: number;
  word: WordRange | null;
}) {
  const characters = useMemo(() => alignPinyin(text, transcript), [text, transcript]);
  if (!characters) return <SpokenText text={text} language="zh" word={word} />;
  return <span lang="zh" className="pinyin-text" style={{ "--pinyin-size": `${size / 16}rem` } as CSSProperties}>
    {characters.map(character => {
      const highlighted = word && character.from < word.to && character.to > word.from;
      const base = <span data-hanzi>{character.text}</span>;
      return <span className={`pinyin-character${character.pinyin ? " pinyin-annotated" : ""}`} key={character.from}>
        {highlighted ? <mark data-spoken-word className="rounded-sm bg-paper text-ink underline decoration-accent decoration-2 underline-offset-4">{base}</mark> : base}
        {character.pinyin && <span lang="zh-Latn-pinyin" className="pinyin-syllable" aria-hidden="true">{character.pinyin}</span>}
      </span>;
    })}
  </span>;
}
