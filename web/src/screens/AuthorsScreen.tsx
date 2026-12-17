import { useMemo, useState } from "react";
import { PageHeader, useSetting } from "@freeappstore/sdk/ui";
import { SUPPORTED_LANGUAGES } from "../data/languages";
import {
  authorDirectory,
  authorStories,
  authorCountryGroups,
} from "../data/authors";
import { AuthorPortrait } from "../components/AuthorPortrait";
export function AuthorsScreen({
  authorId,
  onAuthor,
  onSelect,
  search,
  onSearch,
  country,
  onCountry,
}: {
  authorId?: string;
  country?: string;
  onCountry?: (code: string | undefined) => void;
  search?: string;
  onSearch?: (value: string) => void;
  onAuthor: (id: string) => void;
  onSelect: (id: string, language?: string) => void;
}) {
  const [localCountry, setLocalCountry] = useState<string>();
  const selectedCountry = country ?? localCountry;
  const setCountry = onCountry ?? setLocalCountry;
  const [localQuery, setLocalQuery] = useState("");
  const query = search ?? localQuery;
  const setQuery = onSearch ?? setLocalQuery;
  const [learn] = useSetting<string>("learnLang");
  const authors = useMemo(authorDirectory, []);
  const author = authors.find((a) => a.id === authorId);
  const [limit, setLimit] = useState(24);
  if (authorId) {
    if (!author)
      return (
        <div className="p-4">
          <PageHeader title="Author unavailable" />
          <p>This author is not in the current catalogue.</p>
        </div>
      );
    const stories = authorStories(author.name).sort(
      (a, b) =>
        Number(!!b.translations[learn]) - Number(!!a.translations[learn]),
    );
    return (
      <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-5 p-4 pb-8">
        <div>
          <h1 className="text-xl font-semibold">{author.name}</h1>
          {author.dates && <p className="text-muted">{author.dates}</p>}
        </div>
        <AuthorPortrait author={author} full />
        <section aria-labelledby="biography">
          <h2 id="biography" className="mb-2 font-semibold">
            Biography
          </h2>
          {author.countries?.length ? (
            <p className="mb-3 text-sm text-muted">
              Country connections:{" "}
              {author.countries.map((c) => c.name).join(" / ")}
              {author.countryNote && <> · {author.countryNote}</>}
            </p>
          ) : (
            <p className="mb-3 text-sm text-muted">
              Country not recorded / traditions
            </p>
          )}
          <p>
            {author.biography ??
              "A verified biography is not recorded for this author or credited tradition. The story sources below retain the attribution supplied by their publishers."}
          </p>
          {author.sources && (
            <ul className="mt-3 text-sm text-muted">
              {author.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    className="inline-block min-h-11 py-3 underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {source.title}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="author-works">
          <h2 id="author-works" className="font-semibold">
            Works in the library ({stories.length})
          </h2>
          <p className="my-2 text-sm text-muted">
            All catalogue languages are shown, with your learning language
            first. Reading another language here does not change your saved
            learning language.
          </p>
          <ul className="divide-y divide-line">
            {stories.slice(0, limit).map((story) => {
              const available = Object.keys(story.translations);
              const language = story.translations[learn]
                ? learn
                : story.translations.en
                  ? "en"
                  : available[0];
              const label =
                SUPPORTED_LANGUAGES.find((l) => l.code === language)
                  ?.nativeName ?? language;
              return (
                <li key={story.id}>
                  <button
                    type="button"
                    className="min-h-11 w-full min-w-0 py-4 text-left"
                    onClick={() =>
                      onSelect(
                        story.id,
                        language === learn ? undefined : language,
                      )
                    }
                  >
                    <span className="block break-words font-semibold">
                      {story.translationCredits?.[language]?.title ??
                        story.title}
                    </span>
                    <span className="text-sm text-muted">
                      Read in {label} ·{" "}
                      {available
                        .map(
                          (code) =>
                            SUPPORTED_LANGUAGES.find((l) => l.code === code)
                              ?.nativeName ?? code,
                        )
                        .join(" / ")}
                    </span>
                    {!story.translations[learn] && (
                      <span className="block text-sm text-muted">
                        Unavailable in your current learning language
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {stories.length > limit && (
            <button
              type="button"
              className="min-h-11 rounded-xl border border-line px-4"
              onClick={() => setLimit((n) => n + 24)}
            >
              Show more works
            </button>
          )}
        </section>
      </div>
    );
  }
  const groups = authorCountryGroups(authors);
  const activeGroup = groups.find((group) => group.code === selectedCountry);
  const normalized = query.trim().toLocaleLowerCase();
  const matches = (a: (typeof authors)[number]) =>
    `${a.name} ${a.biography ?? ""} ${a.countries?.map((c) => c.name).join(" ") ?? ""}`
      .toLocaleLowerCase()
      .includes(normalized);
  const filtered = (
    selectedCountry === "all" ? authors : (activeGroup?.authors ?? [])
  ).filter(
    (a) =>
      matches(a) ||
      (activeGroup?.name.toLocaleLowerCase().includes(normalized) ?? false),
  );
  const filteredGroups = groups
    .map((group) => ({
      ...group,
      matched: group.name.toLocaleLowerCase().includes(normalized)
        ? group.authors
        : group.authors.filter(matches),
    }))
    .filter((group) => group.matched.length > 0);
  return (
    <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col pb-6">
      <div className="sr-only">
        <PageHeader title="Authors" />
      </div>
      <div className="authors-toolbar sticky top-[49px] z-20 border-b border-line bg-paper p-4">
        <label htmlFor="author-search" className="sr-only">
          Search authors or countries
        </label>
        <input
          id="author-search"
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(24);
          }}
          placeholder="Search authors or countries"
          className="min-h-11 w-full min-w-0 rounded-xl border border-line bg-panel px-3 text-base"
        />
        <p role="status" className="mt-2 text-sm text-muted">
          {selectedCountry
            ? `${filtered.length} ${filtered.length === 1 ? "author" : "authors / credits"} · ${selectedCountry === "all" ? "All countries" : (activeGroup?.name ?? "Country unavailable")}`
            : `${authors.length} authors / credits · ${groups.filter((group) => group.code !== "unrecorded").length} countries`}
        </p>
        <div className="authors-toolbar-actions mt-2 flex gap-2 text-sm">
          <button
            type="button"
            className="min-h-11 rounded-xl border border-line px-2 py-2"
            aria-label={selectedCountry ? "All countries" : "All authors"}
            onClick={() => setCountry(selectedCountry ? undefined : "all")}
          >
            {selectedCountry ? "Countries" : "All authors"}
          </button>
          {query && (
            <button
              type="button"
              className="min-h-11 rounded-xl border border-line px-2 py-2"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              Clear
            </button>
          )}
        </div>
      </div>
      {!selectedCountry ? (
        <>
          <p className="px-4 pt-4 text-sm text-muted">
            Choose a country to load all its authors in this library. Country
            connections come from biographies; traditions and unverified
            countries have their own group.
          </p>
          <ul className="divide-y divide-line">
            {filteredGroups.map((group) => (
              <li key={group.code}>
                <button
                  type="button"
                  className="min-h-11 w-full min-w-0 p-4 text-left"
                  onClick={() => setCountry(group.code)}
                >
                  <span className="block break-words font-semibold">
                    {group.name}
                  </span>
                  <span className="text-sm text-muted">
                    {group.matched.length}{" "}
                    {group.matched.length === 1
                      ? "author"
                      : "authors / credits"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {filteredGroups.length === 0 && (
            <p className="p-4">No authors or countries match your search.</p>
          )}
        </>
      ) : (
        <>
          <ul className="divide-y divide-line">
            {filtered.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  className="flex min-h-11 w-full min-w-0 items-center gap-4 p-4 text-left"
                  onClick={() => {
                    setLimit(24);
                    onAuthor(a.id);
                  }}
                >
                  <AuthorPortrait author={a} />
                  <span className="min-w-0">
                    <span className="block break-words font-semibold">
                      {a.name}
                    </span>
                    <span className="text-sm text-muted">
                      {authorStories(a.name).length} works
                      {a.dates ? ` · ${a.dates}` : ""}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {filtered.length === 0 && (
            <p className="p-4">No authors match your search.</p>
          )}
        </>
      )}
    </div>
  );
}
