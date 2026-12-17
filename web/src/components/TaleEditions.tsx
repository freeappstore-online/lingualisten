import { relatedTaleEditions } from "../reading/taleEditions";
import { SUPPORTED_LANGUAGES } from "../data/languages";

export function TaleEditions({ templateId, language, onSelect }: {
  templateId: string;
  language: string;
  onSelect: (id: string, language: string) => void;
}) {
  const editions = relatedTaleEditions(templateId);
  const current = editions.find((edition) => edition.id === templateId);
  const currentLabel = SUPPORTED_LANGUAGES.find((item) => item.code === language)?.nativeName ?? language;
  const alternatives = editions.flatMap((edition) => Object.keys(edition.translations)
    .filter((code) => code !== language || edition.id !== templateId)
    .map((code) => ({ edition, code })));
  if (!alternatives.length) return null;
  return <section aria-labelledby="tale-editions-heading" className="mx-4 mb-3 flex min-w-0 flex-col gap-2 rounded-xl border border-line bg-panel p-3">
    <h2 id="tale-editions-heading" className="text-sm font-semibold">Editions and languages</h2>
    {current?.translations[language] ? <p className="text-sm text-muted">Current: {currentLabel}{current.translationCredits?.[language]?.translator ? ` · ${current.translationCredits[language].translator}` : ""}{current.publication?.editionYear ? ` · ${current.publication.editionYear}` : ""}{current.translationCredits?.[language]?.note?.includes("Classical Chinese") ? " · Historical Classical Chinese" : ""}</p> : <p className="text-sm text-muted">Choose an available edition below.</p>}
    <p className="text-sm text-muted">These are separate editions or retellings. Their passages are not aligned translations.</p>
    <div className="flex min-w-0 flex-col gap-2">
      {alternatives.map(({ edition, code }) => {
        const label = SUPPORTED_LANGUAGES.find((item) => item.code === code)?.nativeName ?? code;
        const credit = edition.translationCredits?.[code];
        return <button key={`${edition.id}:${code}`} type="button"
          className="min-h-11 w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2 text-left text-sm hover:bg-accent-soft"
          onClick={() => onSelect(edition.id, code)}>
          <span className="block font-semibold">Read {label} edition</span>
          <span className="block break-words text-muted">{edition.author} · {credit?.translator ?? "Translator not recorded"}{edition.publication?.editionYear ? ` · ${edition.publication.editionYear}` : ""}</span>
          {credit?.note?.includes("Classical Chinese") && <span className="block text-muted">Historical Classical Chinese</span>}
        </button>;
      })}
    </div>
  </section>;
}
