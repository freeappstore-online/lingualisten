// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import App from "../App";

it.each([false, true])("uses Shell's standard address strip only in standalone mode (%s)", async standalone => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", async () => Response.json(null));
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query === "(display-mode: standalone)" && standalone,
    media: query, onchange: null,
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
    addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(),
  }));
  let stripHeight = 34;
  const originalRect = HTMLElement.prototype.getBoundingClientRect;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return this.hasAttribute("data-fas-status-bar") ? { height: stripHeight } as DOMRect : originalRect.call(this);
  });
  localStorage.clear();
  window.history.replaceState({}, "", "/player/aesop-the-fox-and-the-grapes-f5ee9a14");
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    await act(async () => {
      root.render(<App />);
      await Promise.all([import("./PlayerScreen"), import("../components/ReaderNavbar")]);
    });
    const footer = host.querySelector("[data-fas-status-bar]");
    expect(!!footer).toBe(standalone);
    if (standalone) expect(footer!.querySelector("a")?.getAttribute("href")).toBe("https://freeappstore.online/apps/lingualisten");
    const reader = host.querySelector<HTMLElement>("[data-reading-content]")!;
    const frame = host.querySelector<HTMLElement>('[style*="--fas-status-bar-height:"]')!;
    expect(frame.style.getPropertyValue("--fas-status-bar-height")).toBe(standalone ? "34px" : "0px");
    expect(reader.style.getPropertyValue("--player-bottom-chrome")).toBe("var(--fas-status-bar-height, 0px)");
    expect(reader.style.getPropertyValue("--player-safe-area")).toBe("max(0px, calc(env(safe-area-inset-bottom,0px) - var(--fas-status-bar-height, 0px)))");
    expect(host.querySelector("[data-story-player]")).not.toBeNull();
    if (standalone) {
      await act(async () => { stripHeight = 0; window.dispatchEvent(new Event("resize")); });
      expect(frame.style.getPropertyValue("--fas-status-bar-height")).toBe("0px");
      await act(async () => { stripHeight = 16; window.dispatchEvent(new Event("orientationchange")); });
      expect(frame.style.getPropertyValue("--fas-status-bar-height")).toBe("16px");
    }
  } finally {
    await act(async () => root.unmount());
    host.remove(); localStorage.clear(); vi.restoreAllMocks(); vi.unstubAllGlobals();
  }
});
