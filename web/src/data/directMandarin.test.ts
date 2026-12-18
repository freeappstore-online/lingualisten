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
    const bilingual = buildBilingualText(TEXT_TEMPLATES.find(text => text.id === id)!, 'zh', 'en')!;
    for (const sentence of bilingual.sentences) {
      for (const part of planPairedPassage(sentence).parts) {
        expect(clips.some(clip => clip.text === part.learn)).toBe(true);
      }
    }
  }
});

it('maps paragraph-first editions without cutting dialogue or forcing equal sentence counts', () => {
  const dog = DIRECT_MANDARIN.works['aesop-the-dog-and-the-shadow-e24a05de'];
  const wolf = DIRECT_MANDARIN.works['aesop-the-wolf-and-the-lamb-e7abcebc'];
  const crow = DIRECT_MANDARIN.works['aesop-the-crow-and-the-pitcher-705cabc5'];
  for (const work of [dog, wolf, crow]) {
    expect(work.provenance.reviewStatus).toContain('Separately model-reviewed');
    for (const entry of Object.values(work.passages)) {
      expect(entry.provenance.alignmentGranularity).toBe('sentence-groups-v1');
      expect(entry.parts).toEqual([{ source: entry.sourceText, target: entry.targetText }]);
    }
  }
  expect(dog.sourcePassages[0].match(/\.(?=\s|$)/gu)).toHaveLength(1);
  expect(dog.translations[0].match(/。/gu)).toHaveLength(2);
  expect(wolf.sourcePassages).toHaveLength(9);
  expect(wolf.sourcePassages[7]).toContain('“Well! I won’t remain supperless');
  expect(wolf.translations[7]).toContain('“好吧！就算');
  expect(crow.translations[3]).toContain('尽可能多地搬来石子');
});
