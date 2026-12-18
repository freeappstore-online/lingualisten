# Finding matching translations

The #6 follow-up reproduces two reasons a Chinese–English library can show only Little Red-Cap even when the runtime contains multiple complete bilingual fables:

- A valid saved Grimm / Short story / translated filter matches that one story. Empty-result recovery correctly does not discard valid filters, so it does not reveal the other pairs.
- The old **Translated for me** shortcut reset facets but retained a Red-Cap search. The shortcut therefore still showed one result.

There was also a first-page discovery gap: famous-title ranking placed many untranslated classics before newly translated fables that lacked a famous-title alias. At the baseline, only three of eleven matching pairs appeared on the initial catalogue page.

The All library now ranks complete pairs for the selected learning/known languages ahead of untranslated texts, retaining familiar-title ranking within those groups. This is an availability decision, not a quality or human-review claim. Favourites and History keep their established order.

When a search or filters hide other pairs, the library reports the full pair count and offers **Show all N translations**. That explicit action, and **Translated for me**, clear the search and facets before selecting the pair. Ordinary **Reset filters** still preserves the typed query. Intentional filters are not silently erased merely because they leave one result.

Regression tests derive current pair counts from the live catalogue data and cover the first page, the one-result Grimm case, restrictive searches, normal reset behavior and History ordering. The user's actual saved device state was not accessible; these are reproduced causes, not a claim to have read their preferences. An older installed PWA may additionally need its ordinary update activation/reload; this change does not force activation during playback or edits.
