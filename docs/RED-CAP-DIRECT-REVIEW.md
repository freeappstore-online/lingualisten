# Complete Little Red-Cap Mandarin replacement

#44 · 2026-12-18

Translator: GPT-6 / OpenAI assistant. Separate reviewer: root GPT-6 agent. Root independently re-read all 33 final paragraph pairs and all 54 matching groups after the four corrections below; all passed the separate model review with no unmatched text or unresolved material defects. No human verification is claimed.

## Edition and method

Exact source: Margaret Hunt’s 1884 English rendition of Brothers Grimm, Project Gutenberg 5314 chapter 26, public domain. Snapshot: `scripts/sources/classics-pg5314.html`; source SHA-256 3b6c703a28fcc2d7e85f39ae27765ba9a4ec1d6e35b73fe348429b3d8a4b53e2. Target: direct assistant modern Simplified Mandarin, CC0-1.0. The conventional Chinese family term 外婆 is used consistently; English grandmother does not establish a maternal genealogy.

All 34 true source paragraphs were translated with full-story context before mapping. Immutable initial complete paragraph draft: `RED-CAP-DIRECT-DRAFT.json`, commit 905d23e. Decorative paragraph 33 contains only seven asterisks; it is retained as prefix of the final narrative paragraph, producing 33 canonical narrative entries. The concatenated English wording and content-derived story ID are unchanged. Old 70-unit machine outputs and shared IDs remain archived in generatedMandarin.json and alignedPassages.json.

## Review corrections

- Paragraph2: change 吃了这些会有好处 to 这些东西对她的身体有好处: includes both cake and wine without treating all supplies as eaten.
- Paragraph10: 烤面包的日子→烘焙的日子: source baking-day does not specify bread.
- Paragraph21: 遮住了大半张脸→遮着她的脸: avoid adding a specific half-face measure.
- Final paragraph: 但小红帽高高兴兴地回了家，此后没有做过任何伤害别人的事: retain But and avoid suggesting prior deliberate harm through 再也.

Hand pledge rendered as a handclasp is a contextual idiomatic choice. League measurements remain里格 without an invented metric conversion. Figurative dancing sunbeams and rhetorical supper/predation dialogue retain their meaning. Both wolf episodes and their different deaths are preserved.

## Exact final version and complete coverage

Source array SHA-256: fbe112b18cc9b1ed444b224f90ca986af5b99a123515913f152909ef37039a9f

Target array SHA-256: 1dcf882be3aba9e5cdae3b171100af122152d4a183d071ce0881666474f83c4c

54 explicit complete semantic groups cover both texts exactly once; source parts rejoin with spaces and target parts concatenate exactly. Some groups contain multiple complete sentences where attribution/reordering makes a smaller pair misleading. No word/character cuts or sentence-count zipping are used. `sentence-groups-v1` becomes eligible only after the complete separate model review. Exact final source/target text and every part are in `web/src/data/directMandarin.json`, record `classic-grimm-little-red-cap-6fd57228`.

| Canonical paragraph | Matching groups | Full-context review |
| --- | --- | --- |
| 1 | 1–2 | Universal affection; grandmother especially; gift and exclusive red-cap naming. |
| 2 | 3 | Mother: cake AND wine, illness/weakness, beneficial supplies, cool departure, quiet path, falling/bottle consequence, greeting before curiosity. |
| 3 | 4 | Care promise and hand pledge. |
| 4 | 5–6 | Half league village distance, forest encounter, ignorance of wickedness and absence of fear. |
| 5 | 7 | Wolf greets named child. |
| 6 | 8 | Child polite reply. |
| 7 | 9 | Early destination question. |
| 8 | 10 | Grandmother destination. |
| 9 | 11 | Apron contents question. |
| 10 | 12 | Cake/wine, baking-day, sick grandmother strengthening. |
| 11 | 13 | Location question. |
| 12 | 14 | A good quarter league farther, three large oaks, nut trees below, assumed familiarity. |
| 13 | 15–16 | Wolf inner predation/two victims, brief accompanying walk, flowers and birds lure, school solemnity versus woodland merriment. |
| 14 | 17–18 | Sunbeams/flowers, fresh bouquet intention, early/on-time belief, leaving path, each prettier flower and deeper forest. |
| 15 | 19 | Wolf direct route and knock. |
| 16 | 20 | Identity question. |
| 17 | 21 | Wolf impersonation; third-person child bringing cake/wine and command to open. |
| 18 | 22 | Latch instruction, weakness and inability to rise. |
| 19 | 23–24 | Latch/door, silent direct devouring, clothing/cap/bed/curtains disguise. |
| 20 | 25 | Flower carrying capacity reached before remembering grandmother and resuming route. |
| 21 | 26–28 | Open-door surprise, unfamiliar unease versus usual pleasure, unanswered greeting, bed curtains, lowered cap and strange appearance. |
| 22 | 29 | Complete ears question with vocative and attribution, no orphan Oh. |
| 23 | 30 | Hearing purpose, child address and reply. |
| 24 | 31 | Complete eyes question with attribution. |
| 25 | 32 | Seeing purpose and affection. |
| 26 | 33 | Large hands question. |
| 27 | 34 | Hugging purpose. |
| 28 | 35 | Complete fearful large-mouth question, no orphan Oh. |
| 29 | 36 | Eating YOU purpose, preserving threat rather than offering food. |
| 30 | 37 | Immediate leap from bed and swallowing child. |
| 31 | 38–43 | Sated sleep/snoring; hunter mistaken old-woman inference, inspection, recognition, long pursuit, NOT shooting to save grandmother; scissors, two plus two snips, cap, girl fear/darkness, grandmother alive but breathless; fetched stones, filled wolf, attempted flight, heavy fall and death. |
| 32 | 44–45 | All three delighted; hunter takes skin; cake/wine revive grandmother; lifelong conditional path-resolution, mother prohibition. |
| 33 | 46–54 | Separator retained. Different second wolf, public-road safety counterfactual, guarded straight route, closed-door refusal, false identity, two/three rounds, roof/evening/darkness plan, grandmother understands, prior sausage cooking water/pail/stone trough filled, smell/sniff/look/neck/slip/drown, joyful harmless return. |

## Runtime and generation protection

The classics importer reconstructs only this edition’s actual source paragraphs and asserts exact joined source equality. Other source arrays remain unchanged. Narration and pinyin use the same reviewed reader plan; new recordings are queued separately, not inferred ready from registration. The scheduled translation runner skips an exact source-and-target-hash matched model-reviewed direct rendition before checking its historical machine manifest. Draft, changed-source, missing-target and altered-target cases fail that skip; no model inference is needed for the reviewed replacement.

This review establishes model-reviewed text correspondence, not native audio pronunciation quality, accepted recording completeness or physical iPhone lock-screen certification.
