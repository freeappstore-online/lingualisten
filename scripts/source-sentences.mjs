/** Preserve an open quoted speech turn when repairing an edition's source units.
 * Opt in per reviewed edition: regrouping existing arrays invalidates translation
 * hashes and must never silently migrate all previously published sources.
 */
export function sourceSentences(content, preserveQuotedTurns = false) {
  const sentences = [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(content)]
    .map(({ segment }) => segment.trim()).filter(Boolean);
  if (!preserveQuotedTurns) return sentences;
  const parts = [];
  let current = '';
  for (const sentence of sentences) {
    current += (current ? ' ' : '') + sentence;
    const opens = current.match(/“/gu)?.length ?? 0;
    const closes = current.match(/”/gu)?.length ?? 0;
    if (opens <= closes) { parts.push(current); current = ''; }
  }
  if (current) parts.push(current);
  return parts;
}
