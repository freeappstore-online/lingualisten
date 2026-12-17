import type { TextTemplate } from "../data/texts";
import { catalogueMetadata } from "../data/catalogueMetadata";
import { SUPPORTED_LANGUAGES } from "../data/languages";

export function SourceCredits({
  template,
  learnLang,
  knownLang,
}: {
  template: TextTemplate;
  learnLang: string;
  knownLang: string;
}) {
  const metadata = catalogueMetadata(template);
  const source = template.source;
  const languages = [...new Set([learnLang, knownLang])].filter(
    (lang) => template.translations[lang],
  );

  return (
    <details className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--panel)] px-4 text-sm text-[var(--muted)]">
      <summary className="min-h-11 cursor-pointer py-3">
        Source &amp; credits
      </summary>

      {source ? (
        <>
          <p className="mb-2 font-medium text-[var(--ink)]">{source.name}</p>
          {languages.map((lang) => {
            const credit = template.translationCredits?.[lang];
            const label =
              SUPPORTED_LANGUAGES.find((l) => l.code === lang)?.nativeName ??
              lang;
            return (
              <p className="my-2 break-words" key={lang}>
                <span className="font-medium">{label}:</span>{" "}
                {credit?.author ?? template.author}
                {credit?.translator
                  ? ` · Translation: ${credit.translator}`
                  : ""}
                {" · "}
                <a
                  className="underline"
                  href={credit?.url ?? source.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Source text
                </a>
                {" · "}
                <a
                  className="underline"
                  href={credit?.licenseUrl ?? source.licenseUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {credit?.license ?? source.license}
                </a>
                {credit?.note && (
                  <span className="mt-2 block">{credit.note}</span>
                )}
              </p>
            );
          })}
          {source.note && <p className="mb-3">{source.note}</p>}
        </>
      ) : (
        <p className="mb-3">Author / attribution: {template.author}</p>
      )}

      {metadata.labels.length > 0 && (
        <p className="my-2">Labels: {metadata.labels.join(", ")}.</p>
      )}

      {metadata.origin ? (
        <div className="mb-3">
          <p className="font-semibold text-[var(--ink)]">
            Cultural origin: {metadata.origin.label}
          </p>
          <p>{metadata.origin.basis}</p>
          <a
            className="underline"
            href={metadata.origin.sourceUrl}
            target="_blank"
            rel="noreferrer"
          >
            Origin evidence
          </a>
        </div>
      ) : (
        <p className="mb-3">Origin not recorded.</p>
      )}
    </details>
  );
}
