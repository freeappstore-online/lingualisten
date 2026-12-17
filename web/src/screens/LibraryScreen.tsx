import { useMemo, useState } from "react";
import { PageHeader, useSetting } from "@freeappstore/sdk/ui";
import { catalogueMetadata } from "../data/catalogueMetadata";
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
}: {
  onSelect: (id: string) => void;
  state?: { query: string; limit: number };
  onState?: (state: { query: string; limit: number }) => void;
  onSettings?: () => void;
}) {
  const [learnLang] = useSetting<string>("learnLang");
  const [knownLang] = useSetting<string>("knownLang");
  const [local, setLocal] = useState({ query: "", limit: 24 });
  const view = state ?? local;
  const update = onState ?? setLocal;
  const query = view.query;
  const limit = view.limit;
  const setQuery = (query: string) => update({ ...view, query, limit: 24 });
  const setLimit = (next: number) => update({ ...view, limit: next });
  const [category] = useSetting<string>("filterType");
  const [coverage] = useSetting<string>("filterCoverage");
  const [length] = useSetting<string>("filterLength");
  const [author] = useSetting<string>("filterAuthor");
  const [label] = useSetting<string>("filterLabel");
  const [origin] = useSetting<string>("filterOrigin");

  const available = useMemo(
    () => TEXT_TEMPLATES.filter((t) => t.translations[learnLang]),
    [learnLang],
  );
  const bilingualCount = available.filter(
    (t) =>
      t.translations[knownLang]?.length === t.translations[learnLang]?.length,
  ).length;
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
    () => available.filter((t) => matchesFilters(t)),
    [
      available,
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
    available.some((t) => matchesFilters(t, false));
  const learnLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === learnLang)?.nativeName ??
    learnLang;
  const knownLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === knownLang)?.nativeName ??
    knownLang;
  const lengthUnit = learnLang === "zh" ? "characters" : "words";
  return (
    <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col pb-6">
      <div className="sr-only">
        <PageHeader title="Library" />
      </div>
      <div className="sticky top-[49px] z-20 border-b border-line bg-paper px-4 py-3">
        <label className="sr-only" htmlFor="story-search">
          Search stories and authors
        </label>
        <input
          id="story-search"
          aria-label="Search stories and authors"
          type="search"
          placeholder="Search stories"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-h-11 w-full rounded-xl border border-line bg-panel px-4 text-ink"
        />
        <p role="status" className="mt-2 text-sm text-muted">
          {texts.length} texts available · {learnLabel} → {knownLabel}
          {[category, author, label, origin, length].filter(
            (value) => value !== "all",
          ).length > 0
            ? " · Filters active"
            : ""}
        </p>
      </div>
      {texts.length === 0 ? (
        <div className="p-5">
          <p>No stories match your search or Settings filters.</p>
          <button
            type="button"
            onClick={onSettings}
            className="mt-3 min-h-11 rounded-xl border border-line px-4 font-semibold"
          >
            Open Settings
          </button>
          {hasUntranslatedMatches && (
            <p className="mt-2 text-sm text-muted">
              Choose “All in learning language” in Settings to include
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
              <li key={t.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onSelect(t.id)}
                  className="flex min-h-11 w-full min-w-0 flex-col gap-1 p-4 text-left hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent"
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
