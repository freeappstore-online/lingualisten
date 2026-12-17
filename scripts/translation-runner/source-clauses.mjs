/** Canonical source boundaries only. No target-side slicing or correspondence guess. */
export function sourceClauses(text) {
  const units = [];
  let start = 0;
  for (const match of text.matchAll(/[.!?;,:](?:[”’"')\]]*)\s+/gu)) {
    const end = match.index + match[0].length;
    units.push(text.slice(start, end).trim());
    start = end;
  }
  if (text.slice(start).trim()) units.push(text.slice(start).trim());
  // Reject normalization surprises rather than silently dropping source bytes.
  return units.join(' ') === text ? units : [text];
}
