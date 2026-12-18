# Next complete Grimm translations — review handoff (#63)

Translator: GPT-6 / OpenAI assistant. Status: **all 94 final mapped groups accepted by the separate root GPT-6 model reviewer after the recorded corrections**. No human verification, ready recordings or physical-device playback claim.

## Source and method

Both are complete Margaret Hunt English editions (1884), *Household Tales*, Project Gutenberg5314. Exact snapshot: `scripts/sources/classics-pg5314.html`, chapters12/55. English public domain; assistant Mandarin CC0-1.0. Catalogue credits retain attribution. Read each entire edition, then translated thirteen true HTML paragraphs per story with full-story context. Verse paragraphs stay distinct in the draft even where attached to a narrative sentence in playback. No isolated-sentence translation calls were used.

Initial whole-paragraph drafts frozen in `NEXT-BATCH-GRIMM-DRAFTS.json`, SHA256 `1384396dcd4502ca8b29a92256286abf0b59dd3aa46c4c664638fbd8cb63117d`, before deriving listening maps; root committed this artifact as `5e86764`. Original56/50 source arrays remain there. Candidate units were sliced by explicit semantic boundaries from those frozen paragraphs, with recorded corrections below. Every source character and joining space is preserved. No arbitrary length limit was applied.

## Approved source repairs

The importer had separated interjections, speaker attributions and a poem into fragments. Root approved contiguous joins and owns source regeneration. Indices are zero-based originals:

- Rapunzel: [39,40,41], [46,47,48]. Others singly retained:56→52 groups.
- Rumpelstiltskin: [7,8], [23,24], [35,36], [37,38,39], [41,42], [47,48,49]. Others singly retained:50→42 groups.

Candidate `originalSourceGroups` explicitly maps every resulting group. Joining repaired source arrays with spaces exactly reconstructs originals. Closed grammatical sentences within continuing quotation can remain separate, with quote marks spanning groups in both languages. Complete short answers such as “No.” are retained. Some complete English sentences correspond to several complete Mandarin sentences; that complete matching group remains intact.

## Corrections after frozen draft

Root read all source/target paragraphs and requested:

- Rapunzel plant: neutral `拉普恩泽尔菜`, replacing `桔梗菜` without asserting a possibly incorrect botanical species. It preserves the plant/child name connection without substituting familiar lettuce retellings. An interim candidate used 食用风铃草; root requested a neutral source-name transliteration instead of an unverified botanical identification.
- Rapunzel visit: `第二天天刚黑` → `第二天天色刚开始变暗`, preserving beginning dusk.
- Rumpel king's richest-wife thought: add `全世界` explicitly.
- Rumpel name-search timeline: first `小矮人次日来时`, then `到了期限的第二天` to disambiguate the three-day sequence.
- Rumpel comic name Laceleg: `细腿` → `花边腿`, retaining lace rather than asserting thinness.

Translator self-check additionally corrected Rapunzel's desire to `竟是先前的三倍`, avoiding a four-times interpretation of “increased by three times”; and closed Rumpel's nested messenger/song quotes consistently. Initial artifact stays unchanged. Final target/per-group hashes live in `NEXT-BATCH-GRIMM-CANDIDATES.json`. Root independently reviewed every final mapped group after correction.

## Review focus and remaining limits

Rapunzel: hope of divine fulfilment; plant/name and exactly threefold desire; child bargain and maternal-care promise; twelve years, another year/two, twenty ells and two left-hand wraps; silk ladder and day/night visits; inadvertent weight comparison; cutting and banishment; metaphorical bird/cat threat; intentional despairing leap and surviving blindness; roots/berries and years of grief; twins explicitly boy/girl; two healing tears; kingdom reunion and long happy life. 厄尔 transliterates the historic length unit without inventing metric conversion.

Rumpelstiltskin: boast; increasing-room threats/reward; necklace then ring; three wheel turns/reel; greed; first-child promise conditional on becoming queen; one-year lapse; living child over treasures; three-day name search and names; messenger finds no new name yet overhears answer; fox/hare saying; bake today/brew tomorrow/child next day; feigned wrong guesses; repeated devil accusation; right foot planted, both hands pulling left leg, literal tearing in two. No alternative ending substituted.

The root GPT-6 reviewer independently read both complete English texts, all 26 true-paragraph drafts, and all 94 final source/target groups. Facts/reference, actions/logic, numbers/sequence, full coverage, Mandarin listening quality and bidirectional mapping pass with no unresolved material defect. Two final review edits explicitly retained the wife’s hope rather than presenting certainty, and the witch/prince weight comparison rather than effort alone. Root reread both changed groups in context before accepting these exact versions. This is separate model review, not human verification. TTS is separate and must register the reader's actual approved groups; queue submission does not establish recording readiness.

