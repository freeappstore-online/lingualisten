# Paragraph translation assessment

Issue [#37](https://github.com/freeappstore-online/lingualisten/issues/37), 2026-12-18. Reviewer: root GPT-6 agent, separately from the direct translator and local execution agent. This is a critical model review, not independent human verification or a statistical evaluation of every translation model/LLM.

## Design

The three exact Townsend stories are *The Crow and the Pitcher*, *The Dog and the Shadow*, and *The Wolf And The Lamb*. Their source snapshot is retained in `scripts/sources/aesop-pg21.txt`. They exercise ambiguous vocabulary, quantities, causal endings, dialogue speakers, negation and idioms. Four actual source paragraphs are supplied: Crow narrative and moral separately, Dog as one paragraph, Wolf as one paragraph. Existing catalogue arrays are sentence units and must not be confused with original paragraphs.

Direct assistant paragraph drafts were frozen before local outputs were available in `PARAGRAPH-DIRECT-CANDIDATES.json`. The final direct texts received two small corrections after separate review; both the blind drafts and the corrections are retained in `PARAGRAPH-MANDARIN-REVIEW.md`. Local raw outputs remain unchanged in `paragraph-benchmark/`. Failed local outputs are research artifacts, not accepted catalogue translations.

Translation and alignment are evaluated separately. Sentence spans preserve the frozen output; correspondence may be one-to-many or many-to-one. Matching sentence counts or complete offset coverage cannot establish semantic correctness. A source sentence can map to two complete Mandarin sentences as one listening group; the Dog opening demonstrates this. A dialogue interjection and its explanation stay together in Wolf.

## Direct assistant result

All 17 final groups pass this separate model review after corrections to Crow's maximum stone quantity and Wolf's lamb being astray. Full texts, exact hashes, every group and rationale are recorded in `PARAGRAPH-MANDARIN-REVIEW.md`. The direct translator used full-story context, translated paragraphs first, then mapped the completed translation. No sentencewise retranslation was used to manufacture matching units.

Crow retains dying thirst, hope/delight, disappointment, inaccessible water, failed attempts, stones moved one at a time with the beak, survival and the necessity/invention moral. Dog retains the bridge/stream, reflection mistaken for another dog, double-sized apparent meat, release, attack and both distinct loss explanations. Wolf retains the justification-seeking intention, all accusations and denials with their speakers, milk as food/drink, killing despite the refutations, supper and the tyranny moral.

## Pinned OPUS-MT result

Reject all three complete stories under the app's semantic acceptance policy. Whole paragraphs do not repair this model's errors. Inputs were only 111, 10, 103 and 210 tokens, below its 512-token window; every output reached EOS. These failures cannot be attributed to sentencewise input or truncation.

- Crow: `pitcher` becomes `投手` (baseball pitcher), and later `投手间`; `CROW` remains untranslated. The output loses grief and uses malformed `渴气而灭亡`. The moral's `危急` narrows necessity to emergency. The vessel mistranslation alone is material.
- Dog: the output invents using meat to treat water as another dog and doubling the dog's own meat. Its ending says `因为水是影子` and `因为水是水`, losing both actual causal explanations: the desired piece was a reflection, and the stream carried away the real meat.
- Wolf: one wolf becomes `狼群`/`狼队`; contemptuous `Sirrah` becomes `长官`. `狼群说:我还没有尝过草` assigns the lamb's denial to the wolf. `牛奶` adds a cow. `我一定吃不饱` reverses the refusal to remain supperless, followed by an invented `你必定不吃`.

The four-beam Dog diagnostic produced byte-identical faulty output. A separate typographic-case diagnostic removed the capitalized animal emphasis while retaining the original input separately: animal names improved, but Crow still acquired a `投水者`, Dog still ended with `因为水是水`, and Wolf acquired `狼人` and corrupted milk facts. These changes do not rescue this configuration.

This supports rejecting the current pinned, quantized OPUS configuration for automatic publication of these stories. It does not prove that every dedicated translation model, decoding strategy or newer model will fail.

## Local LLM results and mapping experiment

The installed Llama 3.2 3.2B Q4_K_M model does not list Chinese among its officially supported languages; its result must not stand for every local LLM. Its Crow narrative leaves `crow`, `pitchers` and `everything` untranslated, and `渴死的` makes the living, dying bird already dead. The moral is understandable but cannot rescue the whole work. Dog preserves more of the causal ending, but `带有自己肉块大小的两倍` lacks a clear noun for the apparent meat, and `比自己大得多的肉块` has an unclear comparator rather than explicitly comparing the two meat pieces. Wolf leaves `wolf` twice and `down` untranslated, and changes the lamb astray from its fold to a sheep lost within the flock. None of the three complete works passes for automatic learning use.

Qwen 2.5 1.5B's Crow is substantially more fluent, but `水位升到了他的喉咙处` invents a precise throat-level water height instead of merely making the water reachable. Grief/delight and the maximum stone quantity also weaken. Dog's `看见水中的影子和另一只狗的影子一样大` invents two shadows and an equal-size comparison instead of mistaken identity; `从他那里抢走更大的一块肉` asserts a successful seizure instead of an attempt/purpose. Wolf is substantially closer to the plot than the other local models, but `解释为什么狼吃掉他的权利` is malformed and makes rights the apparent object of eating instead of justifying a right to eat the lamb. Explicit wolf speaker labels disappear, and tyranny becomes the more neutral rule/regime (`统治`). These are promising drafts compared with OPUS, but all three still need revision. Chinese support is useful context, not a guarantee of accuracy.

All four primary paragraph requests completed for each local model; the slow buffered requests were not timeouts. Wall times were observed under concurrent CPU workloads and must not be presented as controlled model-speed comparisons. For example, Llama's Crow narrative took about 133 seconds, its Dog took about 786 seconds, Qwen 1.5B's Crow narrative about 744 seconds and its Dog about 93 seconds. Raw server prompt/evaluation durations are retained; these varying conditions do not support a clean speed ranking.

### Larger Chinese-capable LLM follow-up

Qwen 2.5 7.6B Q4_K_M translated the complete Dog paragraph in about 142 seconds with a normal stop, producing 96 output tokens. It received one copy of the source paragraph because that paragraph is also the complete story. The exact prompt, digest and raw result are retained in `paragraph-benchmark/qwen7-dog-raw.json`; this resource-bounded follow-up used a shorter prompt than the primary duplicated-context requests, so its time is not a controlled speed comparison.

This is substantially better than the smaller local outputs. Bridge/stream, held meat, mistaken dog identity, exactly doubled apparent meat, dropping its own piece, fierce attack with the purpose of obtaining the larger one, and both separate loss explanations are preserved. The final two explanations are reordered, which is legitimate: the complete group still contains both matching facts.

The wording `手中的那块肉` needs correction for precise learning use because the earlier sentence places the meat in the mouth. In Mandarin `手中` can figuratively mean something already possessed, so this is a wording/clarity issue rather than proof of an invented hand action; prefer `自己的那块肉`. The opening could also explicitly say `自己的倒影` rather than leaving ownership implicit. The raw model output stays unchanged in the evidence. As with the two corrections to the direct drafts, review and a small edit are part of making this candidate suitable for learning.

This is a promising local draft, not a human-verified translation or permission to publish its future outputs unattended. Only one story was tested with this larger model; it has not passed the complete three-story batch.

## Posthoc alignment is a separate test

Deterministic sentence spans reconstruct every source/target character, but do not establish meaning. OPUS produced Crow 4→4, Dog 3→3 and Wolf 10→10 sentence counts while corrupting material facts. The separately reviewed attempted map in `paragraph-benchmark/opus-reviewed-mapping.json` shows why zipping is wrong even at equal counts: Wolf source sentence 4 corresponds to target 4+5, while source 7+8 corresponds to target 8. These are attempted correspondences in rejected text, not usable learning groups.

The local Qwen 1.5B aligner was explicitly given frozen sentence IDs/text, forbidden to rewrite them, allowed many-to-many groups, and required to list every ID exactly once or mark it unmatched. On the bad OPUS Dog output it returned source 0→target 1 and source 2→target 1. Target 1 was duplicated, source 1 and targets 0/2 were omitted, and `semanticProblems` was empty. Valid JSON did not mean valid coverage or semantic assessment.

A positive control used the final separately reviewed direct Dog translation: three source sentences, four target sentences, with expected groups 0→0+1, 1→2, 2→3. Qwen 1.5B returned source 0→target 2 and source 1→target 3, omitting the rest. Both coverage checks failed here too. The exact inputs and raw replies are retained; no missing IDs or mappings were silently repaired.

The larger Qwen 7B model also completed the same positive control, after about 632 seconds, but returned source 0+1→target 0+1, source 2→target 3 and target 2 unmatched. Source 1 is the attack; targets 0+1 describe only the setup. Target 2 faithfully translates that attack and should match source 1. The model therefore puts a source action in a group without its translation and leaves the correct counterpart unmatched. It also reports no semantic problems.

Every ID is accounted for exactly once when unmatched IDs are included, so the artifact's two `ExactlyOnceCoverage` accounting flags are true. This is not complete matched coverage, and the expected grouping check is false. An acceptable map must also have no unexplained unmatched content and must preserve each group's meaning. Root independently compared this reply against all seven source/target sentences and rejects it. `alignment-positive-qwen7-raw.json` retains the unchanged response.

Neither tested automatic aligner is ready to produce trusted learning groups unattended. The already reviewed direct maps used by the live stories remain explicit model-reviewed editorial records, not outputs accepted from these failed aligners. The user’s proposed separation is still correct: preserve the contextual translation, derive spans afterwards, validate correspondence, and use complete reviewed groups for audio. A failed small-unit map is a reason to retain a larger complete matching group or request review, never to crop the source or rewrite the translation to force equal counts.

## Practical decision

| Method actually tested | Outcome on this sample |
| --- | --- |
| Direct assistant paragraphs, then separate model review | Three complete final stories accepted as model-reviewed test candidates after two small corrections. |
| Pinned OPUS-MT, complete paragraphs | All three fail; beam and capitalization diagnostics do not rescue it. |
| Local Llama 3.2 3B, complete paragraphs with story context | All three need correction; Mandarin is outside its stated supported languages. |
| Local Qwen 2.5 1.5B, same primary inputs | More fluent, but all three need correction for facts, reference or wording. |
| Local Qwen 2.5 7B, complete short Dog story | Much closer; one recommended wording correction, one story only. |

The current OPUS configuration is unsuitable as an unattended producer of learning pairs. A Chinese-capable LLM is the more promising tested translation route, but automatic alignment remains unresolved: both the small and larger tested aligners failed. Keep complete paragraph input, separate posthoc alignment, strict structural validation and independent semantic review. This experiment does not establish that an LLM is mathematically necessary: a stronger dedicated translation model plus a separate aligner might work, but that alternative has not been demonstrated here. A translation model's output alone also does not supply a trustworthy meaning map.

The live three-story addition uses the reviewed direct paragraphs and maps. This benchmark does not silently convert the optional desktop/CLI task queue or the scheduled automatic publication runner into a context-aware, semantically gated system; those workflows must be changed and tested explicitly before claiming that capability.
