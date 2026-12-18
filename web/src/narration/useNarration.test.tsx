// @vitest-environment happy-dom
import { act, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { narrationKey } from "./identity";
import { useNarration } from "./useNarration";
import { usePreparedStoryAudio } from "../hooks/usePreparedStoryAudio";
import { prepareStoryAudio } from "./prepareStoryAudio";
import type { StorySegment } from "./storyAudio";
vi.mock("./prepareStoryAudio", () => ({ prepareStoryAudio: vi.fn() }));

afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });

it("resolves only accepted matching clip keys and treats missing manifests as device-voice fallback", async () => {
  vi.stubGlobal("crypto", webcrypto);
  const key = await narrationKey("Bonjour");
  const urls: string[] = [];
  vi.stubGlobal("fetch", async (input: string) => {
    urls.push(input);
    if (input === "/narration.json") return Response.json({ sets: { fr: { id: "french" }, en: { id: "english" } } });
    if (input.includes("french")) return Response.json({ artifacts: [{ key, url: "/v1/apps/lingualisten/generation/artifacts/accepted?v=123" }] });
    return new Response("offline", { status: 503 });
  });
  const sentences = [{ learn: "Bonjour", known: "Hello" }];
  let result!: ReturnType<typeof useNarration>;
  function Harness() { result = useNarration(sentences, "fr", "en"); return null; }
  const element = document.createElement("div");
  const root = createRoot(element);
  try {
    await act(async () => root.render(<Harness />));
    await vi.waitFor(() => expect(result.loading).toBe(false));
    expect(result.clips).toEqual({ "fr\u0000Bonjour": "https://api.freeappstore.online/v1/apps/lingualisten/generation/artifacts/accepted?v=123" });
    expect(urls).toHaveLength(3);
  } finally { await act(async () => root.unmount()); }
});

it('manually finds newly accepted recordings without remounting and bypasses manifest cache', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('crypto', webcrypto);
  const key = await narrationKey('Bonjour');
  let accepted = false;
  const fetcher = vi.fn(async (input: string) => input === '/narration.json'
    ? Response.json({ sets: { fr: { id: 'french' } } })
    : Response.json({ artifacts: accepted ? [{ key, url: '/v1/apps/lingualisten/generation/artifacts/newly-accepted' }] : [] }));
  vi.stubGlobal('fetch', fetcher);
  const sentences = [{ learn: 'Bonjour', known: '' }];
  let result!: ReturnType<typeof useNarration>;
  function Harness() { result = useNarration(sentences, 'fr', 'en'); return null; }
  const root = createRoot(document.createElement('div'));
  try {
    await act(async () => root.render(<Harness />));
    await vi.waitFor(() => expect(result.loading).toBe(false));
    expect(result.clips).toEqual({});
    const initialRefresh = result.refresh;
    accepted = true;
    await act(async () => result.refresh());
    await vi.waitFor(() => expect(result.clips['fr\u0000Bonjour']).toContain('newly-accepted'));
    expect(result.refresh).toBe(initialRefresh);
    const manifestCalls = fetcher.mock.calls.filter(([url]) => url !== '/narration.json');
    expect(manifestCalls).toHaveLength(2);
    for (const call of manifestCalls) expect((call as unknown as [string, RequestInit])[1].cache).toBe('no-cache');
  } finally { await act(async () => root.unmount()); }
});

it('ignores stale manifest work after refresh and never refreshes private text', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('crypto', webcrypto);
  const key = await narrationKey('Bonjour');
  let finishOld!: (response: Response) => void;
  let manifestCount = 0, oldSignal!: AbortSignal;
  const fetcher = vi.fn(async (input: string, options?: RequestInit) => {
    if (input === '/narration.json') return Response.json({ sets: { fr: { id: 'french' } } });
    if (++manifestCount === 1) {
      oldSignal = options!.signal as AbortSignal;
      return new Promise<Response>(resolve => { finishOld = resolve; });
    }
    return Response.json({ artifacts: [{ key, url: '/v1/apps/lingualisten/generation/artifacts/current' }] });
  });
  vi.stubGlobal('fetch', fetcher);
  let enabled = true;
  const sentences = [{ learn: 'Bonjour', known: '' }];
  let result!: ReturnType<typeof useNarration>;
  function Harness() { result = useNarration(sentences, 'fr', 'en', enabled); return null; }
  const root = createRoot(document.createElement('div'));
  try {
    await act(async () => root.render(<Harness />));
    expect(manifestCount).toBe(1);
    await act(async () => result.refresh());
    await vi.waitFor(() => expect(result.clips['fr\u0000Bonjour']).toContain('/current'));
    expect(oldSignal.aborted).toBe(true);
    await act(async () => finishOld(Response.json({ artifacts: [{ key, url: '/v1/apps/lingualisten/generation/artifacts/stale' }] })));
    expect(result.clips['fr\u0000Bonjour']).toContain('/current');
    enabled = false;
    await act(async () => root.render(<Harness />));
    fetcher.mockClear();
    await act(async () => result.refresh());
    expect(fetcher).not.toHaveBeenCalled();
    expect(result.clips).toEqual({});
  } finally { await act(async () => root.unmount()); }
});

