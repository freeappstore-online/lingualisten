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
  const learnLang = useSetting<string>("learnLang");
  const knownLang = useSetting<string>("knownLang");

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
      <div className="flex items-center gap-2 px-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-deep)] px-3 py-1 text-sm font-semibold">
          <span>{learnLabel}</span>
          <svg
            aria-hidden="true"
            className="w-3.5 h-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
          <span>{knownLabel}</span>
        </span>
        <span className="text-[var(--muted)] text-xs">Change in Settings</span>
      </div>

      {availableTexts.length === 0 ? (
        <div className="mx-4 rounded-2xl bg-[var(--panel)] border border-[var(--line)] p-8 text-center">
          <div className="text-4xl mb-3">📚</div>
          <p className="font-semibold text-[var(--ink)]">No texts for this language pair</p>
          <p className="text-sm text-[var(--muted)] mt-1">
            Try a different pair in Settings — currently supporting English, French, Spanish,
            German, Portuguese and Italian.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3 px-4" role="list">
          {availableTexts.map((t) => (
            <li key={t.id}>
              <button
                onClick={() => onSelect(t.id)}
                className="w-full text-left rounded-2xl bg-[var(--panel)] border border-[var(--line)] p-4 hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 group"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl mt-0.5" aria-hidden="true">
                    {CATEGORY_ICONS[t.category]}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[var(--ink)] group-hover:text-[var(--accent-deep)] truncate">
                      {t.title}
                    </p>
                    <p className="text-sm text-[var(--muted)] mt-0.5">{t.author}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs rounded-full bg-[var(--paper)] border border-[var(--line)] px-2 py-0.5 text-[var(--muted)]">
                        {CATEGORY_LABELS[t.category]}
                      </span>
                      <span className="text-xs text-[var(--muted)]">
                        {t.translations[learnLang]?.length ?? 0} sentences
                      </span>
                    </div>
                  </div>
                  <svg
                    aria-hidden="true"
                    className="w-5 h-5 text-[var(--muted)] group-hover:text-[var(--accent)] mt-1 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
