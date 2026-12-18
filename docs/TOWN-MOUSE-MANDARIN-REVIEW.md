# Town Mouse and Country Mouse: separate model review

Review date: 2026-12-18. Follow-up to [issue #28](https://github.com/freeappstore-online/lingualisten/issues/28). Translator: GPT-6 / OpenAI assistant, agent `/root`. Reviewer: separate GPT-6 model agent `/root/direct_fables_review`. This is **complete model-only semantic review**, not independent bilingual human verification, guaranteed accuracy or audio certification. No rendered narration was listened to during this review.

This record applies only to the fourth direct-assistant fable. The three earlier fables and [their review record](DIRECT-MANDARIN-FABLES-REVIEW.md) are unchanged. Little Red-Cap remains outside this addition.

## Exact editions and method

Work ID: `aesop-the-town-mouse-and-the-country-mouse-ca5f1d0f`, **The Town Mouse and the Country Mouse**. Canonical source: Aesop, George Fyler Townsend English translation, [Project Gutenberg #21](https://www.gutenberg.org/ebooks/21). Snapshot `scripts/sources/aesop-pg21.txt` has SHA-256 `48f2d310226e175250988747ba4c81ff832a218b83c141b38c6dc047a25c1958`; `aesop-provenance.json` credits Townsend and David Widger's digitization. The exact source array matches `aesop.json` and the original source array in `generatedMandarin.json`; it is not another edition or a replacement English retelling.

The existing catalogue identifies the English source as public domain. Mandarin is separately assistant-attributed with declared CC0 1.0 output terms, `humanReviewed: false`, and no asserted FAS shared-version ID. Rights/source evidence is separate from linguistic review; no new jurisdiction-wide legal determination was performed.

All **11 complete passage pairs, 283 whitespace-delimited English words**, were read in narrative order, including continuing quotation across passages 2–3 and 9–11. All **13 explicit matching groups** in `web/src/data/directMandarin.json` were then compared proposition by proposition in both directions and neighbouring context. The rubric covered facts/referents, predicates/logic/modality, quantities/details/sequence, coverage, natural modern Mandarin and semantic alignment. Every dimension passes for the final strings and groups; no material defect or unresolved item was identified. This is a bounded reviewer finding, not a measured accuracy percentage.

Separate integrity checks confirmed full array identities, raw per-passage hashes, exact English reconstruction by space-joining groups, exact Mandarin reconstruction by concatenation, entry/array agreement and nonempty output. Every atomic group fits 35 English words and 200 characters on each side. Smaller custom caps may still be below an indivisible group. Structural fit does not establish meaning.

## Review change and idiomatic choices

The reviewer suggested replacing draft `光秃秃的田地` with `光秃秃的耕地` in passages 2 and 11 to retain plowlands' cultivated-land sense more explicitly. The translator approved both changes; full target and affected passage hashes were regenerated before acceptance. No other wording change was requested.

Deliberate context-sensitive choices are accepted: horn of plenty → 应有尽有, wheat-stocks → 麦秆, good cheer → 丰盛的食物, dainties → 美食, country fare → 乡间的饭食. These preserve intent without substituting a horn, grains, cheering, a computer mouse, a ticket fare or a different plot. Explicit referents and natural Chinese word order do not need to mirror English word counts.

## Version identity

Hashes use SHA-256 of UTF-8 compact `JSON.stringify(array)`, without terminal newline. The alignment hash uses `Object.values(work.passages).map(entry => entry.parts)` in passage order. Raw per-passage source/target hashes remain in the data.

- Source array: `876001a6b556c7b270cd66ea49a468d7f41948f95d795003ddd66c6b10c0feb2`
- Mandarin array: `b663a3fc8a74d64759e3509a599e5941d8655b3a2294d0605627dacb4c43efe6`
- Alignment map: `a006b98ee9371820e2783cfab1088ab18ef38c1b60491ffb168bfb95c8a06cd2`

## Complete passage findings

Positions are one-based source-array positions. Each passage below passes the full rubric; the rationale records important details.

### Passage 1

EN: A COUNTRY MOUSE invited a Town Mouse, an intimate friend, to pay him a visit and partake of his country fare.

ZH: 一只乡下老鼠邀请他的好友城里老鼠来做客，一起吃些乡间的饭食。

**Pass.** Invitation direction, intimate friendship, visit and sharing country fare all remain. 好友 preserves intimacy; 乡间的饭食 means country food, not a ticket fare. Matching group count: 1.

### Passage 2

EN: As they were on the bare plowlands, eating there wheat-stocks and roots pulled up from the hedgerow, the Town Mouse said to his friend, “You live here the life of the ants, while in my house is the horn of plenty.

ZH: 他们待在光秃秃的耕地里，吃着麦秆和从树篱边拔来的根。城里老鼠对朋友说：“你在这里过着蚂蚁般的日子，我家却是应有尽有。

**Pass.** Bare cultivated fields, wheat stalks, pulled hedge roots, the identified speaker, ant-life comparison and home abundance all remain. 应有尽有 preserves horn of plenty as an abundance idiom rather than inventing a literal horn. 麦秆 preserves stalks rather than grains. Two groups separate the setting/food from the complete speaker/quoted contrast. Matching group count: 2.

### Passage 3

EN: I am surrounded by every luxury, and if you will come with me, as I wish you would, you shall have an ample share of my dainties.”

ZH: 我这里样样都是奢华的享受。你要是愿意跟我走——我很希望你这么做——你也一定能分到许多美食。”

**Pass.** Every luxury, the conditional invitation, the speaker's own wish that his friend come and a certain ample share of delicacies all remain. The dash-delimited 我很希望你这么做 retains the speaker's wish. 美食 retains the food sense. The full conditional stays in one group. Matching group count: 1.

### Passage 4

EN: The Country Mouse was easily persuaded, and returned to town with his friend.

ZH: 乡下老鼠很容易就被说服了，跟着朋友回到了城里。

**Pass.** Easy persuasion, accompanying the friend and returning to town remain. The correct companion and destination are retained. Matching group count: 1.

### Passage 5

EN: On his arrival, the Town Mouse placed before him bread, barley, beans, dried figs, honey, raisins, and, last of all, brought a dainty piece of cheese from a basket.

ZH: 乡下老鼠一到，城里老鼠就把面包、大麦、豆子、无花果干、蜂蜜和葡萄干摆在他面前，最后又从篮子里拿出一块美味的奶酪。

**Pass.** The Country Mouse arrives and Town Mouse places the food before him. All seven items remain: bread/面包, barley/大麦, beans/豆子, dried figs/无花果干, honey/蜂蜜, raisins/葡萄干 and cheese/奶酪. The tasty piece of cheese comes last from a basket. Honey is not mistranslated as dear. Matching group count: 1.

### Passage 6

EN: The Country Mouse, being much delighted at the sight of such good cheer, expressed his satisfaction in warm terms and lamented his own hard fate.

ZH: 乡下老鼠看见这么丰盛的食物，非常高兴，热情地表示满意，又哀叹自己命苦。

**Pass.** Seeing abundant food produces delight; warm expressions of satisfaction and lamentation of his own hard fate both remain. 丰盛的食物 captures good cheer in an eating context rather than audible cheering; 命苦 expresses a hard life/fate, not mourning a death. Matching group count: 1.

### Passage 7

EN: Just as they were beginning to eat, someone opened the door, and they both ran off squeaking, as fast as they could, to a hole so narrow that two could only find room in it by squeezing.

ZH: 正当他们开始吃东西时，有人打开了门。他们俩一边吱吱叫，一边拼命逃跑，钻进了一个十分狭窄的洞里；两只老鼠只有挤在一起才能容身。

**Pass.** The meal is just beginning when someone opens the door. Both mice flee squeaking at maximal effort/speed and shelter in a hole so narrow that they must squeeze to fit. 拼命逃跑 is idiomatic in this escape context. The two groups retain the interruption and the complete flight/shelter consequence. No extra pursuer or injury is added. Matching group count: 2.

### Passage 8

EN: They had scarcely begun their repast again when someone else entered to take something out of a cupboard, whereupon the two Mice, more frightened than before, ran away and hid themselves.

ZH: 他们刚又吃起来，就有另一个人进来，从柜子里取东西；于是，两只老鼠比先前更加害怕，逃开躲了起来。

**Pass.** The resumed meal is immediately interrupted by a different person taking something from a cupboard; both mice are more frightened than before and flee to hide. 刚又…就 preserves scarcely resumed before interruption; 另一个人 preserves someone else. Matching group count: 1.

### Passage 9

EN: At last the Country Mouse, almost famished, said to his friend: “Although you have prepared for me so dainty a feast, I must leave you to enjoy it by yourself.

ZH: 最后，乡下老鼠几乎饿坏了，便对朋友说：“虽然你为我准备了这么美味的一顿大餐，我还是得离开，让你独自享用了。

**Pass.** Eventual near-starvation, Country Mouse speaking to his friend, acknowledgement of a delicious prepared feast, necessary departure and leaving the friend to enjoy it alone all remain. The guest does not claim the food tastes bad; the danger is explained next. Matching group count: 1.

### Passage 10

EN: It is surrounded by too many dangers to please me.

ZH: 这顿饭周围危险重重，我实在喜欢不起来。

**Pass.** Dangers prevent enjoyment. 这顿饭 makes the preceding It/feast referent explicit; 危险重重 preserves too many dangers as the reason he cannot enjoy it. The ongoing Country Mouse quotation remains intact. Matching group count: 1.

### Passage 11

EN: I prefer my bare plowlands and roots from the hedgerow, where I can live in safety, and without fear.”

ZH: 我更喜欢我那光秃秃的耕地和树篱边的根；在那里，我能安全地生活，不必担惊受怕。”

**Pass.** Preference for his own bare cultivated fields and hedge roots, safety and absence of fear all remain. 耕地 preserves plowlands; 不必担惊受怕 naturally expresses without fear. The ending invents neither a new moral nor an actual journey home absent from this passage. Matching group count: 1.

## Decision and change control

**Semantically reviewed by a separate model agent for these exact 11 full pairs and 13 matching groups; suitable as a model-reviewed test candidate.** This work is not independently human-reviewed and is not a verified learning pair under [the acceptance policy](TRANSLATION-QUALITY.md). Tests, hashes, shape checks or generated-audio acceptance cannot certify semantic quality. Pronunciation and voice quality require their own listening assessment.

Changing source, target wording or grouping invalidates the affected exact-version evidence. Preserve this revision history, compare affected units in context, verify complete coverage and regenerate hashes before reusing the status. A new source edition requires full review. Runtime overlay and scheduled-generation protection are implementation properties tested separately; they do not certify neighbouring unreviewed works.