## Accepted exact mapping: classic-grimm-rapunzel-07a1c29f

Source array SHA-256: `82eb61ad683e2e54f365f2535f589b3dc9d595c1067484c6e8964e0f2bc978fe`. Target array SHA-256: `d87672f54278daabf028a3f5c942b7177dee4b264fba25d4bc0c05800dcd884d`.

### Group 1

EN: There were once a man and a woman who had long in vain wished for a child.

ZH: 从前，有一对夫妻，很久以来一直想要个孩子，却始终未能如愿。

Separate root model review: pass — complete matching meaning in story context.

### Group 2

EN: At length the woman hoped that God was about to grant her desire.

ZH: 后来，妻子有了希望，觉得上帝就要满足她的心愿了。

Separate root model review: pass — complete matching meaning in story context.

### Group 3

EN: These people had a little window at the back of their house from which a splendid garden could be seen, which was full of the most beautiful flowers and herbs.

ZH: 他们家屋后有一扇小窗，从那里可以望见一个美丽的花园，园里长满了极美的鲜花和香草。

Separate root model review: pass — complete matching meaning in story context.

### Group 4

EN: It was, however, surrounded by a high wall, and no one dared to go into it because it belonged to an enchantress, who had great power and was dreaded by all the world.

ZH: 不过，花园四周围着高墙，谁也不敢进去，因为它属于一个法力强大的女巫，人人都怕她。

Separate root model review: pass — complete matching meaning in story context.

### Group 5

EN: One day the woman was standing by this window and looking down into the garden, when she saw a bed which was planted with the most beautiful rampion (rapunzel), and it looked so fresh and green that she longed for it, and had the greatest desire to eat some.

ZH: 有一天，妻子站在窗边，往花园里看，看见一畦极好的拉普恩泽尔菜，长得又鲜嫩又青绿，便馋得不得了，非常想吃上一些。

Separate root model review: pass — complete matching meaning in story context.

### Group 6

EN: This desire increased every day, and as she knew that she could not get any of it, she quite pined away, and looked pale and miserable.

ZH: 她一天比一天更想吃，可她知道自己根本弄不到，于是日渐憔悴，脸色苍白，十分难受。

Separate root model review: pass — complete matching meaning in story context.

### Group 7

EN: Then her husband was alarmed, and asked, “What aileth thee, dear wife?”

ZH: 丈夫见了很担心，便问：“亲爱的，你怎么了？”

Separate root model review: pass — complete matching meaning in story context.

### Group 8

EN: “Ah,” she replied, “if I can’t get some of the rampion, which is in the garden behind our house, to eat, I shall die.”

ZH: 她回答：“唉，要是吃不到咱们屋后花园里的那些拉普恩泽尔菜，我就要死了。”

Separate root model review: pass — complete matching meaning in story context.

### Group 9

EN: The man, who loved her, thought, “Sooner than let thy wife die, bring her some of the rampion thyself, let it cost thee what it will.”

ZH: 丈夫爱她，心想：“与其让妻子死去，不如自己替她弄些拉普恩泽尔菜来，不管付出什么代价。”

Separate root model review: pass — complete matching meaning in story context.

### Group 10

EN: In the twilight of the evening, he clambered down over the wall into the garden of the enchantress, hastily clutched a handful of rampion, and took it to his wife.

ZH: 黄昏时，他翻过高墙，爬进女巫的花园，匆匆抓了一把拉普恩泽尔菜，带回去给妻子。

Separate root model review: pass — complete matching meaning in story context.

### Group 11

EN: She at once made herself a salad of it, and ate it with much relish.

ZH: 她立刻把菜拌成沙拉，吃得津津有味。

Separate root model review: pass — complete matching meaning in story context.

### Group 12

EN: She, however, liked it so much—so very much, that the next day she longed for it three times as much as before.

ZH: 可她实在太爱吃了，第二天想吃的心情竟是先前的三倍。

Separate root model review: pass — complete matching meaning in story context.

### Group 13

EN: If he was to have any rest, her husband must once more descend into the garden.

ZH: 丈夫要想过得安生，就只得再进一次花园。

Separate root model review: pass — complete matching meaning in story context.

### Group 14

EN: In the gloom of evening, therefore, he let himself down again; but when he had clambered down the wall he was terribly afraid, for he saw the enchantress standing before him.

