import { createHash } from 'node:crypto';

// Reviewed contiguous joins for this batch only. Keep exact source wording and
// true paragraph drafts; attach importer fragments/quote introductions to their
// spoken context instead of publishing isolated interjections or attributions.
const repairs = {
  'classic-famous-lang-8eadb1dc': {
    sourceSha256: 'c6496ad605483ad25f50f04fd8d4ef908e397ebb4733d66098fb6dcfb01876a3',
    joins: [[2, 3], [5, 6], [9, 10], [11, 12], [15, 16], [20, 21], [32, 33], [35, 36]],
  },
  'classic-grimm-rapunzel-07a1c29f': {
    sourceSha256: '02241535610ce2f4ebc2f367d40a653a42996af115912574934ae7c2b4998ac4',
    joins: [[39, 40, 41], [46, 47, 48]],
  },
  'classic-grimm-rumpelstiltskin-90ebf599': {
    sourceSha256: '638c7f6766783ddd77df773ee69480bf12e18fb312182e1055916a5368e711ef',
    joins: [[7, 8], [23, 24], [35, 36], [37, 38, 39], [41, 42], [47, 48, 49]],
  },
};
export function sourceListeningGroups(id, passages) {
  const repair = repairs[id];
  if (!repair) return passages;
  const hash = createHash('sha256').update(JSON.stringify(passages)).digest('hex');
  if (hash !== repair.sourceSha256) throw new Error(`Review source listening joins after edition drift: ${id}`);
  const joins = new Map(repair.joins.map(indices => [indices[0], indices.length]));
  const grouped = [];
  for (let i = 0; i < passages.length;) {
    const count = joins.get(i) ?? 1;
    grouped.push(passages.slice(i, i + count).join(' '));
    i += count;
  }
  if (grouped.join(' ') !== passages.join(' ')) throw new Error(`Source listening joins changed wording: ${id}`);
  return grouped;
}
