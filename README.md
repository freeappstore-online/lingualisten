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

The catalogue currently contains 1,215 standalone text entries: 310 African
Storybook / Global Storybooks works, 311 public-domain Aesop fables, 259 British
and European classics, 298 distinct historical Chinese Aesop editions, two
bilingual proverbs and three existing brief texts, plus 32 separately credited
fairy-tale and Russian/English editions. There are 902 English, 96 French, 39 Spanish, 38 German,
93 Portuguese, 33 Italian, 30 Russian and 362 Chinese versions. Of those Chinese entries,
62 have corresponding English passage arrays; this is availability, not semantic certification.
298 are Classical Chinese editions in simplified
characters and are not modern Mandarin adaptations. Counts overlap across languages; not every
work has every translation. Storybook imports contain at most 1,000 words per
language; some complete classic tales exceed 3,000 words. Search by title or author, filter by type, author, catalogue label, country/cultural origin, translation or length,
and use **Show more texts** to browse the entire selection.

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

English–Mandarin is the current P1 content pair. There are 54 credited,
page-aligned story pairs and two complete bilingual proverbs reused from the
FAS public translation library with separate CC BY 2.0 FR source credits.
[The translation backlog](docs/mandarin-translation-backlog.json) separately
tracks the 840 English works still awaiting Mandarin translation, shortest first.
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
matched proverbs are included separately; the original anthology remains unchanged.
Reproduce them with `node scripts/import-public-proverbs.mjs`.

The Lin Shu / Yan Peinan / Yan Qu translation supplies 298 complete historical
Chinese fables, with source edition and translator notes retained. Use
**Include Chinese-only texts** to read these unpaired editions, or filter by
**Classical Chinese**. They are not assigned to different English versions as
fake parallel translations. Reproduce with `node scripts/import-linshu.mjs`.

Little Red-Cap has a platform-generated Mandarin candidate for its exact
70-passage English edition. Machine output remains unreviewed unless an exact-version
review is recorded; generation does not establish meaning or listening quality.
Historical Chinese candidates and version differences are documented in
[the research note](docs/mandarin-classics-source-research.md).
FAS supports shared translation publication through the existing approved-model
[generation workflow](docs/mandarin-generation.md), alongside shared narration.
The earlier [platform #1056](https://github.com/freeappstore-online/platform/issues/1056)
request records the original capability request.

Labels include Classics, Folklore, African Storybook
and Sayings. Origin evidence is available in each work’s **Source & credits**;
unknown provenance stays explicitly unrecorded. See [label definitions and sources](docs/CATALOGUE-LABELS.md).
