import data from './alignedPassages.json' with { type: 'json' };
import { DIRECT_MANDARIN } from './directMandarin.ts';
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
  works: Record<string, { sourceSha256: string; sourcePassages: string[]; passages: Record<string, AlignedPassage> }>;
}
export const ALIGNED_PASSAGES = { version: data.version, works: { ...data.works, ...DIRECT_MANDARIN.works } } as AlignedPassageData;
export function matchesAlignedSource(id: string, source: readonly string[] | undefined): boolean {
  return !!source && JSON.stringify(ALIGNED_PASSAGES.works[id]?.sourcePassages) === JSON.stringify(source);
}
const compact = (text: string) => text.replace(/\s+/gu, '');
const validEntry = (entry: AlignedPassage) => entry.parts.length > 0 &&
  entry.parts.every(part => part.source.trim() && part.target.trim()) &&
  entry.parts.map(part => part.source).join(' ') === entry.sourceText &&
  compact(entry.parts.map(part => part.target).join('')) === compact(entry.targetText);

/** Explicit translations of source units, never inferred by splitting the target. */
export function getAlignedPassageParts(id: string, index: number, learnLang: string, knownLang: string,
  learnText: string, knownText: string, records: AlignedPassageData = ALIGNED_PASSAGES): { learn: string; known: string }[] | undefined {
  if (!['en', 'zh'].includes(learnLang) || !['en', 'zh'].includes(knownLang) || learnLang === knownLang) return;
  const entry = records.works[id]?.passages[index];
  const source = learnLang === 'en' ? learnText : knownText;
  const target = learnLang === 'zh' ? learnText : knownText;
  if (!entry || entry.sourceText !== source || entry.targetText !== target || !validEntry(entry)) return;
  return entry.parts.map(part => learnLang === 'en' ? { learn: part.source, known: part.target } : { learn: part.target, known: part.source });
}

/** Repair only the reported exact rendition; don't replace a new model/editor revision. */
export function applyMandarinPassageCorrections(text: TextTemplate): TextTemplate {
  const entries = ALIGNED_PASSAGES.works[text.id]?.passages;
  const en = text.translations.en, zh = text.translations.zh;
  if (!entries || !en || !zh || !matchesAlignedSource(text.id, en)) return text;
  const next = [...zh];
  let changed = false, assistantChanged = false;
  for (const [key, entry] of Object.entries(entries)) {
    const index = Number(key);
    const assistant = entry.provenance.origin === 'assistant-correction';
    const model = entry.provenance.origin === 'model' && entry.parts.every(part => part.version?.id.startsWith('model:') && part.version.contentHash && part.version.runUrl);
    if ((assistant || model) && validEntry(entry) && en[index] === entry.sourceText &&
      zh[index] === entry.supersededTargetText) { next[index] = entry.targetText; changed = true; assistantChanged ||= assistant; }
  }
  if (!changed) return text;
  const credit = text.translationCredits?.zh;
  return { ...text, translations: { ...text.translations, zh: next },
    translationCredits: credit ? { ...text.translationCredits, zh: { ...credit,
      translator: `${credit.translator}; ${assistantChanged ? 'targeted GPT-6 / OpenAI assistant correction' : 'source-aligned OPUS-MT clause rendition'}`,
      note: `${credit.note ?? ''} ${assistantChanged ? 'Passage 2 contains a source-bound assistant correction (CC0), recorded in alignedPassages.json; no human review or FAS version ID is claimed for that correction.' : 'Source-aligned clause renditions and their shared FAS version IDs are recorded in alignedPassages.json; machine-generated without human review.'}` } } : text.translationCredits };
}
