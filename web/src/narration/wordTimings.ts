export interface WordTiming { from: number; to: number; start: number; end: number }
export interface WordRange { from: number; to: number }
/** Optional version-bound metadata. Missing/invalid timing never invents a word. */
export function validWordTimings(value: unknown, text: string): WordTiming[] {
  if (!Array.isArray(value)) return [];
  const boundary = (at: number) => !(at > 0 && at < text.length && /[\uDC00-\uDFFF]/.test(text[at]) && /[\uD800-\uDBFF]/.test(text[at - 1]));
  let charEnd = 0, timeEnd = 0;
  for (const word of value) {
    if (!word || !Number.isInteger(word.from) || !Number.isInteger(word.to) || word.from < charEnd || word.to <= word.from || word.to > text.length || !boundary(word.from) || !boundary(word.to) || !Number.isFinite(word.start) || !Number.isFinite(word.end) || word.start < timeEnd || word.end <= word.start || !/[\p{L}\p{N}]/u.test(text.slice(word.from, word.to))) return [];
    charEnd = word.to; timeEnd = word.end;
  }
  return value;
}
export function wordAt(words: WordTiming[] | undefined, seconds: number): WordRange | null {
  const word = words?.find(word => seconds >= word.start && seconds < word.end);
  return word ? { from: word.from, to: word.to } : null;
}
export function boundaryWord(text: string, language: string, index: number): WordRange | null {
  if (!Number.isInteger(index) || index < 0 || index >= text.length) return null;
  const Segmenter = (Intl as unknown as { Segmenter?: new (language: string, options: {granularity: string}) => {segment(text: string): Iterable<{index: number; segment: string; isWordLike: boolean}>} }).Segmenter;
  if (!Segmenter) return null;
  for (const part of new Segmenter(language, { granularity: 'word' }).segment(text))
    if (part.isWordLike && index >= part.index && index < part.index + part.segment.length) return { from: part.index, to: part.index + part.segment.length };
  return null;
}
