// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { narrationKey } from "./identity";
import { useNarration } from "./useNarration";

afterEach(() => vi.unstubAllGlobals());

it("resolves only accepted matching clip keys and treats missing manifests as device-voice fallback", async () => {
  vi.stubGlobal("crypto", webcrypto);
  const key = await narrationKey("Bonjour");
  const urls: string[] = [];
  vi.stubGlobal("fetch", async (input: string) => {
    urls.push(input);
    if (input === "/narration.json") return Response.json({ sets: { fr: { id: "french" }, en: { id: "english" } } });
    if (input.includes("french")) return Response.json({ artifacts: [{ key, url: "/v1/apps/lingualisten/generation/artifacts/accepted?v=123" }] });
    return new Response("offline", { status: 503 });
  });
  const sentences = [{ learn: "Bonjour", known: "Hello" }];
  let result!: ReturnType<typeof useNarration>;
  function Harness() { result = useNarration(sentences, "fr", "en"); return null; }
  const element = document.createElement("div");
  const root = createRoot(element);
  try {
    await act(async () => root.render(<Harness />));
    await vi.waitFor(() => expect(result.loading).toBe(false));
    expect(result.clips).toEqual({ "fr\u0000Bonjour": "https://api.freeappstore.online/v1/apps/lingualisten/generation/artifacts/accepted?v=123" });
    expect(urls).toHaveLength(3);
  } finally { await act(async () => root.unmount()); }
});
