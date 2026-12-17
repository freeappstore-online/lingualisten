import type { TextTemplate } from "../data/texts";
import { catalogueMetadata } from "../data/catalogueMetadata";
import { SUPPORTED_LANGUAGES } from "../data/languages";

export function CatalogueCoverage({
  texts,
  learnLang,
  knownLang,
  coverage,
  query,
  onIncludeUntranslated,
  onAuthors,
}: {
  texts: TextTemplate[];
  learnLang: string;
  knownLang: string;
  coverage: string;
  query: string;
  onIncludeUntranslated: () => void;
  onAuthors?: () => void;
}) {
  const search = query.trim().toLocaleLowerCase();
  const classics = texts.filter(
    (text) =>
      text.translations.en &&
      catalogueMetadata(text).labels.includes("Classics") &&
      `${text.title} ${text.author}`.toLocaleLowerCase().includes(search),
  );
  const missingTarget = classics.filter(
    (text) => !text.translations[learnLang],
  );
  const hiddenByTranslation = classics.filter(
    (text) =>
      text.translations[learnLang] &&
      text.translations[knownLang]?.length !==
        text.translations[learnLang]?.length,
  );
  const languageName = (code: string) =>
    SUPPORTED_LANGUAGES.find((language) => language.code === code)?.name ??
    code;
  if (
    missingTarget.length === 0 &&
    (coverage !== "bilingual" || hiddenByTranslation.length === 0)
  )
    return null;
  return (
    <aside
      aria-label="Classics language availability"
      className="border-b border-line px-4 py-3 text-sm text-muted"
    >
      {missingTarget.length > 0 ? (
        <>
          <p>
            {missingTarget.length} classics are available in English and await{" "}
            {languageName(learnLang)} translations.
          </p>
          {onAuthors && (
            <button
              type="button"
              className="min-h-11 text-accent underline"
              onClick={onAuthors}
            >
              Browse all authors
            </button>
          )}
        </>
      ) : (
        <>
          <p>
            {hiddenByTranslation.length} English classics lack{" "}
            {languageName(knownLang)} translations and are hidden by the
            translation filter.
          </p>
          <button
            type="button"
            className="min-h-11 text-accent underline"
            onClick={onIncludeUntranslated}
          >
            Include English-only texts
          </button>
        </>
      )}
    </aside>
  );
}
