import { afterEach, expect, it, vi } from "vitest";
import { prepareStoryAudio } from "./prepareStoryAudio";
import type { StorySegment } from "./storyAudio";
const segments: StorySegment[] = [
  { index: 0, chunk: 0, half: "learn", url: "zh.mp4", rate: 1, pauseMs: 100 },
  { index: 0, chunk: 0, half: "known", url: "en.mp4", rate: 1, pauseMs: 100 },
];
function setup() {
  const samples = new Float32Array(2400).fill(0.25);
  vi.stubGlobal(
    "OfflineAudioContext",
    class {
      async decodeAudioData() {
        return {
          length: 2400,
          duration: 0.1,
          sampleRate: 24000,
          numberOfChannels: 1,
          getChannelData: () => samples,
        };
      }
    },
  );
  const fetcher = vi.fn(async () => ({
    ok: true,
    arrayBuffer: async () => new ArrayBuffer(16),
  }));
  vi.stubGlobal("fetch", fetcher);
  const create = vi
    .spyOn(URL, "createObjectURL")
    .mockReturnValue("blob:prepared");
  return { fetcher, create };
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it("creates Ready audio only after every part has downloaded and decoded, with the complete timeline", async () => {
  const { fetcher, create } = setup();
  const result = await prepareStoryAudio(
    segments,
    new AbortController().signal,
    () => {},
  );
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(create).toHaveBeenCalledTimes(1);
  expect(result.duration).toBeCloseTo(0.4);
  expect(result.timeline.map((x) => x.half)).toEqual(["learn", "known"]);
  expect(result.timeline.at(-1)?.end).toBeCloseTo(result.duration);
});
it("never creates a partial playable file when a later recording fails", async () => {
  const { fetcher, create } = setup();
  fetcher
    .mockResolvedValueOnce({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(16),
    })
    .mockResolvedValueOnce({
      ok: false,
      arrayBuffer: async () => new ArrayBuffer(0),
    });
  await expect(
    prepareStoryAudio(segments, new AbortController().signal, () => {}),
  ).rejects.toThrow("could not be downloaded");
  expect(create).not.toHaveBeenCalled();
});
it("cancels before fetching or exposing a file", async () => {
  const { fetcher, create } = setup();
  const controller = new AbortController();
  controller.abort();
  await expect(
    prepareStoryAudio(segments, controller.signal, () => {}),
  ).rejects.toThrow();
  expect(fetcher).not.toHaveBeenCalled();
  expect(create).not.toHaveBeenCalled();
});
it('encodes clip and pause bytes in the one-file WAV with exact header size', async () => {
  const { create } = setup();
  await prepareStoryAudio(segments, new AbortController().signal, () => {});
  const blob = create.mock.calls[0][0] as Blob;
  const bytes = await blob.arrayBuffer(); const view = new DataView(bytes);
  expect(view.getUint32(40, true)).toBe(19200);
  expect(bytes.byteLength).toBe(44 + 19200);
  expect(view.getInt16(44, true)).toBe(8191);
  expect(view.getInt16(44 + 4800, true)).toBe(0);
  expect(view.getInt16(44 + 9600, true)).toBe(8191);
});
it('does not impose the old twenty-minute story cutoff', async () => {
  const { create } = setup();
  const result = await prepareStoryAudio([{ ...segments[0], pauseMs: 21 * 60 * 1000 }], new AbortController().signal, () => {});
  expect(result.duration).toBeCloseTo(1260.1);
  expect((create.mock.calls[0][0] as Blob).size).toBe(44 + Math.round(1260.1 * 24000) * 2);
});
