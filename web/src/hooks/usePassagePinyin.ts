import { useEffect, useMemo, useState } from "react";
import bundledTranscripts from "../reading/pinyin.json";

const bundled = bundledTranscripts as Record<string, string>;

/** Default chunks are bundled; custom sizes use an offline, lazily loaded dictionary. */
export function usePassagePinyin(texts: readonly string[], enabled: boolean) {
  const keys = useMemo(
    () => [...new Set(texts.map((text) => text.normalize("NFC").trim()))].filter(Boolean),
    [texts],
  );
  const [extra, setExtra] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    const missing = keys.filter((key) => !bundled[key] && !extra[key]);
    setError(null);
    if (!enabled || missing.length === 0) {
      setLoading(false);
      return;
    }
    setLoading(true);
    void import("../reading/transcribe").then(({ transcribeMandarin }) => {
      const result = Object.fromEntries(missing.map((key) => [key, transcribeMandarin(key)]));
      if (active) setExtra((previous) => ({ ...previous, ...result }));
    }).catch(() => {
      if (active) setError("Pinyin could not load for these passage sizes. Reconnect and reopen the story to try again.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
    // `extra` is a cache, not an input: generating it must not restart an import.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys, enabled]);
  return {
    transcripts: useMemo(() => enabled ? { ...bundled, ...extra } : {}, [enabled, extra]),
    loading: enabled && loading,
    error: enabled ? error : null,
  };
}
