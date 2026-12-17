// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LibraryScreen } from "./LibraryScreen";
import { TEXT_TEMPLATES } from "../data/texts";

const store = vi.hoisted(() => ({
  prefs: {} as Record<string, string>,
  listeners: new Set<() => void>(),
  favourites: [] as string[],
  history: [] as { id: string; playedAt: number }[],
  error: null as string | null,
}));
vi.mock("@freeappstore/sdk/ui", async () => {
  const { useSyncExternalStore } = await import("react");
  return {
    PageHeader: ({ title }: { title: string }) => <h1>{title}</h1>,
    useSetting: (key: string) => [
      useSyncExternalStore(
        (listener) => {
          store.listeners.add(listener);
          return () => store.listeners.delete(listener);
        },
        () => store.prefs[key],
      ),
      (value: string) => {
        store.prefs[key] = value;
        store.listeners.forEach((listener) => listener());
      },
    ],
  };
});
vi.mock("../hooks/useStoryCollections", () => ({
  useStoryCollections: () => store,
}));
vi.mock("../components/StoryFavouriteButton", () => ({
  StoryFavouriteButton: ({ templateId }: { templateId: string }) => (
    <button type="button" aria-label={`Add to favourites: ${templateId}`}>
      ♡
    </button>
  ),
}));
let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  Object.assign(store.prefs, {
    learnLang: "en",
    knownLang: "zh",
    filterType: "all",
    filterCoverage: "bilingual",
    filterLength: "all",
    filterAuthor: "all",
    filterLabel: "all",
    filterOrigin: "all",
  });
  store.favourites = [];
  store.history = [];
  store.error = null;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});
