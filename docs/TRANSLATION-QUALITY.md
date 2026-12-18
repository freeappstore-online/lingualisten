# English–Mandarin learning-pair acceptance policy

This is the editorial acceptance policy requested in [issue #23](https://github.com/freeappstore-online/lingualisten/issues/23), dated 2026-12-17. It defines when a pair may be described as **semantically reviewed** or **verified**. It does not certify the existing catalogue or implement a platform-wide review gate. See the [bounded catalogue audit](CLASSIC-ALIGNMENT-AUDIT.md) and [current generation workflow](mandarin-generation.md).

## Current production choice — 18 December 2026 (#62)

The owner selected capable LLM assistants for new story translations and meaning maps for now. Read the full exact edition, translate complete paragraphs with story context, freeze the paragraph draft, derive explicit complete-sentence groups, and have a separate reviewer check the entire text and every mapping. Correct and re-review any defect before publishing. Retain the frozen draft, source/target hashes, mappings and the identified review decision. Label accepted results **model-reviewed**, not human-verified.

The tested OPUS configuration and small local aligners did not meet this standard; [the benchmark](PARAGRAPH-TRANSLATION-ASSESSMENT.md) records their actual failures. The legacy scheduled publication route is disabled, and its CLI rejects non-inspection execution. Existing immutable versions and benchmark artifacts remain provenance; this decision does not retroactively certify or replace them. A future automated producer needs its own demonstrated translation and mapping quality before resuming publication.

Dedicated text-to-speech runs separately after final text is published. Queue the reader's exact reviewed listening units; generation registration is not audio readiness or physical iPhone playback verification. See [the production workflow](mandarin-generation.md) and [translation skill](../skills/lingualisten-story-translation/SKILL.md).

## What must match

A listener must be able to learn the meaning of the corresponding English playback unit from the Mandarin unit, in either learning direction. Sharing a title, plot, author, page count or sentence count is insufficient. Translate the exact selected English edition, including its narrator's facts and ending; another translation of the same traditional tale can be a separate edition without being its learning counterpart.

“About 75% meaning/words” expresses a useful demand for substantial correspondence, but is not an acceptance formula. English words and Chinese characters/tokens do not have a one-to-one relationship. A unit can share nearly all its vocabulary while reversing a negation; a natural idiom can preserve meaning with different words. There is no numeric industry standard being adopted here. Any future similarity score or 75% threshold must be labelled a local search/triage heuristic with its method and limitations recorded. It cannot certify a translation or waive the checks below.

## Translation direction and canonical edition

For English–Mandarin learning pairs based on the current English catalogue, fix the **exact English edition as the source**, then translate it into modern spoken Mandarin. For Snow White this means Hunt's 1884 English text → modern Mandarin; Grimm's original language is German, so Hunt is the chosen intermediary edition, not the original-language text. Do not translate the historical Chinese edition back into English and label the result as Hunt, or mix the Chinese ending into a Hunt-based translation.

For a Chinese-authored work selected from its Chinese source edition, the direction can instead be Chinese → English. Record that choice before translation, preserve that edition's meaning and identify both source and target. A listener's choice of learning language does not reverse editorial provenance: either playback direction uses the same reviewed pair. A new canonical edition or deliberate adaptation needs its own identity and review.

The initial owner authorization covered [one sample](MANDARIN-SAMPLE-REVIEW.md). On 2026-12-18, the owner expanded it in [#28](https://github.com/freeappstore-online/lingualisten/issues/28) to three complete Townsend fables: Lion and Mouse, Fox and Grapes, and North Wind and Sun. Their [separate model review](DIRECT-MANDARIN-FABLES-REVIEW.md) records exact versions and limitations. The owner then extended the same issue to the complete Town Mouse and Country Mouse; its [separate review](TOWN-MOUSE-MANDARIN-REVIEW.md) covers all 11 passages. On 2026-12-18, the owner further authorized three additional short classics plus a paragraph-first local-model comparison in [#37](https://github.com/freeappstore-online/lingualisten/issues/37): Crow and Pitcher, Dog and Shadow, and Wolf and Lamb. Their [complete model review](PARAGRAPH-MANDARIN-REVIEW.md) and immutable blind drafts distinguish paragraph translation from posthoc sentence mapping. A further owner request in #28 authorized Ants and Grasshopper, Fox and Crow, and Hen and Golden Eggs; their complete paragraph-first review is in [the additional review](MORE-DIRECT-FABLES-REVIEW.md). These bounded batches do not authorize wholesale replacement of the remaining catalogue. Human verification remains a separate requirement.

## Hard rejection gates

Every gate must pass for the complete work. Stop acceptance and record the affected units if any fails:

1. **Identifiable source and usable rights.** Pin the English edition, translator, exact source revision/snapshot, language text and hashes. Identify the Chinese translator or generation model, version, source URL and independently applicable reuse terms. Preserve attribution and license notices for each language. Free access, a recording's license or a general platform license alone does not establish the text's reuse rights. Rights and meaning are separate checks.
2. **Same material meaning.** Preserve actors and referents, objects, actions, intentions, negation, modality, quantities, time/order, causes and outcomes. A horse becoming a donkey, an accident becoming an intention, “did not” becoming “did”, or a different death/ending fails even when the rest agrees.
3. **Complete coverage.** Account for every source passage, including dialogue, verse and the ending. No material omissions, unsupported additions, repeated filler or invented explanations. Evaluate meaning in both directions: target-only facts also need justification. Do not silently abridge or repair an edition. A known deliberate adaptation belongs under a separate retelling label.
4. **Usable alignment.** Record explicit source-to-target groups in order, with no lost, duplicated or wrongly paired content. One sentence can map to several sentences, or several to one, if the whole playback group preserves their meaning. Split/merge differences alone do not fail. Equal array lengths do not prove this mapping. Until the app supports explicit mappings, construct corresponding complete playback groups in both arrays; never pair mismatched groups by index.
5. **Modern spoken Mandarin.** Target text must be understandable, grammatical, natural Mandarin for listening, in the declared script. Historical Classical Chinese is a separate reading edition; changing Traditional characters to Simplified does not modernize the language. Preserve names consistently and disambiguate pronouns in context without adding facts.
6. **Text integrity.** Reject unresolved placeholders, missing-character boxes, truncation, corrupted Unicode, markup, empty units, missing output or source drift. Check punctuation and speech boundaries, normalization and complete source hashes. These are integrity checks, not semantic evidence.

Minor wording, word order, articles, aspect choices consistent with context, or idiomatic phrasing may differ. They cannot excuse changing a material fact. For example, the proverb “The early bird catches the worm” / “早起的鸟儿有虫吃” preserves its conventional message despite a literal catch/have-to-eat difference; this should be recorded as an idiomatic equivalence. Replacing it with a different moral or changing “early” to “late” would fail.

## Practical review checklist and rubric

For each playback group, read the source and target in full and in neighbouring context. Mark each dimension **pass**, **minor style issue**, **material defect**, or **unresolved**, with unit IDs and evidence:

| Dimension | Reviewer questions |
| --- | --- |
| Facts and reference | Same people/animals, pronoun referents, objects and places? |
| Predicate and logic | Same actions, intentions, negation, modality and certainty? |
| Detail and sequence | Same numbers, comparisons, time, causes and result? |
| Coverage | Every meaning-bearing proposition retained? Any unsupported addition? |
| Mandarin listening quality | Natural modern spoken phrasing, consistent names and clear sentence boundaries? |
| Alignment | Does the complete group correspond in both directions, including dialogue speakers? |

Accept only when all groups have strong meaning coverage, every material proposition is preserved, and no material defect or unresolved item remains. Style issues may remain only with a written rationale that listening and meaning are unaffected. An average score cannot hide a failed group or ending. Review the whole work; sampling can identify rejection reasons but cannot establish acceptance. Listen to representative rendered speech separately to check pronunciation and boundary problems; good audio cannot prove translation correctness.

## Evidence and statuses

Keep a versioned review record beside the content (or a linked durable issue/artifact) containing work ID, both editions and source revisions, exact source/target hashes or immutable version IDs, unit/group map, rights/attribution evidence, date, reviewer identity and whether the reviewer is a person or model, coverage, rubric findings, fixes, remaining concerns and final decision. Do not invent a human reviewer or promote a model self-check into independent human review. State the actual method and its limits.

| Status | Evidence and permitted claim |
| --- | --- |
| Draft / unreviewed | Generated or imported candidate; meaning has not passed a complete recorded review. No verified claim. |
| Source-attributed | Identified credited edition and source correspondence, with integrity/rights evidence; does not imply semantic review. Can coexist with unreviewed. |
| Semantically reviewed | Complete exact-version comparison and recorded rubric decision; name the review method. If model-only, explicitly say so. |
| Verified learning pair | All gates pass, the complete semantic review is independently checked by an identified competent bilingual human, and the versioned acceptance record is linked. This is a policy requirement, not a claim that such review has happened. |
| Retelling / alternate edition | Different or adapted content; retain its own credits. Do not present it as the selected edition's aligned translation. |
| Rejected / needs correction | Failed or unresolved gates; record why and keep it out of accepted-pair claims until corrected and reviewed. |

A source change, translation correction, segmentation change or new shared version invalidates the affected review evidence. Recheck affected groups and their context, verify complete coverage and regenerate hashes; broader source/edition changes require a full review. Preserve the old decision and correction history. A user report opens a correction/review item, not an automatic replacement or proof of quality.

## Historical enforcement baseline (before #62)

At audit baseline `bacf75d`, the story importer preserves source pages and excludes translations with unequal page counts. `buildBilingualText` in `web/src/data/texts.ts` pairs equal-length arrays by index. Neither checks meaning. The 56 existing English–Chinese records have source correspondence, not a completed catalogue-wide semantic certification.

`applyGeneratedMandarin` checks the exact English passage array, complete nonempty Chinese output, matching version counts and a run URL. The generation runner additionally records provenance and performs model/input/output integrity checks. As [documented](mandarin-generation.md), it publishes machine translations **without required human review** and attaches complete arrays for playback. At this baseline the generated overlay contains zero works. Completeness, Han characters, output shape, model approval, hashes and successful tests do not establish meaning or natural Mandarin.

The gap between this acceptance policy and automatic unreviewed publication remains tracked in [#23](https://github.com/freeappstore-online/lingualisten/issues/23), with generation in [#4](https://github.com/freeappstore-online/lingualisten/issues/4). Enforcement would need versioned review records/statuses and a publication/label decision tied to those records. This documentation does not add that mechanism, block jobs or retroactively mark any pair verified.

### Later inventory observation

At origin/main `1e9662c` on 2026-12-17, the generated overlay contains five complete priority works, published by `123dc42` and integrated by `e29d36a`. The zero-work observation above describes `bacf75d`, not the later deployed inventory. This count change supplies no semantic-review evidence and does not close the documented enforcement gap. The direct-assistant sample is a distinct source edition from the generated Townsend Fox and Grapes.

### Complete Red-Cap repair (#44)

The owner’s request for usable Chinese–English tests and complete iPhone story playback exposed corrupted Red-Cap machine text, including two unvoiced punctuation-only outputs. The [complete contextual replacement](RED-CAP-DIRECT-REVIEW.md) covers Hunt’s exact entire story and both endings. Source wording is retained while imported fragments are regrouped into 33 narrative paragraphs, with 54 separately model-reviewed semantic audio groups. Old machine versions remain archived; the scheduled runner skips only an exact hash-matched reviewed direct rendition. No human verification or ready-audio claim follows from the text review.
