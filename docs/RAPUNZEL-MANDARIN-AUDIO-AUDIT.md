# Rapunzel Mandarin static investigation (#64)

Checked 18 December 2026 against the current public Mandarin manifest and all
52 default reviewed Rapunzel groups. All 52 accepted AAC files were downloaded;
every exact byte hash and size matches its manifest entry. Their sidecar metadata
was also retained. [The audit JSON](RAPUNZEL-MANDARIN-AUDIO-AUDIT.json) records the
full texts, job IDs, versioned URLs, hashes, acceptance times and measurements.

## The three reported recordings

The supplied text maps exactly to these one-based groups. Native mono AAC is
48 kHz. FFmpeg 9.0.2 decoding to float32 PCM, without player processing, gives:

| Group | Reported text opening | Duration | Peak magnitude | Peak time | Samples above full scale |
| --- | --- | ---: | ---: | ---: | ---: |
| 8 | 她回答：“唉，要是吃不到咱们屋后花园里的那些拉普恩泽尔菜，我就要死了。” | 6.2707 s | 3.36550 | 0.548292 s | 129 |
| 11 | 她立刻把菜拌成沙拉，吃得津津有味。 | 3.2200 s | 7.63686 | 2.084042 s | 548 |
| 17 | 他回答：“唉，请您开恩，不要惩罚我，我是万不得已才决定这么做的。 | 5.3320 s | 6.70343 | 4.742250 s | 431 |

A magnitude of 1 is digital full scale. The original reported opening has a
severe burst around 0.54 seconds, directly in the downloaded recording. This
supports a recording defect before LinguaListen's tempo processing, WAV assembly
or iPhone playback. The other two recordings also contain extreme excursions.
This is objective signal evidence, not a subjective listening or pronunciation
judgment. The incomplete quotation in group 17 is the exact existing mapped
story text; no source text or punctuation was altered for this investigation.

## Extent and comparison with the prior defect

The current desktop `AudioBurstCheck` defines a sustained severe burst as at
least 0.5 ms of samples with magnitude at or above 1.5 within a 10 ms window.
At 48 kHz this requires 24 qualifying samples in 480 frames. It additionally
rejects any sample at or above 3, even if isolated (platform #1068).

Applying these numerical criteria to native-rate FFmpeg output flags **12 of
52 recordings**: groups **3, 6, 8, 11, 17, 20, 24, 28, 29, 37, 45 and 48**.
Ten have extreme spikes; groups 3 and 28 additionally fail the sustained-burst
criterion without reaching 3. Groups 20 and 45 are isolated extreme spikes
that the older sustained-only criterion misses. Both native-rate and 24 kHz
comparison decoding flag the same 12 recordings. All decoded samples are finite.
Passing the signal thresholds does not certify the other 40 recordings' quality.

This resembles the raw AAC corruption previously observed in
[North Wind and Sun](NORTH-WIND-MANDARIN-AUDIO-AUDIT.md). However, **all three
reported Rapunzel clips also fail the sustained-burst criterion**; the isolated
spike enhancement alone does not explain their acceptance. Source punctuation
is not established as a cause. Removing quotation marks or splitting sentences
would conceal the symptom without identifying the upstream defect.

## Independent desktop decoder-path comparison

The three reported exact files were subsequently decoded through the same API
sequence used by desktop export checking: `mediabunny` 1.66.5 `Input` with an
MP4 `BufferSource`, `AudioSampleSink.samples()`, and
`sample.copyTo(..., { planeIndex: 0, format: 'f32-planar' })`. The existing
library bundle was served locally, with no new build, and tested in headless
Chromium 148.0.7778.96 on macOS. A second agent independently reviewed and reran
the reproduction. Full results and library/script hashes are in the audit JSON.

All three native peaks match FFmpeg exactly. Counts at magnitudes of at least
1.5 and 3 also match: respectively **63/3**, **410/163** and **315/144** samples
for groups 8, 11 and 17. This tested Chromium path does **not** clamp away the
spikes. The current guard's at-or-above-3 rule would reject each file's samples.
It narrows the decoder hypothesis for this tested environment; it does not prove
that the actual producer ran this browser version, library or guard.

Accumulated raw decoded-frame indices put the three peaks 44 ms later than
FFmpeg's trimmed timeline, consistent with AAC priming/edit-list handling. The
opening table retains the FFmpeg playback-relative times. Do not substitute
untrimmed decoder-frame times when locating the noise during playback.

## What remains unresolved

Public artifact metadata does not identify the contributor binary or its
pre-encoding PCM, so this audit cannot determine which producer version emitted
the bytes or whether the relevant guard was absent or bypassed. Although the
current Chromium decoder path preserves the spikes, the historical producer
and its actual checking path were not executed. These results do not establish
whether synthesis or encoding/export introduced the defect.

Platform #1068 remains open for the preventive native release; the previously
recorded signing-key blocker is not resolved by this analysis. No artifact was
withdrawn, regenerated or marked Reviewed here, and no narrator default changed.

The next repair should preserve these exact originals and retrieve producer
provenance, compare pre-AAC PCM with the encoded file and actual producer decoder output,
then replace the 12 identified versions through the normal owner workflow.
Replacement acceptance requires a fresh manifest/hash check, signal checks and
human listening. Merely reducing volume cannot reconstruct distorted samples.
