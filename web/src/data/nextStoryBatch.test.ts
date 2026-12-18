import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { DIRECT_MANDARIN } from './directMandarin';
import { TEXT_TEMPLATES, buildBilingualText } from './texts';
import { planPairedPassage } from '../reading/pairedPassages';

// Hashes of the complete pre-batch English wording, before contiguous joins.
const editions = {
  'classic-famous-lang-8eadb1dc': ['4a044e62acea1bfd72251e667b85dbd8f9bae6c08bf901fa415dd457db11f5d4', 31, 59],
  'classic-grimm-rapunzel-07a1c29f': ['07a1c29ff28ea9324fd7b9dc8ec94730a0fa0ea514ad30d6f9882f550d9bb5fc', 52, 52],
  'classic-grimm-rumpelstiltskin-90ebf599': ['90ebf59962b7d6c4b6ac3d3afdcd3060a79e4228c0f4d5ac505e1667947f3948', 42, 42],
} as const;

it('retains complete source editions while joining isolated speech fragments into listening context', () => {
  for (const [id, [hash, count, spokenGroups]] of Object.entries(editions)) {
    const text = TEXT_TEMPLATES.find(t => t.id === id)!;
    expect(createHash('sha256').update(text.translations.en!.join(' ')).digest('hex')).toBe(hash);
    expect(text.translations.en).toHaveLength(count);
    expect(text.translations.en).toEqual(DIRECT_MANDARIN.works[id].sourcePassages);
    expect(text.translations.zh).toHaveLength(count);
    for (const [learn, known] of [['en', 'zh'], ['zh', 'en']]) {
      const pair = buildBilingualText(text, learn, known)!;
      expect(pair.hasKnownTranslation).toBe(true);
      expect(pair.sentences.every(s => s.alignedPartsReviewed)).toBe(true);
      expect(pair.sentences.flatMap(s => planPairedPassage(s).parts)).toHaveLength(spokenGroups);
      for (const sentence of pair.sentences) {
        const plan = planPairedPassage(sentence);
        expect(plan.blocked).toBe(false);
        for (const part of plan.parts) {
          const english = learn === 'en' ? part.learn : part.known;
          expect(english).not.toMatch(/^[“"]?(?:Ah|Aha|Alas|Ha)![”"]?$/u);
          expect(english).not.toMatch(/:\s*$/u);
        }
      }
    }
  }
});
