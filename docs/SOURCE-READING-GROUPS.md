# Imported source sentence fragments

Issue #38, 2026-12-18. Some archived imports applied sentence segmentation before reading. They separated dialogue from lowercase attribution, for example Dog in the Manger's “What a selfish Dog!” / said one of them and Saki Laura's opening question / asked Amanda. Splitting each array element again cannot repair that boundary.

English prose source readers now derive groups from adjacent canonical entries. They join a lowercase continuation or attribution, an explicit colon/semicolon/dash continuation, a recognized unfinished quoted interjection, or an abbreviation/name continuation. Other boundaries remain. Merely counting open quotation marks is unsafe with historical mixed/unbalanced punctuation, so complete quoted sentences do not trigger a blanket quote-turn merge. No word/character caps or substring truncation are involved.

Canonical source arrays, story IDs and translation hashes are unchanged. Poems retain their line structure, and non-English prose keeps its previous boundaries. Existing bilingual pairs retain their exact mappings; this change does not claim that unreviewed imported bilingual units are semantically sound. Those require edition-specific mapping review rather than punctuation-based correspondence.

The reader builds narration and pinyin requests from these derived groups. The narration backlog uses the same grouping helper and sentence planner, adding exact playable group recordings while keeping old recording identities reusable. Preparation still requires every actual planned recording; newly requested group recordings may not yet be available.

At the issue baseline, this grouping changes English prose arrays in 245 imported works: 14,355 canonical entries become 13,332 derived entries, with 940 newly combined groups before deduplication. These are import inventory observations, not semantic review or recording readiness claims.
