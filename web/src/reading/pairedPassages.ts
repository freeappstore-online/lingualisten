import type { BilingualSentence } from '../data/texts';
import { splitVoicedPassage, passageWordCount, passageCharacterCount, sanitizePassageLimits, type PassageLimits } from './passageChunks.ts';
export interface PassagePlan { parts: { learn: string; known: string }[]; blocked: boolean }
/** Complete source-bound pairs preserve meaning; clause fragments are never playback units. */
export function planPairedPassage(sentence: BilingualSentence, _requested?: PassageLimits, learnOnly = false): PassagePlan {
  if (learnOnly || !sentence.known) return { parts: splitVoicedPassage(sentence.learn, _requested).map(learn => ({ learn, known: '' })), blocked: false };
  const whole = { learn: sentence.learn, known: sentence.known };
  const preferred = sanitizePassageLimits(_requested);
  if (_requested?.splitAtSemicolons && sentence.alignedPartsReviewed && sentence.alignedParts?.length &&
      [sentence.learn,sentence.known].some(text=>passageWordCount(text)>preferred.maxWords || passageCharacterCount(text)>preferred.maxCharacters)) {
    const compact=(text:string)=>text.replace(/\s/gu,'');
    const units=sentence.alignedParts;
    if (units.every(p=>p.learn.trim()&&p.known.trim()) && compact(units.map(p=>p.learn).join(' '))===compact(sentence.learn) && compact(units.map(p=>p.known).join(' '))===compact(sentence.known)) {
      const parts: PassagePlan['parts']=[];let learn='',known='';
      for (const [i,unit] of units.entries()) {
        learn += (learn && !/\p{Script=Han}/u.test(sentence.learn) ? ' ' : '') + unit.learn; known += (known && !/\p{Script=Han}/u.test(sentence.known) ? ' ' : '') + unit.known;
        if (i===units.length-1 || /[;；][”’"']?$/u.test(unit.learn.trim()) && /[;；。.!！?？][”’"']?$/u.test(unit.known.trim()) || /[;；][”’"']?$/u.test(unit.known.trim()) && /[;；。.!！?？][”’"']?$/u.test(unit.learn.trim())) {parts.push({learn,known});learn='';known='';}
      }
      return {parts,blocked:false};
    }
  }
  return { parts: [whole], blocked: false };
}
export const alignmentUnavailableMessage = 'A complete matching translation is not available for this passage.';
