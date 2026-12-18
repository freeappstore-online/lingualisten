// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { setPreference } from "@freeappstore/sdk/persist";
import App from "../App";
import { TEXT_TEMPLATES } from "../data/texts";

let root: Root;
let host: HTMLDivElement;
const story = TEXT_TEMPLATES.find(
  (t) => t.translations.zh && t.translations.en,
)!;
const transcript = () =>
  host.querySelector<HTMLElement>('.pinyin-text');
const save = (key: string, value: string | number | boolean) =>
  setPreference("lingualisten.settings", key, value);
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", async () => new Response("null", { status: 200 }));
  localStorage.clear();
  save("learnLang", "zh");
  save("knownLang", "en");
  window.history.replaceState({}, "", `/player/${story.id}`);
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
      import("../screens/PlayerScreen"),
      import("../screens/SettingsScreen"),
    ]);
  });
}
async function click(label: string) {
  const button = [
    ...host.querySelectorAll<HTMLButtonElement | HTMLAnchorElement>("button,a"),
  ].find(
    (e) => e.getAttribute("aria-label") === label || e.textContent === label,
  );
  expect(button).toBeDefined();
  await act(async () => button!.click());
}

it("enables pinyin from Settings, places it below target text, and retains size after remount", async () => {
  await render();
  expect(transcript()).toBeNull();
  await click("Settings");
  const toggle = host.querySelector<HTMLButtonElement>(
    '[aria-labelledby="fas-setting-showPinyin-label"]',
  )!;
  expect(toggle.getAttribute("aria-checked")).toBe("false");
  await act(async () => toggle.click());
  expect(toggle.getAttribute("aria-checked")).toBe("true");
  expect(
    host.querySelector<HTMLInputElement>("#fas-setting-pinyinFontSize")?.value,
  ).toBe("16");
  // Use the SDK preference store to exercise a different persisted size and its subscription.
  await act(async () => {
    save("pinyinFontSize", 24);
  });
  await click("Close settings");
  expect(transcript()?.style.getPropertyValue("--pinyin-size")).toBe("1.5rem");
  const hanzi = [...transcript()!.querySelectorAll('[data-hanzi]')].map(node => node.textContent).join('');
  expect(hanzi).toBe(story.translations.zh![0]);
  expect(transcript()?.closest('button')?.getAttribute('aria-label')).toContain(hanzi);
  expect(host.querySelector('p[lang="zh-Latn-pinyin"]')).toBeNull();
  expect(transcript()?.textContent).toMatch(/[āáǎàēéěèīíǐìōóǒòūúǔù]/);
  await act(async () => root.render(null));
  await render();
  expect(transcript()?.style.getPropertyValue("--pinyin-size")).toBe("1.5rem");
  await click("Settings");
  await act(async () =>
    host
      .querySelector<HTMLButtonElement>(
        '[aria-labelledby="fas-setting-showPinyin-label"]',
      )!
      .click(),
  );
  await click("Close settings");
  expect(transcript()).toBeNull();
});

it("never renders Mandarin transcription when it is the known language", async () => {
  save("showPinyin", true);
  save("learnLang", "en");
  save("knownLang", "zh");
  await render();
  expect(transcript()).toBeNull();
  expect(host.querySelector('p[lang="en-fonipa"]')).toBeNull();
  expect(
    host.querySelector('[aria-label="Text passages"]')?.textContent,
  ).toContain(story.translations.zh![0]);
});
