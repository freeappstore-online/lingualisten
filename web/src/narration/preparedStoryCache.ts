import type { StoryTimeline } from './storyAudio';
const STORE = 'lingualisten-prepared-v1';
export const PREPARED_CACHE_BYTES = 192 * 1024 * 1024;
export const PREPARED_CACHE_ENTRIES = 4;
export interface CachedStory { blob: Blob; duration: number; timeline: StoryTimeline[] }
const request = (key: string) => new Request(new URL('/__prepared_audio__/' + key, location.origin));
function metadata(response: Response) {
  try {
    const meta = JSON.parse(response.headers.get('X-Prepared-Meta') ?? 'null') as {duration:number;timeline:StoryTimeline[];used:number;size:number} | null;
    return meta && Number.isSafeInteger(meta.size) && meta.size >= 44 && meta.size <= PREPARED_CACHE_BYTES && Number.isFinite(meta.used) && meta.used >= 0 ? meta : null;
  }
  catch { return null; }
}
/** Storage is an optimization: private mode, eviction and quota errors never prevent playback. */
export async function readPreparedStory(key: string): Promise<CachedStory | null> {
  if (typeof caches === 'undefined') return null;
  try {
    const cache = await caches.open(STORE), response = await cache.match(request(key));
    if (!response) return null;
    const meta = metadata(response);
    if (!meta || !Number.isFinite(meta.duration) || meta.duration <= 0 || !Array.isArray(meta.timeline) || !meta.timeline.length) { await cache.delete(request(key)); return null; }
    const blob = await response.blob();
    if (blob.size !== meta.size || blob.size < 44 || blob.size > PREPARED_CACHE_BYTES) { await cache.delete(request(key)); return null; }
    const header = new DataView(await blob.slice(0,44).arrayBuffer());
    if (header.getUint32(0,false)!==0x52494646 || header.getUint32(8,false)!==0x57415645 || header.getUint32(24,true)!==24000 || header.getUint32(40,true)+44!==blob.size || Math.abs(header.getUint32(40,true)/48000-meta.duration)>1e-6) { await cache.delete(request(key)); return null; }
    const story = {blob, duration:meta.duration,timeline:meta.timeline};
    await writePreparedStory(key,story,new AbortController().signal);
    return story;
  } catch { return null; }
}
let writing: Promise<void> = Promise.resolve();
export function writePreparedStory(key: string, story: CachedStory, signal: AbortSignal): Promise<void> {
  const write = async () => {
    if (typeof caches === 'undefined' || signal.aborted || story.blob.size > PREPARED_CACHE_BYTES) return;
    try {
      const cache = await caches.open(STORE), rows = [];
      for (const req of await cache.keys()) { const r = await cache.match(req), meta = r && metadata(r); rows.push({req, size:meta?.size ?? PREPARED_CACHE_BYTES,used:meta?.used ?? 0}); }
      const own = request(key);
      const others = rows.filter(r => r.req.url !== own.url).sort((a,b)=>a.used-b.used);
      let total = others.reduce((n,r)=>n+r.size,0) + story.blob.size;
      while (others.length >= PREPARED_CACHE_ENTRIES || total > PREPARED_CACHE_BYTES) { const row = others.shift(); if (!row) break; await cache.delete(row.req); total -= row.size; }
      if (signal.aborted) return;
      await cache.put(own, new Response(story.blob, {headers:{'Content-Type':'audio/wav','X-Prepared-Meta':JSON.stringify({duration:story.duration,timeline:story.timeline,size:story.blob.size,used:Date.now()})}}));
      if (signal.aborted) await cache.delete(own);
    } catch { /* Cache unavailable/full: the in-memory complete track remains playable. */ }
  };
  writing = writing.then(write, write);
  return writing;
}
