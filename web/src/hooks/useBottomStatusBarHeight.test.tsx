// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { useBottomStatusBarHeight } from "./useBottomStatusBarHeight";

it("tracks the actual Shell strip through mount, portrait/landscape resize, and removal", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  let notifyResize!: ResizeObserverCallback;
  const disconnect = vi.fn();
  const observe = vi.fn();
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: ResizeObserverCallback) { notifyResize = callback; }
    observe = observe;
    unobserve = vi.fn();
    disconnect = disconnect;
  });
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  let measured = -1;
  function Harness() { measured = useBottomStatusBarHeight(); return null; }
  const footer = document.createElement("footer");
  footer.dataset.fasStatusBar = "";
  let height = 34;
  footer.getBoundingClientRect = () => ({ height } as DOMRect);
  try {
    await act(async () => root.render(<Harness />));
    expect(measured).toBe(0); // Browser tab: Shell has no strip.
    await act(async () => { document.body.append(footer); await new Promise(resolve => setTimeout(resolve, 0)); });
    expect(measured).toBe(34);
    expect(observe).toHaveBeenCalledWith(footer);
    await act(async () => { height = 0; notifyResize([], {} as ResizeObserver); });
    expect(measured).toBe(0); // SDK hides it on touch landscape.
    await act(async () => { height = 16; window.dispatchEvent(new Event("orientationchange")); });
    expect(measured).toBe(16); // Portrait with no home-indicator inset.
    await act(async () => { footer.remove(); await new Promise(resolve => setTimeout(resolve, 0)); });
    expect(measured).toBe(0);
  } finally {
    await act(async () => root.unmount());
    host.remove(); footer.remove(); vi.unstubAllGlobals();
  }
  expect(disconnect).toHaveBeenCalled();
});
