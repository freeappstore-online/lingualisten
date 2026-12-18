import type { PreparedStory, StorySegment } from "./storyAudio";
import { preparedStoryKey } from "./preparedStoryIdentity";
export interface PrebuiltIndex {
	version: 1;
	tracks: Record<string, PreparedStory & { sha256: string }>;
}
let index: Promise<PrebuiltIndex | null> | undefined;
async function loadIndex() {
	const controller = new AbortController(),
		timer = setTimeout(() => controller.abort(), 2500);
	try {
		const response = await fetch("/prepared/manifest.json", {
			cache: "no-cache",
			signal: controller.signal,
		});
		if (!response.ok) return null;
		const data = await response.json();
		return data?.version === 1 && data.tracks && typeof data.tracks === "object"
			? (data as PrebuiltIndex)
			: null;
	} catch {
		return null;
	} finally {
		clearTimeout(timer);
	}
}
export async function findPrebuiltStory(
	segments: StorySegment[],
	signal: AbortSignal,
): Promise<PreparedStory | null> {
	signal.throwIfAborted();
	let key: string;
	try {
		key = await preparedStoryKey(segments);
	} catch {
		signal.throwIfAborted();
		return null;
	}
	const data = await (index ??= loadIndex());
	signal.throwIfAborted();
	const track = data?.tracks[key];
	if (
		!track ||
		!new RegExp(`^/prepared/${key}-[a-f0-9]{16}\\.m4a$`).test(track.url) ||
		!Number.isFinite(track.duration) ||
		track.duration <= 0 ||
		track.duration > 46 * 60 ||
		!Array.isArray(track.timeline) ||
		track.timeline.length !== segments.length
	)
		return null;
	let end = 0;
	for (const [i, part] of track.timeline.entries()) {
		const expected = segments[i];
		if (
			!part ||
			part.index !== expected.index ||
			part.chunk !== expected.chunk ||
			part.half !== expected.half ||
			part.recordingUrl !== expected.url ||
			part.rate !== expected.rate ||
			!Number.isFinite(part.start) ||
			!Number.isFinite(part.end) ||
			Math.abs(part.start - end) > 0.001 ||
			part.end <= part.start
		)
			return null;
		end = part.end;
	}
	if (Math.abs(end - track.duration) > 0.05) return null;
	return { url: track.url, duration: track.duration, timeline: track.timeline };
}
