/** Join import-created prose fragments without rewriting the source edition.
 * Existing paragraph boundaries otherwise remain intact. Paired translations
 * must be handled separately: punctuation cannot establish their correspondence.
 */
export function sourceReadingPassages(passages: readonly string[], language: string, category: string): string[] {
  if (language !== 'en' || category === 'poem') return [...passages];
  const groups: string[] = [];
  // A quote count alone is unsafe: archived editions contain mixed/unbalanced
  // quotation conventions. Only an unfinished quoted interjection is joined
  // across an uppercase boundary; full quoted sentences remain separate.
  const danglingInterjection = (text: string) =>
    /[“"](?:Well|Alas|Oh|Ah|Ha|Hey|Hush|Why|What|Help|Stop|Wolf|Indeed)[!?…]+$/iu.test(text.trimEnd());
  for (const passage of passages) {
    const previous = groups.at(-1);
    const continues = previous && (
      danglingInterjection(previous) || /^\p{Ll}/u.test(passage.trimStart()) ||
      /[:;—–]$/u.test(previous.trimEnd()) ||
      /\b(?:Mr|Mrs|Ms|Dr|Prof|St|Sr|Jr|vs|etc)\.$/iu.test(previous.trimEnd())
    );
    if (continues) groups[groups.length - 1] = `${previous} ${passage}`;
    else groups.push(passage);
  }
  return groups;
}
