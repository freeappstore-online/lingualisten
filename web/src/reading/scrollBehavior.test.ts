// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { readingScrollBehavior } from "./scrollBehavior";
afterEach(() => vi.unstubAllGlobals());
it("removes animated reader scrolling when the device requests reduced motion", () => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query === "(prefers-reduced-motion: reduce)" }));
  expect(readingScrollBehavior()).toBe("instant");
});
it("retains smooth reading transitions when reduced motion is not requested", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  expect(readingScrollBehavior()).toBe("smooth");
});
