import data from './directMandarin.json' with { type: 'json' };
import type { TextTemplate } from './texts.ts';
import type { AlignedPassage } from './alignedPassages.ts';

export interface DirectMandarinWork {
  sourcePassages: string[];
  sourceSha256: string;
  targetSha256: string;
  translations: string[];
  passages: Record<string, AlignedPassage>;
  provenance: { translator: string; license: string; licenseUrl: string; reviewStatus: string; humanReviewed: boolean; reviewDocument: string };
}
export const DIRECT_MANDARIN = data as { version: number; works: Record<string, DirectMandarinWork> };

/** A direct rendition belongs to this complete source edition, independent of model revisions. */
export function applyDirectMandarin(text: TextTemplate, records = DIRECT_MANDARIN): TextTemplate {
  const work = records.works[text.id];
  if (!work || JSON.stringify(text.translations.en) !== JSON.stringify(work.sourcePassages) ||
    work.translations.length !== work.sourcePassages.length ||
    Object.keys(work.passages).length !== work.sourcePassages.length ||
    work.translations.some((target, index) => {
      const entry = work.passages[index];
      return !target.trim() || !entry || entry.sourceText !== work.sourcePassages[index] || entry.targetText !== target ||
        !entry.parts.length || entry.parts.some(part => !part.source.trim() || !part.target.trim()) ||
        entry.parts.map(part => part.source).join(' ') !== entry.sourceText ||
        entry.parts.map(part => part.target).join('') !== target;
    })) return text;
  return { ...text, translations: { ...text.translations, zh: work.translations },
    translationCredits: { ...text.translationCredits, zh: {
      title: text.title, author: text.author, translator: work.provenance.translator,
      url: 'https://github.com/freeappstore-online/lingualisten/blob/main/web/src/data/directMandarin.json',
      license: work.provenance.license, licenseUrl: work.provenance.licenseUrl,
      note: `Direct assistant translation of this exact English edition. ${work.provenance.reviewStatus} Full text, matching parts and review hashes: ${work.provenance.reviewDocument}. No FAS shared version ID or human verification is claimed.`,
    } } };
}
