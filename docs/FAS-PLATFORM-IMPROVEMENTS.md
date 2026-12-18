# Platform improvements identified in LinguaListen

These are proposals, except for the delivered update control.

| Priority | Capability | Behavior to reuse |
| --- | --- | --- |
| P0 | Narration integrity | Normalize punctuation for the actual speech frontend, preserve internal apostrophes, reject unsupported words before partial speech publishes, and support contextual pronunciation. Keep canonical text independent of synthesis normalization. |
| P0 | Background audio transport and recipe | One media element, prepared continuous audio, interruption handling, MediaSession controls and per-item resume. Books, Sayback and LinguaListen have related implementations. Apps retain their own listening plans. Physical iPhone browser/PWA locking still needs verification. |
| P1 | Versioned narration annotations | Bind real word timings to source text and exact audio hash. Version annotations separately so timing corrections need no new audio version. Late annotations must preserve prepared audio; missing timings retain passage highlighting. |
| P1 | Reading/transcription controls | Per-language text/guide sizes, context-aware Mandarin pinyin and IPA for other supported languages. Load resources on demand. Preserve completed guides when a later request fails. |

**Delivered:** SDK0.22.27 and both real starter templates have the compact update
control at the top of Settings. This app has no functional-screen update banner.

Prioritize narration integrity and the background audio recipe. Native producer
fixes have actual GHA audio probes; their desktop release is blocked by missing
`ASC_API_KEY_P8_BASE64`. Source fixes do not mean the installed contributor upgraded.
