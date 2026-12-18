import { useMemo } from "react";
import { authorProfile } from "../data/authors";
import { catalogueMetadata } from "../data/catalogueMetadata";
import type { TextTemplate } from "../data/texts";

import { DEFAULT_LIBRARY_FILTERS, type LibraryFilterKey, type LibraryFilterValues } from "../data/libraryFiltering";
export { DEFAULT_LIBRARY_FILTERS, type LibraryFilterKey, type LibraryFilterValues } from "../data/libraryFiltering";

export function LibraryFilters({
  available,
  language,
  filters,
  onChange,
  count,
  onReset,
  onClose,
}: {
  available: TextTemplate[];
  language: string;
  filters: LibraryFilterValues;
  count: (key: LibraryFilterKey, value: string) => number;
  onChange: (key: LibraryFilterKey, value: string) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const metadata = useMemo(() => available.map(catalogueMetadata), [available]);
  const values = (items: string[]) =>
    [...new Set(items)].sort().map((value) => ({ value, label: value }));
  const unit = filters.coverage === "catalogue" ? "words / CJK characters" : language === "zh" ? "characters" : "words";
  const fields: {
    key: LibraryFilterKey;
    label: string;
    options: { value: string; label: string }[];
  }[] = [
    {
      key: "coverage",
      label: "Catalogue view",
      options: [
        { value: "catalogue", label: "Full catalogue · all languages" },
        { value: "bilingual", label: "Translated for my language pair" },
        { value: "all", label: "In my learning language" },
      ],
    },
    {
      key: "type",
      label: "Type",
      options: [
        { value: "all", label: "All types" },
        { value: "story", label: "Short story" },
        { value: "fable", label: "Fable" },
        { value: "poem", label: "Poem" },
        { value: "proverb", label: "Proverbs" },
      ],
    },
    {
      key: "length",
      label: "Length",
      options: [
        { value: "all", label: "All lengths" },
        { value: "tiny", label: `Up to 100 ${unit}` },
        { value: "brief", label: `101–300 ${unit}` },
      ],
    },
    {
      key: "author",
      label: "Author",
      options: [
        { value: "all", label: "All authors" },
        ...values(metadata.map((m) => m.author)),
      ],
    },
    {
      key: "label",
      label: "Label",
      options: [
        { value: "all", label: "All labels" },
        ...values(metadata.flatMap((m) => m.labels)),
      ],
    },
    {
      key: "origin",
      label: "Country / cultural origin",
      options: [
        { value: "all", label: "All origins" },
        ...[...new Map(metadata.flatMap(m => (authorProfile(m.author).countries ?? []).map(c => [c.code, c] as const))).values()].sort((a,b)=>a.name.localeCompare(b.name)).map(c => ({value:`author-country:${c.code}`,label:`${c.name} (author connection)`})),
        ...[
          ...new Map(
            metadata.flatMap((m) =>
              m.origin ? [[m.origin.id, m.origin] as const] : [],
            ),
          ).values(),
        ]
          .sort((a, b) => a.label.localeCompare(b.label))
          .map((origin) => ({ value: origin.id, label: origin.label })),
        { value: "unknown", label: "Origin not recorded" },
      ],
    },
  ];

  return (
    <section
      aria-labelledby="library-filters-heading"
      className="border-b border-line bg-panel p-4"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="library-filters-heading" className="font-semibold">
          Filter stories
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-xl border border-line px-4 font-semibold"
        >
          Close filters
        </button>
      </div>
      <p className="mb-3 text-sm text-muted">Counts reflect your search, collection and other filters. Choices with no matching texts are unavailable.</p>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        {fields.map(({ key, label, options }) => (
          <label
            key={key}
            className="flex min-w-0 flex-col gap-2 text-sm font-semibold"
          >
            {label}
            <select
              aria-label={label}
              className="min-h-11 w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2 text-base text-ink"
              value={filters[key]}
              onChange={(event) => onChange(key, event.target.value)}
            >
              {!options.some((option) => option.value === filters[key]) && (
                <option value={filters[key]}>
                  {filters[key]} (not available in this language)
                </option>
              )}
              {options.map((option) => (
                <option key={option.value} value={option.value} disabled={count(key, option.value) === 0 && option.value !== DEFAULT_LIBRARY_FILTERS[key]}>
                  {option.label} ({count(key, option.value)})
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 min-h-11 rounded-xl border border-line px-4 font-semibold"
      >
        Reset filters
      </button>
    </section>
  );
}
