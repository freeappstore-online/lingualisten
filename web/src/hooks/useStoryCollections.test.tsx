// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { useStoryCollections } from "./useStoryCollections";

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});
it("shares favourites between views and stores deduplicated history newest first across remounts", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  let first!: ReturnType<typeof useStoryCollections>,
    second!: ReturnType<typeof useStoryCollections>;
  function Harness() {
    first = useStoryCollections();
    second = useStoryCollections();
    return null;
  }
  const root = createRoot(document.createElement("div"));
  try {
    await act(async () => root.render(<Harness />));
    expect(first.history).toEqual([]);
    await act(async () => first.toggleFavourite("asp-0001"));
    expect(second.favourites).toEqual(["asp-0001"]);
    vi.spyOn(Date, "now")
      .mockReturnValueOnce(1000)
      .mockReturnValueOnce(2000)
      .mockReturnValueOnce(3000);
    await act(async () => first.recordPlayed("asp-0001"));
    await act(async () => first.recordPlayed("tortoise-hare"));
    await act(async () => first.recordPlayed("asp-0001"));
    expect(second.history).toEqual([
      { id: "asp-0001", playedAt: 3000 },
      { id: "tortoise-hare", playedAt: 2000 },
    ]);
    await act(async () => root.render(null));
    await act(async () => root.render(<Harness />));
    expect(first.favourites).toEqual(["asp-0001"]);
    expect(first.history).toHaveLength(2);
    await act(async () => first.toggleFavourite("asp-0001"));
    expect(second.favourites).toEqual([]);
  } finally {
    await act(async () => root.unmount());
    vi.restoreAllMocks();
  }
});
it("preserves corrupt collection data instead of overwriting it", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  localStorage.setItem("fas:lingualisten:favourites", "damaged favourites");
  localStorage.setItem("fas:lingualisten:playHistory", '{"unexpected":true}');
  let state!: ReturnType<typeof useStoryCollections>;
  function Harness() {
    state = useStoryCollections();
    return null;
  }
  const root = createRoot(document.createElement("div"));
  try {
    await act(async () => root.render(<Harness />));
    await act(async () => {
      state.toggleFavourite("asp-0001");
      state.recordPlayed("asp-0001");
    });
    expect(state.error).toContain("preserved");
    expect(localStorage.getItem("fas:lingualisten:favourites")).toBe(
      "damaged favourites",
    );
    expect(localStorage.getItem("fas:lingualisten:playHistory")).toBe(
      '{"unexpected":true}',
    );
  } finally {
    await act(async () => root.unmount());
  }
});
