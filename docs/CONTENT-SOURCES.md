# Short stories and small texts

**Current selection (2026-12-18, #27):** only established classical-author works,
familiar named tales/fables and the two famous standalone proverbs are active.
The 310 Storybook entries, 298 untitled numbered Lin Shu fables and generic
proverb anthology are retired from the app. The source inventories below retain
historical import and rights evidence; they are not the current shipped counts.
See [README](../README.md) for the active inventory.

The library contains standalone works rather than chapters or audiobook volumes.
African Storybook and Aesop imports contain at most 1,000 words per language;
complete short classics allow up to 3,000 words. Imported source texts are not
automatically rewritten. A separate [scheduled generation workflow](mandarin-generation.md)
can add explicitly unreviewed machine translations. Missing translations are
presented as learning-language-only texts.

## African Storybook / Global Storybooks

310 texts are imported from these pinned source snapshots:

- [asp-source](https://github.com/global-asp/asp-source/tree/b5c3d5b2266ad936e5f20fa878e839b32b02b4ba)
- [global-asp](https://github.com/global-asp/global-asp/tree/37aa41c3bf929b09adaebbefb763d8c6770ff2bf)

Only files explicitly marked `CC-BY` are included. The exact version comes from each language README’s per-story license link
([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) or
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). For Global ASP files
without an index entry, the repository’s explicit CC BY 4.0 default applies.
An index that conflicts with the compact file marker is excluded; an absent
ASP source license fails the import.
Non-commercial and share-alike files are excluded. Each included language retains
its author, translator when supplied, localized title, license, and exact pinned
source URL. No illustrations or recordings are imported. Original page boundaries
are retained as listening passages and whitespace is normalized; the text is not
rewritten. A page can contain multiple sentences. Matching page counts are required
for bilingual playback; translations with mismatched counts are excluded.

Included language versions: English 308, French 93, Spanish 36, German 35,
Portuguese 90, Italian 30, Simplified Mandarin 54, Russian 19. Coverage varies by story. This is source correspondence,
not a claim that translations have undergone an independent linguistic review.

Reproduce with Python 3 and git:

```sh
python3 scripts/import-storybooks.py
```

For an existing source capture, supply `--source-root /path/to/snapshots` containing
the `asp-source` and `global-asp` checkouts at the pinned revisions. The importer
refuses mismatched revisions and produces deterministic `catalogue.json`.

## Aesop

The supplemental `aesop.json` is imported from the public-domain Townsend
translation. See its source records and `scripts/sources/` provenance files.
These are individual fables, not a serialized book. The existing bilingual
Tortoise and Hare is preserved rather than duplicated in the imported collection.

## Existing texts

The previous three brief poem/fable/proverb entries retain their identifiers for
saved progress. The former Little Prince chapter is removed from the catalogue
to keep the app focused on standalone short works; saved progress is not erased.

The application's MIT license covers code, not these separately credited texts.

## English–Mandarin priority

The [translation-quality policy](TRANSLATION-QUALITY.md) defines semantic acceptance
and review evidence; the [bounded alignment audit](CLASSIC-ALIGNMENT-AUDIT.md)
records edition mismatches and what current source/page correspondence proves.
Existing playback availability is not a verified translation-quality claim.

The pinned Global ASP `zh` source supplies 54 Simplified Chinese translations
for spoken Mandarin, all aligned with existing English stories. These retain
the source translator and the individual CC BY license; no automatic
translation or independent linguistic review is claimed. The same aligned
pair supports learning Mandarin with English or English with Mandarin.

[The ordered translation backlog](mandarin-translation-backlog.json) records
56 available pairs (54 story pairs and two standalone proverbs) separately from 827 English works awaiting Mandarin
translation. Untranslated works are ordered shortest first, then by stable ID,
and remain pending until real, credited, aligned translations are supplied.
They are not queued as if Mandarin text already existed. Rebuild this inventory
after importing content with:

```sh
node --experimental-strip-types scripts/build-mandarin-backlog.mjs
```

This is the P1 content pair before further language expansion. Existing language
preferences remain on the listener's device; Mandarin is selected in Settings
as **普通话（简体中文）** and uses the `zh-CN` speech locale.

## British and European short classics

259 complete English works are imported from pinned Project Gutenberg HTML snapshots:

- 36 Saki stories from [Beasts and Super-Beasts](https://www.gutenberg.org/ebooks/269), the 1914 John Lane, The Bodley Head edition.
- 2 Oscar Wilde tales, **The Nightingale and the Rose** and **The Selfish Giant**, from [The Happy Prince, and Other Tales](https://www.gutenberg.org/ebooks/902), David Nutt's seventh impression (1910). Its title page records the collection's first edition in May 1888; collection and source-edition dates are not presented as independently researched first-publication dates for each tale.
- 192 Grimm fairy tales and children's legends from [Household Tales](https://www.gutenberg.org/ebooks/5314), translated by Margaret Hunt. The English translation's 1884 publication is supported by the [University of Liège catalogue](https://donum.uliege.be/handle/2268.1/14587).
- 29 Hans Christian Andersen tales from [What the Moon Saw: and Other Tales](https://www.gutenberg.org/ebooks/27000), explicitly translated by H. W. Dulcken and published by George Routledge and Sons in 1866 on the source title page. An edition without an identified translator was not used.

These sources identify the editions as public domain; the authors and credited translators died more than 100 years ago. No modern summaries, biographies, illustrations or recordings are copied into the text import. Every entry retains author, translator where relevant, edition label, source links and license credits.

The classics selection allows **up to 3,000 words** per whole standalone work. Longer tales are omitted in full, never truncated or split into apparent independent chapters. Thus the long, internally serialized **What the Moon Saw** is excluded as a whole. Two Grimm works with antisemitic stereotypes (**The Good Bargain** and **The Jew Among Thorns**) are omitted from this learning selection. Exact per-source exclusions and word counts, source hashes and download URLs are recorded in `scripts/sources/classics-provenance.json`. The original African Storybook/Aesop import limits stay unchanged.

Reproduce with `pnpm install` and `node scripts/import-classics.mjs`. The importer uses the existing development-only HTML parser, retains all narrative blocks including verse and internal headings without duplicating nested text, removes page numbers/illustration captions/footnote markers, normalizes whitespace and splits listening passages at sentence boundaries (joining common honorific abbreviations). No reading text is fetched dynamically by listeners.

New classics currently have English text only. They enter the shortest-first Mandarin translation backlog honestly as awaiting translation; they do not receive placeholder Chinese. Mandarin narration priority is unchanged. Saki is labelled British literary tradition; Grimm German and Andersen Danish literary traditions follow the source classifications. Wilde's origin entry is London publication provenance, not a claim that the Irish author was British. Original story publication years remain unknown unless separately verified; source-edition years are clearly distinguished.

## Historical Chinese Aesop translation

298 complete short fable texts from the Lin Shu / Yan Peinan / Yan Qu Chinese edition are bundled as a **distinct historical source edition**, not attached to the Townsend English texts as if they were aligned translations. Their Classical Chinese wording and translator interpretations differ from the English edition. They are labelled **Classical Chinese** and **Historical translations**; they are not modern Mandarin-learning adaptations.

The source is [Wikisource's 伊索寓言 (林紓), revision2516645](https://zh.wikisource.org/w/index.php?title=%E4%BC%8A%E7%B4%A2%E5%AF%93%E8%A8%80_(%E6%9E%97%E7%B4%93)&oldid=2516645). Both the original Traditional Chinese and Wikisource's mechanical **zh-hans** script-conversion HTML are pinned with SHA256 hashes. Simplified display does not modernize the language. The preface is dated1902; that date is described as a preface date rather than asserted as the first publication year. The original entries are untitled: numbered labels and opening-text snippets are editorial browsing aids.

Wikisource separately marks the Chinese translation as public domain in the United States and countries with copyright terms of life plus80 years or less, identifying1942 as the last credited translator's death year. This is not a claim of universal public-domain status. The source page retains its original/translation rights distinction; application MIT code licensing does not replace it.

The captured transcription contains299 separate narrative units. One unit with unresolved missing-character squares is excluded in full rather than reconstructed. Its exact text, source number and reason are in `scripts/sources/linshu-provenance.json`. Translator commentaries beginning〈畏廬曰〉are retained separately in the Chinese language credit notes, including any source lacuna marker in those notes; they are not silently merged into fable audio. No existing English or Chinese passage, story ID or audio key is changed. This historical import adds no English-aligned pairs; the298 additions are explicitly Chinese-only editions. No unsupported English alignment is claimed.

Reproduce with `node scripts/import-linshu.mjs`, then regenerate pinyin with `pnpm --filter @lingualisten/web generate:pinyin`. The importer uses the existing development-only DOM parser; no new browser dictionary or translation API is required.

## Existing public-library proverb translations

Two entire proverbs already present in the starter anthology are also available as separate English–Chinese entries: **The early bird catches the worm.** and **Better late than never.** They use direct Tatoeba pairs from the [FAS public translation library](https://docs.freeappstore.online/public-translations/), not newly generated translations. Their separate English and Chinese sentence-owner names, source IDs/URLs and CC BY 2.0 FR license are preserved in each language's credits. Current upstream sentence owners are credited as contributors, not asserted to be the original authors of traditional proverbs. FAS marks the imported pairs unreviewed; no extra human review is claimed. No third-party audio is imported.

The selected text records are pinned in `scripts/sources/public-proverbs-pairs.json`; reproduce with `node scripts/import-public-proverbs.mjs`. A complete search of the current 970 English–Mandarin pairs found three exact existing passage matches and no fully covered multi-passage works. The third match was one line in Rain, which already has Chinese, and was not substituted. The original ten-proverb anthology is unchanged and is not falsely marked fully translated.

## Russian

Russian (`ru`, device locale `ru-RU`, selector **Русский**) adds 19 existing-page-aligned translations to the same 310 story entries; no new story IDs or existing language arrays change. Eleven translations carry explicit CC BY 3.0 index links; eight Russian files absent from the language index use the pinned repository’s explicit CC BY 4.0 default. Translator names (including Ania Voznaia, Elena León, Eve Mekhlis, Eve Mekhlis-Voyna and @_balyasnikova where credited), localized titles and exact source URLs remain in the per-language credits. Files marked non-commercial in the Russian README are excluded, including 0002, 0003, 0009, 0030 and 0067. This is source page correspondence, not an independent linguistic review. All 19 have English counterparts, so both learning directions work.

The approved public [FAS model catalogue](https://api.freeappstore.online/v1/generation/models), checked 2026-12-17, lists Piper `ru_RU-denis-medium` / `denis` (CC0 dataset) but marks Android, iOS, desktop and browser runners unsupported. Kokoro has no Russian voice. Russian therefore uses installed device speech, and no unusable Russian generation set is registered. The existing platform [#878](https://github.com/freeappstore-online/platform/issues/878) tracks the Russian runner/phonemizer gap; approval of a model package alone does not make narration runnable. English shared recordings remain reusable when Russian is paired with English.
