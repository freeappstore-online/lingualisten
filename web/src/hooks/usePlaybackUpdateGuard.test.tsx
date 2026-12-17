// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
const { addBusyGuard, remove } = vi.hoisted(() => ({ addBusyGuard: vi.fn(), remove: vi.fn() }));
vi.mock('../fas-capabilities/pwa', () => ({ pwa: { addBusyGuard } }));
import { usePlaybackUpdateGuard } from './usePlaybackUpdateGuard';
it('blocks updates only during playing or paused playback and removes its guard on unmount', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  addBusyGuard.mockReturnValue(remove);
  const host = document.createElement('div');
  const root = createRoot(host);
  const Subject = ({ state }: { state: string }) => { usePlaybackUpdateGuard(state); return null; };
  try {
    for (const state of ['idle', 'playing', 'paused', 'done']) {
      await act(async () => root.render(<Subject state={state} />));
      expect(addBusyGuard).toHaveBeenCalledTimes(1);
      expect(addBusyGuard.mock.calls[0][0]()).toBe(state === 'playing' || state === 'paused');
    }
  } finally {
    await act(async () => root.unmount());
    expect(remove).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  }
});
