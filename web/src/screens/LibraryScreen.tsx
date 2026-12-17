import { useMemo } from "react";
import { PageHeader, useSetting } from "@freeappstore/sdk/ui";
import { TEXT_TEMPLATES, SUPPORTED_LANGUAGES, type TextCategory } from "../data/texts";

const CATEGORY_LABELS: Record<TextCategory, string> = {
  poem: "Poem",
  story: "Story",
  fable: "Fable",
  proverb: "Proverbs",
};

const CATEGORY_ICONS: Record<TextCategory, string> = {
  poem: "🎭",
  story: "📖",
  fable: "🦊",
  proverb: "💡",
};

interface LibraryScreenProps {
  onSelect: (templateId: string) => void;
}

export function LibraryScreen({ onSelect }: LibraryScreenProps) {
  const [learnLang] = useSetting<string>("learnLang");
  const [knownLang] = useSetting<string>("knownLang");

  const availableTexts = useMemo(() => {
    return TEXT_TEMPLATES.filter(
      (t) =>
        t.translations[learnLang] !== undefined &&
        t.translations[knownLang] !== undefined
    );
  }, [learnLang, knownLang]);

  const learnLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === learnLang)?.nativeName ?? learnLang;
  const knownLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === knownLang)?.nativeName ?? knownLang;

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader title="Library" />

      {/* Language pair badge */}
      <div className="flex flex-wrap items-center gap-2 px-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-deep)] px-3 py-1 text-sm font-semibold">
          <span>{learnLabel}</span>
          <span aria-hidden="true">→</span>
          <span>{knownLabel}</span>
        </span>
        <span className="text-[var(--muted)] text-sm">
          {availableTexts.length} text{availableTexts.length !== 1 ? "s" : ""} available
        </span>
      </div>

      {availableTexts.length === 0 ? (
        <div className="mx-4 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-8 text-center">
          <p className="text-[var(--muted)] text-sm">
            No texts available for this language pair yet.
            <br />
            Try changing your languages in Settings.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3 px-4" role="list">
          {availableTexts.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => onSelect(t.id)}
                className="w-full text-left rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-[var(--ink)] leading-snug">
                      {t.title}
                    </span>
                    <span className="text-sm text-[var(--muted)]">{t.author}</span>
                  </div>
                  <span
                    className="shrink-0 text-xl"
                    aria-label={CATEGORY_LABELS[t.category]}
                  >
                    {CATEGORY_ICONS[t.category]}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs rounded-full bg-[var(--paper)] border border-[var(--line)] px-2 py-0.5 text-[var(--muted)]">
                    {CATEGORY_LABELS[t.category]}
                  </span>
                  <span className="text-xs text-[var(--muted)]">
                    {(t.translations[learnLang] ?? []).length} sentences
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
