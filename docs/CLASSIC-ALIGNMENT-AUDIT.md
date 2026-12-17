# Bounded English–Mandarin alignment audit

Audit date: 2026-12-17. Baseline: repository commit `bacf75d`. This is an agent inspection of tracked text, credits and code, not an independent human linguistic review. It records concrete rejection evidence and limited observations; it does not certify the catalogue. Apply the [acceptance policy](TRANSLATION-QUALITY.md) to future reviews. Tracked JSON is the evidence here; source URLs below identify the credited editions, rather than claiming a fresh external licensing review.

## Snow White: reject as a learning pair

Compared:

- `classic-grimm-shixie-snow-white`, `web/src/data/shixie.json`: 140 Chinese playback units; anonymous Classical Chinese translation, *时谐* (1915), mechanically displayed in Simplified characters. [Pinned Chinese text revision 1341071](https://zh.wikisource.org/w/index.php?title=%E6%99%82%E8%AB%A7%2F%E9%9B%AA%E9%9C%99&oldid=1341071&variant=zh-hans).
- `classic-famous-grimm-snow-white`, `web/src/data/famousFairyTales.json`: 63 English playback units; Margaret Hunt's 1884 translation in *Household Tales*, [Project Gutenberg #5314](https://www.gutenberg.org/ebooks/5314). Captured source: `scripts/sources/classics-pg5314.html`.

All unit numbers below are **one-based array positions**, not printed source pages. The differing counts reflect segmentation as well as edition differences; counts alone do not establish rejection. The text itself does:

| Evidence | English Hunt edition | Chinese historical edition | Decision |
| --- | --- | --- | --- |
| Opening: EN 1–3; ZH 6–8 | Mother wishes for a child; daughter is born; mother dies at birth; king remarries after a year. | Wish concerns her daughter growing up; daughter grows into the described appearance; mother's death and remarriage follow without the birth-death timing or one-year interval. | Development and timing do not completely correspond. |
| Forest order: EN 13–14; ZH 16–20 | Queen orders killing and a heart as proof; huntsman substitutes a boar's heart; queen eats it. | Queen orders abandonment; attendant leaves the girl expecting wild beasts to kill her. These units have no substituted heart or eating episode. | Material action, evidence and subsequent belief differ. |
| Ending: EN 63; ZH 139–140 | Queen is forced to wear heated iron shoes and dance until death. | Queen collapses in rage and fear, becomes ill and dies; prince and Snow White inherit the throne and rule for a long time. | Different cause of death and an added subsequent reign: hard rejection. |

Short diagnostic Chinese excerpts are “郁郁成病以没” (ZH 139, becoming ill and dying) and “享国甚久” (ZH 140, long reign). These cannot translate Hunt's forced fatal dance. The opening “已而女长成” (ZH 7) also should not be silently substituted for the English birth account.

Conclusion: related traditional tale, separate source editions, **no accepted aligned pair**. Both can remain individually credited reading editions. A modern Mandarin learning counterpart for Hunt must translate Hunt's exact complete text and pass review. The Chinese edition also fails the modern-spoken-Mandarin gate independently of the plot differences. No content was rewritten by this audit.

## What the 56 existing records establish

Inspection of `catalogue.json`, `publicProverbs.json`, the backlog and `texts.test.ts` finds 54 English–Chinese African Storybook/Global Storybooks records plus two standalone proverb records. All 54 story records have equal English/Chinese page-array lengths, both languages' source URLs and license fields, and named Chinese translators. Their English side totals 517 playback units. Source pages can contain several sentences. The importer pins two upstream repository revisions and filters rights markers as described in [CONTENT-SOURCES](CONTENT-SOURCES.md).

That establishes attributed source correspondence and the shape needed by current indexed playback. It does not establish that each sentence or page preserves all meanings, naturalness or narrative details. The test name's word “aligned” and backlog field `readyIds` mean available for current playback; they are not semantic review evidence. This audit did not reread all 54 works or independently revalidate every upstream license.

### Limited text comparison: A very tall man

Read all 11 EN/ZH page units of `asp-0001` in `catalogue.json`. Chinese translator: dohliam; both language credits identify CC BY 3.0 and pinned source URLs. At this inspection level, the ordered short/low objects, tall man, making longer/higher furniture/tools, purchased bicycle, meal and eventual move to the forest correspond. Unit 10 retains both sitting and eating; unit 11 retains leaving home, forest and many years.

There is a detail worth review: EN 7 uses plural door frames, while ZH 7 explicitly says “一个…门框” (one door frame). This is a quantity difference under the strict policy; the pair should receive a correction/review decision before a verified claim. The unusually tall bicycle is present in both EN 9 and ZH 9; unusual story content alone is not evidence of mistranslation. This inspection does not confer verified status, and does not generalize to the other 53 stories.

### Limited text comparison: two proverbs

Read the complete single-unit pairs in `publicProverbs.json`:

| IDs (EN / ZH) | Observation |
| --- | --- |
| 2348 / 411636 | “The early bird catches the worm.” / “早起的鸟儿有虫吃。” Preserve the conventional early-action/reward message with an idiomatic catch versus have-food distinction. Record that choice in a full acceptance review. |
| 2344 / 332923 | “Better late than never.” / “迟做总比不做好。” Preserve the late-action-versus-no-action comparison; Chinese makes the action explicit. |

Credits identify direct Tatoeba links, sentence contributors, CC BY 2.0 FR, and the FAS library's **unreviewed** status. These are promising limited correspondences, not newly completed independent human reviews or permission to mark the 56 records verified.

## Generation and remaining work

`generatedMandarin.json` contains zero works at this baseline. The existing scheduled workflow can publish complete OPUS-MT machine output without semantic review; source fingerprints, output checks and shared immutable version IDs support traceability, not translation certification. See the policy's [enforcement gap](TRANSLATION-QUALITY.md#what-the-app-enforces-today). No new Mandarin pair, generation job, playback logic or content acceptance gate was implemented by this documentation change.

The separate [source-research record on #4](https://github.com/freeappstore-online/lingualisten/issues/4#issuecomment-7805899207) reports additional candidate rejections. Those external full texts were not independently inspected in this audit, so its findings are not presented here as another completed review. Remaining work is a versioned full-unit review of candidate pairs, fixes/rechecks where needed, explicit review statuses, and a publication decision that uses those statuses; [#23](https://github.com/freeappstore-online/lingualisten/issues/23) tracks this policy/enforcement work.

## Follow-up: direction and one model-reviewed sample

For the current English classics, the chosen translation direction is exact English source edition → modern spoken Mandarin. Hunt's Snow White remains distinct from the historical Chinese retelling; no Chinese-to-English back-translation repairs their mismatch. See the [canonical-edition decision](TRANSLATION-QUALITY.md#translation-direction-and-canonical-edition).

A later origin/main observation at `1e9662c` contains five complete generated Mandarin works; the earlier zero-work count in this audit remains explicitly scoped to `bacf75d`. These are unreviewed OPUS-MT versions, not newly certified pairs. The one owner-authorized direct-assistant sample uses the different Tolstoy/Wiener Fox and Grapes edition. Its [complete three-unit model-only review](MANDARIN-SAMPLE-REVIEW.md) records the exact text and limitations. No additional translation search or generation is part of this follow-up.
