import { expect, it } from "vitest";
import { readingPlaybackRates } from "./readingPlaybackRates";
const preferences = {
  preferredLearn: "zh",
  preferredKnown: "en",
  learningRate: 0.85,
  knownRate: 1.1,
};
it("keeps ordinary role rates and uses known English speed for an explicitly opened English original", () => {
  expect(
    readingPlaybackRates({
      ...preferences,
      sourceReading: false,
      learnLang: "zh",
      knownLang: "en",
    }),
  ).toEqual({ learningRate: 0.85, knownRate: 1.1 });
  expect(
    readingPlaybackRates({
      ...preferences,
      sourceReading: true,
      learnLang: "en",
      knownLang: "zh",
    }),
  ).toEqual({ learningRate: 1.1, knownRate: 0.85 });
});
it("uses learning speed for an original in a third language", () => {
  expect(
    readingPlaybackRates({
      ...preferences,
      sourceReading: true,
      learnLang: "fr",
      knownLang: "en",
    }),
  ).toEqual({ learningRate: 0.85, knownRate: 1.1 });
});
