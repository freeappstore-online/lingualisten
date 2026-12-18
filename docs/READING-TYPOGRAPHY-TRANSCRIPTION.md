# Reading typography and transcription (#52)

Settings → Reading text sizes holds independent text and transcription sizes for
the learning language; text size remains available for both selected languages. Values belong to the language, not its learning
or known role, and persist through the SDK device preference store. Controls retain
unfinished numeric drafts until blur/Enter; values from 12 to 40 scale with the
app-wide text accessibility preference. Source-reading routes use their actual
language's size. Old `showPinyin` and `pinyinFontSize` storage keys remain intact:
their labels are Show pinyin and Default transcription size, so saved pinyin
visibility/size is preserved. IPA has its own showIpa preference, off by default. A language-specific size overrides the default.

Mandarin uses existing contextual pinyin-pro output. English, Russian, French,
Spanish, German, Portuguese and Italian use local eSpeak NG IPA through ephone
1.0.2. Guides appear only below the learning language. The known language never requests
or renders a guide. Enabling pinyin does not implicitly opt into IPA. The engine loads only when enabled,
uses the corresponding language family, caches results, yields during long stories
and stops publishing results after navigation. Private text never leaves the device.
No equal-letter transliteration or English voice substitution is used. These are
automatic pronunciation guides, not a human phonetic review; names, stress and
context can require correction. English title-cased story words are normalized so
animals such as Fox are not spelled as initials.

The unmodified ephone/eSpeak components are GPL-3.0-or-later. The full license,
source/build-script repository and exact distributed package URL are provided in
`web/public/licenses/ephone-{GPL-3.0,notice}.txt`. App integration source is public.

Validation: all 230 tests across 53 files and typecheck passed; provider tests run
the actual engine for all seven IPA languages and Mandarin. A real 320px Chromium
flow selected Mandarin, enabled transcription, set Mandarin to 30px and English to
20px, observed pinyin and IPA, and retained the settings after reload. That original
both-role presentation is superseded by issue59: only the learning role has a guide,
with IPA requiring a separate opt-in. No page errors
or horizontal overflow occurred. Production builds include offline language packs;
Russian's Slavic dictionary is larger than the other families. Final integration
and deployed verification belong to the parent release.
