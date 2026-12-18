# Finding matching translations

The #6 follow-up reproduces two reasons a Chinese–English library can show only Little Red-Cap even when the runtime contains multiple complete bilingual fables:

- A valid saved Grimm / Short story / translated filter matches that one story. Empty-result recovery correctly does not discard valid filters, so it does not reveal the other pairs.
- The old **Translated for me** shortcut reset facets but retained a Red-Cap search. The shortcut therefore still showed one result.

There was also a first-page discovery gap: famous-title ranking placed many untranslated classics before newly translated fables that lacked a famous-title alias. At the baseline, only three of eleven matching pairs appeared on the initial catalogue page.

The All library now ranks complete pairs for the selected learning/known languages ahead of untranslated texts, retaining familiar-title ranking within those groups. This is an availability decision, not a quality or human-review claim. Favourites and History keep their established order.

The compact **Translations · N** shortcut always shows the full pair count and
clears search/facets only when explicitly selected. It is selected only when
the unrestricted pair collection is actually shown: saved Story/Grimm facets or
a search no longer make a subset look like the full translated library.
Restricted bilingual results say **M of N translations**. Active facets appear
as removable pills, so a saved Short story choice can be cleared without opening
the filter panel or changing language preferences. The previous explanatory
paragraph and duplicated Show all action have been removed. The shortcut keeps
the accessible name **Show all N translations**.

Ordinary **Reset filters** still preserves the typed query. Intentional filters
are not silently erased merely because they leave one result. Favourites and
History retain their collection scope and do not show the catalogue shortcut.

Regression tests derive current pair counts from the live catalogue data and cover the first page, the one-result Grimm case, restrictive searches, normal reset behavior and History ordering. The user's actual saved device state was not accessible; these are reproduced causes, not a claim to have read their preferences. An older installed PWA may additionally need its ordinary update activation/reload; this change does not force activation during playback or edits.
