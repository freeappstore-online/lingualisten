# Historical Chinese Grimm editions

Two complete recognizable tales are imported from the anonymous Classical
Chinese translation *时谐* (*時諧*), published as a book in1915 after serialisation
began in1909: **Snow White** (雪霙) and **Sleeping Beauty** (玫瑰花萼).

The [collection's pinned rights page](https://zh.wikisource.org/w/index.php?title=時諧&oldid=2296624)
separately marks the original and anonymous translation public domain. Its
translation statement covers the United States and territories whose anonymous
publication term is95years or less; this is not a universal rights claim.
The source translator is unidentified. No modern translator is credited or copied.

Both original and Wikisource mechanically simplified-script HTML captures are
pinned with SHA256 hashes in `scripts/sources/shixie-snapshots.json`. The exact
story revisions are1341071 (Snow White) and1341081 (Sleeping Beauty). These are
historical Classical Chinese, **not modern Mandarin adaptations**, and have no
aligned English text in this catalogue. Their English discovery titles are
editorial aliases; the original Chinese titles remain in the credits.

The importer preserves all17 and15 narrative paragraphs respectively, splits
sentences for reading, normalizes whitespace, omits the Sleeping Beauty source
publication note from narration, and removes Snow White's one literal inline
`[1]` footnote marker. No narrative wording is reconstructed. The first/last
paragraphs and exact paragraph counts are checked. Other famous titles whose
collection links led to missing transcriptions were not imported.

Reproduce offline with `node scripts/import-shixie.mjs`; verify without rewriting
with `node scripts/import-shixie.mjs --check`. Listening uses the existing passage
limits and shared Mandarin generation after registration. This source-edition
import does not pretend to complete the unrelated English editions' translation
backlog.
