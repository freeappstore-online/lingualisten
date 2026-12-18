# Paragraph-first Mandarin review
#37 · 2026-12-18

Translator: GPT-6 / OpenAI assistant. Separate complete-text and mapping reviewer: root GPT-6 agent. All 17 final groups passed the separate model review after the two corrections below. No human verification or guaranteed quality is claimed.

## Translation and mapping method

The translator read each complete story before translating. True source paragraphs were reconstructed from the pinned public-domain Townsend snapshot scripts/sources/aesop-pg21.txt: Crow has narrative plus moral (2 paragraphs), Dog and Wolf each have one paragraph. Existing runtime arrays were sentence units, not source paragraphs. Complete paragraphs were translated first, then finished translations were mapped to complete semantic sentence groups. No separate sentencewise translation calls were used.

The blind initial paragraphs and posthoc groups are frozen in docs/PARAGRAPH-DIRECT-CANDIDATES.json at commit 7a4c6a6, before access to local-model outputs. That artifact stays unchanged for fair comparison. The final runtime wording differs by the two review corrections below. Source credit remains Townsend / Project Gutenberg 21, public domain; direct Mandarin text is CC0-1.0.

Snapshot SHA-256: 48f2d310226e175250988747ba4c81ff832a218b83c141b38c6dc047a25c1958

## Separate model review and corrections

- Crow: replace 他尽自己所能搬来许多石子 with 他尽可能多地搬来石子 to emphasize as many as he could carry. Dying thirst, hope/delight, later grief, inaccessible little water, every failed effort, stones carried and dropped one by one using beak, rising reach, survival and the necessity/invention moral all pass. 需要是发明之母 retains the source moral, without substituting perseverance.
- Dog: no wording changes. Bridge, stream, held meat, reflection mistaken for another dog, exactly double size, release of own meat, fierce attack to seize larger piece, reflected meat not existing and own meat swept away all pass. Water-context shadow becomes 倒影; this disambiguates the source rather than adding an event. English sentence 1 maps to two complete Mandarin sentences as one group. The rhetoric of losing both is retained with the nonexistent reflected piece distinguished.
- Wolf: replace 一只走离羊圈的小羊 with 一只从羊圈走失的小羊 for naturalness and astray. Pretext before violence, contemptuous Sirrah, respectful lamb reply, last-year accusation versus not born, pasture versus never grass, well versus never water, milk as both food/drink, seizing/eating, every refuted imputation, supper decision and tyranny/pretext moral all pass. 不直接动手行凶 reflects the justification-seeking context without promising mercy. Indeed→可是 is pragmatic reply wording; good sir→先生 preserves respectful address. 饿着肚子不吃晚饭 is slightly redundant but clear.

The existing importer cut Wolf source after saying, “Well! and left its speech continuation in the next unit. Merge only those two source units, retaining all wording, ordering and content-derived work ID. The resulting Wolf array has 9 complete groups.

Root independently re-read all final 17 groups in their complete source/target story context after the two corrections; no unresolved material defects remained. This is a separate model review, not human verification. Audio pronunciation and physical-device playback need independent checks.

## Exact final texts and maps

Every mapping uses whole sentences or a complete dialogue sentence group. No equal-sentence-count assumption is used: Dog group 1 is 1 English→2 Mandarin sentences. Wolf group 8 keeps intro, interjection and explanation together. Each new passage has alignmentGranularity: sentence-groups-v1. Older clause maps are unchanged.

### aesop-the-crow-and-the-pitcher-705cabc5

Source array SHA-256: ea7bb7a56b3275f15499cc67791c12913786e7a65d47f0197e77ad82f87d79c3

Target array SHA-256: 3243cf37cc9c6c8659322e25291bc507c6861c2d2755f7ad3aa9abcd7976468f

Final paragraph: 一只乌鸦渴得快死了，看见一个水罐，满心希望里面有水，便高兴地飞了过去。到了跟前，他才难过地发现，罐里的水少得可怜，他根本够不着。他想尽一切办法去够水，却都白费力气。最后，他尽可能多地搬来石子，用嘴一颗一颗地把它们投入罐中，直到水面升到他能够喝到的位置，就这样救了自己的命。

Final paragraph: 需要是发明之母。

Group 1

EN: A CROW perishing with thirst saw a pitcher, and hoping to find water, flew to it with delight.

ZH: 一只乌鸦渴得快死了，看见一个水罐，满心希望里面有水，便高兴地飞了过去。

Group 2

EN: When he reached it, he discovered to his grief that it contained so little water that he could not possibly get at it.

ZH: 到了跟前，他才难过地发现，罐里的水少得可怜，他根本够不着。

Group 3

EN: He tried everything he could think of to reach the water, but all his efforts were in vain.

ZH: 他想尽一切办法去够水，却都白费力气。

Group 4

EN: At last he collected as many stones as he could carry and dropped them one by one with his beak into the pitcher, until he brought the water within his reach and thus saved his life.

ZH: 最后，他尽可能多地搬来石子，用嘴一颗一颗地把它们投入罐中，直到水面升到他能够喝到的位置，就这样救了自己的命。

