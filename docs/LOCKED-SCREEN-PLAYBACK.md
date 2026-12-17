# Locked-screen listening

LinguaListen follows the existing Sayback player pattern: one reused HTML audio
element for the entire session, audio-backed silent gaps while hidden, and Media
Session play/pause/stop controls with the work title and current passage/language.
Phone calls or another app pausing the active recording put the session into
Paused; Play resumes it. Stop, navigation and reading-plan changes invalidate
pending continuations. Late callbacks from previous clips cannot end a newer clip.

Ready narration is required for each requested voiced part. Browser/device
`speechSynthesis` is not dependable behind a locked screen. When a recording is
missing while hidden, or the screen closes during device speech, playback stops
with an explanation instead of silently dropping a language or passage. Unlock
and replay the indicated passage, or choose a work whose recordings are ready.
Shared narration registration is a queue, not a claim that audio already exists.
The existing Audio availability section explains the distinction.

## FAS support and recipe

At the inspected platform source, the `media` capability and SDK `media.ts` provide
capture/record/export utilities, not background playback or a Media Session
helper. There is no dedicated locked-screen recipe. Relevant platform source:

- https://github.com/freeappstore-online/platform/blob/main/packages/cli/src/lib/capability-definitions.ts
- https://github.com/freeappstore-online/platform/blob/main/packages/sdk/src/media.ts

The app-owned reference is Sayback's `web/src/audio/player.ts` (persistent element
and silent waits) and `web/src/practice/usePracticeSession.ts` (Media Session).
This reuses that pattern without adding a second PWA controller or permissions.

## Validation limits

Hook tests cover one-element reuse, stale callbacks, hidden gaps ending without
a timer tick, Media Session pause/resume/stop and cleanup, and screen-lock speech
failure without advancing. These are simulated browser conditions. Browser
support and OS interruption policies vary; actual physical-device lock/unlock,
headset and phone-call checks must be recorded separately before claiming a
particular iPhone or Android configuration has been verified. No physical-device
lock-screen certification is asserted by this implementation.
