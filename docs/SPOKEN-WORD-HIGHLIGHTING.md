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
Visible word frames update word/part visuals only; normal media events and explicit
pause/close actions retain responsibility for saved progress. Late optional word
metadata does not change the clip plan or recreate the prepared media resource.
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

The manual `Measure story word alignment` workflow runs source-reference MMS CTC
alignment against frozen, SHA-verified Mandarin Fox recordings. It preserves
source word offsets, uses jieba and contextual pinyin, and reports per-word/token
confidence plus an unrelated-reference negative control. The model weights are
research-only CC-BY-NC4.0 and are never bundled with the app. Alignment output is
reviewed separately; a forced path alone does not establish valid narration.

The `fox-mandarin.words.json` regression fixture contains39 measured words from
the first and third recordings. All source letters are covered; audio time and
source ranges are monotonic. Mean acoustic confidence is0.958/0.970 versus unrelated
reference0.238/0.219. The second recording is deliberately held: its final 够不着
matches the wrong contextual pronunciation more strongly, tracked in issue55.
This is usable measured timing for specific recording hashes, not a claim that
every recording or every pronunciation has been certified.

`align-local-corpus.py CORPUS OUTPUT` runs the same measured CTC method on an
English native corpus manifest (`cases` with text/file/SHA256). It checks every
input WAV hash, asserts complete source letter/number coverage, emits UTF-16 source
positions and actual acoustic token spans, and writes incremental per-recording
reports plus a summary. Low word/letter scores are review flags rather than an
automatic accept/reject rule; independent spoken coverage review remains required.
Before attaching a candidate to a published AAC, retain the WAV provenance and
verify the encoding preserves the recording time origin/duration, then bind the
metadata to the final accepted artifact hash.

A clean Mac Intel research environment uses Python3.11, torch2.2.2,
torchaudio2.2.2, numpy1.26.4, certifi and an installed ffmpeg. The Ubuntu manual
workflow uses torch/torchaudio2.8 and reproduced the Mandarin timestamps exactly.
Neither environment is an application runtime dependency.

Publication verification: all328 default clips for the16 paired sample works are
accepted (164 English +164 Mandarin). Version-bound public metadata validates
1,677 measured word spans across63 recordings: every Red-Cap English unit, seven
other repaired English units, and the first/third Mandarin Fox units. Other clips
retain passage highlighting. The complete hash/version audit is
`NARRATION-REPAIR-46-AUDIT.json`. Source-reference timing candidates are bound only
to their exact WAVs; AAC correlation checks preserve the time origin.