const storyButtons = () => [
  ...host.querySelectorAll<HTMLButtonElement>(
    'ul[aria-label="Short texts"] > li > button',
  ),
];
const status = () => host.querySelector('[role="status"]')?.textContent;
async function click(text: string) {
  const button = [...host.querySelectorAll<HTMLButtonElement>("button")].find(
    (node) => node.textContent?.startsWith(text),
  );
  expect(button, text).toBeDefined();
  await act(async () => button!.click());
}
async function select(label: string, value: string) {
  const input = host.querySelector<HTMLSelectElement>(
    `select[aria-label="${label}"]`,
  )!;
  expect(input, label).not.toBeNull();
  await act(async () => {
    input.value = value;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

it("keeps filters discoverable, composes author/label/origin/translation filters and resets to translated stories", async () => {
  const onSelect = vi.fn();
  await act(async () => root.render(<LibraryScreen onSelect={onSelect} />));
  expect(status()).toContain("56 texts available");
  expect(host.querySelectorAll("select")).toHaveLength(0);
  expect(storyButtons()).toHaveLength(24);
  expect(host.querySelector("button button")).toBeNull();
  await act(async () => storyButtons()[0].click());
  expect(onSelect).toHaveBeenCalledWith("asp-0001");
  await click("Filters");
  expect(
    host
      .querySelector('[aria-controls="library-filter-panel"]')
      ?.getAttribute("aria-expanded"),
  ).toBe("true");
  expect(host.querySelectorAll("select")).toHaveLength(6);
  await select("Author", "Aesop");
  await select("Label", "Classics");
  expect(host.textContent).toContain("No stories match");
  expect(host.textContent).toContain(
    "in Filters to include untranslated works",
  );
  await select("Translation", "all");
  await select("Country / cultural origin", "greek-tradition");
  expect(status()).toContain("312 texts available");
  expect(host.textContent).toContain("Filters (4)");
  expect(host.textContent).toContain(
    "Aesop · Classics · Greek tradition (ancient) · Includes untranslated texts",
  );
  await select("Type", "fable");
  await select("Length", "tiny");
  expect(host.textContent).toContain("Filters (6)");
  expect(storyButtons().length).toBeGreaterThan(0);
  expect(status()).not.toContain("312 texts available");
  await click("Close filters");
  expect(host.querySelectorAll("select")).toHaveLength(0);
  await click("Filters");
  expect(
    host.querySelector<HTMLSelectElement>('select[aria-label="Author"]')?.value,
  ).toBe("Aesop");
  await click("Reset filters");
  expect(status()).toContain("56 texts available");
  expect(
    host.querySelector('[aria-controls="library-filter-panel"]')?.textContent,
  ).toBe("Filters");
});

it("preserves search when resetting filters and resets pagination on a filter change", async () => {
  Object.assign(store.prefs, { filterAuthor: "Aesop", filterCoverage: "all" });
  const onState = vi.fn();
  await act(async () =>
    root.render(
      <LibraryScreen
        onSelect={vi.fn()}
        state={{ query: "fox", limit: 48 }}
        onState={onState}
      />,
    ),
  );
  await click("Filters");
  await select("Length", "tiny");
  expect(onState).toHaveBeenLastCalledWith({ query: "fox", limit: 24 });
  await click("Reset filters");
  expect(onState).toHaveBeenLastCalledWith({ query: "fox", limit: 24 });
  expect(
    host.querySelector<HTMLInputElement>('input[type="search"]')?.value,
  ).toBe("fox");
  expect(store.prefs.filterCoverage).toBe("bilingual");
  expect(store.prefs.filterAuthor).toBe("all");
});

it("opens filters from an empty result and preserves unavailable saved options after changing language", async () => {
  Object.assign(store.prefs, {
    learnLang: "zh",
    knownLang: "en",
    filterAuthor: "Robert Frost",
    filterLabel: "Classics",
  });
  await act(async () => root.render(<LibraryScreen onSelect={vi.fn()} />));
  expect(host.textContent).toContain("No stories match");
  await click("Open filters");
  const author = host.querySelector<HTMLSelectElement>(
    'select[aria-label="Author"]',
  )!;
  expect(author.value).toBe("Robert Frost");
  expect(author.selectedOptions[0].textContent).toContain(
    "not available in this language",
  );
  expect(
    host.querySelector('select[aria-label="Length"]')?.textContent,
  ).toContain("100 characters");
  await click("Reset filters");
  expect(status()).toContain("56 texts available");
});

it("filters favourites before other filters and keeps history newest first", async () => {
  const [first, second] = TEXT_TEMPLATES.filter(
    (text) =>
      text.id.startsWith("asp-") &&
      text.translations.zh &&
      text.translations.en?.length === text.translations.zh.length,
  );
  store.favourites = [first.id, second.id];
  store.history = [
    { id: second.id, playedAt: 200 },
    { id: first.id, playedAt: 100 },
  ];
  const onSelect = vi.fn();
  await act(async () =>
    root.render(<LibraryScreen onSelect={onSelect} collection="favourites" />),
  );
  expect(storyButtons()).toHaveLength(2);
  expect(status()).toContain("2 texts available");
  await click("Filters");
  await select("Label", "Classics");
  expect(host.textContent).toContain("No stories match");
  expect(host.textContent).not.toContain("No favourites yet");
  await click("Reset filters");
  await act(async () =>
    root.render(<LibraryScreen onSelect={onSelect} collection="history" />),
  );
  expect(storyButtons()).toHaveLength(2);
  await act(async () => storyButtons()[0].click());
  expect(onSelect).toHaveBeenLastCalledWith(second.id);
});

it("distinguishes empty collections from saved stories hidden by the current language", async () => {
  await act(async () =>
    root.render(<LibraryScreen onSelect={vi.fn()} collection="favourites" />),
  );
  expect(host.textContent).toContain("No favourites yet.");
  expect(host.textContent).toContain("Tap a story’s heart");
  store.history = [{ id: "road-not-taken", playedAt: 100 }];
  await act(async () =>
    root.render(
      <LibraryScreen
        onSelect={vi.fn()}
        collection="history"
        onSettings={vi.fn()}
      />,
    ),
  );
  expect(host.textContent).not.toContain("No listening history yet.");
  expect(host.textContent).toContain(
    "Your saved stories may use another language",
  );
  expect(host.textContent).toContain("Language settings");
});