ZH: 于是，傍晚天色昏暗时，他又翻墙下去；可刚爬下墙，他就吓坏了，因为女巫正站在面前。

Separate root model review: pass — complete matching meaning in story context.

### Group 15

EN: “How canst thou dare,” said she with angry look, “to descend into my garden and steal my rampion like a thief?

ZH: 她怒气冲冲地说：“你好大的胆子，竟敢像个贼一样，爬进我的花园偷我的拉普恩泽尔菜？

Separate root model review: pass — complete matching meaning in story context.

### Group 16

EN: Thou shalt suffer for it!”

ZH: 你得为此受罚！”

Separate root model review: pass — complete matching meaning in story context.

### Group 17

EN: “Ah,” answered he, “let mercy take the place of justice, I only made up my mind to do it out of necessity.

ZH: 他回答：“唉，请您开恩，不要惩罚我，我是万不得已才决定这么做的。

Separate root model review: pass — complete matching meaning in story context.

### Group 18

EN: My wife saw your rampion from the window, and felt such a longing for it that she would have died if she had not got some to eat.”

ZH: 我妻子从窗户看见您的拉普恩泽尔菜，馋得厉害，要是吃不到一些，她就会死的。”

Separate root model review: pass — complete matching meaning in story context.

### Group 19

EN: Then the enchantress allowed her anger to be softened, and said to him, “If the case be as thou sayest, I will allow thee to take away with thee as much rampion as thou wilt, only I make one condition, thou must give me the child which thy wife will bring into the world; it shall be well treated, and I will care for it like a mother.”

ZH: 女巫听了，怒气渐渐消了，对他说：“如果真像你说的那样，我可以让你想拿多少拉普恩泽尔菜就拿多少，但我只有一个条件：你妻子生下的孩子，你得交给我。我会好好待她，像母亲一样照顾她。”

Separate root model review: pass — complete matching meaning in story context.

### Group 20

EN: The man in his terror consented to everything, and when the woman was brought to bed, the enchantress appeared at once, gave the child the name of Rapunzel, and took it away with her.

ZH: 那人吓得什么都答应了。等妻子临盆时，女巫立刻出现，给孩子取名叫拉普恩泽尔，把她带走了。

Separate root model review: pass — complete matching meaning in story context.

### Group 21

EN: Rapunzel grew into the most beautiful child beneath the sun.

ZH: 拉普恩泽尔长成了天底下最美丽的孩子。

Separate root model review: pass — complete matching meaning in story context.

### Group 22

EN: When she was twelve years old, the enchantress shut her into a tower, which lay in a forest, and had neither stairs nor door, but quite at the top was a little window.

ZH: 她十二岁时，女巫把她关进森林里的一座高塔。塔里没有楼梯，也没有门，只有顶上有一扇小窗。

Separate root model review: pass — complete matching meaning in story context.

### Group 23

EN: When the enchantress wanted to go in, she placed herself beneath it and cried, “Rapunzel, Rapunzel, Let down thy hair to me.”

ZH: 女巫想进去时，就站在塔下喊：“拉普恩泽尔，拉普恩泽尔，把你的头发放下来给我。”

Separate root model review: pass — complete matching meaning in story context.

### Group 24

EN: Rapunzel had magnificent long hair, fine as spun gold, and when she heard the voice of the enchantress she unfastened her braided tresses, wound them round one of the hooks of the window above, and then the hair fell twenty ells down, and the enchantress climbed up by it.

ZH: 拉普恩泽尔有一头美丽的长发，细得像金丝。她一听到女巫的声音，就解开辫子，把头发绕在上面窗边的一个钩子上，再让头发往下垂二十厄尔，女巫便顺着头发爬上去。

Separate root model review: pass — complete matching meaning in story context.

### Group 25

EN: After a year or two, it came to pass that the King’s son rode through the forest and went by the tower.

ZH: 过了一两年，有一次，王子骑马穿过森林，从塔边经过。

Separate root model review: pass — complete matching meaning in story context.

### Group 26

EN: Then he heard a song, which was so charming that he stood still and listened.

ZH: 他听见一阵十分动听的歌声，便停下来静静地听。

Separate root model review: pass — complete matching meaning in story context.

### Group 27

EN: This was Rapunzel, who in her solitude passed her time in letting her sweet voice resound.

ZH: 那是拉普恩泽尔，她独自一人，就用甜美的歌声打发时光。

Separate root model review: pass — complete matching meaning in story context.

### Group 28

EN: The King’s son wanted to climb up to her, and looked for the door of the tower, but none was to be found.

