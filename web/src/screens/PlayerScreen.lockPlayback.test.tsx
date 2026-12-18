// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import App from '../App';

it('does not advertise normal Play as locked-screen playback when recordings are missing', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('fetch', async () => new Response('null', { status: 200 }));
  localStorage.clear();
  window.history.replaceState({}, '', '/player/aesop-the-fox-and-the-grapes-f5ee9a14?readLanguage=zh');
  const host = document.createElement('div'); document.body.append(host);
  const root = createRoot(host);
  try {
    await act(async () => { root.render(<App />); await Promise.all([import('./PlayerScreen'), import('../components/ReaderNavbar')]); });
    const primary = host.querySelector<HTMLButtonElement>('button[aria-label="Play"]');
    expect(primary).not.toBeNull(); expect(primary?.disabled).toBe(true);
    expect(host.textContent).toContain('Device speech cannot continue when an iPhone locks');
    const refresh = [...host.querySelectorAll<HTMLButtonElement>('button')].find(button => button.textContent === 'Check recordings again');
    expect(refresh?.disabled).toBe(false);
    await act(async () => refresh!.click());
    expect(primary?.disabled).toBe(true);
    expect([...host.querySelectorAll('button')].some(button => button.textContent === 'Listen with screen open')).toBe(true);
  } finally {
    await act(async () => root.unmount()); host.remove(); localStorage.clear(); vi.unstubAllGlobals();
  }
});
