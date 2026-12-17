// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { setPreference } from "@freeappstore/sdk/persist";
import App from "../App";
it("shows independent migrated speeds in Settings and retains a newer known-language choice", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", async () => new Response("null", { status: 200 }));
  localStorage.clear();
  setPreference("lingualisten.settings", "playbackRate", 0.7);
  window.history.replaceState({}, "", "/settings");
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const input = (key: string) =>
    host.querySelector<HTMLInputElement>(`#fas-setting-${key}`);
  try {
    await act(async () => {
      root.render(<App />);
      await import("../screens/SettingsScreen");
    });
    expect(input("learningPlaybackRate")?.value).toBe("0.7");
    expect(input("knownPlaybackRate")?.value).toBe("0.7");
    expect(input("playbackRate")).toBeNull();
    await act(async () => {
      setPreference("lingualisten.settings", "knownPlaybackRate", 1.1);
    });
    await act(async () => root.render(null));
    await act(async () => root.render(<App />));
    expect(input("learningPlaybackRate")?.value).toBe("0.7");
    expect(input("knownPlaybackRate")?.value).toBe("1.1");
  } finally {
    await act(async () => root.unmount());
    host.remove();
    localStorage.clear();
    vi.unstubAllGlobals();
  }
});