ZH: 王子想爬上去见她，便寻找塔门，可怎么也找不到。

Separate root model review: pass — complete matching meaning in story context.

### Group 29

EN: He rode home, but the singing had so deeply touched his heart, that every day he went out into the forest and listened to it.

ZH: 他骑马回了家，但那歌声深深打动了他的心，从此他每天都到森林里去听。

Separate root model review: pass — complete matching meaning in story context.

### Group 30

EN: Once when he was thus standing behind a tree, he saw that an enchantress came there, and he heard how she cried, “Rapunzel, Rapunzel, Let down thy hair.”

ZH: 有一次，他正这样站在树后，看见一个女巫走来，听见她喊：“拉普恩泽尔，拉普恩泽尔，把你的头发放下来。”

Separate root model review: pass — complete matching meaning in story context.

### Group 31

EN: Then Rapunzel let down the braids of her hair, and the enchantress climbed up to her.

ZH: 拉普恩泽尔便放下辫子，女巫顺着头发爬了上去。

Separate root model review: pass — complete matching meaning in story context.

### Group 32

EN: “If that is the ladder by which one mounts, I will for once try my fortune,” said he, and the next day when it began to grow dark, he went to the tower and cried, “Rapunzel, Rapunzel, Let down thy hair.”

ZH: 王子说：“原来这就是爬上去的梯子，那我也要试试运气。”第二天天色刚开始变暗，他便来到塔前喊：“拉普恩泽尔，拉普恩泽尔，把你的头发放下来。”

Separate root model review: pass — complete matching meaning in story context.

### Group 33

EN: Immediately the hair fell down and the King’s son climbed up.

ZH: 头发立刻垂了下来，王子便爬了上去。

Separate root model review: pass — complete matching meaning in story context.

### Group 34

EN: At first Rapunzel was terribly frightened when a man such as her eyes had never yet beheld, came to her; but the King’s son began to talk to her quite like a friend, and told her that his heart had been so stirred that it had let him have no rest, and he had been forced to see her.

ZH: 拉普恩泽尔从没见过这样的男人，起初见他来到自己面前，吓得厉害。可是王子像朋友一样和她说起话来，告诉她，自己的心被她打动，怎么也安定不下来，非得来见她不可。

Separate root model review: pass — complete matching meaning in story context.

### Group 35

EN: Then Rapunzel lost her fear, and when he asked her if she would take him for her husband, and she saw that he was young and handsome, she thought, “He will love me more than old Dame Gothel does;” and she said yes, and laid her hand in his.

ZH: 拉普恩泽尔便不再害怕。王子问她愿不愿意嫁给他，她见他年轻英俊，心想：“他会比老戈特尔太太更爱我。”于是便答应了，把手放在他手里。

Separate root model review: pass — complete matching meaning in story context.

### Group 36

EN: She said, “I will willingly go away with thee, but I do not know how to get down.

ZH: 她说：“我愿意跟你走，可我不知道怎么下去。

Separate root model review: pass — complete matching meaning in story context.

### Group 37

EN: Bring with thee a skein of silk every time that thou comest, and I will weave a ladder with it, and when that is ready I will descend, and thou wilt take me on thy horse.”

ZH: 你每次来，都带一绞丝线，我要用它编一架梯子。编好了，我就下去，你再把我带上你的马。”

Separate root model review: pass — complete matching meaning in story context.

### Group 38

EN: They agreed that until that time he should come to her every evening, for the old woman came by day.

ZH: 他们约定，在梯子编好以前，王子每天晚上来，因为那老妇人白天才来。

Separate root model review: pass — complete matching meaning in story context.

### Group 39

EN: The enchantress remarked nothing of this, until once Rapunzel said to her, “Tell me, Dame Gothel, how it happens that you are so much heavier for me to draw up than the young King’s son—he is with me in a moment.”

ZH: 女巫一直没有察觉，直到有一次拉普恩泽尔对她说：“戈特尔太太，请您告诉我，为什么您比年轻的王子重那么多，拉您上来这么费劲呢？他一下子就到我身边了。”

Separate root model review: pass — complete matching meaning in story context.

### Group 40

EN: “Ah! thou wicked child,” cried the enchantress “What do I hear thee say! I thought I had separated thee from all the world, and yet thou hast deceived me.”

ZH: 女巫叫道：“啊！你这个坏孩子，我听见你说什么啦！我本以为把你和整个世界隔开了，可你竟然骗了我。”

Separate root model review: pass — complete matching meaning in story context.

### Group 41

