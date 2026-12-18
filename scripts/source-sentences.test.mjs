import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { sourceSentences } from './source-sentences.mjs';

test('repairs the Wolf speech continuation without losing or rewriting words', () => {
  const text = 'Upon which the Wolf seized him and ate him up, saying, “Well! I won’t remain supperless, even though you refute every one of my imputations.”';
  assert.equal(sourceSentences(text).length, 2);
  assert.deepEqual(sourceSentences(text, true), [text]);
});
test('preserves multiple complete speech sentences and subsequent narration', () => {
  assert.deepEqual(sourceSentences('He said, “First! Then second.” He left.', true), ['He said, “First! Then second.”', 'He left.']);
});
test('repair retains Wolf source content and stable content-hash identity', async () => {
  const stories = JSON.parse(await readFile(new URL('../web/src/data/aesop.json', import.meta.url), 'utf8'));
  const wolf = stories.find(story => story.id === 'aesop-the-wolf-and-the-lamb-e7abcebc');
  const text = wolf.translations.en.join(' ');
  const repaired = sourceSentences(text, true);
  assert.equal(repaired.join(' '), text);
  assert.equal(repaired.length, 9);
  assert.match(repaired[7], /“Well! I won’t remain supperless/u);
});
