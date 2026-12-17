import { StoryIllustration } from "../components/StoryIllustration";
import { useEffect, useMemo, useRef, useState } from "react";
import { PageHeader, useSetting } from "@freeappstore/sdk/ui";
import { authorProfile } from "../data/authors";
import { catalogueSearchText, classicDiscoveryRank, normalizeCatalogueSearch } from "../data/classicDiscovery";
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
const PAGE_SIZE = 24;
// Chinese text is not delimited into words by spaces; display character counts.
const textLength = (passages: string[], language: string) =>
  language === "zh"
    ? Array.from(passages.join("").replace(/\s/gu, "")).length
    : passages.join(" ").split(/\s+/u).length;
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
  const [category, setCategory] = useSetting<string>("filterType");
  const [coverage, setCoverage] = useSetting<string>("filterCatalogueCoverage");
  const [length, setLength] = useSetting<string>("filterLength");
  const [savedAuthor, setAuthor] = useSetting<string>("filterAuthor");
  const [savedLabel, setLabel] = useSetting<string>("filterLabel");
  const [savedOrigin, setOrigin] = useSetting<string>("filterOrigin");
  // Saved selections from removed collections must not strand existing installs.
  // Validate against the whole active catalogue, not a language or collection subset.
  const metadata = useMemo(() => TEXT_TEMPLATES.map(catalogueMetadata), []);
  const author = savedAuthor === "all" || metadata.some(m => m.author === savedAuthor) ? savedAuthor : "all";
  const label = savedLabel === "all" || metadata.some(m => m.labels.includes(savedLabel)) ? savedLabel : "all";
  const origin = savedOrigin === "all" || metadata.some(m =>
    savedOrigin.startsWith("author-country:")
      ? authorProfile(m.author).countries?.some(c => `author-country:${c.code}` === savedOrigin)
      : (m.origin?.id ?? "unknown") === savedOrigin) ? savedOrigin : "all";
  useEffect(() => {
    if (savedAuthor !== author) setAuthor(author);
    if (savedLabel !== label) setLabel(label);
    if (savedOrigin !== origin) setOrigin(origin);
  }, [savedAuthor, author, savedLabel, label, savedOrigin, origin, setAuthor, setLabel, setOrigin]);
  const filters: LibraryFilterValues = {
    type: category,
    coverage,
    length,
    author,
    label,
    origin,
  };
  const setters = {
    type: setCategory,
    coverage: setCoverage,
    length: setLength,
    author: setAuthor,
    label: setLabel,
    origin: setOrigin,
  };
  const changeFilter = (key: LibraryFilterKey, value: string) => {
    setters[key](value);
    setLimit(PAGE_SIZE);
  };
  const resetFilters = () => {
    for (const key of Object.keys(
      DEFAULT_LIBRARY_FILTERS,
    ) as LibraryFilterKey[]) {
      setters[key](DEFAULT_LIBRARY_FILTERS[key]);
    }
    setLimit(PAGE_SIZE);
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
    () => TEXT_TEMPLATES,
    [learnLang],
  );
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
  const readingLanguage = (t: TextTemplate) => t.translations[learnLang] ? learnLang : t.translations[knownLang] ? knownLang : t.translations.en ? "en" : Object.keys(t.translations)[0];
  const matchesFilters = (t: TextTemplate, requireTranslation = true) => {
    const metadata = catalogueMetadata(t);
    const reading = readingLanguage(t);
    const words = textLength(t.translations[reading]!, reading);
    const searchable = catalogueSearchText(t);
    return (
      searchable.includes(normalizeCatalogueSearch(query)) &&
      (category === "all" || t.category === category) &&
      (author === "all" || metadata.author === author) &&
      (label === "all" || metadata.labels.includes(label)) &&
      (origin === "all" || (origin.startsWith("author-country:") ? authorProfile(metadata.author).countries?.some(country => `author-country:${country.code}` === origin) : (metadata.origin?.id ?? "unknown") === origin)) &&
      (coverage === "catalogue" ||
        (!!t.translations[learnLang] && (!requireTranslation || coverage === "all" ||
          t.translations[knownLang]?.length === t.translations[learnLang]?.length))) &&
      (length === "all" ||
        (length === "tiny" ? words <= 100 : words > 100 && words <= 300))
    );
  };
  const texts = useMemo(
    () => {
      const matched = collectionTexts.filter((t) => matchesFilters(t));
      if (collection !== "all") return matched;
      return matched.sort((a,b) => classicDiscoveryRank(a, learnLang) - classicDiscoveryRank(b, learnLang));
    },
    [
      collectionTexts,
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
  const hasUntranslatedMatches =
    coverage === "bilingual" &&
    texts.length === 0 &&
    collectionTexts.some((t) => matchesFilters(t, false));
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
  const summary = [
    category !== "all" && CATEGORY_LABELS[category as TextCategory],
    author !== "all" && author,
    label !== "all" && label,
    origin !== "all" && originLabel,
    length !== "all" &&
      (length === "tiny" ? `Up to 100 ${lengthUnit}` : `101–300 ${lengthUnit}`),
    coverage === "all" && "In learning language",
    coverage === "bilingual" && "Translated for my language pair",
  ]
    .filter(Boolean)
    .join(" · ");
  const emptyCollection = collection !== "all" && collectionTexts.length === 0;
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
        className="sticky top-[var(--fas-header-height,49px)] z-20 border-b border-line bg-paper px-4 py-3"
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
          {texts.length} texts available · {coverage === "catalogue" ? "all catalogue languages" : `${learnLabel} → ${knownLabel}`}
        </p>
      </div>
      {collection === "all" && <div className="flex flex-wrap gap-2 border-b border-line px-4 py-2" aria-label="Browse catalogue">
        <button type="button" className="min-h-11 rounded-xl border border-line px-3" onClick={resetFilters}>All texts</button>
        <button type="button" aria-pressed={label === "Classics" && coverage === "catalogue"} className="min-h-11 rounded-xl border border-line px-3" onClick={() => { resetFilters(); setLabel("Classics"); setQuery(""); }}>Famous classics</button>
        <button type="button" aria-pressed={coverage === "bilingual"} className="min-h-11 rounded-xl border border-line px-3" onClick={() => { resetFilters(); setCoverage("bilingual"); }}>Translated for me</button>
      </div>}
      <div id="library-filter-panel" ref={panel} hidden={!filtersOpen}>
        {filtersOpen && (
          <LibraryFilters
            available={available}
            language={learnLang}
            filters={filters}
            onChange={changeFilter}
            onReset={resetFilters}
            onClose={closeFilters}
          />
        )}
      </div>
      {summary && (
        <p className="border-b border-line px-4 py-2 text-sm text-muted">
          {summary}
        </p>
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
                Your saved stories are still saved. Check the active filters or choose Full catalogue to show all source languages.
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
          {hasUntranslatedMatches && (
            <p className="mt-2 text-sm text-muted">
              Choose “Full catalogue” in Filters to read an available source edition.
            </p>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-line" aria-label="Short texts">
          {texts.slice(0, limit).map((t) => {
            const metadata = catalogueMetadata(t);
            const reading = readingLanguage(t);
            const readingLabel = SUPPORTED_LANGUAGES.find(l => l.code === reading)?.nativeName ?? reading;
            const paired = !!t.translations[learnLang] &&
              t.translations[knownLang]?.length === t.translations[learnLang]?.length;
            const words = textLength(t.translations[reading]!, reading);
            return (
              <li key={t.id} className="flex min-w-0 items-start pr-2">
                <button
                  type="button"
                  onClick={() => onSelect(t.id, reading === learnLang ? undefined : reading)}
                  className="flex min-h-11 min-w-0 flex-1 items-start gap-3 p-4 text-left hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent"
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
