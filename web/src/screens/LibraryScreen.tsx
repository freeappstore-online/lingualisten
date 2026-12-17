import { useMemo, useState } from "react";
import { PageHeader, useSetting } from "@freeappstore/sdk/ui";
import { catalogueMetadata } from "../data/catalogueMetadata";
import { SourceCredits } from "../components/SourceCredits";
import { TEXT_TEMPLATES, SUPPORTED_LANGUAGES, type TextCategory, type TextTemplate } from "../data/texts";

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
  const [author, setAuthor] = useState("all");
  const [label, setLabel] = useState("all");
  const [origin, setOrigin] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const available = useMemo(() => TEXT_TEMPLATES.filter(t => t.translations[learnLang]), [learnLang]);
  const authors = [...new Set(available.map(t => catalogueMetadata(t).author))].sort((a,b)=>a.localeCompare(b));
  const labels = [...new Set(available.flatMap(t => catalogueMetadata(t).labels))].sort();
  const origins = [...new Map(available.flatMap(t => { const value=catalogueMetadata(t).origin; return value ? [[value.id,value] as const] : []; })).values()].sort((a,b)=>a.label.localeCompare(b.label));
  const bilingualCount = available.filter(t => t.translations[knownLang]?.length === t.translations[learnLang]?.length).length;
  const matchesFilters = (t: TextTemplate, requireTranslation = true) => {
    const metadata = catalogueMetadata(t);
    const words = textLength(t.translations[learnLang]!, learnLang);
    const searchable = `${t.title} ${t.author} ${t.translationCredits?.[learnLang]?.title ?? ""}`.toLocaleLowerCase();
    return searchable.includes(query.trim().toLocaleLowerCase()) &&
      (category === "all" || t.category === category) &&
      (author === "all" || metadata.author === author) &&
      (label === "all" || metadata.labels.includes(label)) &&
      (origin === "all" || (metadata.origin?.id ?? "unknown") === origin) &&
      (!requireTranslation || coverage === "all" || t.translations[knownLang]?.length === t.translations[learnLang]?.length) &&
      (length === "all" || (length === "tiny" ? words <= 100 : words > 100 && words <= 300));
  };
  const texts = useMemo(() => available.filter(t=>matchesFilters(t)), [available, category, coverage, length, query, knownLang, learnLang, author, label, origin]);
  const hasUntranslatedMatches = coverage === "bilingual" && texts.length === 0 && available.some(t=>matchesFilters(t, false));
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
        <select aria-label="Type" value={category} onChange={e => {setCategory(e.target.value);reset();}} className={fieldClass}>
          <option value="all">All types</option>{Object.entries(CATEGORY_LABELS).map(([key,value])=><option key={key} value={key}>{value}</option>)}
        </select>
      </label>
      <label className="flex min-w-0 flex-col gap-1 text-sm">Translation
        <select aria-label="Translation" value={coverage} onChange={e => {setCoverage(e.target.value);reset();}} className={fieldClass}>
          <option value="all">All in {learnLabel}</option><option value="bilingual">With {knownLabel}</option>
        </select>
      </label>
      <label className="flex min-w-0 flex-col gap-1 text-sm">Length
        <select aria-label="Length" value={length} onChange={e => {setLength(e.target.value);reset();}} className={fieldClass}>
          <option value="all">All short texts</option><option value="tiny">Up to 100 {lengthUnit}</option><option value="brief">101–300 {lengthUnit}</option>
        </select>
      </label>
    </div>
    <details className="min-w-0 rounded-xl border border-line bg-panel p-3">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold">Author, labels &amp; origin{[author,label,origin].filter(value=>value!=="all").length > 0 ? ` · ${[author,label,origin].filter(value=>value!=="all").length} active` : ""}</summary>
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="flex min-w-0 flex-col gap-1 text-sm">Author
          <select aria-label="Author" className={fieldClass} value={author} onChange={e=>{setAuthor(e.target.value);reset();}}>
            <option value="all">All authors</option>{authors.map(value=><option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-sm">Label
          <select aria-label="Label" className={fieldClass} value={label} onChange={e=>{setLabel(e.target.value);reset();}}>
            <option value="all">All labels</option>{labels.map(value=><option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-sm">Country / cultural origin
          <select aria-label="Country / cultural origin" className={fieldClass} value={origin} onChange={e=>{setOrigin(e.target.value);reset();}}>
            <option value="all">All origins</option>{origins.map(value=><option key={value.id} value={value.id}>{value.label}</option>)}<option value="unknown">Origin not recorded</option>
          </select>
        </label>
      </div>
      <p className="mt-3 text-sm text-muted">Origin labels follow the source credits. See Source &amp; credits for details.</p>
    </details>
    <p role="status" className="text-sm text-muted">{texts.length} text{texts.length === 1 ? "" : "s"} available · showing {Math.min(limit,texts.length)}</p>
    {texts.length === 0 ? <div className="rounded-2xl border border-line bg-panel p-6"><p>No texts match these filters. Change the filters or your learning language in Settings.</p>{hasUntranslatedMatches && <p className="mt-2">Choose “All in {learnLabel}” under Translation to include untranslated works.</p>}<button type="button" className="mt-3 min-h-11 rounded-xl border border-line px-4" onClick={()=>{setQuery("");setCategory("all");setLength("all");setCoverage("bilingual");setAuthor("all");setLabel("all");setOrigin("all");reset();}}>Clear filters</button></div> :
      <ul className="flex flex-col gap-3" aria-label="Short texts">
      {texts.slice(0,limit).map(t => {
        const metadata = catalogueMetadata(t);
        const paired = t.translations[knownLang]?.length === t.translations[learnLang]?.length;
        const words = textLength(t.translations[learnLang]!, learnLang);
        return <li key={t.id} className="min-w-0 rounded-2xl border border-line bg-panel">
          <button type="button" onClick={()=>onSelect(t.id)} className="flex min-h-11 w-full min-w-0 flex-col gap-1 rounded-2xl p-4 text-left hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent">
            <span className="break-words font-semibold text-ink">{t.translationCredits?.[learnLang]?.title ?? t.title}</span>
            {t.translationCredits?.[learnLang]?.title && t.translationCredits[learnLang].title !== t.title && <span className="text-sm text-muted">{t.title}</span>}
            <span className="text-sm text-muted">{metadata.author}</span>
            <span className="text-sm text-muted">{CATEGORY_LABELS[t.category]} · {words} {lengthUnit} · {paired ? `${learnLabel} / ${knownLabel}` : `${learnLabel} only`}</span>
            <span className="flex flex-wrap gap-1.5 text-xs text-muted">{metadata.labels.map(value=><span key={value} className="rounded-full border border-line bg-paper px-2 py-1">{value}</span>)}{metadata.origin && <span className="rounded-full border border-line bg-paper px-2 py-1">{metadata.origin.label}</span>}</span>
          </button>
          <div className="mx-4 mb-3"><SourceCredits template={t} learnLang={learnLang} knownLang={knownLang} /></div>
        </li>;
      })}
      </ul>}
    {texts.length > limit && <button type="button" onClick={()=>setLimit(v=>v+PAGE_SIZE)} className="min-h-11 rounded-xl border border-line bg-panel px-4 py-2 font-semibold">Show more texts</button>}
  </div>;
}
