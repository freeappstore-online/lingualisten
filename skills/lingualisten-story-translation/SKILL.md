---
name: lingualisten-story-translation
description: Add or repair complete English–Mandarin classic-story learning pairs in LinguaListen by translating with paragraph context, reviewing meaning, and mapping finished text for audio.
---

# LinguaListen story translation

Resolve this skill's physical directory first: its repository source is `skills/lingualisten-story-translation/`, two levels below the repository root. Resolve the paths below from that root. If the skill was copied rather than linked, use the current LinguaListen checkout and confirm those files exist.

## Current production choice (#62)

The owner selected capable LLM assistants for new translations and sentence maps for now. Use this editorial workflow; the tested legacy OPUS runner is paused and cannot publish. Do not substitute a small local model or unreviewed automatic alignment for the separate review below. Existing benchmark results remain research evidence, not a claim that every dedicated translation model fails. Dedicated TTS is independent of the translator; only approved final text is queued for narration.

## Translate before segmenting

- Read the complete exact source story and its source/rights credit. Pin the edition and snapshot; a familiar retelling can change animals, objects, dialogue or endings.
- Read [the acceptance policy](../../docs/TRANSLATION-QUALITY.md). Use the user-authorized story scope and translation direction; the listener's selected language does not reverse editorial provenance.
- Recover true paragraphs from the source snapshot. Runtime arrays can contain imported sentence fragments and are not reliable paragraph boundaries.
- Translate complete paragraphs with full-story context into natural modern spoken Mandarin. Preserve every material fact, referent, negation, quantity, intention and outcome. Keep verse/dialogue structure where it matters.
- Freeze the complete paragraph draft before deriving listening units. Never retranslate isolated clauses to manufacture equal-sized audio pieces.

## Map and review the finished text

- Map explicit source/target spans by meaning, allowing one-to-many or many-to-one complete sentence groups. Do not zip sentence arrays or infer correspondence from punctuation/counts.
- Cover the complete source and target exactly once, in a meaningful order, without lost, repeated or unexplained unmatched content. Preserve the finished wording; audio segmentation does not rewrite translations.
- Keep sentences intact by default. Optional semicolon pauses may use reviewed matching complete clauses; word/character preferences never license arbitrary cuts. When a smaller map fails, retain a larger complete matching group or request review.
- Have a separate reviewer compare every group in full-story context against the policy. Model review must be labelled model review, never human verification. Record corrections and re-review changed groups before acceptance.
- Retain source/target hashes, the map, rights/provenance, reviewer identity/method and decision. See [a complete paragraph-first review](../../docs/PARAGRAPH-MANDARIN-REVIEW.md) for the existing format.

## Integrate and deliver

- Inspect the current schema and guards in [directMandarin.ts](../../web/src/data/directMandarin.ts), [alignedPassages.ts](../../web/src/data/alignedPassages.ts) and [pairedPassages.ts](../../web/src/reading/pairedPassages.ts); use [directMandarin.json](../../web/src/data/directMandarin.json) for records. Only separately reviewed complete sentence maps opt into `sentence-groups-v1`.
- Preserve canonical source arrays, stable IDs and immutable old model versions. If importer-created fragments require a source-unit repair, retain all wording and coordinate importer regeneration, edition hashes and translation-runner manifests; do not silently invalidate existing reviews.
- Check both learning directions, exact source matching, complete mapping reconstruction and resistance to stale source/model overlays. Successful hashes or tests do not establish meaning.
- Regenerate pinyin with `pnpm --dir web generate:pinyin`; rebuild backlog metadata when coverage changes. Narration registration must use the reader's actual planned units.
- Follow repository delivery rules for checks, integration, push and release. Verify Chinese–English library discovery and direct reader routes in the resulting deployment, including restrictive saved-filter recovery.
- Report text review separately from audio readiness. Queued recordings are not ready recordings; browser speech and synthetic hidden-tab tests do not certify physical iPhone lock-screen playback.
