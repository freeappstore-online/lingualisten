# Reviewed story batch (#63)

Owner decision (#62): capable LLM assistants translate complete paragraphs with full-story context, then map the completed text and obtain a separate complete model review. TTS is independent. The legacy OPUS publisher is paused; its historical evidence remains intact.

| Exact existing edition | English words | True paragraphs translated | Canonical reading units | Reviewed listening groups |
| --- | ---: | ---: | ---: | ---: |
| Puss in Boots — Perrault, Lang collection (1889), PG503 | 1,726 | 39 | 31 | 59 |
| Rapunzel — Grimm, Margaret Hunt (1884), PG5314 | 1,433 | 13 | 52 | 52 |
| Rumpelstiltskin — Grimm, Margaret Hunt (1884), PG5314 | 1,084 | 13 | 42 | 42 |

All 4,243 English words remain unchanged. Importer joins attach isolated interjections, attributions or dialogue introductions to their context; stable story IDs remain unchanged. The paragraph drafts were frozen in commits `f0ae658` and `5e86764` before final mapping review. Complete texts, source repairs, corrections, exact hashes and all 153 group decisions are in [Puss review](NEXT-BATCH-PUSS-REVIEW.md) and [Grimm review](NEXT-BATCH-GRIMM-REVIEW.md). Model review is not independent human verification.

Both learning directions consume the same reviewed groups; sentence count equality is not the alignment method. Default audio keeps whole matching units, including one English sentence mapping to several Mandarin sentences. Pinyin is regenerated from accepted final text. The paired catalogue grows from sixteen to nineteen works.

## Narration submission and acceptance

Publishing the reviewed data triggers `community-narration.yml`. Its API receipt must account for every submitted key, then report each paired story's exact default-reader clip statuses by language. Repeated text is reused: the new batch has 153 listening occurrences and 152 unique default clips per language, including the repeated “No.” answer. Legacy/source recording identities remain reusable.

Track the actual queue receipt and deployed reading checks in [issue #63](https://github.com/freeappstore-online/lingualisten/issues/63). Registration is separate from generation, platform acceptance, audible review and prebuilt whole-story readiness. The existing sixteen works retain their prebuilt tracks; these new works need their recordings accepted before comparable prebuilt tracks can be made. The known Desktop contributor upgrade blocker is not bypassed or silently re-enabled by queue submission. Physical iPhone playback acceptance remains separate.

The prebuilt builder now discovers additional English/Mandarin pairs whose complete source-bound mappings are marked model-reviewed, including these three works. It prepares both learning directions only when every default recording is available; an incomplete new pair is skipped as a whole and becomes eligible on a later deployment. The original sixteen regression works remain mandatory. Recording versioned URLs participate in the existing track fingerprint, so replacing a clip invalidates the old assembled track. Frozen historical audits are unchanged. Assembly does not mark narration human-reviewed or certify pronunciation.
