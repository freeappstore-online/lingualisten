/** Temporary original-language reading still honors the listener's saved language roles. */
export function readingPlaybackRates({
  sourceReading,
  learnLang,
  knownLang,
  preferredLearn,
  preferredKnown,
  learningRate,
  knownRate,
}: {
  sourceReading: boolean;
  learnLang: string;
  knownLang: string;
  preferredLearn: string;
  preferredKnown: string;
  learningRate: number;
  knownRate: number;
}) {
  return {
    learningRate:
      sourceReading && learnLang === preferredKnown ? knownRate : learningRate,
    knownRate:
      sourceReading && knownLang === preferredLearn ? learningRate : knownRate,
  };
}
