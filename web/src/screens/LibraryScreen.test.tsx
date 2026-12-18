// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LibraryScreen } from "./LibraryScreen";
import { TEXT_TEMPLATES, SUPPORTED_LANGUAGES } from "../data/texts";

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
    filterCatalogueCoverage: "catalogue",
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
    (node) => node.getAttribute("aria-label") === text || node.textContent?.startsWith(text),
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

it("shows classics and global origins to Mandarin, Russian and French learners, opening the source without changing preferences", async () => {
  for (const language of ["zh", "ru", "fr"]) {
    Object.assign(store.prefs, {learnLang:language, knownLang:"en",filterCatalogueCoverage:"catalogue"});
    const onSelect=vi.fn();
    await act(async()=>root.render(<LibraryScreen onSelect={onSelect}/>));
    expect(storyButtons().some(b=>b.textContent?.includes("Little Red-Cap"))).toBe(true);
    const cap=storyButtons().find(b=>b.textContent?.includes("Little Red-Cap"))!;
    await act(async()=>cap.click());
    expect(onSelect).toHaveBeenLastCalledWith(expect.stringContaining("classic-grimm-little-red-cap"),language === 'zh' ? undefined : "en");
    expect(store.prefs.learnLang).toBe(language);
    await click("Filters");
    for (const name of ["Brothers Grimm","Hans Christian Andersen","Oscar Wilde","Saki"])
      expect(host.querySelector('select[aria-label="Author"]')?.textContent).toContain(name);
    const origins=host.querySelector('select[aria-label="Country / cultural origin"]')?.textContent;
    expect(origins).toContain("German"); expect(origins).toContain("Danish"); expect(origins).toContain("British");
    for (const country of ["Germany", "Denmark", "Ireland", "United Kingdom"]) expect(origins).toContain(country);
    await click("Close filters");
  }
});
it("offers explicit translated-only mode and a classics action which clears restrictive old filters",async()=>{
  Object.assign(store.prefs,{learnLang:"zh",knownLang:"en",filterCatalogueCoverage:"bilingual"});
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()}/>));
  expect(status()).toContain(`${TEXT_TEMPLATES.filter(text => text.translations.zh && text.translations.en).length} translations`);
  await click("Filters"); await select("Author","Brothers Grimm");
  expect(storyButtons().some(button => button.textContent?.includes('Little Red-Cap'))).toBe(true);
  await click("Famous classics");
  expect(store.prefs.filterCatalogueCoverage).toBe("catalogue");
  expect(store.prefs.filterAuthor).toBe("all");
  expect(store.prefs.filterLabel).toBe("Classics");
  expect(storyButtons().some(b=>b.textContent?.includes("Little Red-Cap"))).toBe(true);
  await click("Reset filters");
  expect(store.prefs.filterCatalogueCoverage).toBe("catalogue");
});
it("filters a European origin globally while retaining explicit translation status",async()=>{
  Object.assign(store.prefs,{learnLang:"ru",knownLang:"en",filterCatalogueCoverage:"catalogue"});
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()}/>));
  await click("Filters");
  const origin=host.querySelector<HTMLSelectElement>('select[aria-label="Country / cultural origin"]')!;
  const german=[...origin.options].find(o=>o.textContent?.includes("German"))!;
  await select("Country / cultural origin",german.value);
  expect(storyButtons().length).toBeGreaterThan(0);
  expect(storyButtons().every(b=>b.textContent?.includes("Brothers Grimm"))).toBe(true);
  expect(storyButtons().some(b=>b.textContent?.includes("Read in English") && b.textContent?.includes("Русский translation unavailable"))).toBe(true);
});
it("preserves search on reset and pagination on external state updates",async()=>{
  Object.assign(store.prefs,{filterCatalogueCoverage:"catalogue"});
  const onState=vi.fn();
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()} state={{query:"fox",limit:48}} onState={onState}/>));
  await click("Filters");await select("Length","tiny");
  expect(onState).toHaveBeenLastCalledWith({query:"fox",limit:24});
  await click("Reset filters");
  expect(host.querySelector<HTMLInputElement>('input[type=search]')?.value).toBe("fox");
});
it("retains saved source-only stories in favourites and history even with another learning language",async()=>{
  const cap=TEXT_TEMPLATES.find(t=>t.id==="classic-grimm-briar-rose-e5c6ad57")!;
  expect(cap.translations.zh).toBeUndefined();
  Object.assign(store.prefs,{learnLang:"zh",knownLang:"en",filterCatalogueCoverage:"catalogue"});
  store.favourites=[cap.id];store.history=[{id:cap.id,playedAt:200}];
  const onSelect=vi.fn();
  await act(async()=>root.render(<LibraryScreen onSelect={onSelect} collection="favourites"/>));
  expect(storyButtons()).toHaveLength(1);
  await act(async()=>storyButtons()[0].click());
  expect(onSelect).toHaveBeenLastCalledWith(cap.id,"en");
  await act(async()=>root.render(<LibraryScreen onSelect={onSelect} collection="history"/>));
  expect(storyButtons()).toHaveLength(1);
});

