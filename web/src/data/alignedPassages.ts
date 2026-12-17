import data from './alignedPassages.json' with { type: 'json' };
import type { TextTemplate } from './texts.ts';

export interface AlignedPassage {
  sourceText: string;
  targetText: string;
  supersededTargetText?: string;
  parts: { source: string; target: string; version?: { id: string; contentHash: string; runUrl: string } }[];
  provenance: { origin: string; [key: string]: unknown };
}
export interface AlignedPassageData {
  version: number;
  works: Record<string, { sourceSha256: string; passages: Record<string, AlignedPassage> }>;
}
export const ALIGNED_PASSAGES = data as AlignedPassageData;

/** Explicit translations of source units, never inferred by splitting the target. */
export function getAlignedPassageParts(id: string, index: number, learnLang: string, knownLang: string,
  learnText: string, knownText: string, records: AlignedPassageData = ALIGNED_PASSAGES): { learn: string; known: string }[] | undefined {
  if (!['en', 'zh'].includes(learnLang) || !['en', 'zh'].includes(knownLang) || learnLang === knownLang) return;
  const entry = records.works[id]?.passages[index];
  const source = learnLang === 'en' ? learnText : knownText;
  const target = learnLang === 'zh' ? learnText : knownText;
  if (!entry || entry.sourceText !== source || entry.targetText !== target || !entry.parts.length ||
    entry.parts.some(part => !part.source.trim() || !part.target.trim()) ||
    entry.parts.map(part => part.source).join(' ') !== source) return;
  return entry.parts.map(part => learnLang === 'en' ? { learn: part.source, known: part.target } : { learn: part.target, known: part.source });
}

/** Repair only the reported exact rendition; don't replace a new model/editor revision. */
export function applyMandarinPassageCorrections(text: TextTemplate): TextTemplate {
  const entries = ALIGNED_PASSAGES.works[text.id]?.passages;
  const en = text.translations.en, zh = text.translations.zh;
  if (!entries || !en || !zh) return text;
  const next = [...zh];
  let changed = false;
  for (const [key, entry] of Object.entries(entries)) {
    const index = Number(key);
    if (entry.provenance.origin === 'assistant-correction' && en[index] === entry.sourceText &&
      zh[index] === entry.supersededTargetText) { next[index] = entry.targetText; changed = true; }
  }
  if (!changed) return text;
  const credit = text.translationCredits?.zh;
  return { ...text, translations: { ...text.translations, zh: next },
    translationCredits: credit ? { ...text.translationCredits, zh: { ...credit,
      translator: `${credit.translator}; targeted GPT-6 / OpenAI assistant correction`,
      note: `${credit.note ?? ''} Passage 2 contains a source-bound assistant correction (CC0), recorded in alignedPassages.json; no human review or FAS version ID is claimed for that correction.` } } : text.translationCredits };
}
