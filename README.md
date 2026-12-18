**Current policy (#35):** Hard caps are removed. Sentences stay intact by default; optional semicolon pauses use complete meaningful clauses. See [sentence integrity](docs/SENTENCE-INTEGRITY.md). Earlier strict-limit descriptions below are historical.

# LinguaListen

Short stories, fables, poems and small texts for brief language-listening sessions.
Each work stands on its own; the library does not contain serialized audiobook
chapters. Listen to aligned passages in the language you are learning and a
language you know, or use learning-language-only playback when a translation is
not available.

Live: https://lingualisten.freeappstore.online/

```sh
pnpm install
pnpm dev
```

Checks: `pnpm typecheck`, `pnpm test`, `pnpm build`, `fas check`, and
`fas screencheck`. Push to `main` deploys through GitHub Actions.

The active catalogue contains **606 standalone classic and familiar text entries**:
311 Townsend Aesop fables, 259 British/European classics, 32 separately credited
fairy-tale and Russian/English editions, Frost's *The Road Not Taken*, the existing
*Tortoise and the Hare*, and two well-known bilingual proverbs. There are 593
English, two each French/Spanish/German/Portuguese/Italian, 11 Russian and 16
Chinese versions. Fourteen entries have English–Chinese passage arrays; availability
is not semantic certification. Named historical Grimm translations remain separate
Classical Chinese reading editions, not modern Mandarin learning pairs.

The African Storybook / Global Storybooks collection, 298 untitled numbered Lin Shu
fables and the generic *Proverbs of the World* anthology are excluded from the
active catalogue by the owner's current classics-only selection (#27). Source
imports and provenance remain archived in the repository. Excluded works are not
bundled as reading texts, listed in authors/collections or queued by current
generation and narration jobs. Saved filters referring only to removed material
reset to All; valid saved preferences remain. Familiar classics appear first;
other established classical-author works remain browsable. Some complete classic
tales exceed 3,000 words. Search by title or author, filter by type, author, label,
origin, translation or length, and use **Show more texts** for the full selection.

Three fables have original AI-generated story illustrations in library cards and the reader (the Fox scene also accompanies the Tolstoy edition). Images are optional, bundled for offline use, and credited in Story details. See [image provenance and generation prompts](docs/STORY-ILLUSTRATIONS.md).

Text, author, translator, source and license credits are available in each
work's **Source & credits** section. The code's MIT license does not replace
those content licenses. See [content sources and reproduction](docs/CONTENT-SOURCES.md).

Rebuild the Aesop selection from its bundled source snapshot with
`node scripts/import-aesop.mjs`; rebuild Storybooks with
`python3 scripts/import-storybooks.py`. The latter checks out pinned source
revisions and preserves the individual language's license.

FAS community narration is registered by
[Register short-text narration](.github/workflows/community-narration.yml)
when the catalogue changes on `main`, or by manual workflow dispatch. The
workflow uses the repository's GitHub OIDC identity, creates or reuses one
Kokoro v1.0 voice set per supported language, and queues unique public passages
under stable content hashes. It publishes the set identifiers in
`web/public/narration.json` and starts a deployment. Re-running it is idempotent.
Preview the request counts locally without authentication or writes:

```sh
node --experimental-strip-types web/scripts/register-narration.mjs --dry-run
```

Registration queues work for contributing devices; it does not mean every
recording is ready. Playback reads the public accepted-audio manifests and
prefers generated narration when available. Missing or failed audio falls back
to the device's speech engine. FAS currently supplies generator voices for
English, French, Spanish, Portuguese, Italian and Mandarin; German uses device speech.
The screen shows which recordings are available. Listeners need no account,
model download or API key.

Listening progress and preferences stay on the device. The app shell and bundled
texts support offline use after the service worker finishes caching; generated
audio is fetched online, with device speech available offline when the browser
has an installed voice.

English–Mandarin is the current P1 content pair. Ten fables now use direct-assistant Mandarin renditions with complete separate model review: **The Lion and the Mouse**, **The Fox and the Grapes** (Townsend), **The North Wind and the Sun**, **The Town Mouse and the Country Mouse**, **The Crow and the Pitcher**, **The Dog and the Shadow**, **The Wolf and the Lamb**, **The Ants and the Grasshopper**, **The Fox and the Crow**, and **The Hen and the Golden Eggs**. See [the first three reviews](docs/DIRECT-MANDARIN-FABLES-REVIEW.md) and [the complete Town Mouse review and text](docs/TOWN-MOUSE-MANDARIN-REVIEW.md). The [paragraph-first three-story review](docs/PARAGRAPH-MANDARIN-REVIEW.md) records the new complete story translations, separate review and posthoc sentence maps. The [additional three-story review](docs/MORE-DIRECT-FABLES-REVIEW.md) covers Ants/Grasshopper, Fox/Crow and Hen/Golden Eggs. These are model-reviewed, not human-verified or guaranteed translations. The five original platform-generated works remain in their immutable manifest as historical evidence. Little Red-Cap now uses a complete paragraph-first direct Mandarin replacement with 33 narrative paragraphs and 54 matching audio groups; see [its full review](docs/RED-CAP-DIRECT-REVIEW.md). There is also one directly translated Tolstoy sample
and two complete bilingual proverbs reused from the
FAS public translation library with separate CC BY 2.0 FR source credits.
[The translation backlog](docs/mandarin-translation-backlog.json) separately
tracks the 579 English works still awaiting Mandarin translation, shortest first.
The five priority platform-generated works and one direct-assistant sample retain
their generation and review provenance; see [generation](docs/mandarin-generation.md),
[the sample review](docs/MANDARIN-SAMPLE-REVIEW.md) and
[the learning-pair quality criteria](docs/TRANSLATION-QUALITY.md).
The language pair works in either learning direction; select Mandarin as
**普通话（简体中文）** in Settings.

Mandarin narration uses **Kokoro v1.0 / `zm_yunxi`**. Aligned Mandarin passages have
generation priority 1000, their aligned English passages have priority 900,
Chinese-only editions have priority 800, and other clips have priority 0. This puts paired learning audio ahead of historical source-only readings and the older English
backlog. Re-registration updates priorities on existing jobs without
replacing their accepted recordings. The workflow checks that FAS retains
the requested priorities. Use the workflow’s `status_only` option to read
waiting, leased, uploaded, accepted and rejected counts without changing work.

Languages, device voices, playback order, speed, pauses and pinyin preferences
live in **Settings**, opened from the header gear or language indicator. The
Library's visible **Filters** button opens author, type, label, origin, length
and translation filters, with an active selection summary and reset. Filters
apply to each collection and stay saved on the device. The library keeps search
and Filters visible while scrolling; the reader keeps transport
controls available. Opening Settings pauses playback and returning preserves
the passage, search, pagination and scroll position without automatically resuming.

The app menu has **All**, **My favourites**, **History** and **Authors**. Use the heart beside
a story or in the reader to save it. History contains each story once, ordered by
its latest actual playback; opening a story without playing it does not add an
entry. Favourites and history stay on the device. Each collection retains its
own search and pagination while navigating, and the reader's back button returns
to the collection it came from. Listening progress remains accessible from History.

**Authors** searches the complete catalogue across languages. Profiles list each
author's works, nine sourced biographies or source-credit notes, and four credited
public-domain portraits. Unknown biographies and publication dates stay explicitly
unrecorded. **Story details** in the reader shows author, source edition/year,
first publication when verified, translators, languages, length, origin, labels,
image attribution and source/license links. See [author and image sources](docs/AUTHOR-SOURCES.md).

The British/European selection contains 36 Saki stories, two Oscar Wilde tales,
192 Grimm tales and 29 Andersen tales. These additions currently have English text
only. Library availability notes explain translation gaps. From Authors, choose
**Read in English** to open an original without changing the saved learning
language; the reader and header identify that temporary source-language view.
When learning English, **Include English-only texts** reveals classics hidden by
the known-language translation filter. Reproduce the import with
`node scripts/import-classics.mjs`.

Settings provides separate **Learning-language speed** (default **0.85×**) and
**Known-language speed** (default **1×**). Both generated audio and browser speech
use the role's rate in every playback order and passage replay. A previously
saved shared speed migrates to both missing role preferences without replacing
new choices. Temporary original-language reading honors a matching saved
known-language rate. Automatic Mandarin device speech prefers ordinary
system voices such as Tingting over character voices such as Eddy. A saved
per-language voice selection overrides Automatic. Device voice quality depends
on installed voices; generated Kokoro narration is a separate audio source and
is preferred whenever an accepted recording exists.

Settings also offers **Show Mandarin pinyin** and **Pinyin font size** (12–32px,
16px by default). Tone-marked pinyin appears below Mandarin learning passages,
before their translations, and follows the app's overall text-size preference.
Pinyin for bundled Chinese passages and default voiced chunks is generated during builds.
Custom chunks use the pinned [pinyin-pro](https://pinyin-pro.cn/en/use/pinyin.html)
library on demand, also cached for offline use. Regenerate the bundled transcripts with
`pnpm --filter @lingualisten/web generate:pinyin`, or verify with
`pnpm --filter @lingualisten/web generate:pinyin --check`. Source text and narration keys
remain unchanged.

Existing translated texts can be reused independently of speech generation.
The [FAS public translation library](https://freeappstore.online/app/translations)
contains a bounded imported corpus; it is not an arbitrary translation service.
All 970 English–Mandarin pairs were compared with the existing English passages:
three exact passage matches, no fully covered multi-passage works. The two whole
matched proverbs are included separately; the former generic anthology is excluded
from the active catalogue.
Reproduce them with `node scripts/import-public-proverbs.mjs`.

The Lin Shu / Yan Peinan / Yan Qu translation's 298 historical Chinese fables
remain in the source archive, excluded from this current recognizable-title
selection. Source edition and translator notes are retained; reproduce the archive
with `node scripts/import-linshu.mjs`.

Little Red-Cap’s former 70-unit machine candidate remains archived. Its current
Hunt edition retains the exact complete wording in 33 original narrative paragraphs,
with a separately model-reviewed Mandarin replacement and 54 matching audio groups.
Review of text does not certify audio pronunciation or physical iPhone playback.
Historical Chinese candidates and version differences are documented in
[the research note](docs/mandarin-classics-source-research.md).
FAS supports shared translation publication through the existing approved-model
[generation workflow](docs/mandarin-generation.md), alongside shared narration.
The earlier [platform #1056](https://github.com/freeappstore-online/platform/issues/1056)
request records the original capability request.

Active labels include Classics, Folklore, Fairy tales and Sayings. Origin evidence is available in each work’s **Source & credits**;
unknown provenance stays explicitly unrecorded. See [label definitions and sources](docs/CATALOGUE-LABELS.md).

Local desktop LLM translations: [setup and task workflow](docs/LOCAL-TRANSLATIONS.md).
