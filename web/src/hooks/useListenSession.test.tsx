// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  useListenSession,
  type ListenSession,
  type ListenSessionOptions,
} from "./useListenSession";

class Utterance {
  lang = "";
  rate = 1;
  voice: SpeechSynthesisVoice | null = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  constructor(public text: string) {}
}
let session: ListenSession;
let options: ListenSessionOptions;
let root: Root;
let host: HTMLDivElement;
let spoken: Utterance[];
function Harness() {
  session = useListenSession(options);
  return null;
}
beforeEach(async () => {
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("SpeechSynthesisUtterance", Utterance);
  spoken = [];
  vi.stubGlobal("speechSynthesis", {
    speak: vi.fn((utterance: Utterance) => spoken.push(utterance)),
    // Deliberately does not emit onend/onerror: browsers may omit these on cancel.
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    getVoices: () => [
      { name: "French", lang: "fr-FR" },
      { name: "English", lang: "en-US" },
    ],
  });
  options = {
    sentences: [
      { learn: "Bonjour", known: "Hello" },
      { learn: "Salut", known: "Hi" },
    ],
    learnLang: "fr",
    knownLang: "en",
    mode: "alternating",
    rate: 1,
    pauseMs: 800,
  };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(<Harness />));
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
async function action(callback: () => void) {
  await act(async () => callback());
}
async function tick(ms = 800) {
  await act(async () => vi.advanceTimersByTimeAsync(ms));
}
async function end() {
  await action(() => spoken.at(-1)!.onend?.());
}

it("pauses during the gap without hanging on resume or speaking the next half early", async () => {
  await action(() => session.play());
  expect(spoken.map((s) => s.text)).toEqual(["Bonjour"]);
  await end();
  await action(() => session.pause());
  await tick();
  expect(spoken).toHaveLength(1);
  expect(session.state).toBe("paused");
  await action(() => session.resume());
  expect(spoken.map((s) => s.text)).toEqual(["Bonjour", "Hello"]);
});

it("ignores late speech events when stopping, restarting and replaying", async () => {
  await action(() => session.play());
  const old = spoken[0];
  await action(() => session.stop());
  await action(() => session.play());
  await action(() => {
    old.onend?.();
    old.onerror?.({ error: "interrupted" });
  });
  await tick(3000);
  expect(spoken.map((s) => s.text)).toEqual(["Bonjour", "Bonjour"]);
  expect(session.state).toBe("playing");
  const previous = spoken.at(-1)!;
  await action(() => session.replaySentence(1, "known"));
  expect(spoken.at(-1)?.text).toBe("Hi");
  await action(() => previous.onend?.());
  await end();
  await tick(3000);
  expect(session.state).toBe("idle");
  expect(spoken).toHaveLength(3);
});

it("reports synthesis failures without marking a text complete", async () => {
  await action(() => session.play());
  await action(() => spoken[0].onerror?.({ error: "language-unavailable" }));
  expect(session.state).toBe("error");
  expect(session.error).toContain("language-unavailable");
  await tick(5000);
  expect(spoken).toHaveLength(1);
});

it("uses updated speed and pause values for subsequent speech and completes only a full sequence", async () => {
  options.mode = "learnOnly";
  await action(() => root.render(<Harness />));
  await action(() => session.play());
  options = { ...options, rate: 0.6, pauseMs: 200 };
  await action(() => root.render(<Harness />));
  await end();
  await tick(200);
  expect(spoken.at(-1)?.text).toBe("Salut");
  expect(spoken.at(-1)?.rate).toBe(0.6);
  await end();
  await tick(200);
  expect(session.state).toBe("done");
});

it("cancels pending gaps and speech when leaving the player", async () => {
  await action(() => session.play());
  await end();
  await action(() => root.render(null));
  await tick(5000);
  expect(spoken).toHaveLength(1);
});

class GeneratedAudio {
  static instances: GeneratedAudio[] = [];
  playbackRate = 1;
  onplaying: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  play = vi.fn(async () => {});
  pause = vi.fn();
  removeAttribute = vi.fn();
  constructor(public src: string) {
    GeneratedAudio.instances.push(this);
  }
}

it("plays accepted generated clips and pauses, resumes and cancels them without reviving old audio", async () => {
  GeneratedAudio.instances = [];
  vi.stubGlobal("Audio", GeneratedAudio);
  options.audioClips = {
    "fr\u0000Bonjour": "https://api.freeappstore.online/clip.mp4",
  };
  options.rate = 0.8;
  await action(() => root.render(<Harness />));
  await action(() => session.play());
  const audio = GeneratedAudio.instances[0];
  expect(audio.src).toContain("clip.mp4");
  expect(audio.playbackRate).toBe(0.8);
  expect(spoken).toHaveLength(0);
  await action(() => session.pause());
  expect(audio.pause).toHaveBeenCalled();
  await action(() => session.resume());
  expect(audio.play).toHaveBeenCalledTimes(2);
  const lateEnd = audio.onended;
  await action(() => session.stop());
  await action(() => lateEnd?.());
  await tick(3000);
  expect(session.state).toBe("idle");
  expect(spoken).toHaveLength(0);
});

it("falls back to device speech when an accepted audio URL cannot play", async () => {
  GeneratedAudio.instances = [];
  vi.stubGlobal("Audio", GeneratedAudio);
  options.audioClips = {
    "fr\u0000Bonjour": "https://api.freeappstore.online/clip.mp4",
  };
  await action(() => root.render(<Harness />));
  await action(() => session.play());
  await action(() => GeneratedAudio.instances[0].onerror?.());
  expect(spoken.map((s) => s.text)).toEqual(["Bonjour"]);
  expect(session.state).toBe("playing");
  await action(() => spoken[0].onerror?.({ error: "language-unavailable" }));
  expect(session.state).toBe("error");
});

it("selects an installed Mandarin voice instead of the browser default", async () => {
  const mandarin = { name: "Tingting", lang: "zh-CN", localService: true };
  window.speechSynthesis.getVoices = () =>
    [
      { name: "English default", lang: "en-US", default: true },
      { name: "Cantonese", lang: "zh-HK" },
      mandarin,
    ] as SpeechSynthesisVoice[];
  options = {
    ...options,
    learnLang: "zh",
    mode: "learnOnly",
    sentences: [{ learn: "你好。", known: "Hello." }],
  };
  await action(() => root.render(<Harness />));
  await action(() => session.play());
  expect(spoken[0].voice).toBe(mandarin);
  expect(spoken[0].lang).toBe("zh-CN");
});

it("does not speak Mandarin with an English or Cantonese voice or record completion", async () => {
  window.speechSynthesis.getVoices = () =>
    [
      { name: "English", lang: "en-US" },
      { name: "Cantonese", lang: "zh-HK" },
    ] as SpeechSynthesisVoice[];
  options = {
    ...options,
    learnLang: "zh",
    mode: "learnOnly",
    sentences: [{ learn: "你好。", known: "Hello." }],
  };
  await action(() => root.render(<Harness />));
  await action(() => session.play());
  await tick(5000);
  expect(spoken).toHaveLength(0);
  expect(session.state).toBe("error");
  expect(session.error).toContain("No Mandarin");
});

it("uses the chosen regional Mandarin voice locale", async () => {
  const mandarin = { name: "Taiwan Mandarin", lang: "zh-TW" };
  window.speechSynthesis.getVoices = () => [mandarin] as SpeechSynthesisVoice[];
  options = {
    ...options,
    learnLang: "zh",
    mode: "learnOnly",
    sentences: [{ learn: "你好。", known: "Hello." }],
  };
  await action(() => root.render(<Harness />));
  await action(() => session.play());
  expect(spoken[0].voice).toBe(mandarin);
  expect(spoken[0].lang).toBe("zh-TW");
});

it("uses a saved language-specific voice choice for subsequent passages", async () => {
  const tingting = { name: "Tingting", lang: "zh-CN", voiceURI: "tingting" };
  const limu = { name: "Li-mu", lang: "zh-CN", voiceURI: "limu" };
  window.speechSynthesis.getVoices = () =>
    [tingting, limu] as SpeechSynthesisVoice[];
  options = {
    ...options,
    learnLang: "zh",
    mode: "learnOnly",
    pauseMs: 200,
    sentences: [
      { learn: "你好。", known: "Hello." },
      { learn: "再见。", known: "Goodbye." },
    ],
    voiceChoices: { zh: "limu" },
  };
  await action(() => root.render(<Harness />));
  await action(() => session.play());
  expect(spoken[0].voice).toBe(limu);
  options = { ...options, voiceChoices: { zh: "tingting" } };
  await action(() => root.render(<Harness />));
  await end();
  await tick(200);
  expect(spoken[1].voice).toBe(tingting);
});

it("records history only for actual current playback, ignoring queued and stale starts", async () => {
  const started = vi.fn();
  options.onPlaybackStarted = started;
  await action(() => root.render(<Harness />));
  expect(started).not.toHaveBeenCalled();
  await action(() => session.play());
  expect(started).not.toHaveBeenCalled();
  const old = spoken[0];
  await action(() => session.stop());
  await action(() => old.onstart?.());
  expect(started).not.toHaveBeenCalled();
  await action(() => session.play());
  await action(() => spoken.at(-1)!.onstart?.());
  expect(started).toHaveBeenCalledTimes(1);
});
it("records real generated audio playback and ignores cancelled callbacks", async () => {
  GeneratedAudio.instances = [];
  vi.stubGlobal("Audio", GeneratedAudio);
  const started = vi.fn();
  options.onPlaybackStarted = started;
  options.audioClips = {
    "fr\u0000Bonjour": "https://audio.example/bonjour.m4a",
  };
  await action(() => root.render(<Harness />));
  await action(() => session.play());
  const current = GeneratedAudio.instances[0];
  expect(started).not.toHaveBeenCalled();
  const old = current.onplaying;
  await action(() => current.onplaying?.());
  expect(started).toHaveBeenCalledTimes(1);
  await action(() => session.stop());
  await action(() => old?.());
  expect(started).toHaveBeenCalledTimes(1);
});

it.each(["alternating", "reversed", "learnOnly"] as const)(
  "applies role-specific TTS speeds in %s order and individual replay",
  async (mode) => {
    options = { ...options, mode, learningRate: 0.65, knownRate: 1.15 };
    await action(() => root.render(<Harness />));
    await action(() => session.play());
    expect(spoken[0].rate).toBe(mode === "reversed" ? 1.15 : 0.65);
    await end();
    await tick();
    expect(spoken[1].rate).toBe(mode === "alternating" ? 1.15 : 0.65);
    await action(() => session.replaySentence(0, "known"));
    expect(spoken.at(-1)?.rate).toBe(1.15);
    await action(() => session.replaySentence(0, "learn"));
    expect(spoken.at(-1)?.rate).toBe(0.65);
  },
);

it.each(["alternating", "reversed", "learnOnly"] as const)(
  "applies role-specific generated-audio speeds in %s order and replay",
  async (mode) => {
    GeneratedAudio.instances = [];
    vi.stubGlobal("Audio", GeneratedAudio);
    options = {
      ...options,
      mode,
      learningRate: 0.7,
      knownRate: 1.2,
      audioClips: {
        "fr\u0000Bonjour": "https://example.com/fr-1.mp4",
        "en\u0000Hello": "https://example.com/en-1.mp4",
        "fr\u0000Salut": "https://example.com/fr-2.mp4",
        "en\u0000Hi": "https://example.com/en-2.mp4",
      },
    };
    await action(() => root.render(<Harness />));
    await action(() => session.play());
    expect(GeneratedAudio.instances[0].playbackRate).toBe(
      mode === "reversed" ? 1.2 : 0.7,
    );
    await action(() => GeneratedAudio.instances[0].onended?.());
    await tick();
    expect(GeneratedAudio.instances[0].playbackRate).toBe(
      mode === "alternating" ? 1.2 : 0.7,
    );
    await action(() => session.replaySentence(0, "known"));
    expect(GeneratedAudio.instances.at(-1)?.playbackRate).toBe(1.2);
    await action(() => session.replaySentence(0, "learn"));
    expect(GeneratedAudio.instances.at(-1)?.playbackRate).toBe(0.7);
    expect(spoken).toHaveLength(0);
  },
);

it.each(["alternating", "reversed"] as const)('plays full counterparts without clause fragments in %s order', async mode => {
  const learn='First short clause; second short clause; third short clause;',known='The complete corresponding translation stays together.';
  options={...options,mode,pauseMs:0,sentences:[{learn,known}],passageLimits:{maxWords:5,maxCharacters:40}};
  await action(()=>root.render(<Harness/>));await action(()=>session.play());await end();await tick(0);
  expect(spoken.map(s=>s.text)).toEqual(mode==='alternating'?[learn,known]:[known,learn]);expect(session.error).toBeNull();
});
it('stops a stale run when passage limits change, including paused playback', async () => {
  await action(() => session.play());
  await action(() => session.pause());
  options = { ...options, passageLimits:{maxWords:5,maxCharacters:40} };
  await action(() => root.render(<Harness />));
  expect(session.state).toBe('idle');
  await end(); await tick();
  expect(spoken).toHaveLength(1);
});
it('reuses a complete recording even with tiny legacy limits', async () => {
  GeneratedAudio.instances=[];vi.stubGlobal('Audio',GeneratedAudio);
  const original='First short clause; second short clause; third short clause;';
  options={...options,mode:'learnOnly',pauseMs:0,passageLimits:{maxWords:5,maxCharacters:40},sentences:[{learn:original,known:''}],audioClips:{['fr\u0000'+original]:'https://example.com/whole.mp4'}};
  await action(()=>root.render(<Harness/>));await action(()=>session.play());expect(GeneratedAudio.instances[0].src).toBe('https://example.com/whole.mp4');expect(spoken).toHaveLength(0);
});

 it.each(["reversed", "learnOnly"] as const)('resets a paused session when playback mode changes to %s', async mode => {
  await action(() => session.play());
  const stale = spoken[0];
  await action(() => session.pause());
  options = { ...options, mode };
  await action(() => root.render(<Harness />));
  expect(session.state).toBe('idle');
  expect(session.error).toBeNull();
  expect(session.activeSentenceIndex).toBe(0);
  expect(session.activeHalf).toBe('learn');
  expect(session.activeChunkIndex).toBe(0);
  await action(() => stale.onend?.());
  await tick(3000);
  expect(spoken).toHaveLength(1);
  await action(() => session.play());
  expect(spoken.at(-1)?.text).toBe(mode === 'reversed' ? 'Hello' : 'Bonjour');
  await end(); await tick();
  expect(spoken.at(-1)?.text).toBe(mode === 'reversed' ? 'Bonjour' : 'Salut');
});

it('reuses one element and ignores prior clip callbacks when the next clip is active', async () => {
  GeneratedAudio.instances = [];
  vi.stubGlobal('Audio', GeneratedAudio);
  options.audioClips = {'fr\u0000Bonjour':'first.mp4','en\u0000Hello':'second.mp4'};
  await action(() => root.render(<Harness />)); await action(() => session.play());
  const element = GeneratedAudio.instances[0], oldEnd = element.onended;
  await action(() => element.onended?.()); await tick();
  expect(GeneratedAudio.instances).toHaveLength(1);
  expect(element.src).toBe('second.mp4');
  await action(() => oldEnd?.());
  expect(element.onended).not.toBeNull();
  expect(element.src).toBe('second.mp4');
});

it('advances a hidden pause from ended audio without a timer tick', async () => {
  GeneratedAudio.instances = [];
  vi.stubGlobal('Audio', GeneratedAudio);
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:silence');
  options.audioClips = {'fr\u0000Bonjour':'first.mp4','en\u0000Hello':'second.mp4'};
  await action(() => root.render(<Harness />)); await action(() => session.play());
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  const element = GeneratedAudio.instances[0];
  await action(() => element.onended?.());
  expect(element.src).toBe('blob:silence'); expect(element.playbackRate).toBe(1);
  await action(() => element.onended?.());
  expect(element.src).toBe('second.mp4'); expect(GeneratedAudio.instances).toHaveLength(1);
  vi.restoreAllMocks();
});

it('exposes media pause/resume/stop and clears handlers on unmount', async () => {
  const handlers = new Map<string, (()=>void)|null>();
  const media = {setActionHandler:(action:string, run:(()=>void)|null)=>handlers.set(action,run),playbackState:'none',metadata:null};
  vi.stubGlobal('navigator', {mediaSession:media});
  await action(() => root.render(null)); await action(() => root.render(<Harness />));
  await action(() => session.play()); expect(media.playbackState).toBe('playing');
  await action(() => handlers.get('pause')?.());expect(session.state).toBe('paused');
  await action(() => handlers.get('play')?.());expect(session.state).toBe('playing');
  await action(() => handlers.get('stop')?.());expect(session.state).toBe('idle');
  await action(() => root.render(null));expect(handlers.get('play')).toBeNull();expect(media.metadata).toBeNull();
});

it('stops browser speech on lock without skipping the missing recording', async () => {
  await action(() => session.play());
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  await action(() => document.dispatchEvent(new Event('visibilitychange')));
  expect(session.state).toBe('error'); expect(session.error).toContain('Unlock and replay');
  await tick(10000);expect(spoken).toHaveLength(1);vi.restoreAllMocks();
});

it('retains a recording when pausing its pending play rejects with AbortError', async () => {
  let rejectStart: (reason: unknown) => void = () => {};
  class LoadingAudio extends GeneratedAudio {
    play = vi.fn(() => new Promise<void>((_, reject) => { rejectStart = reject; }));
  }
  GeneratedAudio.instances = [];
  vi.stubGlobal('Audio', LoadingAudio);
  options.audioClips = {'fr\u0000Bonjour':'first.mp4'};
  await action(() => root.render(<Harness />)); await action(() => session.play());
  const element = GeneratedAudio.instances[0];
  await action(() => session.pause());
  await action(() => rejectStart({name:'AbortError'}));
  expect(session.state).toBe('paused'); expect(spoken).toHaveLength(0);
  await action(() => session.resume());
  expect(element.play).toHaveBeenCalledTimes(2);expect(element.onended).not.toBeNull();
});

it('ignores a rejected old resume after the shared element starts a new session', async () => {
  GeneratedAudio.instances = [];
  vi.stubGlobal('Audio', GeneratedAudio);
  options.audioClips = {'fr\u0000Bonjour':'first.mp4'};
  await action(() => root.render(<Harness />));
  await action(() => session.play());
  const element = GeneratedAudio.instances[0];
  await action(() => session.pause());
  let rejectResume!: (reason: unknown) => void;
  element.play.mockImplementationOnce(() => new Promise<void>((_, reject) => { rejectResume = reject; }));
  await action(() => session.resume());
  await action(() => session.play());
  await action(() => rejectResume(new Error('Old playback rejected')));
  expect(element.src).toBe('first.mp4');
  expect(element.onended).not.toBeNull();
  expect(spoken).toHaveLength(0);
  expect(session.state).toBe('playing');
});

it('keeps a ready recording when a loading resume is paused again', async () => {
  GeneratedAudio.instances = [];
  vi.stubGlobal('Audio', GeneratedAudio);
  options.audioClips = {'fr\u0000Bonjour':'first.mp4'};
  await action(() => root.render(<Harness />));
  await action(() => session.play());
  const element = GeneratedAudio.instances[0];
  await action(() => session.pause());
  let rejectResume!: (reason: unknown) => void;
  element.play.mockImplementationOnce(() => new Promise<void>((_, reject) => { rejectResume = reject; }));
  await action(() => session.resume());
  await action(() => session.pause());
  await action(() => rejectResume({name:'AbortError'}));
  expect(session.state).toBe('paused');
  expect(element.onended).not.toBeNull();
  await action(() => session.resume());
  expect(spoken).toHaveLength(0);
  expect(element.play).toHaveBeenCalledTimes(3);
});

it.each(['initial play', 'earlier resume'])('ignores an aborted %s after a newer resume has started', async (attempt) => {
  GeneratedAudio.instances = [];
  let rejectOld!: (reason: unknown) => void;
  class LoadingAudio extends GeneratedAudio {
    play = vi.fn(async () => {});
    constructor(src: string) {
      super(src);
      if (attempt === 'initial play') this.play.mockImplementationOnce(() => new Promise<void>((_, reject) => { rejectOld = reject; }));
    }
  }
  vi.stubGlobal('Audio', LoadingAudio);
  options.audioClips = {'fr\u0000Bonjour':'first.mp4'};
  await action(() => root.render(<Harness />));
  await action(() => session.play());
  const element = GeneratedAudio.instances[0];
  await action(() => session.pause());
  if (attempt === 'earlier resume') {
    element.play.mockImplementationOnce(() => new Promise<void>((_, reject) => { rejectOld = reject; }));
    await action(() => session.resume());
    await action(() => session.pause());
  }
  await action(() => session.resume());
  await action(() => rejectOld({name:'AbortError'}));
  expect(session.state).toBe('playing');
  expect(element.onended).not.toBeNull();
  expect(spoken).toHaveLength(0);
});

it("refuses remote-only speech services for a private local translation", async () => {
  options = { ...options, localVoicesOnly: true };
  Object.defineProperty(window.speechSynthesis, "getVoices", { configurable: true, value: () => [
    { name: "Remote French", lang: "fr-FR", localService: false },
  ] });
  await act(async () => root.render(<Harness />));
  await action(() => session.play());
  expect(session.state).toBe("error");
  expect(session.error).toContain("No local device voice");
  expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
});

it('plays the prepared entire story as one media resource until its single ended event', async () => {
 GeneratedAudio.instances=[];vi.stubGlobal('Audio',GeneratedAudio);
 options.preparedStory={url:'blob:whole-story',duration:12,timeline:[{index:0,chunk:0,half:'learn',start:0,end:4},{index:0,chunk:0,half:'known',start:4,end:8},{index:1,chunk:0,half:'learn',start:8,end:12}]};
 await action(()=>root.render(<Harness/>));
 await action(()=>{
   session.play();
   // iPhone gesture ownership: native play must happen before this handler returns.
   expect(GeneratedAudio.instances[0]?.play).toHaveBeenCalledTimes(1);
 });
 const audio=GeneratedAudio.instances[0] as unknown as HTMLAudioElement;
 expect(audio.src).toBe('blob:whole-story');expect(audio.playbackRate).toBe(1);
 Object.assign(audio,{currentTime:9});await action(()=>audio.ontimeupdate?.call(audio,new Event('timeupdate')));
 expect(session.activeSentenceIndex).toBe(1);
 await action(()=>session.pause());await tick(30000);expect(session.state).toBe('paused');
 await action(()=>session.resume());expect(GeneratedAudio.instances).toHaveLength(1);expect(spoken).toHaveLength(0);
 await action(()=>audio.onended?.call(audio,new Event('ended')));expect(session.state).toBe('done');expect(GeneratedAudio.instances).toHaveLength(1);
});

it('hands Media Session between mounted reading routes and restores it when the original becomes active', async () => {
 const handlers=new Map<string,(()=>void)|null>();
 const media={setActionHandler:(action:string,run:(()=>void)|null)=>handlers.set(action,run),playbackState:'none',metadata:null as MediaMetadata|null};
 vi.stubGlobal('navigator',{mediaSession:media});
 vi.stubGlobal('MediaMetadata',class {constructor(value:object){Object.assign(this,value);}});
 await action(()=>root.render(null));
 let original!:ListenSession,privateReader!:ListenSession;
 let originalOptions={...options,active:true,title:'Original classic'};
 const privateOptions={...options,active:true,title:'Private reader'};
 function Original(){original=useListenSession(originalOptions);return null;}
 function Private(){privateReader=useListenSession(privateOptions);return null;}
 const secondHost=document.createElement('div');document.body.append(secondHost);const secondRoot=createRoot(secondHost);
 try{
  await action(()=>root.render(<Original/>));await action(()=>original.play());
  await action(()=>secondRoot.render(<Private/>));await action(()=>privateReader.play());
  const stalePrivatePause=handlers.get('pause');
  expect(media.metadata?.title).toBe('Private reader');
  originalOptions={...originalOptions,active:false};await action(()=>root.render(<Original/>));
  await action(()=>original.pause());
  expect(media.metadata?.title).toBe('Private reader');expect(media.playbackState).toBe('playing');
  await action(()=>handlers.get('pause')?.());expect(privateReader.state).toBe('paused');
  originalOptions={...originalOptions,active:true};await action(()=>root.render(<Original/>));
  expect(media.metadata?.title).toBe('Original classic');expect(media.playbackState).toBe('paused');
  await action(()=>secondRoot.unmount());
  expect(handlers.get('play')).not.toBeNull();expect(media.metadata?.title).toBe('Original classic');
  await action(()=>handlers.get('play')?.());expect(original.state).toBe('playing');
  await action(()=>stalePrivatePause?.());expect(original.state).toBe('playing');expect(media.playbackState).toBe('playing');
 }finally{secondHost.remove();}
});

it('starts foreground speech and recordings synchronously inside the Play gesture', async () => {
  await action(() => {
    session.play();
    expect(spoken.map(s => s.text)).toEqual(['Bonjour']);
  });
  GeneratedAudio.instances = [];
  vi.stubGlobal('Audio', GeneratedAudio);
  options = { ...options, audioClips: { 'fr\u0000Bonjour': '/clip.mp4' } };
  await action(() => root.render(<Harness />));
  await action(() => {
    session.play();
    expect(GeneratedAudio.instances[0].play).toHaveBeenCalledTimes(1);
  });
});

it('does not interrupt foreground listening when the whole track finishes preparing', async () => {
  await action(() => session.play());
  const first = spoken[0];
  options = { ...options, preparedStory: { url: 'blob:ready', duration: 10, timeline: [] } };
  await action(() => root.render(<Harness />));
  expect(session.state).toBe('playing');
  await action(() => first.onend?.());
  await tick();
  expect(spoken.map(s => s.text)).toEqual(['Bonjour', 'Hello']);
  GeneratedAudio.instances = [];
  vi.stubGlobal('Audio', GeneratedAudio);
  await action(() => session.stop());
  await action(() => {
    session.play();
    expect(GeneratedAudio.instances[0].src).toBe('blob:ready');
    expect(GeneratedAudio.instances[0].play).toHaveBeenCalledTimes(1);
  });
});

it('selects a passage while idle and starts it in the configured bilingual order', async () => {
  options = {...options, mode:'reversed'};
  await action(()=>root.render(<Harness/>));
  expect(session.canPreviousPassage).toBe(false);
  await action(()=>session.nextPassage());
  expect(session.activeSentenceIndex).toBe(1);
  expect(session.canNextPassage).toBe(false);
  expect(session.state).toBe('idle'); expect(spoken).toHaveLength(0);
  await action(()=>session.play());
  expect(spoken.at(-1)?.text).toBe('Hi');
  await end(); await tick();
  expect(spoken.at(-1)?.text).toBe('Salut');
});

it('jumps foreground playback to the next complete passage and ignores the old completion', async () => {
  await action(()=>session.play()); const first=spoken[0];
  await action(()=>session.nextPassage());
  expect(spoken.at(-1)?.text).toBe('Salut'); expect(session.state).toBe('playing');
  await action(()=>first.onend?.()); await tick(3000);
  expect(spoken.at(-1)?.text).toBe('Salut');
  await end();await tick();expect(spoken.at(-1)?.text).toBe('Hi');
  await action(()=>session.previousPassage());expect(spoken.at(-1)?.text).toBe('Bonjour');
});

it('retains paused foreground selection without starting audio until Resume', async () => {
  await action(()=>session.play());await action(()=>session.pause());
  await action(()=>session.nextPassage());expect(session.state).toBe('paused');
  expect(session.activeSentenceIndex).toBe(1);expect(spoken).toHaveLength(1);
  await action(()=>session.resume());expect(spoken.at(-1)?.text).toBe('Salut');expect(session.state).toBe('playing');
});

it('does not interrupt playback or leave the story at passage boundaries', async () => {
  await action(()=>session.play());const before=spoken.length;
  await action(()=>session.previousPassage());expect(spoken).toHaveLength(before);
  await action(()=>session.seekPassage(-1));await action(()=>session.seekPassage(2));
  expect(session.activeSentenceIndex).toBe(0);expect(spoken).toHaveLength(before);
  await action(()=>session.nextPassage());const after=spoken.length;
  await action(()=>session.nextPassage());expect(spoken).toHaveLength(after);
});

it('seeks a prepared native resource in place while playing and paused', async () => {
  GeneratedAudio.instances=[];vi.stubGlobal('Audio',GeneratedAudio);
  options.preparedStory={url:'blob:navigation',duration:12,timeline:[
    {index:0,chunk:0,half:'known',start:0,end:4},
    {index:0,chunk:0,half:'learn',start:4,end:8},
    {index:1,chunk:0,half:'known',start:8,end:12},
  ]};
  await action(()=>root.render(<Harness/>));await action(()=>session.play());
  const audio=GeneratedAudio.instances[0] as unknown as HTMLAudioElement;
  await action(()=>session.nextPassage());expect(audio.currentTime).toBe(8);
  expect(session.activeHalf).toBe('known');expect(session.state).toBe('playing');
  expect(audio.play).toHaveBeenCalledTimes(1);expect(GeneratedAudio.instances).toHaveLength(1);
  await action(()=>session.pause());await action(()=>session.previousPassage());
  expect(audio.currentTime).toBe(0);expect(session.state).toBe('paused');
  expect(audio.play).toHaveBeenCalledTimes(1);
  await action(()=>session.resume());expect(audio.play).toHaveBeenCalledTimes(2);
  await action(()=>audio.onended?.call(audio,new Event('ended')));expect(session.state).toBe('done');
});

it('starts a selected passage in the prepared track and exposes system passage controls', async () => {
  GeneratedAudio.instances=[];vi.stubGlobal('Audio',GeneratedAudio);
  const handlers=new Map<string,(()=>void)|null>();
  vi.stubGlobal('navigator',{mediaSession:{setActionHandler:(name:string,handler:(()=>void)|null)=>handlers.set(name,handler),playbackState:'none',metadata:null}});
  options.preparedStory={url:'blob:selected',duration:12,timeline:[{index:0,chunk:0,half:'learn',start:0,end:7},{index:1,chunk:0,half:'learn',start:7,end:12}]};
  await action(()=>root.render(null));await action(()=>root.render(<Harness/>));
  await action(()=>session.nextPassage());await action(()=>session.play());
  const audio=GeneratedAudio.instances[0] as unknown as HTMLAudioElement;
  expect(audio.currentTime).toBe(7);
  await action(()=>handlers.get('previoustrack')?.());expect(audio.currentTime).toBe(0);
  await action(()=>handlers.get('nexttrack')?.());expect(audio.currentTime).toBe(7);
  await action(()=>root.render(null));expect(handlers.get('nexttrack')).toBeNull();
});

it('restores independent passage positions for two stories across fresh mounts', async () => {
  localStorage.clear();
  options = {...options,storyId:'resume-a'};
  await action(()=>root.render(<Harness/>));
  await action(()=>session.nextPassage());
  expect(session.activeSentenceIndex).toBe(1);
  await action(()=>root.render(null));
  options = {...options,storyId:'resume-b'};
  await action(()=>root.render(<Harness/>));
  expect(session.activeSentenceIndex).toBe(0);
  await action(()=>session.play());
  expect(spoken.at(-1)?.text).toBe('Bonjour');
  await action(()=>root.render(null));
  options = {...options,storyId:'resume-a'};
  await action(()=>root.render(<Harness/>));
  expect(session.activeSentenceIndex).toBe(1);
  expect(session.state).toBe('idle');
  await action(()=>session.play());
  expect(spoken.at(-1)?.text).toBe('Salut');
});

it('resumes the saved bilingual role and does not autoplay or use stale source content', async () => {
  localStorage.clear();
  options={...options,storyId:'resume-roles',pauseMs:0};
  await action(()=>root.render(<Harness/>));await action(()=>session.play());
  await end();
  expect(session.activeHalf).toBe('known');
  await action(()=>session.pause());await action(()=>root.render(null));
  const count=spoken.length;
  await action(()=>root.render(<Harness/>));
  expect(spoken).toHaveLength(count);expect(session.activeHalf).toBe('known');
  await action(()=>session.play());expect(spoken.at(-1)?.text).toBe('Hello');
  await action(()=>root.render(null));
  options={...options,sentences:[{learn:'Nouveau',known:'New'}]};
  await action(()=>root.render(<Harness/>));
  expect(session.activeSentenceIndex).toBe(0);expect(session.activeHalf).toBe('learn');
});

it('saves native within-passage position on pagehide and resumes it in a new prepared file', async () => {
  localStorage.clear();GeneratedAudio.instances=[];vi.stubGlobal('Audio',GeneratedAudio);
  options={...options,storyId:'resume-native',preparedStory:{url:'blob:old',duration:12,timeline:[
    {index:0,chunk:0,half:'learn',start:0,end:4},{index:0,chunk:0,half:'known',start:4,end:8},{index:1,chunk:0,half:'learn',start:8,end:12},
  ]}};
  await action(()=>root.render(<Harness/>));await action(()=>session.play());
  const first=GeneratedAudio.instances.at(-1) as unknown as HTMLAudioElement;
  first.currentTime=5.5;
  await action(()=>window.dispatchEvent(new Event('pagehide')));
  await action(()=>root.render(null));
  options={...options,preparedStory:{...options.preparedStory!,url:'blob:new'}};
  await action(()=>root.render(<Harness/>));
  expect(session.activeHalf).toBe('known');
  await action(()=>session.play());
  const second=GeneratedAudio.instances.at(-1) as unknown as HTMLAudioElement;
  expect(second.src).toBe('blob:new');expect(second.currentTime).toBe(5.5);
  await action(()=>second.onended?.call(second,new Event('ended')));
  expect(session.state).toBe('done');
  await action(()=>root.render(null));await action(()=>root.render(<Harness/>));
  expect(session.state).toBe('done');
  await action(()=>session.play());
  expect((GeneratedAudio.instances.at(-1) as unknown as HTMLAudioElement).currentTime).toBe(0);
});

it('continues after a completed spoken unit when closed during its pause', async () => {
  localStorage.clear(); options={...options,storyId:'resume-gap'};
  await action(()=>root.render(<Harness/>));await action(()=>session.play());await end();
  await action(()=>root.render(null));await action(()=>root.render(<Harness/>));
  await action(()=>session.play());expect(spoken.at(-1)?.text).toBe('Hello');
});

it.each(['speed', 'pause'] as const)('releases a paused prepared track after changing %s without losing its position', async (setting) => {
  localStorage.clear(); GeneratedAudio.instances=[]; vi.stubGlobal('Audio',GeneratedAudio);
  options={...options,storyId:`changed-${setting}`,preparedStory:{url:'blob:old-settings',duration:12,timeline:[
    {index:0,chunk:0,half:'learn',start:0,end:4},
    {index:0,chunk:0,half:'known',start:4,end:8},
    {index:1,chunk:0,half:'learn',start:8,end:12},
  ]}};
  await action(()=>root.render(<Harness/>)); await action(()=>session.play());
  const old=GeneratedAudio.instances.at(-1) as unknown as HTMLAudioElement;
  old.currentTime=5.5;
  await action(()=>session.pause());
  options={...options,preparedStory:null,...(setting==='speed'?{learningRate:0.6}:{pauseMs:1500})};
  await action(()=>root.render(<Harness/>));
  expect(session.state).toBe('idle');
  expect(session.activeHalf).toBe('known');
  const previousCalls=vi.mocked(old.play).mock.calls.length;
  options={...options,preparedStory:{url:'blob:new-settings',duration:16,timeline:[
    {index:0,chunk:0,half:'learn',start:0,end:8},
    {index:0,chunk:0,half:'known',start:8,end:12},
    {index:1,chunk:0,half:'learn',start:12,end:16},
  ]}};
  await action(()=>root.render(<Harness/>));
  expect(old.play).toHaveBeenCalledTimes(previousCalls);
  await action(()=>session.play());
  const replacement=GeneratedAudio.instances.at(-1) as unknown as HTMLAudioElement;
  expect(replacement.src).toBe('blob:new-settings');
  expect(replacement.currentTime).toBe(9.5);
});

it('tracks genuine word boundaries and ignores stale speech events',async()=>{
 await action(()=>session.play());
 const first=spoken[0] as unknown as SpeechSynthesisUtterance;
 await action(()=>first.onboundary?.call(first,{name:'word',charIndex:0} as SpeechSynthesisEvent));
 expect(session.activeWord).toEqual({from:0,to:7});
 await action(()=>session.replaySentence(1,'known'));
 const next=spoken.at(-1) as unknown as SpeechSynthesisUtterance;
 await action(()=>next.onboundary?.call(next,{name:'word',charIndex:0} as SpeechSynthesisEvent));
 expect(session.activeWord).toEqual({from:0,to:2});
 await action(()=>first.onend?.call(first,new Event('end') as SpeechSynthesisEvent));
 expect(session.activeWord).toEqual({from:0,to:2});
 await action(()=>session.stop());expect(session.activeWord).toBeNull();
});
it('uses version-bound measured words during native prepared playback and seeking',async()=>{
 GeneratedAudio.instances=[];vi.stubGlobal('Audio',GeneratedAudio);
 const text='Then he put on her clothes, dressed himself in her cap, laid himself in bed and drew the curtains.';
 const words=(await import('../narration/fixtures/redcap-curtains.words.json')).default;
 options={...options,sentences:[{learn:text,known:''}],learnLang:'en',mode:'learnOnly',audioWordTimings:{'/exact-recording?v=hash':words},preparedStory:{url:'blob:measured',duration:12,timeline:[{index:0,chunk:0,half:'learn',start:2,end:12,recordingUrl:'/exact-recording?v=hash',rate:.85}]}};
 await action(()=>root.render(<Harness/>));await action(()=>session.play());
 const audio=GeneratedAudio.instances[0] as unknown as HTMLAudioElement;
 Object.assign(audio,{currentTime:2+4.8/.85});await action(()=>audio.ontimeupdate?.call(audio,new Event('timeupdate')));
 expect(session.activeWord).toEqual({from:89,to:97});
 Object.assign(audio,{currentTime:2});await action(()=>audio.ontimeupdate?.call(audio,new Event('timeupdate')));expect(session.activeWord).toBeNull();
 await action(()=>session.stop());expect(session.activeWord).toBeNull();
});
it('follows measured Mandarin words across roles on visible frames without replaying media progress events',async()=>{
 const recording=(await import('../narration/fixtures/fox-mandarin.words.json')).default[0];
 let frame:FrameRequestCallback|undefined;
 vi.stubGlobal('requestAnimationFrame',vi.fn((callback:FrameRequestCallback)=>{frame=callback;return 1;}));
 vi.stubGlobal('cancelAnimationFrame',vi.fn());
 GeneratedAudio.instances=[];vi.stubGlobal('Audio',GeneratedAudio);
 options={...options,sentences:[{learn:recording.text,known:'Hello'}],learnLang:'zh',mode:'reversed',audioWordTimings:{[recording.artifact.url]:recording.words},preparedStory:{url:'blob:mandarin',duration:12,timeline:[{index:0,chunk:0,half:'known',start:0,end:2},{index:0,chunk:0,half:'learn',start:2,end:12,recordingUrl:recording.artifact.url,rate:.85}]}};
 await action(()=>root.render(<Harness/>));await action(()=>session.play());
 const audio=GeneratedAudio.instances[0] as unknown as HTMLAudioElement;
 const mediaProgress=vi.fn(audio.ontimeupdate!);audio.ontimeupdate=mediaProgress;
 Object.assign(audio,{currentTime:2+.5/.85});await action(()=>audio.onplaying?.call(audio,new Event('playing')));
 await action(()=>frame!(0));
 expect(mediaProgress).not.toHaveBeenCalled();
 expect(session.activeHalf).toBe('learn');
 expect(recording.text.slice(session.activeWord!.from,session.activeWord!.to)).toBe('饥肠辘辘');
 await action(()=>session.pause());Object.assign(audio,{currentTime:2});await action(()=>session.resume());
 await action(()=>frame!(0));expect(session.activeWord).toBeNull();
});
