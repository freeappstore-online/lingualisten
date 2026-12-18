import {afterEach,expect,it,vi} from 'vitest';
import {prepareStoryAudio} from './prepareStoryAudio';
import {preparedStoryKey} from './preparedStoryIdentity';
import {readPreparedStory,writePreparedStory,PREPARED_CACHE_ENTRIES} from './preparedStoryCache';
import {encodeStoryWav,type StorySegment} from './storyAudio';
const segment:StorySegment={index:0,chunk:0,half:'learn',url:'https://example.org/audio?v=one',rate:1,pauseMs:10};
function setup(){
 const entries=new Map<string,Response>();
 const cache={match:vi.fn(async(r:Request)=>entries.get(r.url)?.clone()),put:vi.fn(async(r:Request,v:Response)=>{entries.set(r.url,v.clone())}),delete:vi.fn(async(r:Request)=>entries.delete(r.url)),keys:async()=>[...entries.keys()].map(url=>new Request(url))};
 vi.stubGlobal('location',{origin:'https://example.org'});vi.stubGlobal('caches',{open:async()=>cache});
 const decode=vi.fn(async()=>({length:2400,duration:.1,sampleRate:24000,numberOfChannels:1,getChannelData:()=>new Float32Array(2400).fill(.25)}));
 vi.stubGlobal('OfflineAudioContext',class{decodeAudioData=decode});
 const fetcher=vi.fn(async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}));vi.stubGlobal('fetch',fetcher);
 vi.spyOn(URL,'createObjectURL').mockImplementation(()=>`blob:${Math.random()}`);
 return {entries,cache,fetcher,decode};
}
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals()});
it('reuses complete persisted audio with fresh URL and no download/decode on revisit',async()=>{
 const {fetcher,decode}=setup();const signal=new AbortController().signal;
 const first=await prepareStoryAudio([segment],signal,()=>{}),second=await prepareStoryAudio([segment],signal,()=>{});
 expect(fetcher).toHaveBeenCalledTimes(1);expect(decode).toHaveBeenCalledTimes(1);expect(second.url).not.toBe(first.url);expect(second.timeline).toEqual(first.timeline);
});
it('invalidates content versions, order, speeds, pause and mapping without collisions',async()=>{
 setup();const signal=new AbortController().signal;
 const plans=[[segment],[{...segment,url:segment.url+'2'}],[{...segment,pauseMs:20}],[{...segment,rate:.8}],[{...segment,half:'known' as const}],[{...segment,index:1}],[{...segment,chunk:1}],[segment,{...segment,half:'known' as const}],[{...segment,half:'known' as const},segment]];
 expect(new Set(await Promise.all(plans.map(preparedStoryKey))).size).toBe(plans.length);
 await prepareStoryAudio(plans[0],signal,()=>{});await prepareStoryAudio(plans[1],signal,()=>{});
});
it('keeps a bounded LRU and retains a recently read track',async()=>{
 const {entries}=setup();let time=1;vi.spyOn(Date,'now').mockImplementation(()=>time++);const signal=new AbortController().signal;
 const blob=encodeStoryWav(new Float32Array(2400),24000),story={blob,duration:.1,timeline:[{...segment,start:0,end:.1,recordingUrl:segment.url}]};
 for(let n=0;n<PREPARED_CACHE_ENTRIES;n++)await writePreparedStory('key'+n,story,signal);
 expect(await readPreparedStory('key0')).not.toBeNull();await writePreparedStory('new',story,signal);
 expect(entries.size).toBe(PREPARED_CACHE_ENTRIES);expect(await readPreparedStory('key1')).toBeNull();expect(await readPreparedStory('key0')).not.toBeNull();
});
it('still exposes the complete file when storage quota fails',async()=>{
 const {cache,fetcher}=setup();cache.put.mockRejectedValue(new DOMException('full','QuotaExceededError'));
 expect((await prepareStoryAudio([segment],new AbortController().signal,()=>{})).duration).toBeCloseTo(.11);expect(fetcher).toHaveBeenCalledTimes(1);
});
it('does not persist or expose a cancelled download, and starts at most four requests',async()=>{
 const {fetcher,entries}=setup(),controller=new AbortController();let started=0;
 fetcher.mockImplementation((...args:unknown[])=>new Promise((_resolve,reject)=>{started++;const signal=(args[1] as RequestInit).signal!;signal.addEventListener('abort',()=>reject(signal.reason))}));
 const pending=prepareStoryAudio(Array.from({length:7},(_,n)=>({...segment,url:segment.url+n})),controller.signal,()=>{});
 await vi.waitFor(()=>expect(started).toBe(4));controller.abort();await expect(pending).rejects.toThrow();expect(started).toBe(4);expect(entries.size).toBe(0);expect(URL.createObjectURL).not.toHaveBeenCalled();
});

it('rebuilds a truncated cached WAV instead of exposing it',async()=>{
 const {entries,fetcher}=setup(),signal=new AbortController().signal;
 await prepareStoryAudio([segment],signal,()=>{});
 for(const [key,response]of entries){entries.set(key,new Response(new Blob([new Uint8Array(44)]),{headers:response.headers}));}
 await prepareStoryAudio([segment],signal,()=>{});expect(fetcher).toHaveBeenCalledTimes(2);
});
