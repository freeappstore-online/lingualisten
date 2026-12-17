import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { DIRECT_MANDARIN, applyDirectMandarin } from './directMandarin';
import { TEXT_TEMPLATES, buildBilingualText } from './texts';
import { planPairedPassage } from '../reading/pairedPassages';
import { narrationBacklog } from '../narration/backlog';
const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

it('publishes exact reviewed editions with complete matching default-size playback in either direction', () => {
  for (const [id, work] of Object.entries(DIRECT_MANDARIN.works)) {
    const text = TEXT_TEMPLATES.find(text => text.id === id)!;
    expect(text.translations.zh).toEqual(work.translations);
    expect(hash(text.translations.en)).toBe(work.sourceSha256);
    expect(hash(text.translations.zh)).toBe(work.targetSha256);
    expect(text.translationCredits?.zh.translator).toBe('GPT-6 / OpenAI assistant');
    expect(text.translationCredits?.zh.note).toContain('No FAS shared version ID or human verification');
    expect(work.provenance.humanReviewed).toBe(false);
    for (const [learn, known] of [['en', 'zh'], ['zh', 'en']]) {
      const paired = buildBilingualText(text, learn, known)!;
      expect(paired.hasKnownTranslation).toBe(true);
      for (const sentence of paired.sentences) {
        expect(sentence.alignedParts?.length).toBeGreaterThan(0);
        expect(planPairedPassage(sentence).blocked).toBe(false);
      }
    }
  }
});
it('rejects incomplete translations, broken mappings and drift in neighbouring source context', () => {
  const [id, work] = Object.entries(DIRECT_MANDARIN.works)[0];
  const text = TEXT_TEMPLATES.find(text => text.id === id)!;
  const changed = { ...text, translations: { ...text.translations, en: text.translations.en!.map((s, i) => i ? s : s + '!') } };
  expect(applyDirectMandarin(changed)).toBe(changed);
  for (const mutate of [
    (record: typeof work) => record.translations.pop(),
    (record: typeof work) => { record.passages[0].parts[0].target = '不匹配。'; },
  ]) {
    const records = structuredClone(DIRECT_MANDARIN);
    mutate(records.works[id]);
    expect(applyDirectMandarin(text, records)).toBe(text);
  }
});
it('registers the actual direct rendition for narration rather than its superseded model wording', () => {
  for (const [id, work] of Object.entries(DIRECT_MANDARIN.works)) {
    const clips = narrationBacklog(TEXT_TEMPLATES.filter(text => text.id === id), 'zh');
    for (const target of work.translations) expect(clips.some(clip => clip.text === target)).toBe(true);
  }
});
