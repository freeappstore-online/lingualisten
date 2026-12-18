// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { usePreparedStoryAudio } from './usePreparedStoryAudio';
import { findPrebuiltStory } from '../narration/prebuiltStories';
import { prepareStoryAudio } from '../narration/prepareStoryAudio';
import type { StorySegment } from '../narration/storyAudio';
vi.mock('../narration/prebuiltStories', () => ({ findPrebuiltStory: vi.fn(async () => null) }));
vi.mock('../narration/prepareStoryAudio', () => ({ prepareStoryAudio: vi.fn() }));
let root: Root, host: HTMLDivElement, result: ReturnType<typeof usePreparedStoryAudio>;
let segments: StorySegment[] | null;
const track = (url: string) => ({ url, duration: 10, timeline: [] });
function Harness() { result = usePreparedStoryAudio(segments); return null; }
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  segments = [{ index: 0, chunk: 0, half: 'learn', url: '/recording.wav', rate: 1, pauseMs: 0 }];
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); vi.restoreAllMocks(); vi.clearAllMocks(); vi.unstubAllGlobals(); });
it('automatically prepares the complete track before Play without a separate button', async () => {
  vi.mocked(prepareStoryAudio).mockResolvedValue(track('blob:complete'));
  await act(async () => { root.render(<Harness />); });
  expect(prepareStoryAudio).toHaveBeenCalledTimes(1);
  expect(result.prepared?.url).toBe('blob:complete');
  await act(async () => root.render(<Harness />));
  expect(prepareStoryAudio).toHaveBeenCalledTimes(1);
});
it('never prepares missing/private plans and rejects stale work when the plan changes', async () => {
  let finish!: (value: ReturnType<typeof track>) => void;
  vi.mocked(prepareStoryAudio).mockImplementation(() => new Promise(resolve => { finish = resolve; }));
  await act(async () => root.render(<Harness />));
  const signal = vi.mocked(prepareStoryAudio).mock.calls[0][1];
  segments = null;
  await act(async () => root.render(<Harness />));
  expect(signal.aborted).toBe(true);
  await act(async () => finish(track('blob:stale')));
  expect(result.prepared).toBeNull();
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:stale');
  expect(prepareStoryAudio).toHaveBeenCalledTimes(1);
});
it('keeps a failed preparation unavailable without an automatic retry loop', async () => {
  vi.mocked(prepareStoryAudio).mockRejectedValue(new Error('Download failed'));
  await act(async () => root.render(<Harness />));
  expect(result.prepared).toBeNull(); expect(result.error).toBe('Download failed');
  await act(async () => root.render(<Harness />));
  expect(prepareStoryAudio).toHaveBeenCalledTimes(1);
});

it('uses a matching prebuilt stream without invoking device preparation', async () => {
  vi.mocked(findPrebuiltStory).mockResolvedValueOnce(track('/prepared/standard.m4a') as never);
  await act(async () => root.render(<Harness />));
  expect(result.prepared?.url).toBe('/prepared/standard.m4a');
  expect(prepareStoryAudio).not.toHaveBeenCalled();
});
