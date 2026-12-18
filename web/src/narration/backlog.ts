import { buildBilingualText, type TextTemplate } from "../data/texts.ts";
import { planPairedPassage } from "../reading/pairedPassages.ts";
import { narrationText } from "./identity.ts";
import { splitVoicedPassage } from "../reading/passageChunks.ts";
import { sourceReadingPassages } from '../reading/sourcePassages.ts';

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
    // Use the reader's exact source-bound metadata and default audio plan.
    // Original identities below remain reusable for monolingual reading.
    if (paired && (language === "en" || language === "zh")) {
      buildBilingualText(template, "en", "zh")!.sentences.forEach(sentence => {
        if (!sentence.alignedParts) return;
        const planned = planPairedPassage(sentence);
        for (const part of planned.parts) {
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
    // Source readers may rejoin importer-created speech/attribution fragments.
    // Register their actual playback units too, preserving legacy identities.
    for (const passage of sourceReadingPassages(passages, language, template.category)) {
      for (const chunk of splitVoicedPassage(passage)) {
        const text = narrationText(chunk);
        if (text) clips.set(text, Math.max(clips.get(text) ?? 0, priority));
      }
    }
  }
  return [...clips].map(([text, priority]) => ({ text, priority }));
}
