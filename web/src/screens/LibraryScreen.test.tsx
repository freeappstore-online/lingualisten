// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { LibraryScreen } from "./LibraryScreen";
const prefs: Record<string, string> = {
  learnLang: "en",
  knownLang: "zh",
  filterType: "all",
  filterCoverage: "bilingual",
  filterLength: "all",
  filterAuthor: "all",
  filterLabel: "all",
  filterOrigin: "all",
};
vi.mock("@freeappstore/sdk/ui", () => ({
  PageHeader: ({ title }: { title: string }) => <h1>{title}</h1>,
  useSetting: (key: string) => [prefs[key]],
}));
it("keeps translated stories and persistent search on the main screen while all filters live in Settings", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  const onSelect = vi.fn();
  try {
    await act(async () => root.render(<LibraryScreen onSelect={onSelect} />));
    expect(host.querySelector('[role="status"]')?.textContent).toContain(
      "54 texts available",
    );
    expect(host.querySelectorAll("select")).toHaveLength(0);
    const cards = [
      ...host.querySelectorAll<HTMLButtonElement>(
        'ul[aria-label="Short texts"] button',
      ),
    ];
    expect(cards).toHaveLength(24);
    await act(async () => cards[0].click());
    expect(onSelect).toHaveBeenCalledWith("asp-0001");
    prefs.filterAuthor = "Aesop";
    prefs.filterLabel = "Classics";
    await act(async () => root.render(<LibraryScreen onSelect={onSelect} />));
    expect(host.textContent).toContain("No stories match");
    prefs.filterCoverage = "all";
    prefs.filterOrigin = "greek-tradition";
    await act(async () => root.render(<LibraryScreen onSelect={onSelect} />));
    expect(host.querySelector('[role="status"]')?.textContent).toContain(
      "312 texts available",
    );
  } finally {
    await act(async () => root.unmount());
    Object.assign(prefs, {
      filterAuthor: "all",
      filterLabel: "all",
      filterOrigin: "all",
      filterCoverage: "bilingual",
    });
    vi.unstubAllGlobals();
  }
});
