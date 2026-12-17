import { useSetting } from "@freeappstore/sdk/ui";
import { SUPPORTED_LANGUAGES } from "../data/languages";

/** Rendered by Shell inside its settings provider, including on the Settings page. */
export function LanguageControl({ onOpen }: { onOpen: () => void }) {
  const [learnLang] = useSetting<string>("learnLang");
  const [knownLang] = useSetting<string>("knownLang");
  const label = (code: string) => SUPPORTED_LANGUAGES.find(language => language.code === code)?.nativeName ?? code;
  const short = (code: string) => code === "zh" ? "中文" : code.toUpperCase();
  const description = `Change languages. Learning ${label(learnLang)}; known ${label(knownLang)}`;
  return <button type="button" onClick={onOpen} aria-label={description} title={description}
    className="flex h-[44px] min-w-[64px] shrink-0 flex-col items-center justify-center gap-[1px] rounded-xl border border-line bg-paper px-[6px] text-ink hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
    <span aria-hidden="true" className="text-[10px] leading-[12px] text-muted">Languages</span>
    <span aria-hidden="true" className="whitespace-nowrap text-[12px] font-semibold leading-[14px]">
      {short(learnLang)} <span aria-hidden="true">→</span> {short(knownLang)}
    </span>
  </button>;
}
