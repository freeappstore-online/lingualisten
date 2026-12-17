// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "./App";
import { TEXT_TEMPLATES } from "./data/texts";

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
      import("./screens/ProgressScreen"),
      import("./screens/SettingsScreen"),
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

it("renders the library inside the SDK providers, opens texts and survives history navigation", async () => {
  await render();
  expect(host.textContent).toContain("texts available");
  const text = host.querySelector<HTMLButtonElement>("ul button")!;
  expect(text).not.toBeNull();
  await act(async () => text.click());
  const playerPath = window.location.pathname;
  expect(playerPath).toMatch(/^\/player\//);
  expect(host.querySelector('[aria-label="Text passages"]')).not.toBeNull();
  await click("Settings");
  expect(window.location.pathname).toBe("/settings");
  await click("Close settings");
  expect(window.location.pathname).toBe(playerPath);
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

it("exposes both language roles in the header and preserves the player URL through a saved language change", async () => {
  window.history.replaceState(
    {},
    "",
    "/player/asp-0001?mode=practice#passage-2",
  );
  await render();
  const control = () =>
    host.querySelector<HTMLButtonElement>(
      'header button[aria-label^="Change languages."]',
    )!;
  expect(control().getAttribute("aria-label")).toContain(
    "Learning Français; known English",
  );
  await act(async () => control().click());
  expect(window.location.pathname).toBe("/settings");
  expect(new URLSearchParams(window.location.search).get("returnTo")).toBe(
    "/player/asp-0001?mode=practice#passage-2",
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
  expect(group.querySelectorAll("button")).toHaveLength(7);
  const mandarin = [
    ...group.querySelectorAll<HTMLButtonElement>("button"),
  ].find((button) => button.textContent === "普通话（简体中文）")!;
  expect(mandarin).toBeDefined();
  await act(async () => mandarin.click());
  await click("Close settings");
  expect(
    window.location.pathname + window.location.search + window.location.hash,
  ).toBe("/player/asp-0001?mode=practice#passage-2");
  expect(host.querySelector('[aria-label="Text passages"]')).not.toBeNull();
  await act(async () => root.render(null));
  await render();
  expect(control().getAttribute("aria-label")).toContain(
    "Learning 普通话（简体中文）; known English",
  );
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
  expect(host.textContent).toContain("1 texts available");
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
  expect(host.textContent).toContain("95 texts available");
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
