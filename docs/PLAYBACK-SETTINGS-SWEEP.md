# Playback settings lifecycle sweep (#36)

The prepared native recording includes the selected speeds and pauses in its
audio bytes. The session previously treated a speed/pause change as a live
foreground preference update even when it still owned an old prepared file.
Opening Settings, changing a speed and returning could therefore leave Resume
playing the old recording with the old settings.

Changes to effective learning speed, known speed or pause now release a native
prepared session. Its logical passage, role and within-part fraction remain
saved. The next Play uses the newly prepared file at that position. Foreground
speech retains its existing behavior of adopting settings between spoken units;
ordinary preparation completion still does not interrupt listening.

Validation:

- Two hook regressions exercise speed and pause changes after pausing a prepared
  track. They verify release, no autoplay, and resumption into a new timeline at
  the saved logical fraction.
- All 229 tests, typecheck and production build passed on this sweep branch.
- An independent muted Chromium flow at 320×640 opened a real fully recorded Fox
  and Grapes story, played and paused its native Blob, opened Settings, typed
  `0.6` into the learning-speed input, returned and started a different prepared
  Blob. Play stayed available and there was no horizontal overflow.

This verifies browser mechanics; physical iPhone locking and subjective audio
quality were not assessed by this sweep. Recording-content repair is tracked
separately in #46. No broad rewrite or speculative audio trimming was applied.
