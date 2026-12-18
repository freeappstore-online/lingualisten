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
  const prepare = async () => {
    if (!segments) return;
    cancel();
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError(null);
    try {
      const { prepareStoryAudio } = await import(
        "../narration/prepareStoryAudio"
      );
      const result = await prepareStoryAudio(
        segments,
        controller.signal,
        (done, total) => setProgress(`${done} / ${total}`),
      );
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
  };
  return {
    prepared: preparedFor.current === segments ? prepared : null,
    busy,
    error,
    progress,
    prepare,
    cancel,
  };
}
