#!/usr/bin/env node
// Rebuild the short-fable catalogue from the pinned, public-domain source snapshot.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { sourceSentences } from './source-sentences.mjs';

const root = new URL('../', import.meta.url);
const snapshot = new URL('scripts/sources/aesop-pg21.txt', root);
const sourceUrl = 'https://www.gutenberg.org/ebooks/21';
const bytes = await readFile(snapshot);
const sha256 = createHash('sha256').update(bytes).digest('hex');
const text = bytes.toString('utf8').replace(/\r\n/g, '\n');
const contents = text.split('\nCONTENTS\n')[1]?.split('\nPREFACE\n')[0];
const body = text.split('\nAESOP’S FABLES\n')[1]?.split('\nFOOTNOTES\n')[0];
if (!contents || !body) throw new Error('Source structure changed: review the snapshot.');
const titles = contents.split('\n').map((line) => line.trim()).filter(Boolean).slice(3, -2);
if (titles.length !== 313) throw new Error(`Expected 313 fables, found ${titles.length}.`);

let cursor = 0;
const headings = titles.map((title) => {
  const start = body.indexOf(`\n${title}\n`, cursor);
  if (start < 0) throw new Error(`Missing source heading: ${title}`);
  cursor = start + title.length + 2;
  return { title, start, contentStart: cursor };
});
const excluded = {
  'The Æthiop': 'An obsolete racial stereotype; omitted from this learning selection.',
  'The Hare and the Tortoise': 'The same fable is already in the bilingual starter collection.',
};
// Reviewed source-unit repairs only. A blanket regroup would invalidate the
// exact-source hashes of already reviewed translations (including Town Mouse).
const segmentationRepairs = {
  'the wolf and the lamb': 'Keep the final open quoted speech turn together after “Well!”. Wording and story ID unchanged.',
};
const seen = new Set();
const stories = headings.flatMap(({ title, contentStart }, i) => {
  if (excluded[title]) return [];
  const content = body.slice(contentStart, headings[i + 1]?.start ?? body.length)
    .replace(/\[\d+\]/g, '').replace(/_/g, '').replace(/\s+/g, ' ').trim();
  const words = content.split(/\s+/).length;
  if (words < 10 || words > 1000) throw new Error(`Unexpected fable length: ${title} (${words} words).`);
  const digest = createHash('sha256').update(content).digest('hex');
  if (seen.has(digest)) return [];
  seen.add(digest);
  const slug = title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return [{
    id: `aesop-${slug}-${digest.slice(0, 8)}`,
    title,
    author: 'Aesop · translated by George Fyler Townsend',
    category: 'fable',
    translations: { en: sourceSentences(content, !!segmentationRepairs[title.toLowerCase()]) },
    source: {
      name: 'Aesop’s Fables · George Fyler Townsend translation',
      url: sourceUrl,
      license: 'Public domain',
      licenseUrl: 'https://www.gutenberg.org/policy/license.html',
      note: 'Complete individual fable from a nineteenth-century translation, not a book chapter. Paragraph spacing and footnote markers removed; wording retained. Digitization: David Widger / Project Gutenberg.',
    },
  }];
});
await writeFile(new URL('web/src/data/aesop.json', root), JSON.stringify(stories, null, 2) + '\n');
await writeFile(new URL('scripts/sources/aesop-provenance.json', root), JSON.stringify({
  source: sourceUrl,
  download: 'https://www.gutenberg.org/cache/epub/21/pg21.txt',
  snapshot: fileURLToPath(snapshot).split('/').slice(-3).join('/'),
  sha256,
  translator: 'George Fyler Townsend (1814–1900)',
  digitizer: 'David Widger',
  sourceFables: titles.length,
  importedFables: stories.length,
  excluded,
  segmentationRepairs,
  transformations: 'Strip source front/back matter and footnote markers; normalize whitespace; split English sentences with Intl.Segmenter, preserving open quoted speech turns for the explicitly reviewed segmentation repairs. Each item is a complete fable.',
}, null, 2) + '\n');
console.log(`Imported ${stories.length} complete short fables (${sha256}).`);
