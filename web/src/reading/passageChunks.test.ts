import { expect, it } from 'vitest';
import { TEXT_TEMPLATES } from '../data/texts';
import { splitVoicedPassage, passageWordCount, passageCharacterCount, sanitizePassageLimits } from './passageChunks';
const compact = (text: string) => text.replace(/\s/gu, '');
it('breaks the reported dictionary passage at natural boundaries without dropping text', () => {
  const text = TEXT_TEMPLATES.flatMap(t => t.translations.en ?? []).find(t => t.startsWith('At last the turn came for that brother who knew the dictionary'))!;
  expect(text).toBeTruthy();
  const chunks = splitVoicedPassage(text);
  expect(chunks.length).toBeGreaterThan(2);
  expect(compact(chunks.join(''))).toBe(compact(text));
  expect(chunks.every(c => passageWordCount(c) <= 35 && passageCharacterCount(c) <= 200)).toBe(true);
  expect(chunks[0]).toContain('dictionary');
});
it('bounds Chinese, Cyrillic, punctuation-free text and supplementary Unicode without losing characters', () => {
  for (const text of ['漢語是一種語言。'.repeat(80), 'Русский длинный текст; '.repeat(80), 'abcdefghij'.repeat(100), '😀'.repeat(101), 'e\u0301'.repeat(101), '👩‍👩‍👧‍👦'.repeat(25), 'one two three four five six seven eight nine ten '.repeat(20)]) {
    const chunks = splitVoicedPassage(text, {maxWords:5,maxCharacters:40});
    expect(chunks.every(c => passageWordCount(c) <= 5 && passageCharacterCount(c) <= 40)).toBe(true);
    expect(compact(chunks.join(''))).toBe(compact(text));
    expect(chunks.every(c => !/[\uD800-\uDBFF]$|^[\uDC00-\uDFFF]/u.test(c))).toBe(true);
  }
});
it('keeps short clip inputs identical and rejects invalid preference values', () => {
  expect(splitVoicedPassage('Hello, world.')).toEqual(['Hello, world.']);
  expect(splitVoicedPassage('   ')).toEqual([]);
  expect(sanitizePassageLimits({maxWords:NaN,maxCharacters:Infinity})).toEqual({maxWords:35,maxCharacters:200});
  expect(sanitizePassageLimits({maxWords:1,maxCharacters:900})).toEqual({maxWords:5,maxCharacters:600});
});
