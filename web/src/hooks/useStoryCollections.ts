import { useCallback, useEffect, useState } from "react";
import {
  getPreference,
  setPreference,
  watchPreference,
} from "@freeappstore/sdk/persist";
import { TEXT_TEMPLATES } from "../data/texts";

export type LibraryCollection = "all" | "favourites" | "history";
export interface PlayedStory {
  id: string;
  playedAt: number;
}
const validIds = new Set(TEXT_TEMPLATES.map((story) => story.id));
const isIds = (value: unknown): value is string[] =>
  Array.isArray(value) &&
  value.length <= 10000 &&
  value.every(
    (id) => typeof id === "string" && id.length > 0 && id.length < 256,
  );
const isHistory = (value: unknown): value is PlayedStory[] =>
  Array.isArray(value) &&
  value.length <= 10000 &&
  value.every(
    (item) =>
      typeof item === "object" &&
      item !== null &&
      typeof item.id === "string" &&
      item.id.length > 0 &&
      item.id.length < 256 &&
      Number.isFinite(item.playedAt) &&
      item.playedAt > 0,
  );
const readFavourites = () => getPreference("lingualisten", "favourites", isIds);
const readHistory = () =>
  getPreference("lingualisten", "playHistory", isHistory);
function snapshot() {
  const favourites = readFavourites();
  const history = readHistory();
  const ordered = history.ok
    ? [...(history.value ?? [])].sort((a, b) => b.playedAt - a.playedAt)
    : [];
  const seen = new Set<string>();
  return {
    favourites: favourites.ok
      ? [...new Set(favourites.value ?? [])].filter((id) => validIds.has(id))
      : [],
    history: ordered.filter((item) => {
      if (!validIds.has(item.id) || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    }),
    error:
      favourites.ok && history.ok
        ? null
        : "Saved favourites or history could not be read; existing data was preserved.",
  };
}

export function useStoryCollections() {
  const [state, setState] = useState(snapshot);
  useEffect(() => {
    const refresh = () => setState(snapshot());
    const stopFavourites = watchPreference(
      "lingualisten",
      "favourites",
      refresh,
    );
    const stopHistory = watchPreference("lingualisten", "playHistory", refresh);
    refresh();
    return () => {
      stopFavourites();
      stopHistory();
    };
  }, []);
  const toggleFavourite = useCallback((id: string) => {
    if (!validIds.has(id)) return;
    const stored = readFavourites();
    if (!stored.ok) {
      setState(snapshot());
      return;
    }
    const current = stored.value ?? [];
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...new Set([...current, id])];
    const saved = setPreference("lingualisten", "favourites", next, isIds);
    setState({
      ...snapshot(),
      ...(!saved.ok
        ? { error: "Favourites could not be saved on this device." }
        : {}),
    });
  }, []);
  const recordPlayed = useCallback((id: string) => {
    if (!validIds.has(id)) return;
    const stored = readHistory();
    if (!stored.ok) {
      setState(snapshot());
      return;
    }
    const next = [
      { id, playedAt: Date.now() },
      ...(stored.value ?? []).filter((item) => item.id !== id),
    ].slice(0, 2000);
    const saved = setPreference("lingualisten", "playHistory", next, isHistory);
    setState({
      ...snapshot(),
      ...(!saved.ok
        ? { error: "Listening history could not be saved on this device." }
        : {}),
    });
  }, []);
  return { ...state, toggleFavourite, recordPlayed };
}
