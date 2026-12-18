# Red-Cap English recording endings (#46)

The owner reports that English narration stops at “the” and leaves out
“curtains”, although the complete sentence remains visible. On 2026-12-18,
the exact accepted recordings were downloaded and SHA-256 checked against the
public English manifest. Both relevant complete paragraphs and their two
individual semantic groups are identified in
[the evidence](RED-CAP-ENGLISH-AUDIO-ENDINGS.json).

## Reproduced in original recordings

The two individual English groups are:

- “Then he put on her clothes, dressed himself in her cap, laid himself in bed
  and drew the curtains.” Job `8010e8c9bbbc2eabbe96d1482a9b9614f137ad0a6a0709c8ce160c44e7d01ec3`,
  SHA-256 `fa4788077d1fa5204d4918e313d905bc6b09676cb11ffe3b73bcb116277c0ea1`.
- “She called out, ‘Good morning,’ but received no answer; so she went to the
  bed and drew back the curtains.” Job
  `5268910ae5fe813894e3f7dda7a0fbb03faf2a27e8fd0e3dbe71c2f1cb838733`,
  SHA-256 `b85c239ef8406ddabc4a1ee4d054738ca21599ea4db2fbec999bbe3cec01b6d6`.
  The immutable evidence preserves the exact original curly double quotation marks.

The raw AAC files were decoded and independently transcribed by the root agent
using the installed whisper-cli with base.en. For these original bytes, the
first transcription ends “and drew thee”; the second ends “and drew back the”.
Neither includes “curtains”, corroborating the owner's specific report before
any app playback processing. The second transcription also omits “Good”. ASR is
fallible and this is not a subjective listening or pronunciation certification.

Input metadata claims complete text coverage (98/106 string characters), but
that is a producer's character mapping, not proof that all words were spoken.
The decoded recordings last 4.862667 and 4.926667 seconds, with detectable signal
until 4.741375 and 4.799875 seconds respectively.

## App processing checks

All four related original recordings were processed using the actual
`stretchRecording` implementation at 0.6×, 0.85×, 1× and 1.2×. The numerical
durations and final signal times are retained in the evidence. This did not
identify a new app tail-cutting defect. At the normal known-language rate of
1×, the function directly copies every decoded input sample, so it cannot
remove a final word that exists in those input samples. The native clip path
waits for its `ended` event rather than a character-duration timeout.

The current installed kokoro-js 1.2.1 preprocessing was also isolated with real
phonemization and mocked inference/tokenization. Both exact strings produce
final phonemes `ðə kˈɜːtənz.`; the second also includes `ɡˈʊd mˈɔːɹnɪŋ`.
These short inputs are below the app's 300-character internal generation-piece
limit. This rules out current preprocessing simply dropping these words; it
does not certify the historical producer runtime, nor prove a specific model,
quantization or encoder cause. No speculative DSP or text modification follows.

## Repair and wider audit

The two exact incomplete versions require withdrawal and verified replacement;
successful queue registration alone is insufficient. The root agent owns those
authenticated owner operations and the live replay checks. All 54 current
Red-Cap English semantic-group recordings were additionally downloaded,
SHA-256 checked and decoded to mono 16 kHz WAV for a separate full-story ASR
comparison. Its findings and any further repairs must be recorded separately;
this two-recording diagnosis does not certify the rest of the story.
