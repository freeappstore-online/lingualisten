// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "./App";
import { storyAuthorName } from "./data/authors";
import { TEXT_TEMPLATES } from "./data/texts";
import { SUPPORTED_LANGUAGES } from "./data/languages";
import { getPreference, setPreference } from "@freeappstore/sdk/persist";

let root: Root;
let host: HTMLDivElement;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", async () => new Response("null", { status: 200 }));
  window.history.replaceState({}, "", "/");
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  localStorage.clear();
  vi.unstubAllGlobals();
});
async function render() {
  await act(async () => {
    root.render(<App />);
    await Promise.all([
      import("./screens/LibraryScreen"),
      import("./screens/PlayerScreen"),
      import("./components/ReaderNavbar"),
      import("./screens/ProgressScreen"),
      import("./screens/SettingsScreen"),
      import("./screens/AuthorsScreen"),
    ]);
  });
}
async function click(label: string) {
  const element = [
    ...host.querySelectorAll<HTMLAnchorElement | HTMLButtonElement>("a,button"),
  ].find(
    (node) =>
      node.getAttribute("aria-label") === label ||
      node.textContent?.includes(label),
  );
  expect(element, label).toBeDefined();
  await act(async () => element!.click());
}

it("keeps direct mobile icon navigation in the header and only the reader transport at the bottom", async () => {
  const media = vi.spyOn(window, "matchMedia").mockReturnValue({
    matches: true, media: "(max-width: 1023.98px)", onchange: null,
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
    addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: () => true,
  } as MediaQueryList);
  try {
    await render();
    expect(host.querySelector("header nav[aria-label='Main']")).not.toBeNull();
    expect(host.querySelector("header button[aria-label='Menu']")).toBeNull();
    for (const label of ['All', 'My favourites', 'History', 'Authors']) {
      const link = host.querySelector(`header nav a[aria-label='${label}']`);
      expect(link?.querySelector('svg')).not.toBeNull();
    }
    await click('My favourites');
    expect(window.location.pathname).toBe('/favourites');
    expect(host.querySelector("header a[aria-label='My favourites']")?.getAttribute('aria-current')).toBe('page');
    expect(host.querySelector("header a[aria-label='All']")?.hasAttribute('aria-current')).toBe(false);
    await click('Authors');
    expect(window.location.pathname).toBe('/authors');
    expect(host.querySelector("header a[aria-label='Authors']")?.getAttribute('aria-current')).toBe('page');
    expect(host.querySelector("[data-fas-bottom-nav]")).toBeNull();
    expect(host.querySelector("[data-fas-bottom-nav-frame]")).toBeNull();
    expect(host.querySelector("header a[href='/translations']")).toBeNull();
    window.history.replaceState({}, "", "/player/tortoise-hare");
    await act(async () => window.dispatchEvent(new PopStateEvent("popstate")));
    expect(host.querySelector("header [data-reader-title]")?.textContent).toBe("The Tortoise and the Hare");
    expect(host.querySelector("main [data-story-player]")).not.toBeNull();
    expect(host.querySelector("[data-fas-bottom-nav]")).toBeNull();
  } finally { media.mockRestore(); }
});

it("reads an explicitly chosen English original without changing saved Mandarin, including through Settings", async () => {
  setPreference("lingualisten.settings", "learnLang", "zh");
  setPreference("lingualisten.settings", "knownLang", "en");
  const story = TEXT_TEMPLATES.find(text => text.id.startsWith("classic-saki-"))!;
  window.history.replaceState({}, "", `/player/${story.id}?readLanguage=en`);
  await render();
  expect(host.textContent).not.toContain("Your saved learning language is unchanged");
  expect(host.querySelector('[aria-label="Reading English source text. Open language settings."]')).not.toBeNull();
  expect(host.querySelector('header button[aria-label^="Reading English"]')?.textContent).toBe("ReadEN");
  const firstPassageParts = [...host.querySelectorAll('[aria-label="Text passages"] > li:first-child button span[lang="en"]')].map(part => part.textContent);
  expect(firstPassageParts.join(" ").replace(/\s+/g, " ").trim()).toBe(story.translations.en![0].replace(/\s+/g, " ").trim());
  await click("Settings");
  await click("Close settings");
  expect(window.location.search).toBe("?readLanguage=en");
  expect(host.textContent).not.toContain("Your saved learning language is unchanged");
  const preferred = getPreference("lingualisten.settings", "learnLang");
  expect(preferred.ok && preferred.value).toBe("zh");
});

