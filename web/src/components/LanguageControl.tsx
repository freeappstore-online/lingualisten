import { useSetting } from "@freeappstore/sdk/ui";
import { SUPPORTED_LANGUAGES } from "../data/languages";
import { readingLanguages } from "../data/readingLanguages";

/** Rendered by Shell inside its settings provider, including on the Settings page. */
export function LanguageControl({
  onOpen,
  readingLanguage,
}: {
  onOpen: () => void;
  readingLanguage?: string;
}) {
  const [preferredLearn] = useSetting<string>("learnLang");
  const [preferredKnown] = useSetting<string>("knownLang");
  const { learnLang, sourceReading } = readingLanguages(
    preferredLearn,
    preferredKnown,
    readingLanguage,
  );
  const label = (code: string) =>
    SUPPORTED_LANGUAGES.find((language) => language.code === code)
      ?.nativeName ?? code;
  const short = (code: string) => (code === "zh" ? "中文" : code.toUpperCase());
  const description = sourceReading
    ? `Reading ${label(learnLang)} source text. Open language settings.`
    : `Learning ${label(learnLang)}. Open language settings.`;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={description}
      title={description}
      className="flex size-[44px] min-w-[44px] shrink-0 flex-col items-center justify-center gap-[1px] rounded-xl border border-line bg-paper px-[4px] text-ink hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span
        aria-hidden="true"
        className="text-[10px] leading-[12px] text-muted"
      >
        {sourceReading ? "Read" : "Learn"}
      </span>
      <span
        aria-hidden="true"
        className="whitespace-nowrap text-[12px] font-semibold leading-[14px]"
      >
        {short(learnLang)}
      </span>
    </button>
  );
}