it("clears removed catalogue filters while preserving valid preferences", async () => {
  Object.assign(store.prefs, {filterAuthor: "Cornelius Gulere", filterLabel: "African Storybook", filterOrigin: "ghana", filterType: "fable", filterLength: "tiny"});
  await act(async () => root.render(<LibraryScreen onSelect={vi.fn()} />));
  expect(store.prefs).toMatchObject({filterAuthor: "all", filterLabel: "all", filterOrigin: "all", filterType: "fable", filterLength: "tiny"});
  expect(storyButtons().length).toBeGreaterThan(0);
  Object.assign(store.prefs, {filterAuthor: "Brothers Grimm", filterLabel: "Classics", filterOrigin: "author-country:de"});
  await act(async () => store.listeners.forEach(listener => listener()));
  expect(store.prefs).toMatchObject({filterAuthor: "Brothers Grimm", filterLabel: "Classics", filterOrigin: "author-country:de"});
});
it("excludes retired saved entries from collection contents and empty states", async () => {
  store.favourites = ["asp-0001", "aesop-linshu-001-71277c1b"];
  store.history = [{id:"asp-0001",playedAt:1000}];
  for (const collection of ["favourites", "history"] as const) {
    await act(async () => root.render(<LibraryScreen onSelect={vi.fn()} collection={collection} />));
    expect(storyButtons()).toHaveLength(0);
    expect(host.textContent).toContain(collection === "favourites" ? "No favourites yet." : "No listening history yet.");
  }
});

