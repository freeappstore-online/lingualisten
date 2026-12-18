**Current policy (#35):** Hard caps are removed. Sentences stay intact by default; optional semicolon pauses use complete meaningful clauses. See [sentence integrity](SENTENCE-INTEGRITY.md). Earlier strict-limit descriptions below are historical.

# Voiced passage sizes

Settings has two device-local limits: **Maximum words per voiced passage**
(5–100, default35) and **Maximum characters per voiced passage**
(40–600, default200). Both apply. Words are whitespace-delimited units;
characters are Unicode code points, including spaces and punctuation. The
character limit bounds Chinese and text without spaces. Source text and its
original bilingual passage alignment remain unchanged.

The shared deterministic splitter prefers punctuation and word boundaries,
then uses Unicode-safe character boundaries when needed. The reader shows
smaller replayable parts under each original passage number. In alternating
mode it finishes that source group's learning-language parts before playing
the corresponding known-language parts; independently split translations
are never presented as newly aligned phrase pairs. Reversed and learning-only
modes follow the same grouping. Changing limits stops the previous playback
run, including a paused run.

Publisher registration uses the same default splitter. Existing full-passage
recording identities are retained; default-size parts are deduplicated by the
same normalized text hash within each shared language/voice set. New parts
receive a one-point priority bonus within their existing language tier, capped
at the generation API's maximum1000. Where that cap allows, they are generated
ahead of longer legacy jobs. Mandarin and its aligned English retain their
higher priority. This policy does not delete accepted legacy
audio, imply that a recording is ready, or change the original source text.

Listener-specific limits never upload text or enqueue jobs. Playback uses an
accepted exact-sized shared recording when available, otherwise a matching
installed device voice. An oversized whole-passage recording is never played
as a substitute for smaller parts. The app cannot accurately cut an old
recording at arbitrary word boundaries without timing information.

Original and default-sized Mandarin pinyin is bundled. A dictionary is loaded
only when pinyin is enabled for a custom part missing from that bundle; its
JavaScript is included in the production offline precache. Load failure is
visible rather than substituting a transcript for different text.

Recheck the deterministic publisher inventory with:

```sh
node --experimental-strip-types web/scripts/register-narration.mjs --dry-run
```
