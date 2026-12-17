# Short stories and small texts

The library contains standalone works rather than chapters or audiobook volumes.
New imports contain at most 1,000 words per language; no automatic translations are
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
54 available pairs separately from 568 English works awaiting Mandarin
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
