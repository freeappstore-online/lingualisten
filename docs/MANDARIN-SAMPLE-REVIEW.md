# One direct-assistant Mandarin sample: model-only review

Review date: 2026-12-17. Scope: the owner's one authorized direct-assistant sample; other translations remain with the existing platform workflow. This is a complete text comparison by Codex agent `/root/alignment_quality_docs`, separate from the translating agent `/root/free_bilingual_classics`. Both are model agents, not human reviewers. **No human review, verified learning-pair claim, speech-quality certification or new source search is asserted.**

## Exact source and proposed target

Work ID: `classic-russian-tolstoy-en-fc5442dc`, **The Fox And The Grapes**, Leo Tolstoy, Leo Wiener's 1904 English translation, *Fables for Children and Moral Tales*, [Project Gutenberg #38025](https://www.gutenberg.org/ebooks/38025). The tracked credit identifies public domain in the USA; the source snapshot is `scripts/sources/tolstoy-pg38025.html.snapshot`. The canonical source for this pair is its English array in `web/src/data/russianClassics.json`, not the separately imported Russian edition or the Townsend fable. This source array is unchanged between `bacf75d` and the sample agent's `1e9662c` base. The source has 3 units / 39 whitespace-delimited English words.

The target below is the translating agent's final proposal received for review. Proposed provenance file: `scripts/sources/assistant-sample-fox-grapes.json`; generation attribution: GPT-6 / OpenAI assistant, direct sample; declared output license: CC0 1.0; `humanReviewed: false`; no FAS shared version IDs. This document records review evidence for these exact strings; integration of the sample is a separate implementation change.

**Unit 1**

EN: A Fox saw some ripe bunches of grapes hanging high, and tried to get at them, in order to eat them.

ZH: 一只狐狸看见几串成熟的葡萄高高地挂着，便试着去够，想把它们吃掉。

**Unit 2**

EN: She tried hard, but could not get them. To drown her annoyance she said:

ZH: 她费了很大的劲，却还是够不着。为了排解心中的懊恼，她说道：

**Unit 3**

EN: "They are still sour."

ZH: “葡萄还酸着呢。”

Array identity: SHA-256 of UTF-8 `JSON.stringify(array)` (compact JSON, no terminal newline):

- English: `a6af4bb04099625324faa0105f7c95c0b6267ddb00fca4390e1bfaa7993b3ca1`
- Mandarin: `2c221e53e383b7a1794a2106d353f16d1c7c773880f9fd0139d2a26c9de6cf39`

## Complete unit findings

| Unit | Facts and semantic coverage | Mandarin and alignment |
| --- | --- | --- |
| 1 | Fox, multiple ripe grape bunches, hanging high, attempted reaching and intention to eat are all retained. No hunger, colour, jumping or successful eating is added. | 成熟 preserves ripe; 几串 preserves plural bunches. One English unit corresponds to one complete Chinese unit. The wording is natural modern Mandarin. |
| 2 | Hard effort, failure to obtain the grapes, annoyance and speaking to relieve that annoyance remain. | 够不着 expresses inability to reach the grapes from unit 1; 排解心中的懊恼 preserves the motive. 她 retains the English narrator's female/personified fox reference. Animal 它 would also be a grammatical convention, but this version retains the explicit source pronoun. Both source sentences stay together before the quote. |
| 3 | The quoted claim that the grapes are still sour is retained as the fox's speech. | 葡萄 makes the referent of “They” explicit; 还…呢 preserves the still-sour assertion in natural dialogue. The translation does not replace this rationalization with an objective narrator correction. |

All three units were compared in narrative order, including the ending. No material omission, unsupported addition, negation reversal, changed quantity, cause or outcome was identified in this model inspection. There are no unresolved text placeholders or empty units in the proposed target. Chinese quotation marks and punctuation are suitable text boundaries; rendered audio was not listened to and pronunciation has not been certified.

Decision: **semantically reviewed by a separate model agent for this exact three-unit proposal; not independently human-reviewed and not verified under the policy**. This is bounded model evidence, not a numeric similarity certificate or catalogue-wide review. Source attribution and the declared CC0 output provenance are recorded separately from semantic findings; this review does not purport to perform a new legal determination of every jurisdiction's public-domain status.

Any changed source, target wording or grouping requires a new version/hash and review of the affected units and context. Retain `humanReviewed: false` and the direct-assistant attribution in the sample implementation. No policy enforcement gate or FAS publication was implemented by this review document. See [TRANSLATION-QUALITY](TRANSLATION-QUALITY.md).

## Matching smaller parts (2026-12-18)

The existing sample is resegmented in `alignedPassages.json` without changing any English or Mandarin text, sample license, source edition or attribution. Original unit 1 has three explicit matched clauses: seeing the high ripe grapes, trying to reach them, and the purpose of eating them. Original unit 2 has two: hard effort/failure, then speaking to relieve annoyance. Original unit 3 remains the unchanged quoted rationalization. Each full source reconstructs with spaces between clauses; each full Mandarin target reconstructs by direct concatenation. Source-array and target-array hashes above remain unchanged.

Boundary review by the same separate model reviewer (`alignment_quality_docs`): accepted for these exact existing texts. The reach attempt and its purpose retain their relationship through their order; the second unit's annoyance and speech still introduce the following quote. No material meaning is lost or added by the boundaries. These are six atomic matching meaning units across the three original passages, with pronouns interpreted in that narrative context. This is resegmentation of the one authorized sample, not a new translation, independent human review or audio certification.

At **13 words / 100 characters**, the shared planner produces **five** displayed pairs: it can safely join the six-word reach attempt and five-word purpose clause into one eleven-word pair. At **10 words / 100 characters**, all **six** matching units remain separate. Both learning directions use the same boundaries. The requested cap is enforced on both languages; limits below an indivisible pair's size can still block that passage rather than invent smaller equivalences.
