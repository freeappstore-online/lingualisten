import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { TEXT_TEMPLATES, buildBilingualText } from './texts';
import { DIRECT_MANDARIN } from './directMandarin';
import machine from './generatedMandarin.json';
import { planPairedPassage } from '../reading/pairedPassages';
const id = 'classic-grimm-little-red-cap-6fd57228';
it('preserves the complete Hunt edition while replacing corrupted Mandarin and imported fragments', () => {
  const work = DIRECT_MANDARIN.works[id];
  const text = TEXT_TEMPLATES.find(t => t.id === id)!;
  expect(work.sourcePassages).toHaveLength(33);
  expect(work.sourcePassages.join(' ')).toBe(machine.works[id].sourcePassages.join(' '));
  expect(createHash('sha256').update(JSON.stringify(work.sourcePassages)).digest('hex')).toBe(work.sourceSha256);
  expect(work.translations.join('')).not.toContain('哦!!!!!!!!');
  expect(work.translations.join('')).toContain('这样才能更好地吃掉你');
  expect(work.translations.at(-1)).toContain('另一只狼');
  expect(work.translations.at(-1)).toContain('淹死了');
  expect(text.translationCredits?.en?.translator).toBe('Margaret Hunt');
  for (const [learn,known] of [['en','zh'],['zh','en']]) {
    const paired = buildBilingualText(text,learn,known)!;
    const parts = paired.sentences.flatMap(s => planPairedPassage(s).parts);
    expect(parts).toHaveLength(54);
    expect(parts.every(p=>p.learn.trim()&&p.known.trim())).toBe(true);
    expect(parts.some(p=>/^[“"]Oh![”"]?$/u.test(p.learn))).toBe(false);
  }
});
