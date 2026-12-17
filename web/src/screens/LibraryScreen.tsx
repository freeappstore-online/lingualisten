import { useMemo, useRef, useState } from "react";
import { PageHeader, useSetting } from "@freeappstore/sdk/ui";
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
  onSelect: (id: string) => void;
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
  const [coverage, setCoverage] = useSetting<string>("filterCoverage");
  const [length, setLength] = useSetting<string>("filterLength");
  const [author, setAuthor] = useSetting<string>("filterAuthor");
  const [label, setLabel] = useSetting<string>("filterLabel");
  const [origin, setOrigin] = useSetting<string>("filterOrigin");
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
      panel.current.style.scrollMarginTop = `${49 + (toolbar.current?.getBoundingClientRect().height ?? 0)}px`;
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
    () => TEXT_TEMPLATES.filter((t) => t.translations[learnLang]),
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
  const matchesFilters = (t: TextTemplate, requireTranslation = true) => {
    const metadata = catalogueMetadata(t);
    const words = textLength(t.translations[learnLang]!, learnLang);
    const searchable =
      `${t.title} ${t.author} ${t.translationCredits?.[learnLang]?.title ?? ""}`.toLocaleLowerCase();
    return (
      searchable.includes(query.trim().toLocaleLowerCase()) &&
      (category === "all" || t.category === category) &&
      (author === "all" || metadata.author === author) &&
      (label === "all" || metadata.labels.includes(label)) &&
      (origin === "all" || (metadata.origin?.id ?? "unknown") === origin) &&
      (!requireTranslation ||
        coverage === "all" ||
        t.translations[knownLang]?.length ===
          t.translations[learnLang]?.length) &&
      (length === "all" ||
        (length === "tiny" ? words <= 100 : words > 100 && words <= 300))
    );
  };
  const texts = useMemo(
    () => collectionTexts.filter((t) => matchesFilters(t)),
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
  const lengthUnit = learnLang === "zh" ? "characters" : "words";
  const activeCount = (Object.keys(filters) as LibraryFilterKey[]).filter(
    (key) => filters[key] !== DEFAULT_LIBRARY_FILTERS[key],
  ).length;
  const originLabel =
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
    coverage === "all" && "Includes untranslated texts",
  ]
    .filter(Boolean)
    .join(" · ");
  const emptyCollection =
    collection === "favourites"
      ? collections.favourites.length === 0
      : collection === "history" && collections.history.length === 0;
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
        className="sticky top-[49px] z-20 border-b border-line bg-paper px-4 py-3"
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
          {texts.length} texts available · {learnLabel} → {knownLabel}
        </p>
      </div>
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
          onIncludeUntranslated={() => changeFilter("coverage", "all")}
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
                Your saved stories may use another language. Showing{" "}
                {learnLabel} → {knownLabel}.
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
              Choose “All in learning language” in Filters to include
              untranslated works.
            </p>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-line" aria-label="Short texts">
          {texts.slice(0, limit).map((t) => {
            const metadata = catalogueMetadata(t);
            const paired =
              t.translations[knownLang]?.length ===
              t.translations[learnLang]?.length;
            const words = textLength(t.translations[learnLang]!, learnLang);
            return (
              <li key={t.id} className="flex min-w-0 items-start pr-2">
                <button
                  type="button"
                  onClick={() => onSelect(t.id)}
                  className="flex min-h-11 min-w-0 flex-1 flex-col gap-1 p-4 text-left hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <span className="break-words font-semibold text-ink">
                    {t.translationCredits?.[learnLang]?.title ?? t.title}
                  </span>
                  {t.translationCredits?.[learnLang]?.title &&
                    t.translationCredits[learnLang].title !== t.title && (
                      <span className="text-sm text-muted">{t.title}</span>
                    )}
                  <span className="text-sm text-muted">{metadata.author}</span>
                  <span className="text-sm text-muted">
                    {CATEGORY_LABELS[t.category]} · {words} {lengthUnit} ·{" "}
                    {paired
                      ? `${learnLabel} / ${knownLabel}`
                      : `${learnLabel} only`}
                  </span>
                </button>
                <div className="pt-2">
                  <StoryFavouriteButton
                    templateId={t.id}
                    title={t.translationCredits?.[learnLang]?.title ?? t.title}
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