EN: In her anger she clutched Rapunzel’s beautiful tresses, wrapped them twice round her left hand, seized a pair of scissors with the right, and snip, snap, they were cut off, and the lovely braids lay on the ground.

ZH: 她气得一把抓住拉普恩泽尔美丽的辫子，在左手上绕了两圈，右手拿起剪刀，咔嚓咔嚓，把头发剪断，美丽的辫子掉在地上。

Separate root model review: pass — complete matching meaning in story context.

### Group 42

EN: And she was so pitiless that she took poor Rapunzel into a desert where she had to live in great grief and misery.

ZH: 她狠心地把可怜的拉普恩泽尔带到一片荒野，让她在那里悲伤凄苦地生活。

Separate root model review: pass — complete matching meaning in story context.

### Group 43

EN: On the same day, however, that she cast out Rapunzel, the enchantress in the evening fastened the braids of hair which she had cut off, to the hook of the window, and when the King’s son came and cried, “Rapunzel, Rapunzel, Let down thy hair,” she let the hair down.

ZH: 就在赶走拉普恩泽尔的当天晚上，女巫把剪下的辫子系在窗边的钩子上。王子来了，喊道：“拉普恩泽尔，拉普恩泽尔，把你的头发放下来。”女巫便把头发放了下去。

Separate root model review: pass — complete matching meaning in story context.

### Group 44

EN: The King’s son ascended, but he did not find his dearest Rapunzel above, but the enchantress, who gazed at him with wicked and venomous looks.

ZH: 王子爬上来，却没有见到心爱的拉普恩泽尔，只有女巫恶狠狠地瞪着他。

Separate root model review: pass — complete matching meaning in story context.

### Group 45

EN: “Aha!” she cried mockingly, “Thou wouldst fetch thy dearest, but the beautiful bird sits no longer singing in the nest; the cat has got it, and will scratch out thy eyes as well. Rapunzel is lost to thee; thou wilt never see her more.”

ZH: 她嘲讽地叫道：“啊哈！你想来接心爱的人，可那只美丽的小鸟已经不在窝里唱歌了。猫抓住了她，也会抓瞎你的眼睛。你失去拉普恩泽尔了，再也见不到她了。”

Separate root model review: pass — complete matching meaning in story context.

### Group 46

EN: The King’s son was beside himself with pain, and in his despair he leapt down from the tower.

ZH: 王子痛苦得失去理智，绝望地从塔上跳了下去。

Separate root model review: pass — complete matching meaning in story context.

### Group 47

EN: He escaped with his life, but the thorns into which he fell, pierced his eyes.

ZH: 他保住了性命，可落进荆棘丛时，眼睛被刺瞎了。

Separate root model review: pass — complete matching meaning in story context.

### Group 48

EN: Then he wandered quite blind about the forest, ate nothing but roots and berries, and did nothing but lament and weep over the loss of his dearest wife.

ZH: 从此，他双目失明，在森林里四处流浪，只吃树根和浆果，整天为失去心爱的妻子哀叹哭泣。

Separate root model review: pass — complete matching meaning in story context.

### Group 49

EN: Thus he roamed about in misery for some years, and at length came to the desert where Rapunzel, with the twins to which she had given birth, a boy and a girl, lived in wretchedness.

ZH: 他这样悲惨地流浪了几年，终于来到那片荒野。拉普恩泽尔生了一对龙凤胎，一个男孩，一个女孩，正带着他们在那里过着凄苦的日子。

Separate root model review: pass — complete matching meaning in story context.

### Group 50

EN: He heard a voice, and it seemed so familiar to him that he went towards it, and when he approached, Rapunzel knew him and fell on his neck and wept.

ZH: 他听见一个声音，觉得十分熟悉，便循声走去。他走近时，拉普恩泽尔认出了他，扑上去搂住他的脖子哭了起来。

Separate root model review: pass — complete matching meaning in story context.

### Group 51

EN: Two of her tears wetted his eyes and they grew clear again, and he could see with them as before.

ZH: 她的两滴眼泪落在他的眼睛上，眼睛便重新明亮起来，又像从前一样能看见了。

Separate root model review: pass — complete matching meaning in story context.

### Group 52

EN: He led her to his kingdom where he was joyfully received, and they lived for a long time afterwards, happy and contented.

ZH: 他带她回到自己的王国，受到人们欢欢喜喜的迎接。从此，他们幸福满足地生活了很久。

Separate root model review: pass — complete matching meaning in story context.

## Accepted exact mapping: classic-grimm-rumpelstiltskin-90ebf599

