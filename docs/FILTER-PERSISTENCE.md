# Remembered library filters

Issue #43. The six library facets use the existing SDK device preferences in
`lingualisten.settings`: type, catalogue coverage, length, author, label and
origin. Explicit choices and resets save immediately and are read on the next
app/PWA mount. No new storage format or account synchronization is introduced.

Previously, a search or a smaller collection could trigger zero-result recovery
and save the relaxed view over those preferences. Returning to All or reopening
the app then lost the user's original criteria. Recovery now changes only the
current effective view. Returning to a matching context restores the saved
selection automatically, while a notice explains the temporary adjustment.
Removed catalogue option values still reset; a valid option is not removed just
because it is unavailable for the current language pair, query or collection.
Explicit Show all translations, Famous classics and Reset filters still replace
preferences intentionally. Search text and pagination retain their existing
session scope; this change remembers filters, not a new search history.

A regression test uses the actual SDK, localStorage and App (no mocked settings
store), selects filters, unmounts/remounts the app and visits a nonmatching
favourite before returning to All. It checks the persisted bytes as well as the
restored controls/results. The test fails on the former recovery effect because
visiting that collection overwrites the author and coverage settings.