it('starts automatic whole-story preparation after a manual recording check becomes complete', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('crypto', webcrypto);
  const key = await narrationKey('Bonjour');
  let accepted = false;
  vi.stubGlobal('fetch', async (url: string) => url === '/narration.json'
    ? Response.json({ sets: { fr: { id: 'french' } } })
    : Response.json({ artifacts: accepted ? [{ key, url: '/v1/apps/lingualisten/generation/artifacts/ready' }] : [] }));
  vi.mocked(prepareStoryAudio).mockResolvedValue({ url: 'blob:complete-story', duration: 1, timeline: [] });
  const sentences = [{ learn: 'Bonjour', known: '' }];
  let narration!: ReturnType<typeof useNarration>;
  let whole!: ReturnType<typeof usePreparedStoryAudio>;
  function Harness() {
    narration = useNarration(sentences, 'fr', 'en');
    const plan = useMemo<StorySegment[] | null>(() => {
      const url = narration.clips['fr\u0000Bonjour'];
      return url ? [{ index: 0, chunk: 0, half: 'learn', url, rate: 1, pauseMs: 0 }] : null;
    }, [narration.clips]);
    whole = usePreparedStoryAudio(plan);
    return null;
  }
  const root = createRoot(document.createElement('div'));
  try {
    await act(async () => root.render(<Harness />));
    await vi.waitFor(() => expect(narration.loading).toBe(false));
    expect(whole.prepared).toBeNull(); expect(prepareStoryAudio).not.toHaveBeenCalled();
    accepted = true;
    await act(async () => narration.refresh());
    await vi.waitFor(() => expect(whole.prepared?.url).toBe('blob:complete-story'));
    expect(prepareStoryAudio).toHaveBeenCalledTimes(1);
    expect(vi.mocked(prepareStoryAudio).mock.calls[0][0][0].url).toContain('/artifacts/ready');
  } finally { await act(async () => root.unmount()); }
});

it('does not delay audio for measured word metadata and ignores a stale version after refresh',async()=>{
 vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);vi.stubGlobal('crypto',webcrypto);
 const key=await narrationKey('Bonjour'),base='https://api.freeappstore.online/v1/apps/lingualisten/generation/artifacts/clip';
 let finish!: (response:Response)=>void,version='one';
 vi.stubGlobal('fetch',async(input:string)=>{
  if(input==='/narration.json')return Response.json({sets:{fr:{id:'french'}}});
  if(input.includes('/sets/'))return Response.json({artifacts:[{key,url:`${base}?v=${version}`,metaUrl:`${base}/meta?v=${version}`}]});
  if(input.endsWith('v=one'))return new Promise<Response>(resolve=>{finish=resolve;});
  return Response.json({words:[{from:0,to:7,start:.1,end:.7}]});
 });
 const sentences=[{learn:'Bonjour',known:''}];let result!:ReturnType<typeof useNarration>;
 function Harness(){result=useNarration(sentences,'fr','en');return null;}
 const root=createRoot(document.createElement('div'));
 try{
  await act(async()=>root.render(<Harness/>));await vi.waitFor(()=>expect(result.loading).toBe(false));
  expect(result.clips['fr\u0000Bonjour']).toBe(base+'?v=one');expect(result.wordTimings).toEqual({});
  version='two';await act(async()=>result.refresh());await vi.waitFor(()=>expect(result.wordTimings[base+'?v=two']).toHaveLength(1));
  await act(async()=>finish(Response.json({words:[{from:0,to:7,start:1,end:2}]})));
  expect(result.wordTimings[base+'?v=one']).toBeUndefined();
 }finally{await act(async()=>root.unmount());}
});
it('retains the existing prepared story when measured word metadata arrives later',async()=>{
 vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);vi.stubGlobal('crypto',webcrypto);
 const recording=(await import('./fixtures/fox-mandarin.words.json')).default[0];
 const key=await narrationKey(recording.text);
 let finish!:(response:Response)=>void;
 vi.stubGlobal('fetch',async(input:string)=>{
  if(input==='/narration.json')return Response.json({sets:{zh:{id:'mandarin'}}});
  if(input.includes('/sets/'))return Response.json({artifacts:[{key,url:recording.artifact.url,metaUrl:recording.artifact.metaUrl}]});
  return new Promise<Response>(resolve=>{finish=resolve;});
 });
 vi.mocked(prepareStoryAudio).mockResolvedValue({url:'blob:already-prepared',duration:6,timeline:[]});
 const sentences=[{learn:recording.text,known:''}];
 let narration!:ReturnType<typeof useNarration>,whole!:ReturnType<typeof usePreparedStoryAudio>;
 function Harness(){
  narration=useNarration(sentences,'zh','en');
  const plan=useMemo<StorySegment[]|null>(()=>{const url=narration.clips['zh\u0000'+recording.text];return url?[{index:0,chunk:0,half:'learn',url,rate:1,pauseMs:0}]:null;},[narration.clips]);
  whole=usePreparedStoryAudio(plan);return null;
 }
 const root=createRoot(document.createElement('div'));
 try{
  await act(async()=>root.render(<Harness/>));await vi.waitFor(()=>expect(whole.prepared?.url).toBe('blob:already-prepared'));
  const clips=narration.clips,prepared=whole.prepared;
  await act(async()=>finish(Response.json({words:recording.words})));
  await vi.waitFor(()=>expect(narration.wordTimings[recording.artifact.url]).toHaveLength(18));
  expect(narration.clips).toBe(clips);expect(whole.prepared).toBe(prepared);
  expect(prepareStoryAudio).toHaveBeenCalledTimes(1);
 }finally{await act(async()=>root.unmount());}
});
