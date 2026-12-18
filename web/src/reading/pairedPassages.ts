import type { BilingualSentence } from '../data/texts';
import {
  splitVoicedPassage, passageWordCount, passageCharacterCount,
  sanitizePassageLimits, type PassageLimits,
} from './passageChunks.ts';

export interface PassagePlan {
  parts: { learn: string; known: string }[];
  blocked: boolean;
}
type PairedPart = PassagePlan['parts'][number];
const compact = (text: string) => text.replace(/\s/gu, '');

function reviewedParts(sentence: BilingualSentence): PairedPart[] | undefined {
  const units = sentence.alignedParts;
  if (!sentence.alignedPartsReviewed || !units?.length) return;
  const covers = (half: 'learn' | 'known') =>
    compact(units.map(unit => unit[half]).join(' ')) === compact(sentence[half]);
  if (units.every(unit => unit.learn.trim() && unit.known.trim()) && covers('learn') && covers('known')) return units;
}

const endsAtSemicolon = (text: string) => /[;；][”’"']?$/u.test(text.trim());
const endsAtBoundary = (text: string) => /[;；。.!！?？][”’"']?$/u.test(text.trim());
const matchingSemicolon = (part: PairedPart) =>
  endsAtSemicolon(part.learn) && endsAtBoundary(part.known) ||
  endsAtSemicolon(part.known) && endsAtBoundary(part.learn);

function semicolonParts(units: PairedPart[], sentence: BilingualSentence): PairedPart[] {
  const parts: PairedPart[] = [];
  let current: PairedPart = { learn: '', known: '' };
  for (const [index, unit] of units.entries()) {
    for (const half of ['learn', 'known'] as const) {
      const separator = current[half] && !/\p{Script=Han}/u.test(sentence[half]) ? ' ' : '';
      current[half] += separator + unit[half];
    }
    if (index === units.length - 1 || matchingSemicolon(unit)) {
      parts.push(current);
      current = { learn: '', known: '' };
    }
  }
  return parts;
}

/** Audio segmentation consumes fixed translations; it never creates translations. */
export function planPairedPassage(sentence: BilingualSentence, requested?: PassageLimits, learnOnly = false): PassagePlan {
  if (learnOnly || !sentence.known) {
    return { parts: splitVoicedPassage(sentence.learn, requested).map(learn => ({ learn, known: '' })), blocked: false };
  }
  const units = reviewedParts(sentence);
  // Historical maps contain clauses. Only explicit complete-sentence mappings
  // become the default; one source sentence may map to several target sentences.
  if (units && sentence.alignmentGranularity === 'sentence-groups-v1') {
    return { parts: units, blocked: false };
  }
  const preferred = sanitizePassageLimits(requested);
  const exceedsPreference = [sentence.learn, sentence.known].some(text =>
    passageWordCount(text) > preferred.maxWords || passageCharacterCount(text) > preferred.maxCharacters);
  if (requested?.splitAtSemicolons && units && exceedsPreference) {
    return { parts: semicolonParts(units, sentence), blocked: false };
  }
  return { parts: [{ learn: sentence.learn, known: sentence.known }], blocked: false };
}

export const alignmentUnavailableMessage = 'A complete matching translation is not available for this passage.';