Source array SHA-256: `6d63594088db725eb98260c24272320f3981ea7baaaa5d3d84c64058b0278d92`. Target array SHA-256: `b0d7a4764d188a1bc77e11d30c215a9125c302fa9cf69def0da5892c8a3c4fe7`.

### Group 1

EN: Once there was a miller who was poor, but who had a beautiful daughter.

ZH: 从前，有个贫穷的磨坊主，他有个美丽的女儿。

Separate root model review: pass — complete matching meaning in story context.

### Group 2

EN: Now it happened that he had to go and speak to the King, and in order to make himself appear important he said to him, “I have a daughter who can spin straw into gold.”

ZH: 有一次，他去见国王，为了显得自己了不起，便对国王说：“我有个女儿，能把稻草纺成金子。”

Separate root model review: pass — complete matching meaning in story context.

### Group 3

EN: The King said to the miller, “That is an art which pleases me well; if your daughter is as clever as you say, bring her to-morrow to my palace, and I will try what she can do.”

ZH: 国王对磨坊主说：“这个本领我很喜欢。如果你女儿真像你说的那么能干，明天就把她带到我的王宫来，我要试试她的本事。”

Separate root model review: pass — complete matching meaning in story context.

### Group 4

EN: And when the girl was brought to him he took her into a room which was quite full of straw, gave her a spinning-wheel and a reel, and said, “Now set to work, and if by to-morrow morning early you have not spun this straw into gold during the night, you must die.”

ZH: 姑娘被带到国王面前后，国王领她进了一间堆满稻草的屋子，给她一架纺车和一个绕线轴，说：“现在就干活吧。要是你今晚没把这些稻草纺成金子，明天一大早，你就得死。”

Separate root model review: pass — complete matching meaning in story context.

### Group 5

EN: Thereupon he himself locked up the room, and left her in it alone.

ZH: 随后，他亲自锁上房门，把她一个人留在里面。

Separate root model review: pass — complete matching meaning in story context.

### Group 6

EN: So there sat the poor miller’s daughter, and for the life of her could not tell what to do; she had no idea how straw could be spun into gold, and she grew more and more miserable, until at last she began to weep.

ZH: 可怜的磨坊主女儿坐在那里，无论如何也想不出该怎么办。她完全不知道怎样才能把稻草纺成金子，越来越难过，最后哭了起来。

Separate root model review: pass — complete matching meaning in story context.

### Group 7

EN: But all at once the door opened, and in came a little man, and said, “Good evening, Mistress Miller; why are you crying so?”

ZH: 忽然，门开了，走进一个小个子男人，说：“晚上好，磨坊主家的姑娘，你为什么哭得这么伤心？”

Separate root model review: pass — complete matching meaning in story context.

### Group 8

EN: “Alas!” answered the girl, “I have to spin straw into gold, and I do not know how to do it.”

ZH: 姑娘回答：“唉！我得把稻草纺成金子，可我不知道怎么纺。”

Separate root model review: pass — complete matching meaning in story context.

### Group 9

EN: “What will you give me,” said the manikin, “if I do it for you?”

ZH: 小矮人问：“要是我替你纺，你给我什么？”

Separate root model review: pass — complete matching meaning in story context.

### Group 10

EN: “My necklace,” said the girl.

ZH: 姑娘说：“我的项链。”

Separate root model review: pass — complete matching meaning in story context.

### Group 11

EN: The little man took the necklace, seated himself in front of the wheel, and “whirr, whirr, whirr,” three turns, and the reel was full; then he put another on, and whirr, whirr, whirr, three times round, and the second was full too.

ZH: 小个子男人拿了项链，坐到纺车前，呼呼呼，转了三圈，线轴就绕满了。他又换上一个，呼呼呼，再转三圈，第二个线轴也满了。

Separate root model review: pass — complete matching meaning in story context.

### Group 12

EN: And so it went on until the morning, when all the straw was spun, and all the reels were full of gold.

ZH: 他就这样一直纺到早晨，把所有稻草都纺完了，每个线轴上都绕满了金线。

Separate root model review: pass — complete matching meaning in story context.

### Group 13

EN: By daybreak the King was already there, and when he saw the gold he was astonished and delighted, but his heart became only more greedy.

ZH: 天刚亮，国王就来了，看见金子，又惊又喜，可心里却更贪婪了。

Separate root model review: pass — complete matching meaning in story context.

### Group 14

EN: He had the miller’s daughter taken into another room full of straw, which was much larger, and commanded her to spin that also in one night if she valued her life.

