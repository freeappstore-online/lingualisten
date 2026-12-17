// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { getPreference, setPreference } from "@freeappstore/sdk/persist";
import { migratePlaybackRates } from "./usePlaybackRateMigration";
const ns = "lingualisten.settings";
afterEach(() => localStorage.clear());
const read = (key: string) => {
  const result = getPreference(ns, key);
  return result.ok ? result.value : undefined;
};
it("uses fresh role defaults without inventing an old saved preference", () => {
  expect(migratePlaybackRates()).toBeNull();
  expect(read("learningPlaybackRate")).toBeUndefined();
  expect(read("knownPlaybackRate")).toBeUndefined();
});
it("migrates the previous explicit speed to both roles once and preserves subsequent independent choices", () => {
  setPreference(ns, "playbackRate", 0.7);
  expect(migratePlaybackRates()).toBeNull();
  expect(read("learningPlaybackRate")).toBe(0.7);
  expect(read("knownPlaybackRate")).toBe(0.7);
  setPreference(ns, "knownPlaybackRate", 1.1);
  migratePlaybackRates();
  expect(read("knownPlaybackRate")).toBe(1.1);
  expect(read("playbackRate")).toBe(0.7);
});
it("preserves unreadable saved values instead of replacing them during migration", () => {
  setPreference(ns, "playbackRate", 0.8);
  setPreference(ns, "knownPlaybackRate", "broken");
  const before = localStorage.getItem(
    "fas:lingualisten.settings:knownPlaybackRate",
  );
  expect(migratePlaybackRates()).toContain("preserved");
  expect(read("knownPlaybackRate")).toBe("broken");
  expect(read("learningPlaybackRate")).toBeUndefined();
  expect(
    localStorage.getItem("fas:lingualisten.settings:knownPlaybackRate"),
  ).toBe(before);
});
