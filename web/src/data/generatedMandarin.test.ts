import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { applyGeneratedMandarin, type GeneratedMandarinOverlay } from './generatedMandarin';
import overlay from './generatedMandarin.json';
import { TEXT_TEMPLATES, type TextTemplate } from './texts';

const text: TextTemplate = { id: 'story', title: 'A story', author: 'Author', category: 'story', translations: { en: ['First.', 'Last.'] } };
const record = { sourceSha256: 'hash', sourcePassages: ['First.', 'Last.'], translations: ['第一。', '最后。'],
  versions: [{ id: 'model:one', contentHash: 'one', runUrl: 'https://github.com/freeappstore-online/lingualisten/actions/runs/1' }, { id: 'model:two', contentHash: 'two', runUrl: 'https://github.com/freeappstore-online/lingualisten/actions/runs/1' }], profileId: 'opus-mt' };
describe('exact-edition generated Mandarin overlays', () => {
  it('publishes a complete aligned machine translation and preserves English identity', () => {
    const out = applyGeneratedMandarin(text, { version: 1, works: { story: record } });
    expect(out.translations.zh).toEqual(record.translations);
    expect(out.translations.en).toBe(text.translations.en);
    expect(out.id).toBe(text.id);
    expect(out.translationCredits?.zh.translator).toContain('machine-generated');
    expect(out.translationCredits?.zh.note).toContain('without human review');
  });
  it('excludes partial, mismatched or empty results instead of inventing bilingual coverage', () => {
    for (const change of [{ sourcePassages: ['Other.', 'Last.'] }, { translations: ['Only one.'] }, { translations: ['第一。', ''] }, { versions: [] }]) {
      expect(applyGeneratedMandarin(text, { version: 1, works: { story: { ...record, ...change } } })).toBe(text);
    }
  });
  it('does not replace an already attributed Chinese translation', () => {
    const existing = { ...text, translations: { ...text.translations, zh: ['原文。', '末尾。'] } };
    expect(applyGeneratedMandarin(existing, { version: 1, works: { story: record } })).toBe(existing);
  });
  it('retains archived source fingerprints and shared versions through reviewed source regrouping', () => {
    for (const [id, work] of Object.entries((overlay as GeneratedMandarinOverlay).works)) {
      const source = TEXT_TEMPLATES.find(text => text.id === id)!;
      expect(source).toBeDefined();
      expect(createHash('sha256').update(JSON.stringify(work.sourcePassages)).digest('hex')).toBe(work.sourceSha256);
      expect(source.translations.en!.join(' ')).toBe(work.sourcePassages.join(' '));
      expect(work.translations.length).toBe(work.sourcePassages.length);
      expect(work.versions.every(version => version.id.startsWith('model:') && version.contentHash)).toBe(true);
    }
  });
});
