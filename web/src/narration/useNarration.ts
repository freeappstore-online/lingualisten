import { useCallback, useEffect, useState } from "react";
import { narrationKey } from "./identity";
import type { BilingualSentence } from "../data/texts";

export const clipIdentity = (language: string, text: string) => `${language}\u0000${text}`;
const API = "https://api.freeappstore.online";
interface SetConfig { id: string }

/** Read accepted public clips; never queue jobs or upload listener-entered content. */
export function useNarration(sentences: BilingualSentence[], learnLang: string, knownLang: string, enabled = true) {
  const [result, setResult] = useState<{ clips: Record<string, string>; loading: boolean }>({ clips: {}, loading: true });
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => {
    if (enabled) setRevision(value => value + 1);
  }, [enabled]);
  useEffect(() => {
    if (!enabled) { setResult({ clips: {}, loading: false }); return; }
    const controller = new AbortController();
    setResult({ clips: {}, loading: true });
    const load = async () => {
      const response = await fetch("/narration.json", { signal: controller.signal, cache: "no-cache" });
      if (!response.ok) throw new Error("Narration registration unavailable");
      const config = await response.json() as { sets?: Record<string, SetConfig> };
      const clips: Record<string, string> = {};
      await Promise.all([...new Set([learnLang, knownLang])].map(async language => {
        const set = config.sets?.[language];
        if (!set?.id) return;
        try {
          const manifest = await fetch(`${API}/v1/apps/lingualisten/generation/sets/${encodeURIComponent(set.id)}/manifest`, { signal: controller.signal, cache: "no-cache" });
          if (!manifest.ok) return;
          const data = await manifest.json() as { artifacts?: { key: string; url: string }[] };
          const available = new Map((data.artifacts ?? []).map(a => [a.key, a.url]));
          const texts = sentences.map(s => language === learnLang ? s.learn : s.known).filter(Boolean);
          await Promise.all(texts.map(async text => {
            const url = available.get(await narrationKey(text));
            if (!url) return;
            const resolved = new URL(url, API);
            if (resolved.origin === API && resolved.pathname.startsWith('/v1/apps/lingualisten/generation/artifacts/')) clips[clipIdentity(language, text)] = resolved.href;
          }));
        } catch { /* A missing/offline manifest keeps device speech available. */ }
      }));
      if (!controller.signal.aborted) setResult({ clips, loading: false });
    };
    void load().catch(() => { if (!controller.signal.aborted) setResult({ clips: {}, loading: false }); });
    return () => controller.abort();
  }, [sentences, learnLang, knownLang, enabled, revision]);
  return { ...result, refresh };
}
