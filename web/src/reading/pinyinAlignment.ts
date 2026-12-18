export interface PinyinCharacter {
  text: string;
  pinyin: string;
  from: number;
  to: number;
}

/** Align an existing contextual transcript, never pronounce Hanzi in isolation.
 * Literal punctuation/Latin text must match too, so malformed transcripts cannot
 * silently shift every subsequent annotation onto the wrong character.
 */
export function alignPinyin(text: string, transcript: string): PinyinCharacter[] | null {
  const result: PinyinCharacter[] = [];
  let remaining = transcript.trimStart();
  let offset = 0;
  for (const character of text) {
    const from = offset;
    offset += character.length;
    remaining = remaining.trimStart();
    let pronunciation = "";
    if (/\p{Script=Han}/u.test(character) && !remaining.startsWith(character)) {
      const syllable = /^[a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜêńňǹḿ]+/iu.exec(remaining)?.[0];
      if (!syllable) return null;
      pronunciation = syllable;
      remaining = remaining.slice(syllable.length);
    } else if (!/\s/u.test(character)) {
      if (!remaining.startsWith(character)) return null;
      remaining = remaining.slice(character.length);
    }
    result.push({ text: character, pinyin: pronunciation, from, to: offset });
  }
  return remaining.trim() ? null : result;
}
