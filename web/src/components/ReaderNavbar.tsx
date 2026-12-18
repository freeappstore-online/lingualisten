import { useDocumentTitle, useSetting } from "@freeappstore/sdk/ui";
import { TEXT_TEMPLATES } from "../data/texts";
import { readingLanguages } from "../data/readingLanguages";

/** Shell's supported navigation slot; loaded with the reader, not the initial app. */
export function ReaderNavbar({ templateId, readingLanguage, onBack }: {
  templateId: string; readingLanguage?: string; onBack: () => void;
}) {
  const [preferredLearn] = useSetting<string>("learnLang");
  const [preferredKnown] = useSetting<string>("knownLang");
  const { learnLang } = readingLanguages(preferredLearn, preferredKnown, readingLanguage);
  const text = TEXT_TEMPLATES.find(text => text.id === templateId);
  const title = text?.translationCredits?.[learnLang]?.title ?? text?.title ?? "Text unavailable";
  useDocumentTitle(`${title} — LinguaListen`);
  return <div className="flex min-w-0 flex-1 items-center gap-2">
    <button type="button" onClick={onBack} aria-label="Back to library"
      className="grid size-[44px] shrink-0 place-items-center rounded-full text-ink">←</button>
    <span data-reader-title title={title} className="min-w-0 flex-1 truncate text-base font-semibold text-ink">{title}</span>
  </div>;
}
