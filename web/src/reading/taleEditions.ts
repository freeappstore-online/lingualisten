import { TEXT_TEMPLATES, type TextTemplate } from "../data/texts";

/** Curated relationships, not inferred translation or paragraph alignment. */
const TALE_EDITIONS: readonly (readonly string[])[] = [
  ["classic-grimm-shixie-snow-white", "classic-famous-grimm-snow-white"],
  ["classic-grimm-shixie-sleeping-beauty", "classic-grimm-briar-rose-e5c6ad57", "classic-famous-lang-849ca247"],
  ["classic-grimm-little-red-cap-6fd57228", "classic-russian-grimm-5fc9c05e", "classic-famous-lang-452ccb50"],
];
export function relatedTaleEditions(id: string): TextTemplate[] {
  const group = TALE_EDITIONS.find((entries) => entries.includes(id));
  if (!group) return [];
  return group.flatMap((entry) => {
    const text = TEXT_TEMPLATES.find((template) => template.id === entry);
    return text ? [text] : [];
  });
}
