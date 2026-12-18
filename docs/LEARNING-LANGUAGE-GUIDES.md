# Learning-language guides (#59)

Pronunciation guides are generated and displayed only for the learning side. The
known language always remains plain text, including explicit source-reading routes
that temporarily put the saved known language first. Private local translations
use their own known-language setting.

Show pinyin retains the saved showPinyin preference for Mandarin. Show IPA is a
separate opt-in, off by default. Switching languages does not implicitly enable
IPA. Both preferences remain available in Settings; no reader instructions were
added. Text sizes remain independent for both languages; only the learning
language offers a transcription-size control. Existing per-language guide sizes
remain stored and become available when that language is learned later.

Integration tests exercise both language directions, explicit IPA opt-in, live
language swaps, source-reading overrides and Settings size-control persistence.
