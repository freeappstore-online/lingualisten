# Short stories and small texts

The library contains standalone works rather than chapters or audiobook volumes.
African Storybook and Aesop imports contain at most 1,000 words per language;
complete short classics allow up to 3,000 words. No automatic translations are
created. Missing translations are presented as learning-language-only texts.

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
Portuguese 90, Italian 30, Simplified Mandarin 54. Coverage varies by story. This is source correspondence,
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

The pinned Global ASP `zh` source supplies 54 Simplified Chinese translations
for spoken Mandarin, all aligned with existing English stories. These retain
the source translator and the individual CC BY license; no automatic
translation or independent linguistic review is claimed. The same aligned
pair supports learning Mandarin with English or English with Mandarin.

[The ordered translation backlog](mandarin-translation-backlog.json) records
54 available pairs separately from 827 English works awaiting Mandarin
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
