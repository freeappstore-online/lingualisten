// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import App from '../App';
import { useNarration, clipIdentity } from '../narration/useNarration';
import { usePreparedStoryAudio } from '../hooks/usePreparedStoryAudio';
import { TEXT_TEMPLATES, buildBilingualText } from '../data/texts';
import { planPairedPassage } from '../reading/pairedPassages';

vi.mock('../hooks/usePreparedStoryAudio', () => ({ usePreparedStoryAudio: vi.fn() }));
vi.mock('../narration/useNarration', async importOriginal => ({ ...await importOriginal<typeof import('../narration/useNarration')>(), useNarration: vi.fn() }));

it('waits for a complete track before first Play, then starts that native track on a fresh gesture', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('fetch', async () => Response.json(null));
  vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} });
  const speak = vi.fn();
  vi.stubGlobal('speechSynthesis', { getVoices: () => [], speak, cancel: vi.fn(), resume: vi.fn(), pause: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() });
  const media = new Audio();
  const nativePlay = vi.fn(async () => {}); media.play = nativePlay; media.pause = vi.fn();
  vi.stubGlobal('Audio', vi.fn(function() { return media; }));
  const template = TEXT_TEMPLATES.find(t => t.id === 'aesop-the-fox-and-the-grapes-f5ee9a14')!;
  const clips: Record<string, string> = {};
  for (const sentence of buildBilingualText(template, 'zh', 'en')!.sentences) for (const p of planPairedPassage(sentence).parts) {
    clips[clipIdentity('zh', p.learn)] = 'https://api.freeappstore.online/zh.mp4';
    clips[clipIdentity('en', p.known)] = 'https://api.freeappstore.online/en.mp4';
  }
  const narration = { clips, loading: true, wordTimings: {}, refresh: vi.fn() };
  vi.mocked(useNarration).mockReturnValue(narration);
  const preparation = { prepared: null, busy: false, error: null, progress: '', prepare: vi.fn(), cancel: vi.fn() };
  vi.mocked(usePreparedStoryAudio).mockReturnValue(preparation);
  localStorage.clear(); window.history.replaceState({}, '', '/player/'+template.id+'?readLanguage=zh');
  const host = document.createElement('div'); document.body.append(host); const root = createRoot(host);
  try {
    await act(async () => { root.render(<App />); await Promise.all([import('./PlayerScreen'), import('../components/ReaderNavbar')]); });
    let primary = host.querySelector<HTMLButtonElement>('button[aria-label="Play"]')!;
    expect(primary.disabled).toBe(true);
    await act(async () => primary.click()); expect(speak).not.toHaveBeenCalled(); expect(nativePlay).not.toHaveBeenCalled();
    vi.mocked(useNarration).mockReturnValue({ ...narration, loading: false });
    vi.mocked(usePreparedStoryAudio).mockReturnValue({ ...preparation, busy: true });
    await act(async () => root.render(<App />));
    expect(primary.disabled).toBe(true); expect(primary.getAttribute('aria-busy')).toBe('true');
    await act(async () => primary.click()); expect(speak).not.toHaveBeenCalled(); expect(nativePlay).not.toHaveBeenCalled();
    vi.mocked(usePreparedStoryAudio).mockReturnValue({ ...preparation, error: 'Download failed' });
    await act(async () => root.render(<App />));
    expect(primary.disabled).toBe(false); expect(speak).not.toHaveBeenCalled();
    await act(async () => primary.click());
    expect(nativePlay).toHaveBeenCalledTimes(1); expect(media.src).toBe('https://api.freeappstore.online/zh.mp4');
    await act(async () => host.querySelector<HTMLButtonElement>('button[aria-label="Stop playback"]')!.click());
    nativePlay.mockClear();
    vi.mocked(usePreparedStoryAudio).mockReturnValue({ ...preparation, prepared: { url: 'blob:complete', duration: 10, timeline: [] } });
    await act(async () => root.render(<App />));
    primary = host.querySelector<HTMLButtonElement>('button[aria-label="Play"]')!;
    expect(primary.disabled).toBe(false); expect(nativePlay).not.toHaveBeenCalled();
    await act(async () => primary.click()); expect(nativePlay).toHaveBeenCalledTimes(1); expect(media.src).toBe('blob:complete'); expect(speak).not.toHaveBeenCalled();
    expect(host.textContent).not.toMatch(/prepar|Audio availability|Keep screen open/);
  } finally { await act(async () => root.unmount()); host.remove(); localStorage.clear(); vi.unstubAllGlobals(); }
});
