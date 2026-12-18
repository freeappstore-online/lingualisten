export interface PassageLimits { maxWords: number; maxCharacters: number; splitAtSemicolons?: boolean }
export const DEFAULT_PASSAGE_LIMITS: PassageLimits = { maxWords: 35, maxCharacters: 200 };
export function sanitizePassageLimits(limits: Partial<PassageLimits> = {}): PassageLimits {
  const valid = (value: unknown, fallback: number, min: number, max: number) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(min, Math.min(max, Math.floor(value))) : fallback;
  return { maxWords: valid(limits.maxWords, 35, 5, 100), maxCharacters: valid(limits.maxCharacters, 200, 40, 600) };
}
/** Count whitespace-delimited words, consistently in publisher and browser. CJK characters are counted separately for soft preferences. */
export const passageWordCount = (text: string) => text.trim().match(/\S+/gu)?.length ?? 0;
/** Characters are Unicode code points, including spaces/punctuation, never UTF-16 halves. */
export const passageCharacterCount = (text: string) => Array.from(text).length;
/** Legacy size preferences are ignored: sentence integrity always wins. */
export function splitVoicedPassage(text: string, _requested?: PassageLimits): string[] {
  const source = text.trim();
  if (!source) return [];
  const Segmenter = (Intl as typeof Intl & { Segmenter?: new (locale: undefined, options: { granularity: 'sentence' }) => { segment: (value: string) => Iterable<{ segment: string }> } }).Segmenter;
  if (!Segmenter) return [source];
  const segments = [...new Segmenter(undefined, { granularity: 'sentence' }).segment(source)].map(part => part.segment);
  const parts: string[] = [];
  let current = '';
  const openQuote = (value: string) => (value.match(/“/gu)?.length ?? 0) > (value.match(/”/gu)?.length ?? 0) || (value.match(/"/gu)?.length ?? 0) % 2 === 1;
  for (const segment of segments) {
    const previous = current.trimEnd();
    // A quoted speech turn, attribution or name must not become an orphan.
    if (current && !openQuote(current) && !/\b(?:Mr|Mrs|Ms|Dr|Prof|St|Sr|Jr|vs|etc)\.$/iu.test(previous) && !/^\s*[\p{Ll}]/u.test(segment)) {
      parts.push(current.trim()); current = '';
    }
    current += segment;
  }
  if (current.trim()) parts.push(current.trim());
  if (!_requested?.splitAtSemicolons) return parts;
  const preferred = sanitizePassageLimits(_requested);
  return parts.flatMap(part => {
    if (passageWordCount(part) <= preferred.maxWords && passageCharacterCount(part) <= preferred.maxCharacters) return [part];
    // Semicolons mark complete clauses. Soft targets never license a word/comma cut.
    const clauses: string[] = []; let start = 0;
    for (const match of part.matchAll(/[;；](?:[”’"')\]]*)\s*/gu)) {
      const prefix=part.slice(0,match.index);
      if ((prefix.match(/\(/gu)?.length??0)>(prefix.match(/\)/gu)?.length??0)) continue;
      const end=match.index!+match[0].length;
      clauses.push(part.slice(start,end).trim());start=end;
    }
    if (part.slice(start).trim()) clauses.push(part.slice(start).trim());
    return clauses.length ? clauses : [part];
  });
}