ZH: 他把磨坊主的女儿带到另一间大得多、也堆满稻草的屋子，命令她，要想活命，就得在一夜之间也把这些稻草纺成金子。

Separate root model review: pass — complete matching meaning in story context.

### Group 15

EN: The girl knew not how to help herself, and was crying, when the door again opened, and the little man appeared, and said, “What will you give me if I spin that straw into gold for you?”

ZH: 姑娘束手无策，正哭着，门又开了，小个子男人出现，问：“要是我替你把这些稻草纺成金子，你给我什么？”

Separate root model review: pass — complete matching meaning in story context.

### Group 16

EN: “The ring on my finger,” answered the girl.

ZH: 姑娘回答：“我手指上的戒指。”

Separate root model review: pass — complete matching meaning in story context.

### Group 17

EN: The little man took the ring, again began to turn the wheel, and by morning had spun all the straw into glittering gold.

ZH: 小个子男人拿了戒指，又转起纺车，到早晨，所有稻草都变成了闪闪发光的金子。

Separate root model review: pass — complete matching meaning in story context.

### Group 18

EN: The King rejoiced beyond measure at the sight, but still he had not gold enough; and he had the miller’s daughter taken into a still larger room full of straw, and said, “You must spin this, too, in the course of this night; but if you succeed, you shall be my wife.”

ZH: 国王见了，高兴得不得了，可金子还是不够。他又把磨坊主的女儿带到一间更大、堆满稻草的屋子，说：“今晚你也得把这些稻草纺完。不过，要是成功了，我就娶你为妻。”

Separate root model review: pass — complete matching meaning in story context.

### Group 19

EN: “Even if she be a miller’s daughter,” thought he, “I could not find a richer wife in the whole world.”

ZH: 他心想：“即使她是磨坊主的女儿，我在全世界也找不到比她更富有的妻子了。”

Separate root model review: pass — complete matching meaning in story context.

### Group 20

EN: When the girl was alone the manikin came again for the third time, and said, “What will you give me if I spin the straw for you this time also?”

ZH: 姑娘独自一人时，小矮人第三次来了，问：“这一次，要是我也替你纺好这些稻草，你给我什么？”

Separate root model review: pass — complete matching meaning in story context.

### Group 21

EN: “I have nothing left that I could give,” answered the girl.

ZH: 姑娘回答：“我已经没有东西可以给你了。”

Separate root model review: pass — complete matching meaning in story context.

### Group 22

EN: “Then promise me, if you should become Queen, your first child.”

ZH: 他说：“那你就答应我，要是你当上王后，就把你的第一个孩子给我。”

Separate root model review: pass — complete matching meaning in story context.

### Group 23

EN: “Who knows whether that will ever happen?” thought the miller’s daughter; and, not knowing how else to help herself in this strait, she promised the manikin what he wanted, and for that he once more span the straw into gold.

ZH: 磨坊主的女儿心想：“谁知道这事会不会发生呢？”她在这困境中实在想不出别的办法，只好答应小矮人的要求。作为交换，他又一次把稻草纺成了金子。

Separate root model review: pass — complete matching meaning in story context.

### Group 24

EN: And when the King came in the morning, and found all as he had wished, he took her in marriage, and the pretty miller’s daughter became a Queen.

ZH: 第二天早晨，国王来了，见一切都如他所愿，便娶了她。美丽的磨坊主女儿就这样成了王后。

Separate root model review: pass — complete matching meaning in story context.

### Group 25

EN: A year after, she had a beautiful child, and she never gave a thought to the manikin.

ZH: 一年后，她生了个漂亮的孩子，早把小矮人抛在脑后。

Separate root model review: pass — complete matching meaning in story context.

### Group 26

EN: But suddenly he came into her room, and said, “Now give me what you promised.”

ZH: 可他忽然来到她房里，说：“现在把你答应我的东西交出来吧。”

Separate root model review: pass — complete matching meaning in story context.

### Group 27

EN: The Queen was horror-struck, and offered the manikin all the riches of the kingdom if he would leave her the child.

ZH: 王后吓坏了，提出把王国里所有的财富都给他，只求他把孩子留给她。

Separate root model review: pass — complete matching meaning in story context.

### Group 28

EN: But the manikin said, “No, something that is living is dearer to me than all the treasures in the world.”

ZH: 可小矮人说：“不，活着的东西对我来说，比全世界的财宝都珍贵。”

Separate root model review: pass — complete matching meaning in story context.

### Group 29

EN: Then the Queen began to weep and cry, so that the manikin pitied her.

