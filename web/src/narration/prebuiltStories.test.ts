import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { preparedStoryKey } from "./preparedStoryIdentity";
import type { StorySegment } from "./storyAudio";
const segments: StorySegment[] = [
	{
		index: 0,
		chunk: 0,
		half: "learn",
		url: "https://example.test/clip?v=abc",
		rate: 0.85,
		pauseMs: 800,
	},
];
let track: Record<string, unknown>, key: string;
beforeEach(async () => {
	vi.resetModules();
	key = await preparedStoryKey(segments);
	track = {
		url: `/prepared/${key}-0123456789abcdef.m4a`,
		duration: 5,
		sha256: "0123456789abcdef",
		timeline: [
			{
				index: 0,
				chunk: 0,
				half: "learn",
				recordingUrl: segments[0].url,
				rate: 0.85,
				start: 0,
				end: 5,
			},
		],
	};
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => Response.json({ version: 1, tracks: { [key]: track } })),
	);
});
afterEach(() => {
	vi.unstubAllGlobals();
});
it("preserves normal preparation when WebCrypto is unavailable", async () => {
	vi.stubGlobal("crypto", {});
	const { findPrebuiltStory } = await import("./prebuiltStories");
	expect(await findPrebuiltStory(segments, new AbortController().signal)).toBeNull();
	expect(fetch).not.toHaveBeenCalled();
});
it("returns matching streaming media without downloading the audio", async () => {
	const { findPrebuiltStory } = await import("./prebuiltStories");
	const value = await findPrebuiltStory(segments, new AbortController().signal);
	expect(value?.url).toBe(track.url);
	expect(fetch).toHaveBeenCalledTimes(1);
	expect(fetch).toHaveBeenCalledWith(
		"/prepared/manifest.json",
		expect.anything(),
	);
});
it("rejects changed speed, recording version and shifted source timeline", async () => {
	const { findPrebuiltStory } = await import("./prebuiltStories");
	expect(
		await findPrebuiltStory(
			[{ ...segments[0], rate: 1 }],
			new AbortController().signal,
		),
	).toBeNull();
	expect(
		await findPrebuiltStory(
			[{ ...segments[0], url: "https://example.test/clip?v=new" }],
			new AbortController().signal,
		),
	).toBeNull();
	(track.timeline as { start: number }[])[0].start = 0.2;
	vi.resetModules();
	const changed = await import("./prebuiltStories");
	expect(
		await changed.findPrebuiltStory(segments, new AbortController().signal),
	).toBeNull();
});
it("falls back when the index is absent and rejects cancelled lookups", async () => {
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => new Response("", { status: 404 })),
	);
	const { findPrebuiltStory } = await import("./prebuiltStories");
	expect(
		await findPrebuiltStory(segments, new AbortController().signal),
	).toBeNull();
	const controller = new AbortController();
	controller.abort();
	await expect(
		findPrebuiltStory(segments, controller.signal),
	).rejects.toThrow();
});
