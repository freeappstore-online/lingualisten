import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { ALIGNED_PASSAGES, applyMandarinPassageCorrections, getAlignedPassageParts, matchesAlignedSource } from './alignedPassages';
import { TEXT_TEMPLATES } from './texts';
import { narrationBacklog } from '../narration/backlog';

const id = 'classic-grimm-little-red-cap-6fd57228';
const entry = ALIGNED_PASSAGES.works[id].passages[1];
describe('source-bound bilingual subpassages', () => {
  it('keeps the cap meaning in the complete replacement and validates exact current mappings', () => {
    const work = TEXT_TEMPLATES.find(text => text.id === id)!;
    expect(work.translations.zh![1]).toBe(entry.targetText);
    expect(work.translations.zh![0]).toContain('小帽子');
    expect(work.translationCredits?.zh.note).toContain('human verification');
    expect(createHash('sha256').update(entry.sourceText).digest('hex')).toBe(entry.provenance.sourceSha256);
    expect(createHash('sha256').update(entry.targetText).digest('hex')).toBe(entry.provenance.targetSha256);
    expect(entry.parts.map(part => part.source).join(' ')).toBe(entry.sourceText);
    expect(entry.parts.map(part => part.target).join('')).toBe(entry.targetText);
    expect(createHash('sha256').update(JSON.stringify(work.translations.en)).digest('hex')).toBe(ALIGNED_PASSAGES.works[id].sourceSha256);
    expect(matchesAlignedSource(id, work.translations.en)).toBe(true);
    expect(matchesAlignedSource(id, work.translations.en!.map((text, index) => index === 0 ? 'Changed neighbouring context.' : text))).toBe(false);
  });
  it('uses explicit semantic parts in either learning direction and rejects stale source/target', () => {
    expect(getAlignedPassageParts(id, 1, 'en', 'zh', entry.sourceText, entry.targetText)).toEqual(entry.parts.map(p => ({ learn: p.source, known: p.target })));
    expect(getAlignedPassageParts(id, 1, 'zh', 'en', entry.targetText, entry.sourceText)).toEqual(entry.parts.map(p => ({ learn: p.target, known: p.source })));
    expect(getAlignedPassageParts(id, 1, 'en', 'zh', `${entry.sourceText}!`, entry.targetText)).toBeUndefined();
    expect(getAlignedPassageParts(id, 1, 'en', 'zh', entry.sourceText, entry.supersededTargetText!)).toBeUndefined();
    expect(getAlignedPassageParts(id, 1, 'en', 'ru', entry.sourceText, entry.targetText)).toBeUndefined();
    const corrupted = structuredClone(ALIGNED_PASSAGES);
    corrupted.works[id].passages[1].parts[0].target = 'Unrelated target.';
    expect(getAlignedPassageParts(id, 1, 'en', 'zh', entry.sourceText, entry.targetText, corrupted)).toBeUndefined();
  });
  it('does not overwrite an updated editor rendition with the targeted correction', () => {
    const original = TEXT_TEMPLATES.find(text => text.id === id)!;
    const updated = { ...original, translations: { ...original.translations, zh: original.translations.zh!.map((text, i) => i === 1 ? 'Updated rendition.' : text) } };
    expect(applyMandarinPassageCorrections(updated)).toBe(updated);
  });
  it('includes corrected full text in the public shared narration backlog', () => {
    expect(narrationBacklog(TEXT_TEMPLATES.filter(text => text.id === id), 'zh').some(clip => clip.text === entry.targetText)).toBe(true);
  });
});
