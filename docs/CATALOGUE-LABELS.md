# Authors, labels and origins

The library has separate **Author**, **Label** and **Country / cultural origin**
filters under **Author, labels & origin**. They combine with search, type,
translation coverage and length. The selected language pair remains in force:
for example, Classics currently has no Mandarin translations, so selecting it
in English–Mandarin produces an explicit empty result. Choosing **All in English**
under Translation deliberately broadens the selection. Clearing filters returns
to the bilingual default.

Annotations live in `web/src/data/catalogueMetadata.ts`, separate from generated
content imports. They do not change text, translation credit, story IDs, or
narration input and therefore do not create new recordings. The author filter
normalizes the Aesop entries to **Aesop**; George Fyler Townsend's translation
credit remains in **Source & credits**. Collective attributions such as
“Ghanaian folktale” stay collective rather than acquiring an invented author.

Labels are editorial browsing groups, not asserted upstream tags:

- **Classics**: the 312 Aesop entries and the existing Robert Frost poem.
- **Folklore**: Aesop and works explicitly credited as folktales or traditional.
- **African Storybook**: membership in that imported source collection.
- **Sayings**: the existing proverb collection.

Origins have evidence and a stated basis, visible in **Source & credits**:

- **Greek tradition (ancient)** describes the Aesopic literary tradition, using
  the [source collection's Greek-fable classification](https://www.gutenberg.org/ebooks/21).
  It does not assign every fable to a modern country or establish each tale's
  earliest invention.
- Ghana, Mozambique, South Africa, Uganda and India are used only where the
  original pinned story explicitly credits a corresponding national folktale
  tradition. Each entry links to that exact source file. For examples, see
  [Anansi and Wisdom](https://github.com/global-asp/asp-source/blob/b5c3d5b2266ad936e5f20fa878e839b32b02b4ba/en/0006_anansi-and-wisdom.md)
  and its `Ghanaian folktale` attribution. No country is inferred from language,
  an author's nationality, or a story's setting.
- **Southern Africa (region)**, **Zulu tradition** and **San tradition** preserve
  the source's regional or cultural attribution without assigning a country.
- **United States (publication)** for Frost describes the New York publication
  of the collection containing the poem, documented by the
  [Mountain Interval title page and contents](https://www.gutenberg.org/files/29345/29345-h/29345-h.htm).
  It does not claim that the poem was composed in the United States.

At implementation, 37 African Storybook entries have these explicit tradition
credits, 312 Aesop entries have the Greek-tradition annotation, and one Frost entry
has publication provenance. The other **274** works are **Origin not recorded**.
That state can itself be filtered. Being part of African Storybook does not by
itself supply a country of origin.

To extend the annotations, add an explicit sourced rule in the helper and a
regression case. Preserve the distinction among country, region, culture, and
publication provenance; keep unknown entries unknown until evidence exists.
