import type { TextTemplate } from "../data/texts";
import { SUPPORTED_LANGUAGES } from "../data/languages";

export function SourceCredits({ template, learnLang, knownLang }: {
  template: TextTemplate; learnLang: string; knownLang: string;
}) {
  if (!template.source) return null;
  const languages = [...new Set([learnLang, knownLang])].filter(lang => template.translations[lang]);
  return <details className="rounded-xl border border-line bg-panel px-4 text-sm text-muted">
    <summary className="min-h-11 cursor-pointer py-3">Source & credits</summary>
    <p>{template.source.name}</p>
    {languages.map(lang => {
      const credit=template.translationCredits?.[lang];
      const label=SUPPORTED_LANGUAGES.find(l=>l.code===lang)?.nativeName ?? lang;
      return <p className="my-2 break-words" key={lang}>{label}: {credit?.author ?? template.author}{credit?.translator ? ` · Translation: ${credit.translator}` : ""} · <a className="underline" href={credit?.url ?? template.source!.url} target="_blank" rel="noreferrer">Source text</a> · <a className="underline" href={credit?.licenseUrl ?? template.source!.licenseUrl} target="_blank" rel="noreferrer">{credit?.license ?? template.source!.license}</a></p>;
    })}
    {template.source.note && <p className="mb-3">{template.source.note}</p>}
  </details>;
}
