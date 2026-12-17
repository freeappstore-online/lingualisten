import { expect, it } from "vitest";
import { readingLanguages } from "./readingLanguages";

it("keeps saved languages for normal reading and rejects unsupported overrides", () => {
  expect(readingLanguages("zh", "en")).toEqual({
    learnLang: "zh",
    knownLang: "en",
    sourceReading: false,
  });
  expect(readingLanguages("zh", "en", "unsupported")).toEqual({
    learnLang: "zh",
    knownLang: "en",
    sourceReading: false,
  });
});

it("uses the explicitly chosen original without making both playback halves English", () => {
  expect(readingLanguages("zh", "en", "en")).toEqual({
    learnLang: "en",
    knownLang: "zh",
    sourceReading: true,
  });
  expect(readingLanguages("fr", "es", "en")).toEqual({
    learnLang: "en",
    knownLang: "es",
    sourceReading: true,
  });
});
