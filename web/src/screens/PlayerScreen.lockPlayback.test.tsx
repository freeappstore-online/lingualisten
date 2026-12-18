// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import App from '../App';
import { usePreparedStoryAudio } from '../hooks/usePreparedStoryAudio';

vi.mock('../hooks/usePreparedStoryAudio', () => ({ usePreparedStoryAudio: vi.fn() }));

it.each(['missing', 'preparing', 'failed'] as const)('keeps primary Play usable when whole-story audio is %s', async (state) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const fetcher = vi.fn(async () => new Response('null', { status: 200 }));
  vi.stubGlobal('fetch', fetcher);
  vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} });
  const speak = vi.fn();
  vi.stubGlobal('speechSynthesis', {
    getVoices: () => [{ name: 'Tingting', lang: 'zh-CN', localService: true }],
    speak, cancel: vi.fn(), resume: vi.fn(), pause: vi.fn(),
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
  });
  const prepare = vi.fn();
  vi.mocked(usePreparedStoryAudio).mockReturnValue({
    prepared: null, busy: state === 'preparing', error: state === 'failed' ? 'Download failed' : null,
    progress: '7 / 108', prepare, cancel: vi.fn(),
  });
  localStorage.clear();
  window.history.replaceState({}, '', '/player/aesop-the-fox-and-the-grapes-f5ee9a14?readLanguage=zh');
  const host = document.createElement('div'); document.body.append(host);
  const root = createRoot(host);
  try {
    await act(async () => { root.render(<App />); await Promise.all([import('./PlayerScreen'), import('../components/ReaderNavbar')]); });
    const primary = host.querySelector<HTMLButtonElement>('button[aria-label="Play"]');
    expect(primary).not.toBeNull(); expect(primary?.disabled).toBe(false);
    expect(host.querySelector('[aria-label="Whole-story locked-screen audio"]')).toBeNull();
    expect(host.textContent).not.toMatch(/prepar|recordings|screen open|Audio availability|Complete sentences|Download failed/i);
    const initialRequests = fetcher.mock.calls.length;
    await act(async () => window.dispatchEvent(new Event('online')));
    if (state === 'preparing') expect(fetcher).toHaveBeenCalledTimes(initialRequests);
    else expect(fetcher.mock.calls.length).toBeGreaterThan(initialRequests);
    await act(async () => primary!.click());
    expect(speak).toHaveBeenCalledTimes(1);
    expect(host.querySelector('button[aria-label="Pause"]')).not.toBeNull();
    const playingRequests = fetcher.mock.calls.length;
    await act(async () => window.dispatchEvent(new Event('focus')));
    expect(fetcher).toHaveBeenCalledTimes(playingRequests);
    if (state === 'preparing') {
      vi.mocked(usePreparedStoryAudio).mockReturnValue({
        prepared: { url: 'blob:ready', duration: 10, timeline: [] }, busy: false,
        error: null, progress: '', prepare: vi.fn(), cancel: vi.fn(),
      });
      await act(async () => root.render(<App />));
      expect(host.querySelector('button[aria-label="Pause"]')).not.toBeNull();
      expect(speak).toHaveBeenCalledTimes(1);
      expect(host.textContent).not.toMatch(/prepared|stop and play again|recording/i);
    }
    if (state === 'failed') {
      await act(async () => host.querySelector<HTMLAnchorElement>('a[aria-label="Settings"]')!.click());
      await act(async () => { await import('./SettingsScreen'); });
      const help = [...host.querySelectorAll('details')].find(detail => detail.querySelector('summary')?.textContent === 'Listening help');
      expect(help).not.toBeUndefined();
      expect(help?.open).toBe(false);
      expect(help?.textContent).toContain('screen locked');
    }
  } finally {
    await act(async () => root.unmount()); host.remove(); localStorage.clear(); vi.unstubAllGlobals();
  }
});
