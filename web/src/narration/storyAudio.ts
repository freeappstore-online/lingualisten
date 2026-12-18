import type { PassagePlan } from "../reading/pairedPassages";
import { clipIdentity } from "./useNarration";

export interface StorySegment {
  index: number;
  chunk: number;
  half: "learn" | "known";
  url: string;
  rate: number;
  pauseMs: number;
}
export interface StoryTimeline {
  recordingUrl?: string;
  rate?: number;
  index: number;
  chunk: number;
  half: "learn" | "known";
  start: number;
  end: number;
}
export interface PreparedStory {
  url: string;
  duration: number;
  timeline: StoryTimeline[];
}
export function storySegments(
  plans: PassagePlan[],
  clips: Record<string, string>,
  learn: string,
  known: string,
  mode: "alternating" | "reversed" | "learnOnly",
  learningRate: number,
  knownRate: number,
  pauseMs: number,
): StorySegment[] {
  if (!plans.length || plans.some((plan) => plan.blocked))
    throw Error(
      "Matching story parts are unavailable at these passage limits.",
    );
  const segments: StorySegment[] = [];
  const order: ("learn" | "known")[] =
    mode === "learnOnly"
      ? ["learn"]
      : mode === "reversed"
        ? ["known", "learn"]
        : ["learn", "known"];
  let missing = 0;
  plans.forEach((plan, index) =>
    plan.parts.forEach((part, chunk) =>
      order.forEach((half) => {
        const url =
          clips[clipIdentity(half === "learn" ? learn : known, part[half])];
        if (!url) {
          missing++;
          return;
        }
        segments.push({
          index,
          chunk,
          half,
          url,
          rate: half === "learn" ? learningRate : knownRate,
          pauseMs,
        });
      }),
    ),
  );
  if (missing)
    throw Error(
      `Whole-story audio is not ready: ${missing} voiced parts still need recordings. Keep the screen open or try a fully recorded story.`,
    );
  if (!segments.length) throw Error("No story audio is available.");
  return segments;
}

/** Mono PCM WAV: one continuous media resource; no JS is needed between passages. */
export function storyWavHeader(frames: number, sampleRate: number): ArrayBuffer {
  const buffer = new ArrayBuffer(44),
    v = new DataView(buffer);
  const text = (offset: number, value: string) =>
    [...value].forEach((c, i) => v.setUint8(offset + i, c.charCodeAt(0)));
  text(0, "RIFF");
  v.setUint32(4, 36 + frames * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  text(36, "data");
  v.setUint32(40, frames * 2, true);
  return buffer;
}
export function encodeStoryWav(samples: Float32Array, sampleRate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2), v = new DataView(buffer);
  new Uint8Array(buffer).set(new Uint8Array(storyWavHeader(samples.length, sampleRate)));
  samples.forEach((sample, i) =>
    v.setInt16(
      44 + i * 2,
      Math.max(-1, Math.min(1, sample)) * (sample < 0 ? 32768 : 32767),
      true,
    ),
  );
  return new Blob([buffer], { type: "audio/wav" });
}
