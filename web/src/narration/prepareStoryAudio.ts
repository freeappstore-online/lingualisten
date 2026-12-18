import {
  encodeStoryWav,
  storyWavHeader,
  type PreparedStory,
  type StorySegment,
  type StoryTimeline,
} from "./storyAudio";
import { preparedStoryKey } from "./preparedStoryIdentity";
import { readPreparedStory, writePreparedStory } from "./preparedStoryCache";
import { stretchRecording } from "./stretchRecording";
const RATE = 24000,
  MAX_BYTES = 128 * 1024 * 1024,
  MAX_FRAMES = MAX_BYTES / 2; // PCM output budget, about 46 minutes; never truncate.
export async function prepareStoryAudio(
  segments: StorySegment[],
  signal: AbortSignal,
  onProgress: (done: number, total: number) => void,
): Promise<PreparedStory> {
  signal.throwIfAborted();
  for (const s of segments) {
    if (!Number.isFinite(s.rate) || s.rate < .5 || s.rate > 2) throw Error("Choose a playback speed between 0.5× and 2×.");
    if (!Number.isFinite(s.pauseMs) || s.pauseMs < 0) throw Error("Choose a valid passage pause.");
  }
  let key: string | null = null;
  try { key = await preparedStoryKey(segments); } catch { /* No WebCrypto: prepare normally. */ }
  signal.throwIfAborted();
  const cached = key ? await readPreparedStory(key) : null;
  signal.throwIfAborted();
  if (cached && cached.timeline.length === segments.length && cached.timeline.every((p,i) =>
    p.start === (i ? cached.timeline[i-1].end : 0) && p.end > p.start &&
    p.recordingUrl === segments[i].url && p.rate === segments[i].rate &&
    p.index === segments[i].index && p.chunk === segments[i].chunk && p.half === segments[i].half) &&
    cached.timeline.at(-1)?.end === cached.duration) {
    onProgress(segments.length, segments.length);
    return {url:URL.createObjectURL(cached.blob),duration:cached.duration,timeline:cached.timeline};
  }
  const decoder = new OfflineAudioContext(1, 1, RATE), decoded = new Map<string, AudioBuffer>();
  const urls = [...new Set(segments.map(s => s.url))], downloadedBytes = new Map<string, ArrayBuffer>();
  const controller = new AbortController(), abort = () => controller.abort(signal.reason);
  signal.addEventListener('abort', abort, {once:true});
  let cursor = 0, downloaded = 0;
  try {
    // Fetch up to four clips concurrently; decode in order to bound working memory.
    await Promise.all(Array.from({length:Math.min(4,urls.length)}, async () => {
      while (cursor < urls.length) {
        controller.signal.throwIfAborted();
        const url = urls[cursor++], response = await fetch(url,{signal:controller.signal});
        if (!response.ok) throw Error("A recording could not be downloaded. Try preparing the story again online.");
        const bytes = await response.arrayBuffer();
        controller.signal.throwIfAborted();
        downloaded += bytes.byteLength;
        if (downloaded > MAX_BYTES) throw Error("This story needs too much audio to prepare. Choose a shorter story.");
        downloadedBytes.set(url,bytes);
      }
    }));
  } catch (error) { controller.abort(error); throw error; }
  finally { signal.removeEventListener('abort',abort); }
  let expectedSeconds = 0;
  for (const [i,s] of segments.entries()) {
    signal.throwIfAborted();
    if (!decoded.has(s.url)) {
      const bytes = downloadedBytes.get(s.url)!;
      downloadedBytes.delete(s.url);
      const buffer = await decoder.decodeAudioData(bytes);
      if (!buffer.length || !Number.isFinite(buffer.duration)) throw Error("A recording could not be decoded.");
      decoded.set(s.url,buffer);
    }
    expectedSeconds += decoded.get(s.url)!.duration / s.rate + s.pauseMs / 1000;
    if (expectedSeconds * RATE > MAX_FRAMES) throw Error("This story exceeds the device audio preparation budget at these playback settings.");
    onProgress(i+1,segments.length);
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
  const blob = new Blob(parts, { type: "audio/wav" });
  if (key) await writePreparedStory(key, {blob,duration:length/RATE,timeline}, signal);
  signal.throwIfAborted();
  return {
    url: URL.createObjectURL(blob),
    duration: length / RATE,
    timeline,
  };
}
