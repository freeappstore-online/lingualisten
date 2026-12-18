import { useEffect, useRef } from 'react';
import { pwa } from '../fas-capabilities/pwa';

/** Keep an accepted update from discarding active or resumable playback. */
export function usePlaybackUpdateGuard(state: string, preparing = false) {
  const busy = useRef(false);
  busy.current = preparing || state === 'playing' || state === 'paused';
  useEffect(() => pwa.addBusyGuard(() => busy.current), []);
}
