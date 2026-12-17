export interface PassageLimits { maxWords: number; maxCharacters: number }
export const DEFAULT_PASSAGE_LIMITS: PassageLimits = { maxWords: 35, maxCharacters: 200 };
export function sanitizePassageLimits(limits: Partial<PassageLimits> = {}): PassageLimits {
  const valid = (value: unknown, fallback: number, min: number, max: number) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(min, Math.min(max, Math.floor(value))) : fallback;
  return { maxWords: valid(limits.maxWords, 35, 5, 100), maxCharacters: valid(limits.maxCharacters, 200, 40, 600) };
}
/** Count whitespace-delimited words, consistently in publisher and browser. CJK is bounded by characters. */
export const passageWordCount = (text: string) => text.trim().match(/\S+/gu)?.length ?? 0;
/** Characters are Unicode code points, including spaces/punctuation, never UTF-16 halves. */
export const passageCharacterCount = (text: string) => Array.from(text).length;
/** Preserve source content and punctuation, splitting only at boundaries. Whitespace at edges is trimmed. */
export function splitVoicedPassage(text: string, requested: PassageLimits = DEFAULT_PASSAGE_LIMITS): string[] {
  const limits = sanitizePassageLimits(requested);
  let remaining = Array.from(text.trim());
  const chunks: string[] = [];
  while (remaining.length) {
    let end = Math.min(remaining.length, limits.maxCharacters);
    const candidate = remaining.slice(0, end).join('');
    const words = [...candidate.matchAll(/\S+/gu)];
    if (words.length > limits.maxWords) {
      const offset = words[limits.maxWords].index!;
      end = Array.from(candidate.slice(0, offset)).length;
    }
    if (end < remaining.length) {
      const prefix = remaining.slice(0, end).join('');
      // Prefer a full sentence, then a clause. Avoid tiny fragments when a later break fits.
      const natural = [...prefix.matchAll(/[.!?。！？;；,，:：](?:[”’"')\]]*)\s*/gu)]
        .map(m => Array.from(prefix.slice(0, m.index! + m[0].length)).length)
        .filter(n => n >= end * 0.4);
      const spaces = [...prefix.matchAll(/\s+/gu)].map(m => Array.from(prefix.slice(0, m.index!)).length);
      end = natural.at(-1) ?? spaces.at(-1) ?? end;
    }
    // Keep combining marks and common joined emoji with their base when a hard cut is needed.
    // A pathological grapheme larger than the limit still obeys the code-point cap.
    let safeEnd = end;
    while (safeEnd > 0 && (/\p{M}/u.test(remaining[safeEnd] ?? '') || remaining[safeEnd] === '\u200d' || remaining[safeEnd - 1] === '\u200d')) safeEnd--;
    if (safeEnd > 0) end = safeEnd;
    const chunk = remaining.slice(0, end).join('').trim();
    if (chunk) chunks.push(chunk);
    remaining = Array.from(remaining.slice(Math.max(1, end)).join('').trimStart());
  }
  return chunks;
}
