import type { TextTemplate } from "../data/texts.ts";
import { getAlignedPassageParts, matchesAlignedSource } from "../data/alignedPassages.ts";
import { planPairedPassage } from "../reading/pairedPassages.ts";
import { narrationText } from "./identity.ts";
import { splitVoicedPassage } from "../reading/passageChunks.ts";

export const MANDARIN_PRIORITY = 1000;
export const PAIRED_ENGLISH_PRIORITY = 900;
export const CHINESE_ONLY_PRIORITY = 800;

/** Priorities apply to public recordings, independently of the listener's language direction. */
export function narrationBacklog(templates: TextTemplate[], language: string) {
  const clips = new Map<string, number>();
  for (const template of templates) {
    const passages = template.translations[language] ?? [];
    const paired =
      !!template.translations.en?.length &&
      template.translations.en.length === template.translations.zh?.length;
    const priority =
      language === "zh"
        ? paired
          ? MANDARIN_PRIORITY
          : CHINESE_ONLY_PRIORITY
        : paired && language === "en"
          ? PAIRED_ENGLISH_PRIORITY
          : 0;
    // Register source-bound atomic parts and the exact default-size merged pairs.
    // Original identities below remain reusable for advanced/monolingual reading.
    if (paired && (language === "en" || language === "zh") && matchesAlignedSource(template.id, template.translations.en ?? [])) {
      template.translations.en!.forEach((learn, index) => {
        const known = template.translations.zh![index];
        const alignedParts = getAlignedPassageParts(template.id, index, "en", "zh", learn, known);
        if (!alignedParts) return;
        const planned = planPairedPassage({ learn, known, alignedParts });
        for (const part of [...alignedParts, ...planned.parts]) {
          const text = narrationText(language === "en" ? part.learn : part.known);
          if (text) clips.set(text, Math.max(clips.get(text) ?? 0, Math.min(1000, priority + 1)));
        }
      });
    }
    for (const passage of passages) {
      const text = narrationText(passage);
      if (text) clips.set(text, Math.max(clips.get(text) ?? 0, priority));
      const chunks = splitVoicedPassage(passage);
      // Retain legacy recording identities; default-size chunks are reusable by
      // everyone and take precedence over long legacy jobs within their tier.
      for (const chunk of chunks) {
        const normalized = narrationText(chunk);
        const chunkPriority = Math.min(1000, priority + Number(chunks.length > 1));
        clips.set(normalized, Math.max(clips.get(normalized) ?? 0, chunkPriority));
      }
    }
  }
  return [...clips].map(([text, priority]) => ({ text, priority }));
}
