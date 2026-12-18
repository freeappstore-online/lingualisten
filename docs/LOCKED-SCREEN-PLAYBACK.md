# Locked-screen listening

## Entire-story preparation

For a public story, choose **Prepare entire story for locked screen** while
online with the screen open. The app checks the exact chosen language order,
passage limits, role speeds and pauses, fetches and decodes every required
accepted recording, and prepares one continuous local WAV. Only then does it
say the entire story is prepared. Tap Play, then lock the screen. The audio
element plays that one resource to the end; it does not require JavaScript to
start a new clip between passages. Play/pause/stop and on-screen passage tracking
continue to use the same session controls. Changing the reading plan invalidates
the prepared file. A failed/cancelled preparation never exposes a partial file.

Preparation is limited to 20 minutes at the selected speeds and 64 MiB of input
recordings. The mono 24 kHz PCM file is held only on the device until the reader
is left or its plan changes. SoundTouchJS 0.3.0 performs pitch-preserving tempo
changes before WAV creation; the final media element plays at 1×. This is
dynamically loaded for preparation. The unmodified library is LGPL-2.1; its
public notices, license and exact source/package links are served at
`/licenses/soundtouchjs-notice.txt` and `/licenses/soundtouchjs-LGPL-2.1.txt`.
Application code remains MIT. Private local translations are never sent for
shared generation or offered this public-recording preparation route.

If any exact planned clip is missing, the reader explains that whole-story
audio is unavailable before preparation starts. Job totals or whole-paragraph
recordings do not establish availability of smaller planned parts.

## Ordinary passage playback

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


## Follow-up evidence

At origin/main `478432d`, accepted manifests contained all default English and
Mandarin clips for Townsend Fox and Grapes and the Tolstoy sample. Lion and Mouse
lacked two English default parts; North Wind and Sun lacked two English and four
Mandarin default parts. Contributor generation is required for missing clips;
registration workflow success alone is insufficient. These are dated inventory
observations, not permanent readiness claims.

A real Chromium browser test fetched and decoded all six default bilingual Fox
recordings, prepared a 40.165625-second WAV at the configured role speeds/pauses,
and played that single Blob to its native ended event with document visibility
synthetically hidden (muted and accelerated only for the test). DSP tests check
duration, pitch retention on a 220 Hz tone and preservation of the signal tail.
This establishes browser mechanics, not physical lock-screen sound quality. A
locally listed iPhone 15 Pro was unavailable to Apple device tooling, so physical
iPhone lock/unlock playback could not be certified.
