# Direct story selection (#49)

The reader previously mounted Editions and languages above the story. Its curated
relationships were expanded into every available language, so Little Red-Cap
advertised a Russian source edition while the saved pair was Mandarin/English.
Full catalogue and author works could also fall back to an unrelated language.

Edition discovery now sits inside the existing, initially collapsed Story details.
It lists one alternative per related work, restricted to the current learning and
known languages. The current story's own bilingual rendition needs no edition
switch. Russian editions remain catalogued and appear when Russian is one of the
selected languages; explicit source URLs continue to work.

Library and author works show texts available in either selected language. Paired
stories retain their existing first-page ranking, and tapping Red-Cap opens its
aligned Mandarin/English rendition directly. Untranslated English originals
remain available to someone who knows English. A direct source-only link renders
that known language immediately, without a picker, preference mutation or URL
rewrite. Existing query parameters, anchors and Back behavior are preserved.

Saved-filter validation still uses the entire catalogue. A temporary language
scope cannot erase an otherwise valid remembered author or origin filter.

Validation: 214 tests across 50 files plus TypeScript checking passed. Added
coverage exercises direct bilingual reading, source-only recovery, collapsed
edition discovery and language-preserving round trips, and the exclusion of
unrelated Russian works in both the library and an author profile. Root performs
final integration, deployment and live mobile verification.
