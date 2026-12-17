import type { TextTemplate } from "../data/texts.ts";
import { narrationText } from "./identity.ts";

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
    for (const passage of passages) {
      const text = narrationText(passage);
      if (text) clips.set(text, Math.max(clips.get(text) ?? 0, priority));
    }
  }
  return [...clips].map(([text, priority]) => ({ text, priority }));
}