ZH: 王后于是放声痛哭，小矮人便可怜起她来。

Separate root model review: pass — complete matching meaning in story context.

### Group 30

EN: “I will give you three days’ time,” said he, “if by that time you find out my name, then shall you keep your child.”

ZH: 他说：“我给你三天时间。要是到时你能查出我的名字，就可以留下孩子。”

Separate root model review: pass — complete matching meaning in story context.

### Group 31

EN: So the Queen thought the whole night of all the names that she had ever heard, and she sent a messenger over the country to inquire, far and wide, for any other names that there might be.

ZH: 王后整夜想着自己听说过的所有名字，还派了个信使到全国各地，四处打听还有哪些名字。

Separate root model review: pass — complete matching meaning in story context.

### Group 32

EN: When the manikin came the next day, she began with Caspar, Melchior, Balthazar, and said all the names she knew, one after another; but to every one the little man said, “That is not my name.”

ZH: 小矮人次日来时，她先说卡斯帕、梅尔基奥、巴尔塔扎，然后把自己知道的名字一个接一个地说出来。可每说一个，小个子男人都回答：“这不是我的名字。”

Separate root model review: pass — complete matching meaning in story context.

### Group 33

EN: On the second day she had inquiries made in the neighborhood as to the names of the people there, and she repeated to the manikin the most uncommon and curious.

ZH: 到了期限的第二天，她又派人在附近打听当地人的名字，把其中最罕见、最古怪的几个说给小矮人听。

Separate root model review: pass — complete matching meaning in story context.

### Group 34

EN: “Perhaps your name is Shortribs, or Sheepshanks, or Laceleg?” but he always answered, “That is not my name.”

ZH: “也许你叫短肋骨、羊腿，或者花边腿？”可他总是回答：“这不是我的名字。”

Separate root model review: pass — complete matching meaning in story context.

### Group 35

EN: On the third day the messenger came back again, and said, “I have not been able to find a single new name, but as I came to a high mountain at the end of the forest, where the fox and the hare bid each other good night, there I saw a little house, and before the house a fire was burning, and round about the fire quite a ridiculous little man was jumping: he hopped upon one leg, and shouted— “To-day I bake, to-morrow brew, The next I’ll have the young Queen’s child. Ha! glad am I that no one knew That Rumpelstiltskin I am styled.”

ZH: 第三天，信使又回来了，说：“我一个新名字也没找到。不过，我来到森林尽头的一座高山，那地方狐狸和野兔会互道晚安。我在那里看见一间小屋，屋前燃着火。一个模样十分可笑的小个子男人正围着火跳来跳去，他单脚跳着，喊道：‘今天我烘烤，明天我酿酒，后天就把年轻王后的孩子带走。哈！真高兴，谁也不知道，我的名字叫龙佩尔施蒂尔茨金。’”

Separate root model review: pass — complete matching meaning in story context.

### Group 36

EN: You may think how glad the Queen was when she heard the name!

ZH: 你可以想象，王后听到这个名字时有多高兴！

Separate root model review: pass — complete matching meaning in story context.

### Group 37

EN: And when soon afterwards the little man came in, and asked, “Now, Mistress Queen, what is my name?” at first she said, “Is your name Conrad?”

ZH: 不久，小个子男人来了，问：“王后娘娘，我叫什么名字？”她先说：“你叫康拉德吗？”

Separate root model review: pass — complete matching meaning in story context.

### Group 38

EN: “No.”

ZH: “不是。”

Separate root model review: pass — complete matching meaning in story context.

### Group 39

EN: “Is your name Harry?”

ZH: “你叫哈里吗？”

Separate root model review: pass — complete matching meaning in story context.

### Group 40

EN: “No.”

ZH: “不是。”

Separate root model review: pass — complete matching meaning in story context.

### Group 41

EN: “Perhaps your name is Rumpelstiltskin?”

ZH: “也许你叫龙佩尔施蒂尔茨金？”

Separate root model review: pass — complete matching meaning in story context.

### Group 42

EN: “The devil has told you that! the devil has told you that!” cried the little man, and in his anger he plunged his right foot so deep into the earth that his whole leg went in; and then in rage he pulled at his left leg so hard with both hands that he tore himself in two.

ZH: 小个子男人叫道：“是魔鬼告诉你的！是魔鬼告诉你的！”他气得把右脚狠狠跺进地里，整条腿都陷了进去。接着，他又怒气冲冲地用双手使劲拉自己的左腿，竟把自己撕成了两半。

Separate root model review: pass — complete matching meaning in story context.
