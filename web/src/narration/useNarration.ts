import { validWordTimings, type WordTiming } from './wordTimings';
import { useCallback, useEffect, useState } from "react";
import { narrationKey } from "./identity";
import type { BilingualSentence } from "../data/texts";

export const clipIdentity = (language: string, text: string) => `${language}\u0000${text}`;
const API = "https://api.freeappstore.online";
interface SetConfig { id: string }

/** Read accepted public clips; never queue jobs or upload listener-entered content. */
export function useNarration(sentences: BilingualSentence[], learnLang: string, knownLang: string, enabled = true) {
  const [result, setResult] = useState<{ clips: Record<string, string>; loading: boolean }>({ clips: {}, loading: true });
  const [wordTimings, setWordTimings] = useState<Record<string, WordTiming[]>>({});
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => {
    if (enabled) setRevision(value => value + 1);
  }, [enabled]);
  useEffect(() => {
    if (!enabled) { setResult({ clips: {}, loading: false }); return; }
    const controller = new AbortController();
    setWordTimings({});
    setResult({ clips: {}, loading: true });
    const load = async () => {
      const response = await fetch("/narration.json", { signal: controller.signal, cache: "no-cache" });
      if (!response.ok) throw new Error("Narration registration unavailable");
      const config = await response.json() as { sets?: Record<string, SetConfig> };
      const clips: Record<string, string> = {};
      const metadata: {url:string; audio:string; text:string}[] = [];
      await Promise.all([...new Set([learnLang, knownLang])].map(async language => {
        const set = config.sets?.[language];
        if (!set?.id) return;
        try {
          const manifest = await fetch(`${API}/v1/apps/lingualisten/generation/sets/${encodeURIComponent(set.id)}/manifest`, { signal: controller.signal, cache: "no-cache" });
          if (!manifest.ok) return;
          const data = await manifest.json() as { artifacts?: { key: string; url: string; metaUrl?: string }[] };
          const available = new Map((data.artifacts ?? []).map(a => [a.key, a]));
          const texts = sentences.map(s => language === learnLang ? s.learn : s.known).filter(Boolean);
          await Promise.all(texts.map(async text => {
            const artifact = available.get(await narrationKey(text));
            if (!artifact) return;
            const resolved = new URL(artifact.url, API);
            if (resolved.origin === API && resolved.pathname.startsWith('/v1/apps/lingualisten/generation/artifacts/')) {
              clips[clipIdentity(language, text)] = resolved.href;
              if (artifact.metaUrl) { const meta = new URL(artifact.metaUrl, API); if (meta.origin === API && meta.pathname === resolved.pathname + '/meta' && meta.search === resolved.search) metadata.push({url:meta.href,audio:resolved.href,text}); }
            }
          }));
        } catch { /* A missing/offline manifest keeps device speech available. */ }
      }));
      if (!controller.signal.aborted) {
        setResult({ clips, loading: false });
        // Optional metadata must never delay playable recordings.
        void (async () => {
          for (let offset = 0; offset < metadata.length && !controller.signal.aborted; offset += 8) {
            const items = await Promise.all(metadata.slice(offset, offset + 8).map(async item => {
              try { const response = await fetch(item.url, { signal: controller.signal }); if (!response.ok) return null; const meta = await response.json(); return [item.audio, validWordTimings(meta.words, item.text)] as const; } catch { return null; }
            }));
            if (!controller.signal.aborted) setWordTimings(previous => ({...previous, ...Object.fromEntries(items.filter((item): item is readonly [string, WordTiming[]] => item !== null))}));
          }
        })();
      }
    };
    void load().catch(() => { if (!controller.signal.aborted) setResult({ clips: {}, loading: false }); });
    return () => controller.abort();
  }, [sentences, learnLang, knownLang, enabled, revision]);
  return { ...result, wordTimings, refresh };
}