it("counts options against other filters and prevents impossible author/type choices", async () => {
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()}/>));
  await click("Filters");
  await select("Author","Brothers Grimm");
  const type = host.querySelector<HTMLSelectElement>('select[aria-label="Type"]')!;
  expect(type.querySelector<HTMLOptionElement>('option[value="poem"]')!.disabled).toBe(true);
  expect(type.querySelector('option[value="poem"]')!.textContent).toContain('(0)');
  expect(type.querySelector<HTMLOptionElement>('option[value="story"]')!.disabled).toBe(false);
  // Even a stale/programmatic choice cannot empty the current results.
  await select("Type","poem");
  expect(store.prefs.filterType).toBe('all');
  expect(storyButtons().length).toBeGreaterThan(0);
  await select("Type","story");
  expect(storyButtons().every(b=>b.textContent?.includes('Brothers Grimm'))).toBe(true);
});
it("recovers saved contradictions and search changes without discarding the typed query", async () => {
  Object.assign(store.prefs,{filterAuthor:'Brothers Grimm',filterType:'poem',filterCatalogueCoverage:'bilingual',learnLang:'zh',knownLang:'en'});
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()}/>));
  expect(store.prefs.filterAuthor).toBe('Brothers Grimm');
  expect(store.prefs.filterType).toBe('poem');
  expect(storyButtons().length).toBeGreaterThan(0);
  expect(host.textContent).toContain('Adjusted Type');
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()} state={{query:'The Road Not Taken',limit:24}} onState={vi.fn()}/>));
  expect(host.querySelector<HTMLInputElement>('input[type=search]')!.value).toBe('The Road Not Taken');
  expect(storyButtons()).toHaveLength(1);
  expect(store.prefs.filterAuthor).toBe('Brothers Grimm');
  expect(store.prefs.filterCatalogueCoverage).toBe('bilingual');
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()} state={{query:'no-such-book-xyz',limit:24}} onState={vi.fn()}/>));
  expect(storyButtons()).toHaveLength(0);
  expect(host.querySelector<HTMLInputElement>('input[type=search]')!.value).toBe('no-such-book-xyz');
});
it("recovers a nonempty saved collection and disables unavailable language coverage", async () => {
  store.favourites=['road-not-taken'];
  Object.assign(store.prefs,{filterAuthor:'Brothers Grimm',filterCatalogueCoverage:'bilingual',learnLang:'ru',knownLang:'en'});
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()} collection="favourites"/>));
  expect(storyButtons()).toHaveLength(1);
  await click('Filters');
  const coverage=host.querySelector<HTMLSelectElement>('select[aria-label="Catalogue view"]')!;
  expect(coverage.querySelector<HTMLOptionElement>('option[value="bilingual"]')!.disabled).toBe(true);
  expect(coverage.querySelector<HTMLOptionElement>('option[value="catalogue"]')!.disabled).toBe(false);
  expect(store.prefs.filterAuthor).toBe('Brothers Grimm');
  expect(store.prefs.filterCatalogueCoverage).toBe('bilingual');
  await select('Catalogue view','bilingual');
  expect(storyButtons()).toHaveLength(1);
});

const chineseEnglishPairs = () => TEXT_TEMPLATES.filter(text => text.translations.zh && text.translations.en?.length === text.translations.zh.length);
const visibleChinesePairs = () => storyButtons().filter(button => button.textContent?.includes(`${SUPPORTED_LANGUAGES.find(l=>l.code==='zh')!.nativeName} / ${SUPPORTED_LANGUAGES.find(l=>l.code==='en')!.nativeName}`));

it('puts available Chinese-English pairs before untranslated classics on the first catalogue page', async () => {
  Object.assign(store.prefs,{learnLang:'zh',knownLang:'en'});
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()}/>));
  expect(visibleChinesePairs()).toHaveLength(chineseEnglishPairs().length);
  for (const name of ['The Lion and the Mouse','The Crow and the Pitcher','The Dog and the Shadow','The Wolf And The Lamb'])
    expect(storyButtons().some(button=>button.textContent?.toLowerCase().includes(name.toLowerCase()))).toBe(true);
});

it('shows the full translated collection count when saved Grimm and story filters restrict it', async () => {
  Object.assign(store.prefs,{learnLang:'zh',knownLang:'en',filterAuthor:'Brothers Grimm',filterType:'story',filterCatalogueCoverage:'bilingual'});
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()}/>));
  const restricted = chineseEnglishPairs().filter(text => text.author === 'Brothers Grimm' && text.category === 'story').length;
  expect(storyButtons()).toHaveLength(restricted);
  for (const title of ['Little Red-Cap', 'The Elves', 'Sweet Porridge'])
    expect(storyButtons().some(button => button.textContent?.includes(title))).toBe(true);
  expect(status()).toContain(`${restricted} of ${chineseEnglishPairs().length} translations`);
  const shortcut = host.querySelector<HTMLButtonElement>(`button[aria-label="Show all ${chineseEnglishPairs().length} translations"]`)!;
  expect(shortcut.textContent).toBe(`Translations · ${chineseEnglishPairs().length}`);
  expect(shortcut.getAttribute('aria-pressed')).toBe('false');
  expect(host.querySelector('[aria-label="Active filters"]')?.textContent).toContain('Short story');
  expect(store.prefs.filterAuthor).toBe('Brothers Grimm');
  await click(`Show all ${chineseEnglishPairs().length} translations`);
  expect(shortcut.getAttribute('aria-pressed')).toBe('true');
  expect(visibleChinesePairs()).toHaveLength(chineseEnglishPairs().length);
  expect(store.prefs).toMatchObject({filterAuthor:'all',filterType:'all',filterCatalogueCoverage:'bilingual'});
});

