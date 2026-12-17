# Three direct-assistant Mandarin fables: separate model review

Review date: 2026-12-18. Issue: [#28](https://github.com/freeappstore-online/lingualisten/issues/28). Translator: GPT-6 / OpenAI assistant, agent `/root`. Reviewer: a separate GPT-6 model agent, `/root/direct_fables_review`. This is **complete model-only semantic review**, not independent bilingual human verification or a guarantee of accuracy. No rendered speech was listened to; pronunciation, voice quality and physical-device playback have not been certified by this review.

The owner expanded the earlier one-sample authorization to these three complete fables. The existing Tolstoy/Wiener Fox and Grapes sample remains separate; this batch uses Townsend's exact selected English text.

## Source, target and method

Canonical source: Aesop, George Fyler Townsend English translation, [Project Gutenberg #21](https://www.gutenberg.org/ebooks/21). The full snapshot is `scripts/sources/aesop-pg21.txt`, SHA-256 `48f2d310226e175250988747ba4c81ff832a218b83c141b38c6dc047a25c1958`; provenance credits David Widger's digitization. Each exact source array below matches both `web/src/data/aesop.json` and the original platform-generation source array. The existing catalogue identifies this English source as public domain. The direct Mandarin output is separately attributed to the assistant with declared CC0 1.0 terms and `humanReviewed: false`; this does not relicense the source/model or constitute a new legal determination for every jurisdiction. No platform shared-version ID is asserted for edited text.

The reviewer read all **13 complete source/target passages (317 English whitespace-delimited words)** in story order, including dialogue and endings, then read all **21 explicit matching groups** in `web/src/data/directMandarin.json`. The rubric covered facts/referents, predicates/logic/modality, details/sequence, coverage in both directions, natural modern Mandarin and semantic alignment. Every dimension passes after the two recorded North Wind revisions, with the minor nonblocking style choices explained below. No material defect or unresolved item was identified in the reviewed final text. This is a bounded reviewer finding, not a measured accuracy percentage.

Integrity checks separately established exact array identities, matching per-passage hashes, complete English reconstruction with spaces between groups, exact Mandarin reconstruction by concatenation, matching source/target full entries and nonempty output. All 21 atomic groups fit the normal 35-English-word / 200-character caps. Lower custom limits can still be below an indivisible group; structural fit is not semantic evidence.

## Review changes

- North Wind passage 3: the draft `太阳突然放射出全部温暖的阳光。` had awkward quantification. The translator accepted `太阳突然放射出光芒，尽情地散发着温暖。` to express shining and full warmth naturally.
- North Wind passage 4: draft `在路旁的一条溪流里` added a beside-the-road location. It was replaced with `在他途中遇到的一条溪流里`, preserving a stream on the traveler's route.
- Fox passage 1's trellis wording was retained as an understandable, nonblocking style choice, not treated as a material defect. No other translation change was requested by this review.

## Exact-version evidence and complete findings

All positions below are one-based source array positions. Array hashes use SHA-256 of UTF-8 compact `JSON.stringify(array)` with no terminal newline. Alignment hashes use the same method over `Object.values(work.passages).map(entry => entry.parts)`, in passage order. Raw passage-text hashes are also retained in the data.

### The Lion and the Mouse

Work ID: `aesop-the-lion-and-the-mouse-6913dde9`. Source passages: 5; explicit matching groups: 9.

- Source array: `ad026e961dcfb0cafa113ae2e9d6beb1fb0e201cc03778826ff22dc8425677c1`
- Mandarin array: `bb02d17716e26c296a182490e92d500d2e486bb81ca7d2ff91c90d80d3cf318f`
- Alignment map: `927be21bca5db0c39efc0f8503f207b4a5417a656ca674f53a9d0811cc781395`

**Passage 1**

EN: A LION was awakened from sleep by a Mouse running over his face.

ZH: 一只狮子正在睡觉，一只老鼠从他脸上跑过，把他吵醒了。

Pass: the lion, not the mouse, is awakened; mouse running across his face causes awakening. 明确的狮子/老鼠 referents preserve the actor. Group count: 1.

**Passage 2**

EN: Rising up angrily, he caught him and was about to kill him, when the Mouse piteously entreated, saying: “If you would only spare my life, I would be sure to repay your kindness.”

ZH: 狮子怒气冲冲地站起来，抓住老鼠，正要杀死他。这时，老鼠可怜巴巴地哀求道：“只要你饶我一命，我一定会报答你的恩情。”

Pass: anger, capture, imminent killing, piteous plea and conditional certain repayment all remain. The three groups retain the lead-in and complete quoted promise. Group count: 3.

**Passage 3**

EN: The Lion laughed and let him go.

ZH: 狮子笑了，放走了老鼠。

Pass: laughing and releasing the mouse remain. Naming 老鼠 disambiguates the English him from context. Group count: 1.

**Passage 4**

EN: It happened shortly after this that the Lion was caught by some hunters, who bound him by strong ropes to the ground.

ZH: 过了不久，狮子被几个猎人抓住了，他们用结实的绳子把他捆在地上。

Pass: shortly afterward, hunters capture the lion and bind him to the ground with strong ropes. 几个 is an ordinary indefinite plural, not a new precise count. Group count: 1.

**Passage 5**

EN: The Mouse, recognizing his roar, came and gnawed the rope with his teeth, and set him free, exclaiming: “You ridiculed the idea of my ever being able to help you, not expecting to receive from me any repayment of your favour; now you know that it is possible for even a Mouse to confer benefits on a Lion.”

ZH: 老鼠听出那是狮子的吼声，就赶了过来，用牙齿咬断绳子，把狮子救了出来，并大声说道：“你曾嘲笑我能帮助你的想法，没指望我会报答你的恩情；现在你知道了，即使是一只老鼠，也能给狮子带来帮助。”

Pass: recognition of the roar, arrival, teeth gnawing rope, release, exclamation, prior ridicule, lack of expected repayment and final lesson all remain. No broken teeth or prior successful help is invented. The three groups retain rescue, prior expectation and present lesson separately. Group count: 3.

### The Fox and the Grapes

Work ID: `aesop-the-fox-and-the-grapes-f5ee9a14`. Source passages: 3; explicit matching groups: 3.

- Source array: `931808a16cb5c9de215fd2737427dc7f8fe4206a2b2ba61b0e67760d12b3b19b`
- Mandarin array: `306a6380003a784fef4b476f0f3098233f592b6188c2d85813e1cb85bc66419b`
- Alignment map: `474134a969d4579b01a9027e6d42895dc2b218a385f969b03993bc34a25f8638`

**Passage 1**

EN: A FAMISHED FOX saw some clusters of ripe black grapes hanging from a trellised vine.

ZH: 一只饥肠辘辘的狐狸看见几串成熟的黑葡萄，挂在搭着架子的葡萄藤上。

Pass with a minor style note: famished fox, plural ripe black grapes and the trellised vine all remain. 挂在搭着架子的葡萄藤上 is understandable modern Mandarin; a smoother trellis phrase is optional and does not affect meaning or listening comprehension. Group count: 1.

**Passage 2**

EN: She resorted to all her tricks to get at them, but wearied herself in vain, for she could not reach them.

ZH: 她使尽各种办法去够葡萄，却只是白白累坏了自己，因为她够不着。

Pass: all attempts, tiredness, futility and inability to reach are preserved. 累坏了 is an idiomatic tiredness expression here, not an added injury or a factual extreme-exhaustion claim. Group count: 1.

**Passage 3**

EN: At last she turned away, hiding her disappointment and saying: “The Grapes are sour, and not ripe as I thought.”

ZH: 最后，她转身离开，掩饰着失望，说道：“这些葡萄是酸的，并不像我以为的那样熟。”

Pass: final turning away, concealment of disappointment and the fox's quoted sour/unripe claim are preserved as her rationalization, not an objective narrator assertion. Group count: 1.

### The North Wind and the Sun

Work ID: `aesop-the-north-wind-and-the-sun-220d9885`. Source passages: 5; explicit matching groups: 9.

- Source array: `aeb6b2e939e63c118898743ae52e6ed6a4b730aa6027cb2ac93bda5c850925cc`
- Mandarin array: `f19e7c760696e38a0f9d817ab7b7d3ba648880ebe587e5d796aae19f608141c8`
- Alignment map: `d15a9bbd0548a3d6ad407a6a457750866d14cf66e54666b8426d040aff642aff`

**Passage 1**

EN: THE NORTH WIND and the Sun disputed as to which was the most powerful, and agreed that he should be declared the victor who could first strip a wayfaring man of his clothes.

ZH: 北风和太阳争论谁的力量最强，并约定：谁能先让一个过路人脱掉衣服，谁就是胜者。

Pass: power dispute, agreement, first-to-remove-clothes condition and winner all remain. The second group keeps the entire condition/declaration together because Chinese orders them differently. Group count: 2.

**Passage 2**

EN: The North Wind first tried his power and blew with all his might, but the keener his blasts, the closer the Traveler wrapped his cloak around him, until at last, resigning all hope of victory, the Wind called upon the Sun to see what he could do.

ZH: 北风先试了试自己的本领，使出全力猛吹。可是，风刮得越猛烈，过路人就把斗篷裹得越紧。最后，北风放弃了获胜的一切希望，便请太阳试试，看他能做些什么。

Pass: first attempt with full might, stronger gusts/tighter cloak relationship, eventual abandonment of hope and invitation to the sun all remain. Three groups preserve complete causal and discourse relationships. Group count: 3.

**Passage 3**

EN: The Sun suddenly shone out with all his warmth.

ZH: 太阳突然放射出光芒，尽情地散发着温暖。

Pass after style correction: sudden shining and full warmth remain. 尽情地散发着温暖 is an idiomatic rendering of with all his warmth, not a literal numerical quantity. Group count: 1.

**Passage 4**

EN: The Traveler no sooner felt his genial rays than he took off one garment after another, and at last, fairly overcome with heat, undressed and bathed in a stream that lay in his path.

ZH: 过路人一感受到那和煦的阳光，就一件接一件地脱下衣服。最后，他实在热得受不了，便脱光衣服，在他途中遇到的一条溪流里洗起澡来。

Pass after location correction: immediate response to genial rays, successive clothing removal, unbearable heat, undressing and bathing in a stream encountered on his route all remain. The 一…就… relation stays within one group; the final group keeps heat, undressing and bathing together. Group count: 2.

**Passage 5**

EN: Persuasion is better than Force.

ZH: 劝说胜过强迫。

Pass: the final comparison of persuasion and force remains as 劝说胜过强迫. No different moral is substituted. Group count: 1.

## Decision and change control

**Semantically reviewed by a separate model agent for these exact full texts and 21 group mappings; suitable as model-reviewed test candidates.** They are not independently human-reviewed and must not be labelled verified learning pairs under [the policy](TRANSLATION-QUALITY.md). The reviewer did not infer quality from model approval, successful tests, character counts, narration acceptance or hashes.

Any changed source, target wording or grouping invalidates the affected exact-version evidence. Preserve this correction history, compare affected units in neighbouring context, recheck full coverage and regenerate hashes before reusing the review status. A changed edition requires a new complete review. Runtime protection from scheduled OPUS replacement is an implementation property to test separately; it does not make unreviewed neighbouring works accepted.
