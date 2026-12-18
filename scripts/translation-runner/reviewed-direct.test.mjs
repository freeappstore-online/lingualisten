import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { reviewedDirectMatches } from './reviewed-direct.mjs';
const hash = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const text = { translations: { en: ['A complete source.'], zh: ['完整的译文。'] } };
const record = { sourcePassages: text.translations.en, sourceSha256: hash(text.translations.en), targetSha256: hash(text.translations.zh), provenance: { reviewStatus: 'Separately model-reviewed; not human-verified.' } };
test('retains an exact reviewed replacement independently of historical passage grouping', () => assert.equal(reviewedDirectMatches(text, record), true));
test('refuses a draft, source drift, missing target or altered translation', () => {
  assert.equal(reviewedDirectMatches(text, {...record, provenance: {reviewStatus:'draft'}}), false);
  for (const translations of [{en:['Changed.'],zh:text.translations.zh},{en:text.translations.en},{en:text.translations.en,zh:['Changed.']}]) assert.equal(reviewedDirectMatches({translations},record),false);
});