Group 5

EN: Necessity is the mother of invention.

ZH: 需要是发明之母。

### aesop-the-dog-and-the-shadow-e24a05de

Source array SHA-256: 465f58e17754050b7cf369ee2ca7882f822f4298c42959b330d64097eaf43409

Target array SHA-256: cad6b90de5c7cc079372b3b7fb010595ec0eddda80f8f724026e92059cfb3539

Final paragraph: 一只狗嘴里叼着一块肉，正从溪流上的一座桥走过。他看见水中自己的倒影，却以为那是另一只狗，嘴里的肉有自己这块的两倍大。他立刻松开了自己嘴里的肉，凶猛地扑向那只狗，想把那块更大的肉抢过来。结果，两块肉他都失去了：他想从水里抢来的那块，本来只是个倒影；而他自己的那块，则被溪水冲走了。

Group 1

EN: A DOG, crossing a bridge over a stream with a piece of flesh in his mouth, saw his own shadow in the water and took it for that of another Dog, with a piece of meat double his own in size.

ZH: 一只狗嘴里叼着一块肉，正从溪流上的一座桥走过。他看见水中自己的倒影，却以为那是另一只狗，嘴里的肉有自己这块的两倍大。

Group 2

EN: He immediately let go of his own, and fiercely attacked the other Dog to get his larger piece from him.

ZH: 他立刻松开了自己嘴里的肉，凶猛地扑向那只狗，想把那块更大的肉抢过来。

Group 3

EN: He thus lost both: that which he grasped at in the water, because it was a shadow; and his own, because the stream swept it away.

ZH: 结果，两块肉他都失去了：他想从水里抢来的那块，本来只是个倒影；而他自己的那块，则被溪水冲走了。

### aesop-the-wolf-and-the-lamb-e7abcebc

Source array SHA-256: 752d947dae17c85aab13c6ccca83bda4d7a231ea0637854ec836c5cef11d7c87

Target array SHA-256: a3f4ed042557b6089d4fff2b3e3aa8dc646bcf20d82047fb5b14b2d829c46d2b

Final paragraph: 一只狼遇见一只从羊圈走失的小羊，决定不直接动手行凶，而要找个借口，好向小羊证明自己有权吃掉他。他这样对小羊说道：“小子，你去年狠狠地侮辱了我。”小羊用悲伤的声音咩咩叫着说：“可是，那时我还没出生呢。”狼又说：“你在我的牧场上吃草。”小羊回答：“没有啊，先生，我还从来没尝过草呢。”狼接着说：“你喝了我井里的水。”小羊大声说道：“没有，我从来没喝过水，到现在我吃的喝的都还是妈妈的奶。”狼于是抓住小羊，把他吃掉了，还说道：“好吧！就算你把我的每一项指控都驳倒了，我也不会饿着肚子不吃晚饭。”暴君总能为自己的暴行找到借口。

Group 1

EN: WOLF, meeting with a Lamb astray from the fold, resolved not to lay violent hands on him, but to find some plea to justify to the Lamb the Wolf’s right to eat him.

ZH: 一只狼遇见一只从羊圈走失的小羊，决定不直接动手行凶，而要找个借口，好向小羊证明自己有权吃掉他。

Group 2

EN: He thus addressed him: “Sirrah, last year you grossly insulted me.”

ZH: 他这样对小羊说道：“小子，你去年狠狠地侮辱了我。”

Group 3

EN: “Indeed,” bleated the Lamb in a mournful tone of voice, “I was not then born.”

ZH: 小羊用悲伤的声音咩咩叫着说：“可是，那时我还没出生呢。”

Group 4

EN: Then said the Wolf, “You feed in my pasture.”

ZH: 狼又说：“你在我的牧场上吃草。”

Group 5

EN: “No, good sir,” replied the Lamb, “I have not yet tasted grass.”

ZH: 小羊回答：“没有啊，先生，我还从来没尝过草呢。”

Group 6

EN: Again said the Wolf, “You drink of my well.”

ZH: 狼接着说：“你喝了我井里的水。”

Group 7

EN: “No,” exclaimed the Lamb, “I never yet drank water, for as yet my mother’s milk is both food and drink to me.”

ZH: 小羊大声说道：“没有，我从来没喝过水，到现在我吃的喝的都还是妈妈的奶。”

Group 8

EN: Upon which the Wolf seized him and ate him up, saying, “Well! I won’t remain supperless, even though you refute every one of my imputations.”

ZH: 狼于是抓住小羊，把他吃掉了，还说道：“好吧！就算你把我的每一项指控都驳倒了，我也不会饿着肚子不吃晚饭。”

Group 9

EN: The tyrant will always find a pretext for his tyranny.

ZH: 暴君总能为自己的暴行找到借口。

## Decision

Suitable as separately model-reviewed test candidates for these exact versions. Do not label them human-verified. Raw local-model outputs and comparison findings are recorded separately; schema validity and complete counts cannot certify semantics. Any changed source, target or map requires a fresh affected-context review and hashes.