it("renders the library inside the SDK providers, opens texts and survives history navigation", async () => {
  await render();
  expect(host.textContent).toContain("texts available");
  const text = host.querySelector<HTMLButtonElement>("ul button")!;
  expect(text).not.toBeNull();
  await act(async () => text.click());
  const playerPath = window.location.pathname + window.location.search;
  expect(playerPath).toMatch(/^\/player\//);
  expect(host.querySelector('[aria-label="Text passages"]')).not.toBeNull();
  await click("Settings");
  expect(window.location.pathname).toBe("/settings");
  await click("Close settings");
  expect(window.location.pathname + window.location.search).toBe(playerPath);
  expect(host.querySelector('[aria-label="Text passages"]')).not.toBeNull();
  window.history.replaceState({}, "", "/progress");
  await act(async () => window.dispatchEvent(new PopStateEvent("popstate")));
  expect(host.textContent).toContain("texts listened");
  window.history.replaceState({}, "", playerPath);
  await act(async () => window.dispatchEvent(new PopStateEvent("popstate")));
  expect(host.querySelector('[aria-label="Text passages"]')).not.toBeNull();
});

it("loads a valid player URL directly", async () => {
  window.history.replaceState(
    {},
    "",
    `/player/${TEXT_TEMPLATES.find((t) => t.translations.fr)?.id}`,
  );
  await render();
  expect(host.querySelector('[aria-label="Text passages"]')).not.toBeNull();
});

it("shows unavailable text feedback for an unknown player URL", async () => {
  window.history.replaceState({}, "", "/player/unknown-story-id");
  await render();
  // Unknown ids have an explicit player error, rather than falling back to Library.
  expect(host.textContent).toContain(
    "Text not available for this language pair",
  );
  await click("Back to Library");
  expect(window.location.pathname).toBe("/");
  expect(host.textContent).toContain("texts available");
});

it("shows only the learning language in the header and preserves the player URL through a saved language change", async () => {
  setPreference("lingualisten.settings", "knownLang", "en");
  window.history.replaceState(
    {},
    "",
    "/player/classic-russian-tolstoy-en-fc5442dc?mode=practice#passage-2",
  );
  await render();
  const control = () =>
    host.querySelector<HTMLButtonElement>(
      'header button[aria-label^="Learning "]',
    )!;
  expect(control().getAttribute("aria-label")).toContain(
    "Learning Français. Open language settings.",
  );
  expect(control().textContent).toBe("LearnFR");
  expect(control().textContent).not.toContain("EN");
  expect(control().textContent).not.toContain("→");
  await act(async () => control().click());
  expect(window.location.pathname).toBe("/settings");
  expect(new URLSearchParams(window.location.search).get("returnTo")).toBe(
    "/player/classic-russian-tolstoy-en-fc5442dc?mode=practice#passage-2",
  );
  const learningGroup = () =>
    [...host.querySelectorAll("fieldset")].find(
      (fieldset) =>
        fieldset.querySelector("legend")?.textContent ===
        "Language I'm learning",
    );
  await vi.waitFor(async () => {
    await act(async () => {});
    expect(learningGroup()).toBeDefined();
  });
  const group = learningGroup()!;
  expect(group.querySelectorAll("button")).toHaveLength(SUPPORTED_LANGUAGES.length);
  expect(
    [...group.querySelectorAll<HTMLButtonElement>("button")].find(
      (button) => button.textContent === "Русский",
    ),
  ).toBeDefined();
  const mandarin = [
    ...group.querySelectorAll<HTMLButtonElement>("button"),
  ].find((button) => button.textContent === "普通话（简体中文）")!;
  expect(mandarin).toBeDefined();
  await act(async () => mandarin.click());
  await click("Close settings");
  expect(
    window.location.pathname + window.location.search + window.location.hash,
  ).toBe("/player/classic-russian-tolstoy-en-fc5442dc?mode=practice#passage-2");
  expect(host.querySelector('[aria-label="Text passages"]')).not.toBeNull();
  await act(async () => root.render(null));
  await render();
  expect(control().getAttribute("aria-label")).toContain(
    "Learning 普通话（简体中文）. Open language settings.",
  );
  expect(control().textContent).toBe("Learn中文");
  const known = getPreference("lingualisten.settings", "knownLang");
  expect(known.ok && known.value).toBe("en");
});

it("keeps author filtering in Library and persists it across Settings", async () => {
  await render();
  await click("Filters");
  const author = host.querySelector<HTMLSelectElement>(
    'select[aria-label="Author"]',
  )!;
  expect(author).not.toBeNull();
  await act(async () => {
    author.value = "Aesop";
    author.dispatchEvent(new Event("change", { bubbles: true }));
  });
  expect(host.textContent).toContain(`${TEXT_TEMPLATES.filter(t => storyAuthorName(t) === "Aesop").length} texts available`);
  await click("Settings");
  await vi.waitFor(() =>
    expect(host.querySelector('input[type="number"]')).not.toBeNull(),
  );
  expect(host.querySelector('select[aria-label="Author"]')).toBeNull();
  await click("Close settings");
  await click("Filters");
  expect(
    host.querySelector<HTMLSelectElement>('select[aria-label="Author"]')?.value,
  ).toBe("Aesop");
  await click("Reset filters");
  expect(host.textContent).toContain(`${TEXT_TEMPLATES.filter(text => text.translations.fr || text.translations.en).length} texts available`);
});

it("offers all, favourites and last-played history and returns a reader to its collection", async () => {
  await render();
  const links = [...host.querySelectorAll<HTMLAnchorElement>("nav a")].map(
    (a) => a.textContent,
  );
  expect(links.join(" ")).toContain("All");
  expect(links.join(" ")).toContain("My favourites");
  expect(links.join(" ")).toContain("History");
  const heart = host.querySelector<HTMLButtonElement>(
    '[aria-label^="Add to favourites:"]',
  )!;
  await act(async () => heart.click());
  await click("My favourites");
  expect(window.location.pathname).toBe("/favourites");
  expect(
    host.querySelectorAll('ul[aria-label="Short texts"] > li'),
  ).toHaveLength(1);
  const story = host.querySelector<HTMLButtonElement>(
    'ul[aria-label="Short texts"] li button',
  )!;
  await act(async () => story.click());
  expect(window.location.pathname).toMatch(/^\/player\//);
  await click("Back to library");
  expect(window.location.pathname).toBe("/favourites");
  await click("History");
  expect(window.location.pathname).toBe("/history");
  expect(host.textContent).toContain("No listening history yet.");
});

it("browses countries and author profiles and preserves the country and search when returning", async () => {
  await render();
  await click("Authors");
  expect(window.location.pathname).toBe("/authors");
  const input = host.querySelector<HTMLInputElement>("#author-search")!;
  expect(input).not.toBeNull();
  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )!.set!;
    setter.call(input, "Robert Frost");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const countryButton = [
    ...host.querySelectorAll<HTMLButtonElement>("li button"),
  ].find((b) => b.textContent?.includes("United States"))!;
  expect(countryButton).toBeDefined();
  await act(async () => countryButton.click());
  const authorButton = [
    ...host.querySelectorAll<HTMLButtonElement>("li button"),
  ].find((b) => b.textContent?.includes("Robert Frost"))!;
  expect(authorButton).toBeDefined();
  await act(async () => authorButton.click());
  expect(window.location.pathname).toBe("/authors/Robert%20Frost");
  expect(host.textContent).toContain("Biography");
  expect(host.textContent).toContain("American poet");
  expect(host.querySelectorAll('header nav a')).toHaveLength(4);
  expect(host.querySelector("header button[aria-label='Back to authors']")).toBeNull();
  expect(host.querySelector("header a[aria-label='Back to authors']")?.getAttribute('href')).toBe('/authors');
  await click("Back to authors");
  expect(window.location.pathname).toBe("/authors");
  expect(host.querySelector<HTMLInputElement>("#author-search")?.value).toBe(
    "Robert Frost",
  );
  expect(
    [...host.querySelectorAll('[role="status"]')].some((node) =>
      node.textContent?.includes("United States"),
    ),
  ).toBe(true);
  expect(host.textContent).toContain("Robert Frost");
  await click("Settings");
  await click("Close settings");
  expect(host.querySelector<HTMLInputElement>("#author-search")?.value).toBe(
    "Robert Frost",
  );
  expect(
    [...host.querySelectorAll('[role="status"]')].some((node) =>
      node.textContent?.includes("United States"),
    ),
  ).toBe(true);
});

it("keeps edition discovery inside collapsed details and preserves saved languages", async () => {
  setPreference("lingualisten.settings", "learnLang", "zh");
  setPreference("lingualisten.settings", "knownLang", "en");
  window.history.replaceState({}, "", "/player/classic-grimm-shixie-snow-white");
  await render();
  expect(host.querySelector('[aria-label="Text passages"] span[lang="zh"]')).not.toBeNull();
  const section = host.querySelector('[aria-labelledby="tale-editions-heading"]')!;
  expect(section.closest('details')?.open).toBe(false);
  expect(section.textContent).not.toContain("Русский");
  const details = section.closest('details')!;
  await act(async () => { details.open = true; });
  await click("Snow White");
  expect(window.location.pathname).toBe("/player/classic-famous-grimm-snow-white");
  expect(window.location.search).toBe("?readLanguage=en");
  expect(host.querySelector('[aria-label="Text passages"] span[lang="en"]')).not.toBeNull();
  await click("Settings");
  await click("Close settings");
  const otherEdition = host.querySelector('[aria-labelledby="tale-editions-heading"] button') as HTMLButtonElement;
  await act(async () => otherEdition.click());
  expect(window.location.pathname).toBe("/player/classic-grimm-shixie-snow-white");
  expect(host.querySelector('[aria-label="Text passages"] span[lang="zh"]')).not.toBeNull();
  expect(getPreference("lingualisten.settings", "learnLang")).toMatchObject({ ok: true, value: "zh" });
  expect(getPreference("lingualisten.settings", "knownLang")).toMatchObject({ ok: true, value: "en" });
});

it("opens a source-only direct link immediately without an edition picker", async () => {
  setPreference("lingualisten.settings", "learnLang", "zh");
  setPreference("lingualisten.settings", "knownLang", "en");
  window.history.replaceState({}, "", "/player/classic-famous-grimm-snow-white");
  await render();
  expect(window.location.pathname).toBe("/player/classic-famous-grimm-snow-white");
  expect(window.location.search).toBe("");
  expect(host.querySelector('[aria-label="Text passages"] span[lang="en"]')).not.toBeNull();
  expect(host.querySelector('[aria-labelledby="tale-editions-heading"]')?.closest('details')?.open).toBe(false);
  expect(getPreference("lingualisten.settings", "learnLang")).toMatchObject({ ok: true, value: "zh" });
});

it("opens the aligned Red-Cap directly without suggesting Russian", async () => {
  setPreference("lingualisten.settings", "learnLang", "zh");
  setPreference("lingualisten.settings", "knownLang", "en");
  window.history.replaceState({}, "", "/player/classic-grimm-little-red-cap-6fd57228");
  await render();
  expect(window.location.search).toBe("");
  expect(host.querySelector('[aria-label="Text passages"] span[lang="en"]')).not.toBeNull();
  expect(host.querySelector('[aria-label="Text passages"] span[lang="zh"]')).not.toBeNull();
  expect(host.querySelector('button[aria-label*="Русский"]')).toBeNull();
  const editions = host.querySelector('[aria-labelledby="tale-editions-heading"]');
  expect(editions?.textContent).not.toContain("Русский");
  expect(editions?.closest('details')?.open).toBe(false);
});

it("places the reading edition title in the navbar and keeps it through Settings and edition changes", async () => {
  const story = TEXT_TEMPLATES.find(text => text.id === "aesop-the-lion-and-the-mouse-6913dde9")!;
  window.history.replaceState({}, "", `/player/${story.id}?readLanguage=zh`);
  await render();
  const navbarTitle = () => host.querySelector("header [data-reader-title]");
  expect(navbarTitle()?.textContent).toBe(story.title);
  expect(host.querySelector("main p.font-semibold")?.textContent).not.toBe(story.title);
  expect(host.querySelector("main h1")?.textContent).toBe(story.title);
  expect(host.querySelector('header [aria-label="Back to library"]')).not.toBeNull();
  await click("Settings");
  expect(navbarTitle()).toBeNull();
  await click("Close settings");
  expect(navbarTitle()?.textContent).toBe(story.title);
  const russian = TEXT_TEMPLATES.find(text => text.id.startsWith("classic-russian-") && text.translationCredits?.ru?.title)!;
  window.history.replaceState({}, "", `/player/${russian.id}?readLanguage=ru`);
  await act(async () => window.dispatchEvent(new PopStateEvent("popstate")));
  expect(navbarTitle()?.textContent).toBe(russian.translationCredits!.ru.title);
  expect(navbarTitle()?.getAttribute("title")).toBe(russian.translationCredits!.ru.title);
  await click("Back to library");
  expect(navbarTitle()).toBeNull();
  expect(host.textContent).toContain("texts available");
});

it("opens a completed private translation in the reader without changing language preferences or looking up public audio", async () => {
  setPreference("lingualisten.settings", "learnLang", "fr");
  setPreference("lingualisten.settings", "knownLang", "en");
  const fetch = vi.fn(async () => new Response("null", { status: 200 }));
  vi.stubGlobal("fetch", fetch);
  vi.stubGlobal("fasLocalTasks", {
    request: async (method: string) => method === "list" ? [{
      id: "private-1", appId: "lingualisten", status: "completed",
      sentences: ["A fox ran."], result: ["狐狸跑了。"],
      sourceLanguage: "en", targetLanguage: "zh", createdAt: 0, updatedAt: 0,
    }] : undefined,
  });
  window.history.replaceState({}, "", "/translations");
  await act(async () => { await import("./screens/LocalTranslationsScreen"); });
  await render();
  await click("Read and listen");
  expect(host.textContent).toContain("Private machine translation");
  expect(host.textContent).toContain("狐狸跑了。");
  expect(host.textContent).toContain("A fox ran.");
  expect(host.querySelector('[aria-label="Text passages"]')).not.toBeNull();
  expect(fetch.mock.calls.some(call => String((call as unknown[])[0]).includes("narration.json"))).toBe(false);
  const saved = getPreference("lingualisten.settings", "learnLang");
  expect(saved.ok && saved.value).toBe("fr");
});


it("keeps optional translations in Settings and preserves the reader return URL", async () => {
  const reader = "/player/classic-russian-tolstoy-en-fc5442dc?readLanguage=en#passage-2";
  window.history.replaceState({}, "", reader);
  await render();
  expect(host.querySelector("nav a[href='/translations']")).toBeNull();
  await click("Settings");
  await click("Local translations");
  expect(window.location.pathname).toBe("/settings/local-translations");
  expect(new URLSearchParams(window.location.search).get("returnTo")).toBe(reader);
  expect(host.querySelector("nav[aria-label='Main']")).toBeNull();
  await click("Back to settings");
  expect(window.location.pathname).toBe("/settings");
  await click("Close settings");
  expect(window.location.pathname + window.location.search + window.location.hash).toBe(reader);
  expect(host.querySelector("header [data-reader-title]")).not.toBeNull();
});
