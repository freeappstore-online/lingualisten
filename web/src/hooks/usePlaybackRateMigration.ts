import { useEffect, useState } from "react";
import { getPreference, setPreference } from "@freeappstore/sdk/persist";

const namespace = "lingualisten.settings";
const validRate = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= 0.6 &&
  value <= 1.2;

/** Retain an explicit old shared speed, without replacing either newer role choice. */
export function migratePlaybackRates(): string | null {
  const learning = getPreference(namespace, "learningPlaybackRate", validRate);
  const known = getPreference(namespace, "knownPlaybackRate", validRate);
  if (!learning.ok || !known.ok)
    return "Saved playback speeds could not be read; existing data was preserved.";
  if (learning.value !== undefined && known.value !== undefined) return null;
  const legacy = getPreference(namespace, "playbackRate", validRate);
  if (!legacy.ok)
    return "The previous playback speed could not be read; existing data was preserved.";
  if (legacy.value === undefined) return null;
  for (const [key, value] of [
    ["learningPlaybackRate", learning.value],
    ["knownPlaybackRate", known.value],
  ] as const) {
    if (
      value === undefined &&
      !setPreference(namespace, key, legacy.value, validRate).ok
    )
      return "Playback speeds could not be saved on this device.";
  }
  return null;
}

export function usePlaybackRateMigration() {
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setError(migratePlaybackRates());
  }, []);
  return error;
}
