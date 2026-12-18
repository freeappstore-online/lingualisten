import { StoryIllustration } from "../components/StoryIllustration";
import { useEffect, useMemo, useRef, useState } from "react";
import { PageHeader, useSetting } from "@freeappstore/sdk/ui";
import { authorProfile } from "../data/authors";
import { classicDiscoveryRank } from "../data/classicDiscovery";
import { catalogueMetadata } from "../data/catalogueMetadata";
import {
  DEFAULT_LIBRARY_FILTERS,
  LibraryFilters,
  type LibraryFilterKey,
  type LibraryFilterValues,
} from "../components/LibraryFilters";
import { StoryFavouriteButton } from "../components/StoryFavouriteButton";
import { CatalogueCoverage } from "../components/CatalogueCoverage";
import {
  useStoryCollections,
  type LibraryCollection,
} from "../hooks/useStoryCollections";
import {
  TEXT_TEMPLATES,
  SUPPORTED_LANGUAGES,
  type TextCategory,
  type TextTemplate,
} from "../data/texts";

export const CATEGORY_LABELS: Record<TextCategory, string> = {
  poem: "Poem",
  story: "Short story",
  fable: "Fable",
  proverb: "Proverbs",
};
import { filterContext, filterCount, recoverFilters, normalizeSavedFilters, matchesLibraryFilters, FILTER_NAMES, readingLanguage as chooseReadingLanguage, textLength, hasTranslationPair } from "../data/libraryFiltering";
const PAGE_SIZE = 24;
export function LibraryScreen({
  onSelect,
  state,
  onState,
  onSettings,
  onAuthors,
  collection = "all",
}: {
  onSelect: (id: string, language?: string) => void;
  state?: { query: string; limit: number };
  onState?: (state: { query: string; limit: number }) => void;
  onSettings?: () => void;
  onAuthors?: () => void;
  collection?: LibraryCollection;
}) {
  const [learnLang] = useSetting<string>("learnLang");
  const [knownLang] = useSetting<string>("knownLang");
  const [local, setLocal] = useState({ query: "", limit: 24 });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const toolbar = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const collections = useStoryCollections();
  const view = state ?? local;
  const update = onState ?? setLocal;
  const query = view.query;
  const limit = view.limit;
  const setQuery = (query: string) => update({ ...view, query, limit: 24 });
  const setLimit = (next: number) => update({ ...view, limit: next });
  const [savedCategory, setCategory] = useSetting<string>("filterType");
  const [savedCoverage, setCoverage] = useSetting<string>("filterCatalogueCoverage");
  const [savedLength, setLength] = useSetting<string>("filterLength");
  const [savedAuthor, setAuthor] = useSetting<string>("filterAuthor");
  const [savedLabel, setLabel] = useSetting<string>("filterLabel");
  const [savedOrigin, setOrigin] = useSetting<string>("filterOrigin");
  const [adjustment, setAdjustment] = useState("");
  const savedFilters: LibraryFilterValues = {type:savedCategory, coverage:savedCoverage, length:savedLength, author:savedAuthor, label:savedLabel, origin:savedOrigin};
  const setters = {
    type: setCategory,
    coverage: setCoverage,
    length: setLength,
    author: setAuthor,
    label: setLabel,
    origin: setOrigin,
  };
  const saveFilters = (next: LibraryFilterValues) => {
    for (const key of Object.keys(DEFAULT_LIBRARY_FILTERS) as LibraryFilterKey[]) if (next[key] !== savedFilters[key]) setters[key](next[key]);
  };
  const changeFilter = (key: LibraryFilterKey, value: string) => {
    if (filterCount(context, {...filters, [key]:value}) === 0 && context.length) {
      setAdjustment("That choice has no matching texts with your other filters. Choose an available option or reset filters.");
      return;
    }
    saveFilters({...filters,[key]:value});
    setAdjustment("");
    setLimit(PAGE_SIZE);
  };
  const resetFilters = () => {
    setAdjustment("");
    for (const key of Object.keys(
      DEFAULT_LIBRARY_FILTERS,
    ) as LibraryFilterKey[]) {
      setters[key](DEFAULT_LIBRARY_FILTERS[key]);
    }
    setLimit(PAGE_SIZE);
  };
  const showAllTranslations = () => {
    resetFilters();
    setCoverage("bilingual");
    setQuery("");
  };
  const openFilters = () => {
    setFiltersOpen(true);
    requestAnimationFrame(() => {
      if (!panel.current) return;
      panel.current.style.scrollMarginTop = `${(document.querySelector("header")?.getBoundingClientRect().height ?? 49) + (toolbar.current?.getBoundingClientRect().height ?? 0)}px`;
      panel.current.scrollIntoView?.({ block: "start", behavior: "instant" });
      panel.current
        .querySelector<HTMLButtonElement>("button")
        ?.focus({ preventScroll: true });
    });
  };
  const closeFilters = () => {
    setFiltersOpen(false);
    toolbar.current
      ?.querySelector<HTMLButtonElement>("button")
      ?.focus({ preventScroll: true });
  };

  const available = useMemo(
    () => TEXT_TEMPLATES.filter(text => text.translations[learnLang] || text.translations[knownLang]),
    [learnLang, knownLang],
  );
  const pairCount = available.filter(text => hasTranslationPair(text, learnLang, knownLang)).length;
  const collectionTexts = useMemo(() => {
    if (collection === "all") return available;
    const ids =
      collection === "favourites"
        ? new Set(collections.favourites)
        : new Set(collections.history.map((entry) => entry.id));
    const selected = available.filter((text) => ids.has(text.id));
    if (collection === "history") {
      const order = new Map(
        collections.history.map((entry, index) => [entry.id, index]),
      );
      selected.sort((a, b) => order.get(a.id)! - order.get(b.id)!);
    }
    return selected;
  }, [available, collection, collections.favourites, collections.history]);
  const context = useMemo(() => filterContext(collectionTexts, learnLang, knownLang, query), [collectionTexts,learnLang,knownLang,query]);
  const catalogueContext = useMemo(() => filterContext(TEXT_TEMPLATES, learnLang, knownLang, ''), [learnLang, knownLang]);
  const rememberedFilters = normalizeSavedFilters(catalogueContext, savedFilters);
  const filters = recoverFilters(context,rememberedFilters);
  const {author,label,origin,type:category,coverage,length} = filters;
  useEffect(() => {
    // Only removed catalogue options are discarded. Recovery for a temporary
    // search, language pair or collection must not overwrite the user's choices.
    saveFilters(rememberedFilters);
    const adjusted = (Object.keys(DEFAULT_LIBRARY_FILTERS) as LibraryFilterKey[]).filter(key=>rememberedFilters[key]!==filters[key]);
    setAdjustment(adjusted.length
      ? `Adjusted ${adjusted.map(key=>FILTER_NAMES[key]).join(", ")} for this view to keep matching texts available. Your saved filters are kept and will apply again when they match.`
      : '');
  }, [savedCategory,savedCoverage,savedLength,savedAuthor,savedLabel,savedOrigin,context,catalogueContext]);
  const readingLanguage = (text: TextTemplate) => chooseReadingLanguage(text,learnLang,knownLang);
  const texts = useMemo(
    () => {
      const matched = context.filter(row=>matchesLibraryFilters(row,filters)).map(row=>row.text);
      if (collection !== "all") return matched;
      return matched.sort((a,b) =>
        Number(hasTranslationPair(b, learnLang, knownLang)) - Number(hasTranslationPair(a, learnLang, knownLang)) ||
        classicDiscoveryRank(a, learnLang) - classicDiscoveryRank(b, learnLang));
    },
    [
      context,
      category,
      coverage,
      length,
      query,
      knownLang,
      learnLang,
      author,
      label,
      origin,
    ],
  );
  const learnLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === learnLang)?.nativeName ??
    learnLang;
  const knownLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === knownLang)?.nativeName ??
    knownLang;
  const lengthUnit = coverage === "catalogue" ? "words / CJK characters" : learnLang === "zh" ? "characters" : "words";
  const activeCount = (Object.keys(filters) as LibraryFilterKey[]).filter(
    (key) => filters[key] !== DEFAULT_LIBRARY_FILTERS[key],
  ).length;
  const authorCountry = available.flatMap(t => authorProfile(catalogueMetadata(t).author).countries ?? []).find(c => `author-country:${c.code}` === origin);
  const originLabel = authorCountry ? `${authorCountry.name} (author connection)` :
    origin === "unknown"
      ? "Origin not recorded"
      : (available
          .map(catalogueMetadata)
          .find((metadata) => metadata.origin?.id === origin)?.origin?.label ??
        origin);
  const activeFacets = ([
    ["type", CATEGORY_LABELS[category as TextCategory]],
    ["author", author],
    ["label", label],
    ["origin", originLabel],
    ["length", length === "tiny" ? `Up to 100 ${lengthUnit}` : `101–300 ${lengthUnit}`],
    ["coverage", coverage === "all" ? "In learning language" : "Translations"],
  ] as [LibraryFilterKey, string][]).filter(([key]) => filters[key] !== DEFAULT_LIBRARY_FILTERS[key]);
  // Coverage alone does not mean the complete translated collection is shown.
  // A saved Story/Grimm facet or search can legitimately leave just one result.
  const showingAllTranslations = coverage === "bilingual" && !query.trim() &&
    (Object.keys(DEFAULT_LIBRARY_FILTERS) as LibraryFilterKey[]).every(key =>
      key === "coverage" || filters[key] === DEFAULT_LIBRARY_FILTERS[key]);
  const emptyCollection = collection !== "all" && collectionTexts.length === 0;
  const matchingPairs = texts.filter(text => hasTranslationPair(text, learnLang, knownLang)).length;
  const collectionTitle =
    collection === "favourites"
      ? "My favourites"
      : collection === "history"
        ? "History"
        : "Library";
  return (
    <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col pb-6">
      <div className="sr-only">
        <PageHeader title={collectionTitle} />
      </div>
      <div
        ref={toolbar}
        className="sticky top-[var(--fas-header-height,49px)] z-20 border-b border-line bg-paper px-[8px] py-[8px] sm:px-4 sm:py-3"
      >
        <label className="sr-only" htmlFor="story-search">
          Search stories and authors
        </label>
        <div className="flex min-w-0 items-start gap-2">
          <input
            id="story-search"
            aria-label="Search stories and authors"
            type="search"
            placeholder="Search stories"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-11 w-full min-w-0 flex-1 rounded-xl border border-line bg-panel px-3 text-base text-ink"
          />
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="library-filter-panel"
            onClick={filtersOpen ? closeFilters : openFilters}
            className="min-h-11 shrink-0 rounded-xl border border-line bg-panel px-3 font-semibold"
          >
            Filters{activeCount > 0 ? ` (${activeCount})` : ""}
          </button>
        </div>
        <p role="status" className="mt-2 text-sm text-muted">
          {collection === "all" && coverage === "bilingual"
            ? matchingPairs < pairCount ? `${matchingPairs} of ${pairCount} translations` : `${pairCount} translations`
            : `${texts.length} texts available`}
        </p>
      </div>
      {collection === "all" && <div className="flex flex-wrap gap-2 border-b border-line px-[8px] py-[6px] sm:px-4 sm:py-2" aria-label="Browse catalogue">
        <button type="button" className="min-h-11 rounded-xl border border-line px-3" onClick={resetFilters}>All texts</button>
        <button type="button" aria-pressed={label === "Classics" && coverage === "catalogue"} className="min-h-11 rounded-xl border border-line px-3" onClick={() => { resetFilters(); setLabel("Classics"); setQuery(""); }}>Famous classics</button>
        <button type="button" aria-label={`Show all ${pairCount} translations`} aria-pressed={showingAllTranslations} className={`min-h-11 rounded-xl border px-3 ${showingAllTranslations ? "border-accent bg-accent-soft text-accent" : "border-line"}`} onClick={showAllTranslations}>Translations · {pairCount}</button>
      </div>}
      <div id="library-filter-panel" ref={panel} hidden={!filtersOpen}>
        {filtersOpen && (
          <LibraryFilters
            available={available}
            language={learnLang}
            filters={filters}
            onChange={changeFilter}
            count={(key,value)=>filterCount(context,{...filters,[key]:value})}
            onReset={resetFilters}
            onClose={closeFilters}
          />
        )}
      </div>
      {adjustment && <p role="status" className="border-b border-line px-[8px] py-[6px] sm:px-4 sm:py-2 text-sm text-muted">{adjustment}</p>}
      {activeFacets.length > 0 && (
        <div aria-label="Active filters" className="flex flex-wrap gap-1 border-b border-line px-[8px] py-1 sm:px-4">
          {activeFacets.map(([key, text]) => <button key={key} type="button"
            aria-label={`Remove ${FILTER_NAMES[key]} filter: ${text}`}
            className="min-h-11 max-w-full break-words rounded-full border border-line bg-panel px-3 text-left text-xs text-muted"
            onClick={() => changeFilter(key, DEFAULT_LIBRARY_FILTERS[key])}>
            {text} <span aria-hidden="true">×</span>
          </button>)}
        </div>
      )}
      {collection === "all" && (
        <CatalogueCoverage
          texts={TEXT_TEMPLATES}
          learnLang={learnLang}
          knownLang={knownLang}
          coverage={coverage}
          query={query}
          onIncludeUntranslated={() => changeFilter("coverage", "catalogue")}
          onAuthors={onAuthors}
        />
      )}
      {collections.error && (
        <p role="alert" className="p-4 text-danger">
          {collections.error}
        </p>
      )}
      {texts.length === 0 ? (
        <div className="p-5">
          <p>
            {emptyCollection
              ? collection === "favourites"
                ? "No favourites yet."
                : "No listening history yet."
              : "No stories match your search, language pair or filters."}
          </p>
          {emptyCollection ? (
            <p className="mt-2 text-sm text-muted">
              {collection === "favourites"
                ? "Tap a story’s heart to save it here."
                : "Start listening to a story to see it here."}
            </p>
          ) : (
            collection !== "all" && (
              <p className="mt-2 text-sm text-muted">
                Your saved stories are still saved. Check the active filters or reset filters to show stories in your selected languages.
              </p>
            )
          )}
          <button
            type="button"
            onClick={openFilters}
            className="mt-3 min-h-11 rounded-xl border border-line px-4 font-semibold"
          >
            Open filters
          </button>
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="ml-2 mt-3 min-h-11 rounded-xl border border-line px-4 font-semibold"
            >
              Clear search
            </button>
          )}
          {!emptyCollection && collection !== "all" && onSettings && (
            <button
              type="button"
              onClick={onSettings}
              className="ml-2 mt-3 min-h-11 rounded-xl border border-line px-4 font-semibold"
            >
              Language settings
            </button>
          )}

        </div>
      ) : (
        <ul className="divide-y divide-line" aria-label="Short texts">
          {texts.slice(0, limit).map((t) => {
            const metadata = catalogueMetadata(t);
            const reading = readingLanguage(t);
            const readingLabel = SUPPORTED_LANGUAGES.find(l => l.code === reading)?.nativeName ?? reading;
            const paired = hasTranslationPair(t, learnLang, knownLang);
            const words = textLength(t.translations[reading]!, reading);
            return (
              <li key={t.id} className="flex min-w-0 items-start pr-2">
                <button
                  type="button"
                  onClick={() => onSelect(t.id, reading === learnLang ? undefined : reading)}
                  className="flex min-h-11 min-w-0 flex-1 items-start gap-[8px] p-[8px] sm:gap-3 sm:p-4 text-left hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <StoryIllustration id={t.id} thumbnail />
                  <span className="flex min-w-0 flex-1 flex-col gap-1 break-words">
                  <span className="break-words font-semibold text-ink">
                    {t.translationCredits?.[reading]?.title ?? t.title}
                  </span>
                  {t.translationCredits?.[reading]?.title &&
                    t.translationCredits[reading].title !== t.title && (
                      <span className="text-sm text-muted">{t.title}</span>
                    )}
                  <span className="text-sm text-muted">{metadata.author}</span>
                  <span className="text-sm text-muted">
                    {CATEGORY_LABELS[t.category]} · {words} {reading === "zh" ? "characters" : "words"} ·{" "}
                    {paired
                      ? `${learnLabel} / ${knownLabel}`
                      : `Read in ${readingLabel}`}
                  </span>
                  {!t.translations[learnLang] && <span className="text-sm text-muted">{learnLabel} translation unavailable</span>}
                  </span>
                </button>
                <div className="pt-2">
                  <StoryFavouriteButton
                    templateId={t.id}
                    title={t.translationCredits?.[reading]?.title ?? t.title}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {texts.length > limit && (
        <button
          type="button"
          onClick={() => setLimit(limit + PAGE_SIZE)}
          className="min-h-11 rounded-xl border border-line bg-panel px-4 py-2 font-semibold"
        >
          Show more texts
        </button>
      )}
    </div>
  );
}
