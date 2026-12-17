import { SUPPORTED_LANGUAGES } from "./languages";

/** An explicit source-reading choice affects this reader, not saved preferences. */
export function readingLanguages(
  preferredLearn: string,
  preferredKnown: string,
  requested?: string,
) {
  const override =
    requested &&
    SUPPORTED_LANGUAGES.some((language) => language.code === requested)
      ? requested
      : undefined;
  const learnLang = override ?? preferredLearn;
  const knownLang =
    override === preferredKnown ? preferredLearn : preferredKnown;
  return {
    learnLang,
    knownLang,
    sourceReading: !!override && override !== preferredLearn,
  };
}
