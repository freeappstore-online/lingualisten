# Complete additional Grimm Mandarin stories (#28)

Status: separately model-reviewed by the root GPT-6 agent after reading all 48 complete source/target groups in full-story context and applying the corrections below. No human verification or ready-audio claim.

These two complete Margaret Hunt English editions from *Grimm’s Household Tales* (1884), PG5314, were translated into modern Simplified Mandarin with full-story context. English source is public domain; direct assistant Mandarin rendition is offered under CC0-1.0. Source wording and stable IDs remain unchanged. The Elves includes **all three stories**, not just the familiar shoemaker episode.

## Method and scope

Read the entire exact source before translating; recovered the source HTML’s six Elves paragraphs (including its separate song paragraph) and one Sweet Porridge paragraph. Translated those true paragraphs in full context, then froze the initial paragraph drafts in commit `e804a61`, [MORE-GRIMM-PARAGRAPH-DRAFTS.json](MORE-GRIMM-PARAGRAPH-DRAFTS.json). Derived explicit semantic sentence groups afterward without new isolated-sentence translation calls. Canonical runtime arrays remain 41 and 7 complete sentence groups; quotation marks can span successive complete dialogue sentences. No arbitrary word/character limits or mid-sentence cuts are introduced.

The Elves’ canonical group17 contains both the song introduction (end of source paragraph2) and the song (source paragraph3); the draft keeps those true paragraph boundaries distinct. Canonical FIRST/SECOND/THIRD STORY headings are translated at the beginnings of their groups.

Self-check corrections after the frozen initial draft, before separate review:

- Elves group18: changed movement “between” chairs/benches to “over” them (`从椅子和长凳上跃过`).
- Elves group17: restored explicit “boys” in the song (`漂亮的小伙`), instead of expressing only fine clothing.

## Exact editions and maps

### classic-grimm-the-elves-d95fd5ce

- Source snapshot: `scripts/sources/classics-pg5314.html#chap39`.
- Complete canonical groups: 41.
- Source array SHA-256: `5e3454e2098833cb54ec69ea79b6d749d265bf08bce31d45feedea6b97b6b48b`.
- Target array SHA-256: `4becbff56a695ffb7d387953dd5bfebdf641c59d12e832eb168eb4eedf3747dd`.
- Full source/target mapping and per-group hashes: `web/src/data/directMandarin.json`, this work’s `passages`.

### classic-grimm-sweet-porridge-ab48a5d3

- Source snapshot: `scripts/sources/classics-pg5314.html#chap103`.
- Complete canonical groups: 7.
- Source array SHA-256: `287b37ae43cc3e6c915fe2ab29ee9059696a0a7c1e49a7440cc554ed2acf7947`.
- Target array SHA-256: `43736c3345b6e22e12e6ede5efa32ede517a89db8b3b3ebc17586c49ef9f17f0`.
- Full source/target mapping and per-group hashes: `web/src/data/directMandarin.json`, this work’s `passages`.

## Review decision

The root GPT-6 reviewer independently compared every one of the 48 complete source/target groups in story context and conditionally accepted them after the exact corrections below, which were applied without further wording changes. Review covered: full coverage and no unsupported additions; actors/actions, religion/baptism details, all three Elves endings, three days versus seven years, clothing quantities and song, two eggshells and the returned child, pot commands and the eat-your-way-home ending. Structural checks/hashes alone do not certify meaning. No material unresolved omission/addition or mapping defect remained in the final model review. This is model review, not human certification.

Root reviewer corrections, applied exactly after the frozen draft and before final acceptance:

- Elves group7: `再过一天早上` → `第二天早上`; `很快，他便又能靠诚实劳动自食其力` → `很快，他便又能正正当当地维持生计`, preserving honest independence without claiming the shoes were his own manual labor.
- Elves group36: `只要他一笑，一切就会结束` → `只要他笑起来，就能摆脱他了`, retaining the changeling as the explicit referent.

The frozen initial paragraph drafts remain unchanged; final hashes above reflect these reviewed corrections.

## Delivery and limitations

Both entries retain category `story`, making Grimm/story/English–Mandarin filters return multiple actual fairy-tale works together with Red-Cap. Narration registration must use the actual planned mapped groups. New text is distinct from accepted recordings; queued jobs and pinyin do not establish narration readiness, audible quality or physical iPhone lock-screen behavior.
