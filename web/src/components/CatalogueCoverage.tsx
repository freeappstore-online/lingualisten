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
  if (coverage === "catalogue") return null;
  const search = query.trim().toLocaleLowerCase();
  const matchingTexts = texts.filter((text) =>
    `${text.title} ${text.author} ${text.translationCredits?.[learnLang]?.title ?? ""}`
      .toLocaleLowerCase()
      .includes(search),
  );
  const classics = matchingTexts.filter(
    (text) =>
      text.translations.en &&
      catalogueMetadata(text).labels.includes("Classics"),
  );
  const missingTarget = classics.filter(
    (text) => !text.translations[learnLang],
  );
  const hiddenByTranslation = matchingTexts.filter(
    (text) =>
      text.translations[learnLang] &&
      text.translations[knownLang]?.length !==
        text.translations[learnLang]?.length,
  );
  const languageName = (code: string) =>
    SUPPORTED_LANGUAGES.find((language) => language.code === code)?.name ??
    code;
  const readingLanguage =
    learnLang === "zh" ? "Chinese" : languageName(learnLang);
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
      {coverage === "bilingual" && hiddenByTranslation.length > 0 && (
        <>
          <p>
            {hiddenByTranslation.length} {readingLanguage}{" "}
            {hiddenByTranslation.length === 1 ? "text has" : "texts have"} no
            aligned {languageName(knownLang)} version and{" "}
            {hiddenByTranslation.length === 1 ? "is" : "are"} hidden by the
            translation filter.
          </p>
          <button
            type="button"
            className="min-h-11 text-accent underline"
            onClick={onIncludeUntranslated}
          >
            Include {readingLanguage}-only texts
          </button>
        </>
      )}
      {missingTarget.length > 0 && (
        <>
          <p>
            {missingTarget.length} English classic editions have no aligned{" "}
            {languageName(learnLang)} text in this catalogue.
          </p>
          {onAuthors && (
            <button
              type="button"
              className="min-h-11 text-accent underline"
              onClick={onIncludeUntranslated}
            >
              Browse full catalogue
            </button>
          )}
        </>
      )}
    </aside>
  );
}
