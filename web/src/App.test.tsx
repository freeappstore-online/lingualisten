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
    await Promise.all([import("./screens/LibraryScreen"), import("./screens/PlayerScreen"), import("./screens/ProgressScreen")]);
  });
}
async function click(label: string) {
  const element = [...host.querySelectorAll<HTMLAnchorElement | HTMLButtonElement>("a,button")]
    .find((node) => node.getAttribute("aria-label") === label || node.textContent?.includes(label));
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
  window.history.replaceState({}, "", `/player/${TEXT_TEMPLATES.find(t => t.translations.fr)?.id}`);
  await render();
  expect(host.querySelector('[aria-label="Text passages"]')).not.toBeNull();
});

it("shows unavailable text feedback for an unknown player URL", async () => {
  window.history.replaceState({}, "", "/player/unknown-story-id");
  await render();
  // Unknown ids have an explicit player error, rather than falling back to Library.
  expect(host.textContent).toContain("Text not available for this language pair");
  await click("Back to Library");
  expect(window.location.pathname).toBe("/");
  expect(host.textContent).toContain("texts available");
});
