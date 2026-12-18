# Spoken words

The reader highlights measured source word spans without changing the source text.
Device voices use genuine speech `word` boundary events and locale word segmentation.
Recorded clips can provide optional public metadata `words: [{from,to,start,end}]`:
`from/to` are UTF-16 source offsets, `start/end` are seconds in that exact recording.
Metadata must come from the accepted artifact's versioned metadata URL; malformed,
non-monotonic or out-of-source ranges are ignored. Metadata loading is optional,
batched and never delays Play. A private translation never requests public metadata.

The prepared native track retains each clip URL and role tempo in its timeline.
Highlighting maps its actual media time back to the source recording time. A visible
animation frame follows native media time (timeupdate still works when available).
Pause retains the current word; gaps have no word; Stop, passage seek and stale
callbacks cannot carry a highlight into another utterance. Missing timings retain
normal passage highlighting. No equal-time-per-word simulation is used.

`scripts/audio-alignment/whisper-words.mjs` imports measured Whisper word segments
(`whisper-cli -ojf -ml 1 -sow`). It rejects a recognized transcript that does not
cover the complete normalized source, and rejects segments lacking measured word
boundaries. ASR alignment is approximate and is not human verification of speech.
The real regression fixture is corrected Red-Cap group23 from native GHA run
50254224982 (platform f5cd797f), exact text ending **the curtains**. Its19 recognized
words cover the source; final source offsets89:97 run4.64–5.263625s. The endpoint was
clamped to the actual PCM duration. It is numerical alignment evidence, not a
physical iPhone or subjective listening certification.

Existing recordings have sentence metadata, so word coverage must be backfilled
with version-bound measured data. Until a recording has reliable word metadata,
its words are not guessed. Mandarin requires a multilingual measured alignment;
English-only Whisper must not be applied to Mandarin recordings.
