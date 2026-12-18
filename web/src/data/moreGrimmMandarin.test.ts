import { expect, it } from 'vitest';
import { TEXT_TEMPLATES, buildBilingualText } from './texts';
import { DIRECT_MANDARIN } from './directMandarin';
import drafts from '../../../docs/MORE-GRIMM-PARAGRAPH-DRAFTS.json';
import { planPairedPassage } from '../reading/pairedPassages';

const ids = ['classic-grimm-sweet-porridge-ab48a5d3', 'classic-grimm-the-elves-d95fd5ce'] as const;
it('makes two complete Grimm stories available alongside Red-Cap for English–Mandarin study', () => {
  for (const id of [...ids, 'classic-grimm-little-red-cap-6fd57228']) {
    const text = TEXT_TEMPLATES.find(item => item.id === id)!;
    expect(text.category).toBe('story');
    for (const [learn, known] of [['en', 'zh'], ['zh', 'en']]) {
      const pair = buildBilingualText(text, learn, known)!;
      expect(pair.hasKnownTranslation).toBe(true);
      expect(pair.sentences).toHaveLength(text.translations.en!.length);
      expect(pair.sentences.every(sentence => !planPairedPassage(sentence).blocked)).toBe(true);
    }
  }
});
it('retains the complete exact English edition and all three Elves stories', () => {
  for (const id of ids) {
    const work = DIRECT_MANDARIN.works[id];
    expect(work.sourcePassages).toEqual(drafts.works[id].canonicalSourcePassages);
    expect(work.translations).toHaveLength(work.sourcePassages.length);
  }
  const elves = DIRECT_MANDARIN.works[ids[1]];
  expect(elves.sourcePassages).toHaveLength(41);
  expect(elves.translations[21]).toContain('第二则故事');
  expect(elves.translations[34]).toContain('第三则故事');
  expect(elves.translations[33]).toContain('七年');
  expect(elves.translations[40]).toContain('真正的孩子');
  expect(DIRECT_MANDARIN.works[ids[0]].translations.at(-1)).toContain('一路吃着粥');
});
