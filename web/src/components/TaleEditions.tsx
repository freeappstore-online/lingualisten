import { relatedTaleEditions } from "../reading/taleEditions";
import { SUPPORTED_LANGUAGES } from "../data/languages";

/** Optional discovery inside Story details, never a step before reading. */
export function TaleEditions({ templateId, language, knownLanguage, onSelect }: {
  templateId: string;
  language: string;
  knownLanguage: string;
  onSelect: (id: string, language: string) => void;
}) {
  const alternatives = relatedTaleEditions(templateId)
    .filter(edition => edition.id !== templateId)
    .flatMap(edition => {
      const code = [language, knownLanguage].find(code => edition.translations[code]);
      return code ? [{ edition, code }] : [];
    });
  if (!alternatives.length) return null;
  return <section aria-labelledby="tale-editions-heading" className="flex min-w-0 flex-col gap-2">
    <h3 id="tale-editions-heading" className="font-semibold">Other editions</h3>
    {alternatives.map(({ edition, code }) => {
      const label = SUPPORTED_LANGUAGES.find(item => item.code === code)?.nativeName ?? code;
      const credit = edition.translationCredits?.[code];
      return <button key={edition.id} type="button"
        className="min-h-11 w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2 text-left text-sm hover:bg-accent-soft"
        onClick={() => onSelect(edition.id, code)}>
        <span className="block font-semibold">{edition.title}</span>
        <span className="block break-words text-muted">{label} · {credit?.translator ?? edition.author}{edition.publication?.editionYear ? ` · ${edition.publication.editionYear}` : ""}</span>
        {credit?.note?.includes("Classical Chinese") && <span className="block text-muted">Historical Classical Chinese</span>}
      </button>;
    })}
  </section>;
}
