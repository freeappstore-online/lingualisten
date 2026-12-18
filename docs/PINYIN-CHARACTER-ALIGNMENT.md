# Character-aligned pinyin (#65)

The Mandarin learning text displays one contextual pinyin syllable immediately
under its Chinese character. Each character/annotation pair is an indivisible
inline grid, allowing passages to wrap between pairs without separating Hanzi
from pinyin. Explicit rows avoid relying on varying iPhone ruby-position support.
Transcription sizing remains independent of Chinese text sizing.

Pronunciation still comes from the existing whole-passage pinyin generation,
including its contextual polyphones and phrase overrides. The alignment layer
walks Unicode source characters and matches literal punctuation and mixed-script
text as well as syllables. It retains UTF-16 source offsets for playback
highlighting. It does not pronounce individual Hanzi independently. An incomplete
or mismatched transcript falls back to unannotated source text rather than
silently shifting annotations. No story text, recording keys or audio changes.

The reported Rapunzel phrase `吃得津津有味` has a narrow phrase override for
neutral `de` under the complement particle `得`. This leaves lexical `dé` in
`万不得已` and `得到` unchanged. Only that bundled transcript line changes;
the correction affects displayed pinyin, not generated narration.

Punctuation and non-Chinese characters have no pinyin annotation. Known-language
Chinese remains unannotated; Mandarin learning text respects the pinyin toggle.
Other learning languages retain their optional IPA blocks. Annotation spans are
hidden from accessibility speech so passage buttons retain their complete source
text accessible labels without duplicate phonetic speech.

Coverage includes alignment of every bundled passage, contextual polyphones,
mixed script and supplementary Unicode offsets, malformed transcripts,
source-offset highlighting, settings/remount persistence, independent font sizes
and learning/known-language swaps. Public mobile visual acceptance is performed
after the normal deployment; DOM tests alone do not establish its appearance.
