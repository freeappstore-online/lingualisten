# Integrated reader sweep (#36)

After the compact mobile spacing, language typography, transcription and native
word-highlighting integration, the sweep found two related lazy-transcription
failures:

- A slow request from the previous language could finish after a new language
  had already generated its guides. Its unchecked progress update replaced the
  new result and made the current transcription disappear.
- If a later passage failed, the catch handler erased every guide already
  generated successfully for that story.

The hook now checks cancellation immediately after asynchronous transcription
and retains completed guides when a later request fails. It adds no reader copy,
does not interfere with playback, and keeps Mandarin's bundled pinyin path intact.

Both deferred-result regressions failed against the unchanged integrated
baseline and pass with the fix. All **241 tests**, typecheck and the production
build passed.

An isolated Chromium check exercised six layout cases: 320/390/1280 pixels at
Default/Huge text size, with both English and Mandarin text and transcription
sizes set to 40. The real browser IPA module loaded and produced the English
guide, the header stayed 49px, controls kept 44/48px targets on one row, and
previous/next navigation worked without horizontal overflow or page errors.
Narration requests were stubbed for this typography/layout check; it does not
assess audible quality or physical iPhone locking.

The review also checked the integrated saved-position, native playback-setting
invalidation, stale audio callbacks and word-frame cleanup paths. No speculative
rewrite or additional unevidenced playback change was applied.
