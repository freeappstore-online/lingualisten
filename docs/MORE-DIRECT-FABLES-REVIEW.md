# Additional paragraph-first Mandarin fables
#28 · 2026-12-18

Translator: GPT-6 / OpenAI assistant. Separate complete-text and mapping reviewer: root GPT-6 agent. All three complete works and 16 final sentence groups passed the separate model review after the correction below. No human verification is claimed.

## Source and method

Exact Townsend English from the bundled Project Gutenberg 21 snapshot, public domain; direct Mandarin text CC0-1.0. The chosen edition has meat (Fox/Crow) and a hen (Golden Eggs). All three are single narrative paragraphs in the snapshot. Complete stories and paragraphs were read and translated first; sentence groups were derived afterwards, retaining canonical source arrays and source-bound mappings. No local model inference or separate sentencewise translation calls were used.

Snapshot SHA-256: 48f2d310226e175250988747ba4c81ff832a218b83c141b38c6dc047a25c1958

The immutable initial full-paragraph drafts are in `MORE-DIRECT-FABLES-DRAFTS.json`, frozen at commit `7c91d04`. The root reviewer then compared all final source/target groups in full story context and approved these exact versions. This is a separate model review, not an independent human review or quality guarantee.

## Review notes

Ant reply and Fox flattery each span two complete grammatical sentences already stored as separate canonical source units. Matching quotation marks carry across those sentence units in both languages. No words or sentence interiors were cut; the complete paragraph reconstructs the full dialogue. These are sentence groups, not isolated short clauses generated to fit audio limits.

### Separate review correction and decision

Ants and Hen needed no wording changes. In Fox group 5, the initial `狐狸这些话都是骗人的；可是乌鸦急于反驳他对自己嗓音的暗讽` became `狐狸说这些话，是存心骗人；可是乌鸦急于反驳狐狸对她嗓音的暗讽`. This preserves the fox’s deceitful intent without asserting that every beauty claim is factually false, and disambiguates the fox as speaker and the female crow’s voice as the object of the insinuation. The immutable draft artifact remains unchanged.

The root reviewer independently reread all final 16 source/target groups and this exact corrected clause, approving all three works without unresolved material defects. Existing canonical source arrays stay unchanged: open quotations span complete grammatical sentences, not chopped words or unfinished sentence interiors. Changing either language or mapping invalidates the affected review; recheck complete context and update hashes. Pronunciation and physical-device audio behavior require separate checks and are not certified here.

## Exact texts and complete group checklist

### aesop-the-ants-and-the-grasshopper-3c67fb0a

Source array SHA-256: 316534023592996587f38a4bdf963414a24d126fbc5a66ec3f565806c1bdb90a

Target array SHA-256: cbd4246b0112ad50cdc38944628d9407dfaf4874054765188c04c0732c7387be

Full Mandarin paragraph: 蚂蚁们趁着一个晴朗的冬日，把夏天收集的粮食拿出来晾晒。一只蚱蜢饿得快要死了，从旁边经过，恳切地乞求一点食物。蚂蚁们问他：“你夏天为什么不储存些食物呢？”他回答：“我没有足够的空闲时间。那些日子我都在唱歌。”蚂蚁们便嘲笑他说：“你既然蠢到整个夏天都在唱歌，到了冬天，就只好饿着肚子跳着舞上床睡觉了。”

Group 1

EN: THE ANTS were spending a fine winter’s day drying grain collected in the summertime.

ZH: 蚂蚁们趁着一个晴朗的冬日，把夏天收集的粮食拿出来晾晒。

Reviewed coverage: Fine winter day and summer-collected grain drying remain; not a summer scene.

Group 2

EN: A Grasshopper, perishing with famine, passed by and earnestly begged for a little food.

ZH: 一只蚱蜢饿得快要死了，从旁边经过，恳切地乞求一点食物。

Reviewed coverage: Grasshopper is dying of famine and earnestly requests a little food.

Group 3

EN: The Ants inquired of him, “Why did you not treasure up food during the summer?”

ZH: 蚂蚁们问他：“你夏天为什么不储存些食物呢？”

Reviewed coverage: Ants ask why summer provisions were not stored.

Group 4

EN: He replied, “I had not leisure enough.

ZH: 他回答：“我没有足够的空闲时间。

Reviewed coverage: Claim of insufficient leisure retained as the grasshopper’s excuse.

Group 5

EN: I passed the days in singing.”

ZH: 那些日子我都在唱歌。”

Reviewed coverage: Days passed in singing retained, preserving the irony with the leisure excuse.

Group 6

EN: They then said in derision: “If you were foolish enough to sing all the summer, you must dance supperless to bed in the winter.”

ZH: 蚂蚁们便嘲笑他说：“你既然蠢到整个夏天都在唱歌，到了冬天，就只好饿着肚子跳着舞上床睡觉了。”

Reviewed coverage: Derision, foolish summer singing and winter dancing supperless to bed remain; no rescue or different moral added.

### aesop-the-fox-and-the-crow-3d804fd6

Source array SHA-256: 85a14836e8fb21eb44fa5838c4da9cb24fa0bb7359c67a5b461362ab5b17faea

