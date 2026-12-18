import { useCallback, useEffect, useRef, useState } from "react";
import type { PreparedStory, StorySegment } from "../narration/storyAudio";
export function usePreparedStoryAudio(segments: StorySegment[] | null) {
  const [prepared, setPrepared] = useState<PreparedStory | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null),
    [progress, setProgress] = useState("");
  const preparedFor = useRef<StorySegment[] | null>(null);
  const pending = useRef<AbortController | null>(null),
    file = useRef<PreparedStory | null>(null);
  const cancel = useCallback(() => {
    pending.current?.abort();
    pending.current = null;
    setBusy(false);
  }, []);
  useEffect(() => {
    cancel();
    if (file.current) URL.revokeObjectURL(file.current.url);
    file.current = null;
    setPrepared(null);
    setError(null);
    return () => {
      pending.current?.abort();
      pending.current = null;
      if (file.current) URL.revokeObjectURL(file.current.url);
      file.current = null;
    };
  }, [segments, cancel]);
  const prepare = useCallback(async () => {
    if (!segments) return;
    cancel();
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError(null);
    setProgress("");
    try {
      const { findPrebuiltStory } = await import("../narration/prebuiltStories");
      const ready = await findPrebuiltStory(segments, controller.signal);
      let result = ready;
      if (!result) {
        const { prepareStoryAudio } = await import("../narration/prepareStoryAudio");
        result = await prepareStoryAudio(
          segments,
          controller.signal,
          (done, total) => setProgress(`${done} / ${total}`),
        );
      }
      if (controller.signal.aborted) {
        URL.revokeObjectURL(result.url);
        return;
      }
      if (file.current) URL.revokeObjectURL(file.current.url);
      file.current = result;
      preparedFor.current = segments;
      setPrepared(result);
    } catch (failure) {
      if (!controller.signal.aborted)
        setError(
          failure instanceof Error
            ? failure.message
            : "Story preparation failed.",
        );
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }, [segments, cancel]);
  // Like Books, load the complete recording before the user starts playback.
  // Play can then start the native media resource directly inside its gesture.
  useEffect(() => {
    if (segments) void prepare();
  }, [segments, prepare]);
  return {
    prepared: preparedFor.current === segments ? prepared : null,
    busy,
    error,
    progress,
    prepare,
    cancel,
  };
}
