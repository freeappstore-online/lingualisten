# Listening position

Each story saves its listening position on this device. The storage key combines
the story identity with a hash of its exact bilingual text, language order and
passage plan. Different stories and editions cannot overwrite each other; changed
text or language plans start safely at the beginning. Private translations remain
device-local and their text is not stored in the preference key.

A position contains the passage, semantic part, language role and fractional
position within that part. A prepared native track maps it into the matching
segment of its new timeline, so a regenerated Blob URL does not lose the position.
Foreground recordings resume within the clip once metadata loads. Device speech
restarts the current complete spoken unit because the browser cannot seek an
utterance. Changing speed retains the same semantic position.

Transitions and passage selection save immediately. Native time updates save at
most once per second, and pause, pagehide, visibility changes and reader cleanup
flush the latest position. Merely opening a story does not overwrite its stored
position or autoplay. Completed stories retain their finished state; Play again
starts from the beginning. Stop retains the current position for a later Play.

Regression coverage exercises independent positions for two stories across fresh
mounts, bilingual-role restoration, changed source text, pagehide/native offsets
in a new prepared file, and finished-story replay. These are browser hook tests;
physical iPhone OS suspension behavior remains a separate device check.
