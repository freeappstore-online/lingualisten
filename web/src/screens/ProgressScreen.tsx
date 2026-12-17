import { useEffect, useMemo, useState } from "react";
import { PageHeader, useSetting } from "@freeappstore/sdk/ui";
import { getPreference } from "@freeappstore/sdk/persist";
import { TEXT_TEMPLATES, SUPPORTED_LANGUAGES } from "../data/texts";

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

function readListenedIds(): string[] {
  const result = getPreference<string[]>("lingualisten", "listenedIds", isStringArray);
  return result.ok ? (result.value ?? []) : [];
}

export function ProgressScreen() {
  const [learnLang] = useSetting<string>("learnLang");
  const [knownLang] = useSetting<string>("knownLang");

  // Re-read storage on every mount so progress is fresh when navigating here
  const [listenedIds, setListenedIds] = useState<string[]>(readListenedIds);

  useEffect(() => {
    setListenedIds(readListenedIds());

    // Also refresh when the tab regains focus (user may have finished a text
    // in another tab or came back from the player)
    const onFocus = () => setListenedIds(readListenedIds());
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const learnLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === learnLang)?.nativeName ?? learnLang;
  const knownLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === knownLang)?.nativeName ?? knownLang;

  const availableTexts = useMemo(
    () =>
      TEXT_TEMPLATES.filter(
        (t) =>
          t.translations[learnLang] !== undefined &&
          t.translations[knownLang] !== undefined
      ),
    [learnLang, knownLang]
  );

  const listenedCount = availableTexts.filter((t) => listenedIds.includes(t.id)).length;
  const totalCount = availableTexts.length;
  const pct = totalCount > 0 ? Math.round((listenedCount / totalCount) * 100) : 0;

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader title="Progress" />

      {/* Summary card */}
      <div className="mx-4 rounded-2xl bg-[var(--panel)] border border-[var(--line)] p-5">
        <p className="text-sm text-[var(--muted)] mb-1">
          {learnLabel} ← {knownLabel}
        </p>
        <p className="text-3xl font-bold text-[var(--ink)] font-[Fraunces] mb-3">
          {listenedCount} / {totalCount}
          <span className="text-base font-normal text-[var(--muted)] ml-2">texts listened</span>
        </p>

        {/* Progress bar */}
        <div
          className="w-full h-3 rounded-full bg-[var(--line)] overflow-hidden"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Listening progress"
        >
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-[var(--muted)] mt-1 text-right">{pct}% complete</p>
      </div>

      {/* Text list with status */}
      <div className="px-4">
        <h2 className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wide mb-3">
          All texts
        </h2>
        {availableTexts.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">
            No texts available for this language pair.
          </p>
        ) : (
          <ul className="flex flex-col gap-2" role="list">
            {availableTexts.map((t) => {
              const listened = listenedIds.includes(t.id);
              return (
                <li
                  key={t.id}
                  className="flex items-center gap-3 rounded-xl bg-[var(--panel)] border border-[var(--line)] px-4 py-3"
                >
                  <span
                    className={[
                      "w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs",
                      listened
                        ? "bg-[var(--accent)] text-white"
                        : "bg-[var(--line)] text-[var(--muted)]",
                    ].join(" ")}
                    aria-hidden="true"
                  >
                    {listened ? "✓" : "○"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--ink)] truncate">{t.title}</p>
                    <p className="text-xs text-[var(--muted)]">{t.author}</p>
                  </div>
                  {listened && (
                    <span className="text-xs text-[var(--accent)] font-semibold shrink-0">
                      Done
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="mx-4 rounded-xl bg-[var(--panel)] border border-[var(--line)] p-4 text-sm text-[var(--muted)]">
        <p>
          Progress is saved on this device. Listen to a text all the way through to mark it as
          complete.
        </p>
      </div>
    </div>
  );
}
