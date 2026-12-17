# Mandarin source research: Little Red-Cap

Checked 17 December 2026 for translation backlog issue #4. Chinese versions exist;
the gap is an imported, credited translation aligned to the exact bundled text.
This document does not add a published translation or assert that all existing
Chinese versions are unavailable for reuse.

## Current English input

- Story: `classic-grimm-little-red-cap-6fd57228`.
- Edition: Margaret Hunt, *Household Tales*, Project Gutenberg #5314.
- Listening passages: 70.
- SHA256 of `JSON.stringify(translations.en)`: `89bff96b2ddb4e873e137c0fec48f71f6c6ccb5c93ea66058d03b82d91fbbb9c`.
- Includes both the hunter rescue and the later second-wolf/sausage-water episode.
- Its final sentence says Red-Cap never did anything to harm anyone. Some modern
  Chinese versions instead say that nobody harmed her again. That is a real
  textual difference to resolve explicitly, not a sentence-count problem alone.

## Existing candidates

1. [Grimmstories Chinese Little Red Riding Hood](https://www.grimmstories.com/zh/grimm_tonghua/xiaohongmao)
   contains the full second-wolf episode. The inspected page identifies the
   Brothers Grimm but does not identify its Chinese translator or a reuse
   license. Its [privacy page](https://www.grimmstories.com/privacy.php) does
   not supply those missing translation credits or redistribution terms.
   Its side-by-side English text also differs from the bundled Hunt edition.
   This is a concrete candidate for a credited/permission-based import, rather
   than evidence that Chinese versions do not exist. No permission request was sent.
2. Sun Yuxiu's *Hongmao'er* (紅帽兒) is documented in the
   [CiNii library catalogue](https://ci.nii.ac.jp/ncid/BA56346160?l=en)
   as Commercial Press, June 1917, *Tonghua* first series 55. The original
   [publisher's historical account](https://www.cp.com.cn/Content/2014/08-01/1409248517.html)
   describes this series as adapted/rewritten stories, typically 5,000 or 10,000
   Chinese characters. A full scan/transcription and exact Hunt alignment were
   not verified. Do not import a bibliographic entry as if its text had been checked.
3. Yang Hun's historical study, hosted by
   [East China Normal University](https://www.ecnu.edu.cn/info/1095/4477.htm),
   documents Chinese translations from multiple source traditions and altered
   endings. A Perrault-derived Chinese version is not interchangeable with this
   Grimm tale. This study supplies historical leads, not a licensed complete
   translation for the app.
4. A [named Wei Yixin translation](https://www.pinshiwen.com/yuexie/tonghua/20190912246532.html)
   includes the second-wolf episode. A reusable license and sufficient
   translator-rights evidence were not verified from that page. No text was copied
   into the app or attributed to an unverified translator.
5. Wikisource/Commons title searches did not produce a verified complete Chinese
   Grimm translation for this import during this check. That limited search result
   is not a claim that no such scan or translation exists.

## Concrete delivery paths

An existing-translation import needs a text capture, edition/translator and reuse
terms, then a semantic passage map covering all 70 current English passages. The
second episode and final-sentence difference need explicit checks. Credit any
necessary resegmentation or adaptation; do not fabricate a translator or license.

Alternatively, prepare a new Simplified Chinese translation directly against the
current 70 English passages, clearly identify it as a new assisted translation,
and have a separate Mandarin reader review meaning, names, tone and the unusual
last sentence. Publish it only after that review. It must not be presented as a
historical Chinese translation. A text-translation model or human translator can
do this work; the existing Kokoro Mandarin speech model cannot translate English.

Either accepted path should be stored as an overlay keyed by the existing story
ID and English fingerprint. Preserve the English array, story ID and its audio
hashes. Require 70 nonempty Chinese passages, generate/check all pinyin, rebuild
the Mandarin coverage backlog, and let the normal FAS registration workflow queue
only the actual Chinese text in shared storage. Verify both language directions
and the first/last passages before describing the story as bilingual.

## Existing-library check and contribution tickets

The live FAS public translation library currently contains 970 English–Mandarin direct pairs among 2,470 imported pairs. Exact lookup of all 70 Little Red-Cap passages returned zero matches. Comparing all 20,193 distinct English passages in the catalogue found only three matching passage occurrences and no fully covered multi-passage works. Two complete proverbs are now imported as separately credited bilingual texts; a partial story match does not make its whole story translated.

Existing text reuse shipped in [platform #970](https://github.com/freeappstore-online/platform/issues/970). Proposed private text-to-text foundations are tracked in open [#786](https://github.com/freeappstore-online/platform/issues/786), [#789](https://github.com/freeappstore-online/platform/issues/789), [#788](https://github.com/freeappstore-online/platform/issues/788) and [#790](https://github.com/freeappstore-online/platform/issues/790). These do not provide a public translation contribution runner today. [#1056](https://github.com/freeappstore-online/platform/issues/1056) tracks the separate public contribution/review/shared-publication workflow and reuses those foundations. A missing library lookup queues neither translation nor audio generation.

The freely reusable Lin Shu historical Chinese Aesop edition has also been added as 298 distinct Chinese-only fables, with its own source notes and simplified-script transcription. It does not supply Little Red-Cap, a Grimm tale, or justify attaching different Chinese and English fable versions as aligned translations. The app exposes those source-only editions explicitly and labels the Classical Chinese style.
