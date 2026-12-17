// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { selectDeviceVoice, useDeviceVoices } from "./useDeviceVoices";

afterEach(() => vi.unstubAllGlobals());

it("accepts Mandarin locales while keeping Cantonese separate", () => {
  const voices = [{ lang: "yue-HK" }, { lang: "zh-HK" }, { lang: "zh-Hant-HK" }, { lang: "zh-Hant-MO" }, { lang: "en-US", default: true }] as SpeechSynthesisVoice[];
  expect(selectDeviceVoice(voices, "zh")).toBeUndefined();
  for (const lang of ["zh-CN", "zh-Hans", "zh-Hant", "zh-Hant-TW", "zh-TW", "zh-SG", "cmn-CN", "zh_CN"]) {
    const voice = { lang } as SpeechSynthesisVoice;
    expect(selectDeviceVoice([...voices, voice], "zh")).toBe(voice);
  }
});

it("updates capability when the browser loads voices asynchronously", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const events = new EventTarget();
  let voices: SpeechSynthesisVoice[] = [];
  vi.stubGlobal("speechSynthesis", {
    getVoices: () => voices,
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
  });
  let state!: ReturnType<typeof useDeviceVoices>;
  function Harness() { state = useDeviceVoices(); return null; }
  const root = createRoot(document.createElement("div"));
  try {
    await act(async () => root.render(<Harness />));
    expect(state.loading).toBe(true);
    expect(selectDeviceVoice(state.voices, "zh")).toBeUndefined();
    voices = [{ lang: "zh-CN", name: "Tingting" }] as SpeechSynthesisVoice[];
    await act(async () => events.dispatchEvent(new Event("voiceschanged")));
    expect(state.loading).toBe(false);
    expect(selectDeviceVoice(state.voices, "zh")?.name).toBe("Tingting");
  } finally { await act(async () => root.unmount()); }
});
