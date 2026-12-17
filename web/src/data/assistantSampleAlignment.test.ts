import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import sample from '../../../scripts/sources/assistant-sample-fox-grapes.json';
import { ALIGNED_PASSAGES, applyMandarinPassageCorrections, matchesAlignedSource } from './alignedPassages';
import { buildBilingualText, TEXT_TEMPLATES } from './texts';
import { planPairedPassage } from '../reading/pairedPassages';
import { passageCharacterCount, passageWordCount } from '../reading/passageChunks';

const work = TEXT_TEMPLATES.find(text => text.id === sample.workId)!;
const records = ALIGNED_PASSAGES.works[sample.workId];
const hash = (text: string) => createHash('sha256').update(text).digest('hex');

it('resegments only the existing sample while retaining its source identity and translation provenance', () => {
  expect(work.translations.en).toEqual(sample.sourcePassages);
  expect(work.translations.zh).toEqual(sample.translations);
  expect(hash(JSON.stringify(work.translations.en))).toBe(sample.sourceSha256);
  expect(records.sourceSha256).toBe(sample.sourceSha256);
  expect(matchesAlignedSource(sample.workId, work.translations.en)).toBe(true);
  expect(applyMandarinPassageCorrections(work)).toBe(work);
  expect(sample.provenance.humanReviewed).toBe(false);
  for (const entry of Object.values(records.passages)) {
    expect(entry.parts.map(part => part.source).join(' ')).toBe(entry.sourceText);
    expect(entry.parts.map(part => part.target).join('')).toBe(entry.targetText);
    expect(hash(entry.sourceText)).toBe(entry.provenance.sourceSha256);
    expect(hash(entry.targetText)).toBe(entry.provenance.targetSha256);
    expect(entry.provenance.origin).toBe('assistant-sample-alignment');
  }
});

it('plays bounded corresponding sample meanings in either learning direction without changing the quote', () => {
  for (const [learn, known] of [['en', 'zh'], ['zh', 'en']]) {
    const bilingual = buildBilingualText(work, learn, known)!;
    expect(bilingual.sentences.map(sentence => sentence.alignedParts?.length ?? 1)).toEqual([3, 2, 1]);
    for (const [maxWords, expectedCount] of [[13, 5], [10, 6]]) {
      const plans = bilingual.sentences.map(sentence => planPairedPassage(sentence, { maxWords, maxCharacters: 100 }));
      expect(plans.every(plan => !plan.blocked)).toBe(true);
      const parts = plans.flatMap(plan => plan.parts);
      expect(parts).toHaveLength(expectedCount);
      expect(parts.every(part => [part.learn, part.known].every(text => passageWordCount(text) <= maxWords && passageCharacterCount(text) <= 100))).toBe(true);
      expect(parts.at(-1)).toEqual({ learn: sample[learn === 'en' ? 'sourcePassages' : 'translations'][2], known: sample[known === 'en' ? 'sourcePassages' : 'translations'][2] });
    }
  }
});

it('does not attach sample clause pairs after neighbouring source context changes', () => {
  const changed = { ...work, translations: { ...work.translations, en: work.translations.en!.map((text, index) => index === 2 ? 'Changed ending.' : text) } };
  expect(buildBilingualText(changed, 'en', 'zh')!.sentences[0].alignedParts).toBeUndefined();
});
