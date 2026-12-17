# Authors, labels and origins

The library has separate **Author**, **Label** and **Country / cultural origin**
filters under the Library's visible **Filters** button. They combine with search, type,
translation coverage and length. The selected language pair remains in force:
for example, historical Chinese Aesop editions are distinct from the Townsend
English versions and have no aligned English text. **Include Chinese-only texts**
reveals them when learning Chinese. English-only classics can be included with
**Include English-only texts** when learning English. Clearing filters returns
to the bilingual default.

Annotations live in `web/src/data/catalogueMetadata.ts`, separate from generated
content imports. They do not change text, translation credit, story IDs, or
narration input and therefore do not create new recordings. The author filter
normalizes the Aesop entries to **Aesop**; George Fyler Townsend's translation
credit remains in **Source & credits**. Collective attributions such as
“Ghanaian folktale” stay collective rather than acquiring an invented author.

Labels are editorial browsing groups, not asserted upstream tags:

- **Classics**: the Aesop editions, Robert Frost starter poem and imported British/European tales.
- **British classics**: Saki's source-identified literary tradition.
- **European classics**: the Saki, Wilde, Grimm and Andersen selection.
- **Fairy tales**: the Grimm and Andersen source selections.
- **Classical Chinese** and **Historical translations**: the Lin Shu / Yan Peinan / Yan Qu source edition, not a claim that its grammar is modern Mandarin.
- **Folklore**: Aesop and works explicitly credited as folktales or traditional.
- **African Storybook**: membership in that imported source collection.
- **Sayings**: the existing proverb collection and two separately credited bilingual proverbs.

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

The classic source records add British, German and Danish literary traditions,
and London publication provenance for Wilde. These do not derive origin from
the translation language or assign the Irish author a British nationality.
Unknown origins remain **Origin not recorded**, which can itself be filtered.
Being part of African Storybook does not by itself supply a country of origin.

To extend the annotations, add an explicit sourced rule in the helper and a
regression case. Preserve the distinction among country, region, culture, and
publication provenance; keep unknown entries unknown until evidence exists.
