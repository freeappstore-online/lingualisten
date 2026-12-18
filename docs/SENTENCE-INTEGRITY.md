# Complete sentences and meaningful listening turns

Issue #35 removes hard word/character caps. Saved maxPassageWords and
maxPassageCharacters no longer affect reading or speech; those controls are gone.
Long sentences stay intact by default. Complete sentences are separated with the
browser sentence segmenter, keeping quotations, attributions and names together.
No comma, word-count or character-count fallback can cut a sentence.

Optional **Use semicolon pauses in long sentences** defaults off. When enabled,
soft preferred lengths can prompt a break between complete semicolon clauses.
An indivisible clause may exceed the preference. Bilingual breaks require explicit
reviewed corresponding groups; otherwise the whole canonical pair stays together.
Languages are never split independently and guessed into pairs.

Translation and audio segmentation are separate operations. Translate and review
with story context first, preserving canonical source/target arrays. Audio planning
only derives boundaries from fixed text. The runner's former isolated-clause
translation phase is disabled. Old model versions remain provenance, not newly
certified translations. Reading, speech, replay, narration, pinyin and whole-story
preparation use the same plan. No words, source IDs or credits are removed.
