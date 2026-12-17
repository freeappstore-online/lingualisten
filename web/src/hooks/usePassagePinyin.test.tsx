// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import bundled from "../reading/pinyin.json";
import { usePassagePinyin } from "./usePassagePinyin";
const { transcribe } = vi.hoisted(() => ({ transcribe: vi.fn((text: string) => `pinyin:${text}`) }));
vi.mock("../reading/transcribe", () => ({ transcribeMandarin: transcribe }));
afterEach(() => { vi.clearAllMocks(); vi.unstubAllGlobals(); });

it("uses bundled transcripts immediately and lazily transcribes custom chunk sizes only when enabled", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const original = Object.keys(bundled)[0];
  const custom = "自定义尺寸甲乙丙丁测试。";
  const texts = [original, custom];
  let output!: ReturnType<typeof usePassagePinyin>;
  const root = createRoot(document.createElement("div"));
  function Harness({ enabled }: { enabled: boolean }) { output = usePassagePinyin(texts, enabled); return null; }
  try {
    await act(async () => root.render(<Harness enabled={false} />));
    expect(output.transcripts).toEqual({});
    expect(transcribe).not.toHaveBeenCalled();
    await act(async () => root.render(<Harness enabled />));
    await vi.waitFor(() => expect(output.loading).toBe(false));
    expect(output.transcripts[original]).toBe((bundled as Record<string, string>)[original]);
    expect(output.transcripts[custom]).toBe(`pinyin:${custom}`);
    expect(transcribe).toHaveBeenCalledExactlyOnceWith(custom);
    await act(async () => root.render(<Harness enabled={false} />));
    expect(output.transcripts).toEqual({});
  } finally { await act(async () => root.unmount()); }
});

it("reports a custom transcription failure while preserving bundled readings", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  transcribe.mockImplementationOnce(() => { throw new Error("dictionary unavailable"); });
  const original = Object.keys(bundled)[0];
  const texts = [original, "未缓存的自定义分段壹贰叁肆。"];
  let output!: ReturnType<typeof usePassagePinyin>;
  const root = createRoot(document.createElement("div"));
  function Harness() { output = usePassagePinyin(texts, true); return null; }
  try {
    await act(async () => root.render(<Harness />));
    await vi.waitFor(() => expect(output.error).toContain("Pinyin could not load"));
    expect(output.loading).toBe(false);
    expect(output.transcripts[original]).toBe((bundled as Record<string, string>)[original]);
  } finally { await act(async () => root.unmount()); }
});
