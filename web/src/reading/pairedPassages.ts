import type { BilingualSentence } from '../data/texts';
import { passageCharacterCount, passageWordCount, sanitizePassageLimits, splitVoicedPassage, type PassageLimits } from './passageChunks.ts';

export interface PassagePlan {
  parts: { learn: string; known: string }[];
  blocked: boolean;
}
const fits = (text: string, limits: PassageLimits) => passageCharacterCount(text) <= limits.maxCharacters && passageWordCount(text) <= limits.maxWords;
/** Only source-bound semantic units may be paired. Counts/punctuation cannot establish meaning. */
export function planPairedPassage(sentence: BilingualSentence, requested?: PassageLimits, learnOnly = false): PassagePlan {
  const limits = sanitizePassageLimits(requested);
  if (learnOnly || !sentence.known) return { parts: splitVoicedPassage(sentence.learn, limits).map(learn => ({ learn, known: '' })), blocked: false };
  if (fits(sentence.learn, limits) && fits(sentence.known, limits)) return { parts: [{ learn: sentence.learn, known: sentence.known }], blocked: false };
  const units = sentence.alignedParts;
  if (!units?.length || units.some(part => !part.learn.trim() || !part.known.trim() || !fits(part.learn, limits) || !fits(part.known, limits))) return { parts: [], blocked: true };
  const parts: PassagePlan['parts'] = [];
  for (const unit of units) {
    const previous = parts.at(-1);
    const merged = previous && { learn: `${previous.learn} ${unit.learn}`, known: `${previous.known} ${unit.known}` };
    if (merged && fits(merged.learn, limits) && fits(merged.known, limits)) parts[parts.length - 1] = merged;
    else parts.push({ ...unit });
  }
  return { parts, blocked: false };
}
export const alignmentUnavailableMessage = 'Smaller matching translations are not ready for this passage at your current limits. Increase passage limits in Settings or choose learning language only.';