Target array SHA-256: 95debe6850efbdb4df7f5d760ca6704f34fa8fe367994ace404683a0760ee6cd

Full Mandarin paragraph: 一只乌鸦偷了一小块肉，栖在树上，用嘴叼着那块肉。一只狐狸看见了，也想把那块肉据为己有，便使了个狡计，结果得逞了。他赞叹道：“这只乌鸦体态优美，容貌秀丽，真是漂亮极了！哎呀，要是她的嗓音也能像她的容貌一样美，她就当之无愧地称得上百鸟女王了！”狐狸说这些话，是存心骗人；可是乌鸦急于反驳狐狸对她嗓音的暗讽，便大声呱呱叫起来，肉也掉了下去。狐狸赶紧把肉捡了起来，对乌鸦说道：“好乌鸦，你的嗓音倒是没问题，可惜脑子不够聪明。”

Group 1

EN: A CROW having stolen a bit of meat, perched in a tree and held it in her beak.

ZH: 一只乌鸦偷了一小块肉，栖在树上，用嘴叼着那块肉。

Reviewed coverage: Female crow stole a bit of meat, perched in a tree and held it in her beak. No cheese substitution.

Group 2

EN: A Fox, seeing this, longed to possess the meat himself, and by a wily stratagem succeeded.

ZH: 一只狐狸看见了，也想把那块肉据为己有，便使了个狡计，结果得逞了。

Reviewed coverage: Fox desires that meat and succeeds by a wily strategy; narrator’s early statement of success remains.

Group 3

EN: “How handsome is the Crow,” he exclaimed, “in the beauty of her shape and in the fairness of her complexion!

ZH: 他赞叹道：“这只乌鸦体态优美，容貌秀丽，真是漂亮极了！

Reviewed coverage: Shape and complexion are praised as beauty; 容貌秀丽 conveys fair appearance without inventing white feathers.

Group 4

EN: Oh, if her voice were only equal to her beauty, she would deservedly be considered the Queen of Birds!”

ZH: 哎呀，要是她的嗓音也能像她的容貌一样美，她就当之无愧地称得上百鸟女王了！”

Reviewed coverage: Voice conditional and deserved Queen of Birds status remain; 百鸟女王 retains female title.

Group 5

EN: This he said deceitfully; but the Crow, anxious to refute the reflection cast upon her voice, set up a loud caw and dropped the flesh.

ZH: 狐狸说这些话，是存心骗人；可是乌鸦急于反驳狐狸对她嗓音的暗讽，便大声呱呱叫起来，肉也掉了下去。

Reviewed coverage: Deceitful praise, crow’s urgency to refute the insinuation, loud caw and dropped meat all remain.

Group 6

EN: The Fox quickly picked it up, and thus addressed the Crow: “My good Crow, your voice is right enough, but your wit is wanting.”

ZH: 狐狸赶紧把肉捡了起来，对乌鸦说道：“好乌鸦，你的嗓音倒是没问题，可惜脑子不够聪明。”

Reviewed coverage: Fox quickly retrieves meat, addresses crow, grants sufficient voice but criticizes intelligence.

### aesop-the-hen-and-the-golden-eggs-b71383a4

Source array SHA-256: 7130328d11faa79e208f240b90091fd0365347f6f08f3c8e4bac63ef7f92a103

Target array SHA-256: 3c75b160e20c95146b363bee9a1167999944e12025646ee231a52028e2e9c37a

Full Mandarin paragraph: 一个住在乡间小屋里的人和他的妻子养着一只母鸡，每天都下一枚金蛋。他们猜想，母鸡肚子里一定有一大块金子，为了把金子取出来，就把母鸡杀了。杀了母鸡之后，他们惊讶地发现，这只母鸡和他们养的其他母鸡没有任何不同。这对愚蠢的夫妇想一下子发财，结果却断送了自己原本每天都能稳稳得到的收益。

Group 1

EN: A COTTAGER and his wife had a Hen that laid a golden egg every day.

ZH: 一个住在乡间小屋里的人和他的妻子养着一只母鸡，每天都下一枚金蛋。

Reviewed coverage: Cottager and wife jointly possess a hen producing one golden egg every day. No goose/farmer substitution.

Group 2

EN: They supposed that the Hen must contain a great lump of gold in its inside, and in order to get the gold they killed it.

ZH: 他们猜想，母鸡肚子里一定有一大块金子，为了把金子取出来，就把母鸡杀了。

Reviewed coverage: Couple’s belief in an internal lump of gold is attributed to them; killing has the stated extraction purpose.

Group 3

EN: Having done so, they found to their surprise that the Hen differed in no respect from their other hens.

ZH: 杀了母鸡之后，他们惊讶地发现，这只母鸡和他们养的其他母鸡没有任何不同。

Reviewed coverage: Surprise and no difference from their other hens remain; no added operation or treasure.

Group 4

EN: The foolish pair, thus hoping to become rich all at once, deprived themselves of the gain of which they were assured day by day.

ZH: 这对愚蠢的夫妇想一下子发财，结果却断送了自己原本每天都能稳稳得到的收益。

Reviewed coverage: Foolish couple hopes for immediate riches and loses assured daily gain; no additional moral.

