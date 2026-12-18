import {
  encodeStoryWav,
  storyWavHeader,
  type PreparedStory,
  type StorySegment,
  type StoryTimeline,
} from "./storyAudio";
import { stretchRecording } from "./stretchRecording";
const RATE = 24000,
  MAX_BYTES = 128 * 1024 * 1024,
  MAX_FRAMES = MAX_BYTES / 2; // PCM output budget, about 46 minutes; never truncate.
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
    if (expectedSeconds * RATE > MAX_FRAMES)
      throw Error(
        "This story exceeds the device audio preparation budget at these playback settings.",
      );
    onProgress(i + 1, segments.length);
  }
  const frames = segments.map(
    (s) =>
      Math.ceil(decoded.get(s.url)!.length / s.rate) +
      Math.round((s.pauseMs * RATE) / 1000),
  );
  const length = frames.reduce((a, b) => a + b, 0);
  if (length > MAX_FRAMES)
    throw Error(
      "This story exceeds the device audio preparation budget at these playback settings.",
    );
  // Encode one clip at a time: no story-sized Float32 allocation beside the PCM file.
  const parts: BlobPart[] = [storyWavHeader(length, RATE)],
    timeline: StoryTimeline[] = [];
  let offset = 0;
  for (const [i, s] of segments.entries()) {
    signal.throwIfAborted();
    const audio = await stretchRecording(decoded.get(s.url)!, s.rate, signal);
    parts.push(encodeStoryWav(audio, RATE).slice(44));
    const silentFrames = frames[i] - audio.length;
    if (silentFrames) parts.push(new Uint8Array(silentFrames * 2));
    timeline.push({
      recordingUrl: s.url,
      rate: s.rate,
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
    url: URL.createObjectURL(new Blob(parts, { type: "audio/wav" })),
    duration: length / RATE,
    timeline,
  };
}