it('explicit translated browsing clears a restrictive search while ordinary filter reset preserves it', async () => {
  Object.assign(store.prefs,{learnLang:'zh',knownLang:'en',filterAuthor:'Brothers Grimm',filterCatalogueCoverage:'bilingual'});
  const onState=vi.fn();
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()} state={{query:'Little Red-Cap',limit:48}} onState={onState}/>));
  expect(storyButtons()).toHaveLength(1);
  await click(`Show all ${chineseEnglishPairs().length} translations`);
  expect(onState).toHaveBeenLastCalledWith({query:'',limit:24});
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()} state={onState.mock.lastCall![0]} onState={onState}/>));
  expect(visibleChinesePairs()).toHaveLength(chineseEnglishPairs().length);
});

it('lets either language direction remove saved facets without changing language preferences', async () => {
  for (const [learnLang, knownLang] of [['zh', 'en'], ['en', 'zh']]) {
    Object.assign(store.prefs, { learnLang, knownLang, filterAuthor: 'Brothers Grimm', filterType: 'story', filterCatalogueCoverage: 'bilingual' });
    await act(async () => root.render(<LibraryScreen onSelect={vi.fn()} />));
    expect(store.prefs.filterAuthor).toBe('Brothers Grimm');
    await click('Remove Author filter: Brothers Grimm');
    expect(store.prefs.filterAuthor).toBe('all');
    expect(store.prefs.filterType).toBe('story');
    await click('Remove Type filter: Short story');
    expect(storyButtons()).toHaveLength(chineseEnglishPairs().length);
    expect(store.prefs).toMatchObject({ learnLang, knownLang, filterType: 'all', filterAuthor: 'all', filterCatalogueCoverage: 'bilingual' });
    expect(host.querySelector('button[aria-label^="Show all"]')?.getAttribute('aria-pressed')).toBe('true');
  }
});

it('keeps history playback order when only some saved works have translations', async()=>{
  Object.assign(store.prefs,{learnLang:'zh',knownLang:'en'});
  store.history=[{id:'road-not-taken',playedAt:200},{id:'aesop-the-lion-and-the-mouse-6913dde9',playedAt:100}];
  await act(async()=>root.render(<LibraryScreen onSelect={vi.fn()} collection='history'/>));
  expect(storyButtons()[0].textContent).toContain('The Road Not Taken');
  expect(storyButtons()[1].textContent?.toLowerCase()).toContain('the lion and the mouse');
});

it('opens Red-Cap directly in the selected pair and excludes unrelated Russian editions', async () => {
  Object.assign(store.prefs, { learnLang: 'zh', knownLang: 'en' });
  const onSelect = vi.fn();
  await act(async () => root.render(<LibraryScreen onSelect={onSelect} state={{query:'Red',limit:100}} />));
  const buttons = storyButtons();
  expect(buttons.some(button => button.textContent?.includes('Little Red-Cap'))).toBe(true);
  for (const button of buttons) await act(async () => button.click());
  expect(onSelect.mock.calls.length).toBeGreaterThan(0);
  for (const [id] of onSelect.mock.calls) {
    const text = TEXT_TEMPLATES.find(text => text.id === id)!;
    expect(!!text.translations.zh || !!text.translations.en).toBe(true);
    expect(id).not.toBe('classic-russian-grimm-5fc9c05e');
  }
  const cap = buttons.find(button => button.textContent?.includes('Little Red-Cap'))!;
  await act(async () => cap.click());
  expect(onSelect).toHaveBeenLastCalledWith('classic-grimm-little-red-cap-6fd57228', undefined);
});
