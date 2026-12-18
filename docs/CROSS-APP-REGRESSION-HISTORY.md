# Cross-app regression history and decisions

Reviewed 19 December 2026 after the Rapunzel audio reports, character-aligned
pinyin request and missing bottom address-strip report. This is an issue/source
audit, not a new fleet-wide listening test or physical iPhone certification.

## Published audio corruption

[Sayback #55](https://github.com/freeappstore-online/sayback/issues/55) records
the same broad failure class: clipped bursts in the original generated audio,
often at sentence breaks. Its historical scan found 59 affected `af_heart`
recordings out of 1,634, including “No. Are they on the table?” and “Ten? All
right”. The other tested English and Mandarin sets had no flagged files in that
scan; this does not clear newer files or different generation configurations.

Sayback commit `0c05a3d` added an owner withdrawal mode to
`scripts/community.mjs` and `.github/workflows/community-generation.yml`.
The issue's completion receipt reports all 59 withdrawn, with jobs reopened and
other audio used while replacements were unavailable. Withdrawal removes a
published artifact; it is not equivalent to generating its replacement.

The older sustained-burst guard landed in platform `fa120365`. It is present
in the public Desktop 1.0.9 source tag `b88fb744`; the signed promotion
[47454070082](https://github.com/freeappstore-online/platform/actions/runs/47454070082)
succeeded. Do not claim there is no released guard.

The additional isolated-spike guard `6a3beb12` is different.
[Platform #1068](https://github.com/freeappstore-online/platform/issues/1068)
remains open: desktop CI
[50247559281](https://github.com/freeappstore-online/platform/actions/runs/50247559281)
passed, but release
[50247672369](https://github.com/freeappstore-online/platform/actions/runs/50247672369)
failed before tagging on missing `ASC_API_KEY_P8_BASE64`. That newer fix must not
be described as installed or publicly released.

[LinguaListen #64](https://github.com/freeappstore-online/lingualisten/issues/64)
tracks the [Rapunzel audit](RAPUNZEL-MANDARIN-AUDIO-AUDIT.md): 12 of 52 exact
Mandarin recordings fail signal criteria. All three reported files also fail
the older sustained-burst rule, so the missing isolated-spike enhancement alone
does not explain their acceptance. The actual producer version and whether
synthesis or export introduced the corruption remain unresolved. Punctuation
causality has not been established.

**Decision and delivery:** all 12 identified Rapunzel versions were subsequently
replaced through the existing owner workflow, with original bytes retained.
Targeted [GHA 50302326930](https://github.com/freeappstore-online/platform/actions/runs/50302326930)
rendered only the twelve pinned Mandarin cases. Independent fresh public
hash/size and native-rate signal checks found 12 accepted replacements, 40
original versions unchanged and zero current failures among 52 default groups;
see the [replacement receipt](RAPUNZEL-MANDARIN-REPLACEMENTS.json). This is
published artifact repair, not human listening or pronunciation certification.
Whole-story prebuilt rebuild/deployment remains a separate step. Producer-version
tracing and #1068's preventive native release remain unresolved; repaired app
artifacts do not imply that the new contributor guard has shipped.

## Bottom address strip and player clearance

[Platform #875](https://github.com/freeappstore-online/platform/issues/875) is
the existing shared issue: Poetry's player and Shell status strip claimed the
same bottom edge, with a measured 25 px overlap. It requests a platform-provided
reserved-height contract. Disabling the strip conceals the overlap rather than
establishing a reusable layout rule.

[Sayback #21](https://github.com/freeappstore-online/sayback/issues/21) already
introduced a fixed bottom player. Its current `Practice.tsx` renders the SDK
`StatusBar` below the playback controls inside the same fixed container; Shell
suppresses its duplicate only in that view. The player supplies bottom safe-area
padding when the strip is absent, including touch landscape.

[Sayback #49](https://github.com/freeappstore-online/sayback/issues/49) and
[platform #916](https://github.com/freeappstore-online/platform/issues/916)
addressed excessive strip height. SDK 0.21.39 uses `max(16px, safe area)`, rather
than adding the strip above the full home-indicator inset.
[Platform #909](https://github.com/freeappstore-online/platform/issues/909)
previously corrected doubled bottom padding and made the displayed address link
to the app's store page. These historical checks explicitly did not certify a
physical iPhone.

**Decision:** restore the existing FAS address strip in
[LinguaListen #66](https://github.com/freeappstore-online/lingualisten/issues/66),
keep the compact player above it and avoid reserving the home inset twice.
Respect the SDK's browser and touch-landscape visibility rules. Reuse #875 for
the shared contract and regression checks; do not create a duplicate platform
issue. This strip is app UI, distinct from Safari's address toolbar.

## Character-aligned pinyin and other audio findings

[Dialogue #9](https://github.com/freeappstore-online/dialogue/issues/9) shipped
syllable-aligned pinyin above or below characters in `ad22339`, including erhua
and interjections. It provides a relevant precedent for
[LinguaListen #65](https://github.com/freeappstore-online/lingualisten/issues/65).
Retain contextual pronunciation and exact source offsets; do not pronounce each
character independently or shift later annotations when alignment fails.

[Books #33](https://github.com/freeappstore-online/books/issues/33) records
English narration QA and initial/abbreviation segmentation corrections, not a
confirmed instance of these severe bursts.
[Books #77](https://github.com/freeappstore-online/books/issues/77) found no
active Mandarin audiobook edition in Books/Libros at its audit checkpoint.
[Voice Compare #2](https://github.com/freeappstore-online/voice-compare/issues/2)
records omitted words/numbers and a too-short MeloTTS result. Those are different
failures and do not establish the cause of Rapunzel's raw-audio spikes. No new
cross-app audio scan was performed for this document.
