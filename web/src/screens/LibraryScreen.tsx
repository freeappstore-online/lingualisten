import { useMemo, useState } from "react";
import { PageHeader, useSetting } from "@freeappstore/sdk/ui";
import { TEXT_TEMPLATES, SUPPORTED_LANGUAGES, type TextCategory } from "../data/texts";

export const CATEGORY_LABELS: Record<TextCategory, string> = {
  poem: "Poem", story: "Short story", fable: "Fable", proverb: "Proverbs",
};
const PAGE_SIZE = 24;
// Chinese text is not delimited into words by spaces; display character counts.
const textLength = (passages: string[], language: string) => language === "zh"
  ? Array.from(passages.join("").replace(/\s/gu, "")).length
  : passages.join(" ").split(/\s+/u).length;
export function LibraryScreen({ onSelect }: { onSelect: (id: string) => void }) {
  const [learnLang] = useSetting<string>("learnLang");
  const [knownLang] = useSetting<string>("knownLang");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [coverage, setCoverage] = useState("bilingual");
  const [length, setLength] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const available = useMemo(() => TEXT_TEMPLATES.filter(t => t.translations[learnLang]), [learnLang]);
  const bilingualCount = available.filter(t => t.translations[knownLang]?.length === t.translations[learnLang]?.length).length;
  const texts = useMemo(() => available.filter(t => {
    const words = textLength(t.translations[learnLang]!, learnLang);
    const searchable = `${t.title} ${t.author} ${t.translationCredits?.[learnLang]?.title ?? ""}`.toLocaleLowerCase();
    return searchable.includes(query.trim().toLocaleLowerCase()) &&
      (category === "all" || t.category === category) &&
      (coverage === "all" || t.translations[knownLang]?.length === t.translations[learnLang]?.length) &&
      (length === "all" || (length === "tiny" ? words <= 100 : words > 100 && words <= 300));
  }), [available, category, coverage, length, query, knownLang, learnLang]);
  const learnLabel = SUPPORTED_LANGUAGES.find(l => l.code === learnLang)?.nativeName ?? learnLang;
  const knownLabel = SUPPORTED_LANGUAGES.find(l => l.code === knownLang)?.nativeName ?? knownLang;
  const lengthUnit = learnLang === "zh" ? "characters" : "words";
  const reset = () => setLimit(PAGE_SIZE);
  const fieldClass = "min-h-11 w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2 text-ink";
  return <div className="flex min-w-0 flex-col gap-4 px-4 pb-8">
    <PageHeader title="Short stories & small texts" />
    <p className="text-sm text-muted">{TEXT_TEMPLATES.length} short texts in the catalogue · {available.length} in {learnLabel} · {bilingualCount} with {knownLabel} translations</p>
    <label className="flex flex-col gap-1 text-sm font-semibold">Search stories and authors
      <input type="search" value={query} onChange={e => {setQuery(e.target.value); reset();}} className={fieldClass} />
    </label>
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3">
      <label className="flex min-w-0 flex-col gap-1 text-sm">Type
        <select value={category} onChange={e => {setCategory(e.target.value);reset();}} className={fieldClass}>
          <option value="all">All types</option>{Object.entries(CATEGORY_LABELS).map(([key,value])=><option key={key} value={key}>{value}</option>)}
        </select>
      </label>
      <label className="flex min-w-0 flex-col gap-1 text-sm">Translation
        <select value={coverage} onChange={e => {setCoverage(e.target.value);reset();}} className={fieldClass}>
          <option value="all">All in {learnLabel}</option><option value="bilingual">With {knownLabel}</option>
        </select>
      </label>
      <label className="flex min-w-0 flex-col gap-1 text-sm">Length
        <select value={length} onChange={e => {setLength(e.target.value);reset();}} className={fieldClass}>
          <option value="all">All short texts</option><option value="tiny">Up to 100 {lengthUnit}</option><option value="brief">101–300 {lengthUnit}</option>
        </select>
      </label>
    </div>
    <p role="status" className="text-sm text-muted">{texts.length} text{texts.length === 1 ? "" : "s"} available · showing {Math.min(limit,texts.length)}</p>
    {texts.length === 0 ? <div className="rounded-2xl border border-line bg-panel p-6"><p>No texts match these filters. Change the filters or your learning language in Settings.</p><button type="button" className="mt-3 min-h-11 rounded-xl border border-line px-4" onClick={()=>{setQuery("");setCategory("all");setLength("all");setCoverage("bilingual");reset();}}>Clear filters</button></div> :
      <ul className="flex flex-col gap-3" aria-label="Short texts">
      {texts.slice(0,limit).map(t => {
        const paired = t.translations[knownLang]?.length === t.translations[learnLang]?.length;
        const words = textLength(t.translations[learnLang]!, learnLang);
        return <li key={t.id} className="min-w-0 rounded-2xl border border-line bg-panel">
          <button type="button" onClick={()=>onSelect(t.id)} className="flex min-h-11 w-full min-w-0 flex-col gap-1 rounded-2xl p-4 text-left hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent">
            <span className="break-words font-semibold text-ink">{t.translationCredits?.[learnLang]?.title ?? t.title}</span>
            {t.translationCredits?.[learnLang]?.title && t.translationCredits[learnLang].title !== t.title && <span className="text-sm text-muted">{t.title}</span>}
            <span className="text-sm text-muted">{t.author}</span>
            <span className="text-sm text-muted">{CATEGORY_LABELS[t.category]} · {words} {lengthUnit} · {paired ? `${learnLabel} / ${knownLabel}` : `${learnLabel} only`}</span>
          </button>
          {t.source && <details className="mx-4 mb-3 text-sm text-muted"><summary className="min-h-11 cursor-pointer py-3">Source & credits</summary><p className="break-words">{t.source.name} · {t.author}{t.translationCredits?.[learnLang]?.translator ? ` · Translation: ${t.translationCredits[learnLang].translator}` : ""}</p><p><a className="underline" href={t.translationCredits?.[learnLang]?.url ?? t.source.url} target="_blank" rel="noreferrer">Source text</a> · <a className="underline" href={t.translationCredits?.[learnLang]?.licenseUrl ?? t.source.licenseUrl} target="_blank" rel="noreferrer">{t.translationCredits?.[learnLang]?.license ?? t.source.license}</a></p>{t.source.note && <p>{t.source.note}</p>}</details>}
        </li>;
      })}
      </ul>}
    {texts.length > limit && <button type="button" onClick={()=>setLimit(v=>v+PAGE_SIZE)} className="min-h-11 rounded-xl border border-line bg-panel px-4 py-2 font-semibold">Show more texts</button>}
  </div>;
}
