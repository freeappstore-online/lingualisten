import {
  encodeStoryWav,
  type PreparedStory,
  type StorySegment,
  type StoryTimeline,
} from "./storyAudio";
import { stretchRecording } from "./stretchRecording";
const RATE = 24000,
  MAX_SECONDS = 20 * 60,
  MAX_BYTES = 64 * 1024 * 1024;
export async function prepareStoryAudio(
  segments: StorySegment[],
  signal: AbortSignal,
  onProgress: (done: number, total: number) => void,
): Promise<PreparedStory> {
  const decoder = new OfflineAudioContext(1, 1, RATE),
    decoded = new Map<string, AudioBuffer>();
  let downloaded = 0,
    expectedSeconds = 0;
  for (const [i, segment] of segments.entries()) {
    signal.throwIfAborted();
    if (
      !Number.isFinite(segment.rate) ||
      segment.rate < 0.5 ||
      segment.rate > 2
    )
      throw Error("Choose a playback speed between 0.5× and 2×.");
    if (!decoded.has(segment.url)) {
      const response = await fetch(segment.url, { signal });
      if (!response.ok)
        throw Error(
          "A recording could not be downloaded. Try preparing the story again online.",
        );
      const bytes = await response.arrayBuffer();
      downloaded += bytes.byteLength;
      if (downloaded > MAX_BYTES)
        throw Error(
          "This story needs too much audio to prepare. Choose a shorter story.",
        );
      const buffer = await decoder.decodeAudioData(bytes);
      if (!buffer.length || !Number.isFinite(buffer.duration))
        throw Error("A recording could not be decoded.");
      decoded.set(segment.url, buffer);
    }
    expectedSeconds +=
      decoded.get(segment.url)!.duration / segment.rate +
      segment.pauseMs / 1000;
    if (expectedSeconds > MAX_SECONDS)
      throw Error(
        "Whole-story preparation supports stories up to 20 minutes at the selected speeds.",
      );
    onProgress(i + 1, segments.length);
  }
  const frames = segments.map(
    (s) =>
      Math.ceil(decoded.get(s.url)!.length / s.rate) +
      Math.round((s.pauseMs * RATE) / 1000),
  );
  const length = frames.reduce((a, b) => a + b, 0);
  if (length > MAX_SECONDS * RATE)
    throw Error(
      "Whole-story preparation supports stories up to 20 minutes at the selected speeds.",
    );
  const output = new Float32Array(length),
    timeline: StoryTimeline[] = [];
  let offset = 0;
  for (const [i, s] of segments.entries()) {
    signal.throwIfAborted();
    const audio = await stretchRecording(decoded.get(s.url)!, s.rate, signal);
    output.set(audio, offset);
    timeline.push({
      index: s.index,
      chunk: s.chunk,
      half: s.half,
      start: offset / RATE,
      end: (offset + frames[i]) / RATE,
    });
    offset += frames[i];
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  signal.throwIfAborted();
  return {
    url: URL.createObjectURL(encodeStoryWav(output, RATE)),
    duration: length / RATE,
    timeline,
  };
}
