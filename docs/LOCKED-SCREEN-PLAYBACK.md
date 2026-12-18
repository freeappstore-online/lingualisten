# Locked-screen listening

## Entire-story preparation

For a public story, keep the screen open while the reader automatically prepares
its complete recording. The app checks the exact chosen language order,
passage limits, role speeds and pauses, fetches and decodes every required
accepted recording, and prepares one continuous local WAV. Only then does it
use it automatically the next time Play starts. Preparation stays invisible
in the reading experience. The audio
element plays that one resource to the end; it does not require JavaScript to
start a new clip between passages. Play/pause/stop and on-screen passage tracking
continue to use the same session controls. Changing the reading plan invalidates
the prepared file. A failed/cancelled preparation never exposes a partial file.

Preparation uses 128 MiB budgets for input recordings and output PCM bytes
(about 46 minutes at mono 24 kHz). It rejects an over-budget plan before Ready,
never truncating it. PCM is assembled clip by clip without a story-sized float
array, reducing peak memory. The former arbitrary 20-minute cutoff is removed. The mono 24 kHz PCM file is held only on the device until the reader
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

## iPhone installed-PWA follow-up (#29)

The owner reported actual iPhone PWA lock failure after the original release.
The normal Play path still used individual clips/device speech unless the user
found and ran the separate preparation button. The original one-file test did
not establish that the normal user flow selected that file.

The reader automatically prepares the complete native recording when every
planned clip is available. Primary Play remains usable while recordings are
loading, preparation is running, or preparation failed: it starts ordinary
passage playback. Preparation and recording diagnostics stay out of the reader;
optional Listening help in Settings explains device speech and screen locking.
When the complete file is already ready at the tap, Play selects that file and
starts native audio synchronously before any await. The first ordinary passage
also starts synchronously, preserving iPhone gesture activation.

Finishing preparation never stops or silently switches an ongoing passage
session. If it finishes during foreground listening, the next explicit start
selects the complete file. Failed preparation retries quietly when the idle
reader regains focus, becomes visible or returns online; cancellation and plan changes
cannot publish stale/partial tracks. The previous requirement to wait for an
entire WAV before any primary Play was a regression, especially on long stories,
and has been removed.

Reference comparison:

- Books `web/src/hooks/narration.ts` uses one shared native audio element and
  `primeNarration()` synchronously before asynchronous chapter loading. It
  deliberately avoids routing iPhone playback through Web Audio because that
  context suspends in the background. Its chapters are already prepared audio.
- Sayback `web/src/audio/player.ts` reuses one native element, uses audio-backed
  pauses, and refuses browser speech when hidden. It also requires recordings
  for background listening.
- LinguaListen's prepared track is decoded/tempo-processed before playback, but
  plays directly through native HTML audio, never an audible AudioContext graph.
  Because the complete resource is ready before the tap, its actual `play()` is
  already inside the user gesture; it does not need Books' loading-prime silence.
  A complete story then needs no JavaScript to advance clips while locked.

This does not create recordings from speechSynthesis. Stories missing accepted
recordings remain unavailable for locked-screen playback; optional Settings
help explains the limitation. The locally listed iPhone 15 Pro was still unavailable to `devicectl` on
2026-12-18; physical iPhone lock/unlock verification remains blocked, not passed.
Hook tests exercise automatic preparation, stale completion rejection, retry
failure behavior and direct one-resource playback. The UI regressions check that missing recordings, active preparation and
preparation failure all leave primary foreground Play working. Hook regressions
check synchronous gesture activation and that finishing preparation does not
interrupt foreground listening; the next start selects the prepared file. These simulated checks are not physical OS certification.

References inspected: Books e7c26b2 and Sayback c8c52ab. No reference app files were changed.

When recordings are incomplete, returning to an idle reader or reconnecting
re-reads the public registration and accepted manifests without requiring a
maintenance button. Requests use cache revalidation, older in-flight results are
aborted/ignored, and newly complete plans quietly begin whole-story preparation.
An active or paused listening session is never refreshed this way. There is no
repeating background poll. Private local translations never query public manifests.

Production verification on 2026-12-18 used WebKit 27.2 in a normal browser and
with iPhone/standalone display emulation. Both fetched six real Fox recordings,
prepared automatically without autoplay, started one native file inside the tap
handler, and reached its native ended event at 40.102417 seconds at 1× while
offline and synthetically hidden. No speech fallback, alerts or page errors
occurred. [Raw evidence](locked-screen-webkit-evidence.json) records the actual
entries, requests and events. Playback was muted; this verifies browser mechanics,
not audible quality or physical iPhone locking.
