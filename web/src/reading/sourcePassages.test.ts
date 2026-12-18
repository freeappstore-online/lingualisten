import { expect, it } from 'vitest';
import { TEXT_TEMPLATES, buildBilingualText, type TextTemplate } from '../data/texts';
import { narrationBacklog } from '../narration/backlog';
import { planPairedPassage } from './pairedPassages';
import { sourceReadingPassages } from './sourcePassages';

it('keeps ordinary paragraph boundaries but retains interrupted speech and name continuations', () => {
  const units = ['First paragraph.', 'Second paragraph.', 'He said, “Well!', 'Not today.”', 'Mr.', 'Hampton left.'];
  expect(sourceReadingPassages(units, 'en', 'story')).toEqual([
    'First paragraph.', 'Second paragraph.', 'He said, “Well! Not today.”', 'Mr. Hampton left.',
  ]);
  expect(sourceReadingPassages(['Bonjour.', 'suite.'], 'fr', 'story')).toEqual(['Bonjour.', 'suite.']);
});

it('does not merge complete paragraphs because an archived quote is unbalanced', () => {
  const paragraphs = ['He said, “It is morning.', 'The traveler went away.', 'Another paragraph has a "different quote.', 'Finally he returned.'];
  expect(sourceReadingPassages(paragraphs, 'en', 'story')).toEqual(paragraphs);
  expect(sourceReadingPassages(['He answered:', '“Certainly.”', 'We left.'], 'en', 'story')).toEqual(['He answered: “Certainly.”', 'We left.']);
});

it('rejoins imported speech and attribution in real source readers without changing canonical bytes', () => {
  for (const [id, fragment] of [
    ['aesop-the-dog-in-the-manger-c69a9adb', 'said one of them'],
    ['classic-saki-laura-402ffbb1', 'asked Amanda.'],
  ]) {
    const template = TEXT_TEMPLATES.find(t => t.id === id)!;
    const original = JSON.stringify(template);
    const reader = buildBilingualText(template, 'en', 'zh')!;
    expect(reader.sentences.some(s => s.learn.startsWith(fragment))).toBe(false);
    expect(reader.sentences.some(s => s.learn.includes(fragment))).toBe(true);
    expect(reader.sentences.map(s => s.learn).join(' ')).toBe(template.translations.en!.join(' '));
    const jobs = narrationBacklog([template], 'en').map(job => job.text);
    for (const sentence of reader.sentences) {
      for (const part of planPairedPassage(sentence).parts) expect(jobs).toContain(part.learn);
    }
    expect(JSON.stringify(template)).toBe(original);
  }
});

it('preserves verse lines and existing bilingual correspondence', () => {
  const base: TextTemplate = { id: 'source-test', title: 'Test', author: 'Test', category: 'story',
    translations: { en: ['“Hello!”', 'said the boy.'] } };
  expect(buildBilingualText({ ...base, category: 'poem' }, 'en', 'zh')!.sentences.map(s => s.learn)).toEqual(base.translations.en);
  const paired = { ...base, translations: { ...base.translations, zh: ['“你好！”', '男孩说道。'] } };
  expect(buildBilingualText(paired, 'en', 'zh')!.sentences).toHaveLength(2);
  expect(buildBilingualText(paired, 'zh', 'en')!.sentences).toHaveLength(2);
});
