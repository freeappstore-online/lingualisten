# Narration repair and measured highlighting

Missing words existed in raw native recordings before browser playback or speed
processing. Four producer defects were independently reproduced:

- Missing dictionary forms such as curtains and devoured.
- Opening quotes attached to words, causing To and Good to disappear.
- Em dashes causing mouthful/she and here/why to disappear.
- A stressed-letter pronunciation for article a making one short article vanish.

Platform source now supplements its dictionary, rejects unsupported English words,
normalizes synthesis punctuation independently of canonical text, and uses a scoped
unstressed article rule in unambiguous contexts. Mandarin has a scoped 够不着 repair.
Canonical texts and keys stay unchanged. The legacy contributor remains disabled
until its native client can be upgraded.

Actual GHA WAVs were checked with independent Whisper ASR and source-reference MMS
acoustic alignment. Quote/dash/article A/B controls establish specific omissions
and restoration. All54 Red-Cap units have measured timing candidates; weak scores
were compared with ASR. Repaired dash words score above.94; the repaired article
improves from nearzero to.998. This is machine evidence, not human certification.

The16 paired sample works contain164 default narration units per language. Repair
sources are recorded per artifact: platform runs50259969402(curated corpus),
50259526521(Red-Cap),50261744252(nine English repairs),50262454756(exact article
control WAV), and50262043570(three full Mandarin repairs). Each AAC is checked against
its WAV hash, decoded for finite samples, and correlated against source timing before
attaching measured words. Equal-duration word guesses are never used.

Desktop publication is blocked by missing ASC_API_KEY_P8_BASE64. Accepted GHA
recordings repair the web sample without upgrading the installed desktop app.
Physical iPhone locked-screen browser/PWA playback remains a separate device check.

Final public audit: all328 expected clip identities are accepted; all164 English
replacement hashes and51 newly published/repaired Mandarin hashes match prepared
outputs. Public metadata for63 timed recordings was independently fetched and
validated against exact source ranges and durations (1,677 measured spans).
