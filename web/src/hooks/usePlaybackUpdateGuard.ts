import { useEffect, useRef } from 'react';
import { pwa } from '../fas-capabilities/pwa';

/** Keep an accepted update from discarding active or resumable playback. */
export function usePlaybackUpdateGuard(state: string) {
  const busy = useRef(false);
  busy.current = state === 'playing' || state === 'paused';
  useEffect(() => pwa.addBusyGuard(() => busy.current), []);
}
