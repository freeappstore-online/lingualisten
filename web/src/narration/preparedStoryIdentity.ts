import type { StorySegment } from './storyAudio';
/** Shared by on-device cache and the prebuilt-track generator. Audio algorithm changes bump v1. */
export async function preparedStoryKey(segments: StorySegment[]): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(['lingualisten-prepared-v1', 24000,
    segments.map(s => [s.index, s.chunk, s.half, s.url, s.rate, s.pauseMs]) ]));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return 'v1-' + [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, '0')).join('');
}
