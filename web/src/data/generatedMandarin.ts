import { applyMandarinPassageCorrections } from './alignedPassages.ts';
import { applyDirectMandarin } from './directMandarin.ts';
import type { TextTemplate } from './texts.ts';

export interface GeneratedMandarinWork {
  sourceSha256: string;
  sourcePassages: string[];
  translations: string[];
  versions: { id: string; contentHash: string; runUrl: string }[];
  profileId: string;
}
export interface GeneratedMandarinOverlay { version: number; works: Record<string, GeneratedMandarinWork> }

/** A stale or incomplete overlay never pretends to translate the current source edition. */
function applyOverlay(text: TextTemplate, overlay: GeneratedMandarinOverlay): TextTemplate {
  const work = overlay.works[text.id];
  if (!work || text.translations.zh || !text.translations.en ||
    JSON.stringify(text.translations.en) !== JSON.stringify(work.sourcePassages) ||
    work.translations.length !== text.translations.en.length ||
    work.versions.length !== work.translations.length ||
    work.translations.some(value => !value.trim())) return text;
  const url = work.versions[0]?.runUrl;
  if (!url) return text;
  return { ...text, translations: { ...text.translations, zh: work.translations },
    translationCredits: { ...text.translationCredits, zh: {
      title: text.title, author: text.author,
      translator: 'OPUS-MT / Xenova ONNX, machine-generated Mandarin',
      url, license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      note: `Machine-generated against this exact English edition with ${work.profileId}; published without human review. Shared version IDs and source fingerprint are retained in the generated Mandarin manifest. Report problems to the app owner.`,
    } } };
}

export function applyGeneratedMandarin(text: TextTemplate, overlay: GeneratedMandarinOverlay): TextTemplate {
  return applyDirectMandarin(applyMandarinPassageCorrections(applyOverlay(text, overlay)));
}
