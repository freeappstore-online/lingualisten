# Mandarin reach-complement correction

`够不着` means “cannot reach” and reads `gòu bù zháo`. Both the guide library
and the pinned native Kokoro lexicon were falling back to the particle `zhe`.
The correction binds the complete phrase, preserving other readings such as
`看着` and `站着`. Canonical Chinese text and content keys are unchanged.

The guide uses a pinyin-pro phrase override in `reading/transcribe.ts`; the same
function builds the bundled guide and handles custom reader passages. Platform
commit `8ae85f6e` adds a supplemental Kokoro lexicon with the native model tokens
`k o u ↘ p u ↘ ꭧ a u ↗`, leaving the source text passed to synthesis unchanged.
The resource is packaged with the producer, rather than downloaded at runtime.
See [platform #1070](https://github.com/freeappstore-online/platform/issues/1070).

## Actual audio checks

[GHA run 50261415434](https://github.com/freeappstore-online/platform/actions/runs/50261415434)
rendered original and corrected full Fox/Crow contexts, the phrase alone, and
durative controls with the actual pinned `kokoro v1.0`, `zm_yunxi`, speed 1 native
producer. Original Fox audio aligned much better to wrong `goubuzhe` (.946) than
expected `goubuzhao` (.753, minimum token .00063). Corrected Fox favored expected
(.940, minimum .794) over wrong (.853, minimum .105). Crow showed the same reversal.

[Focused GHA run 50262043570](https://github.com/freeappstore-online/platform/actions/runs/50262043570)
on platform `b36b5f75` rendered exactly the three complete affected catalog
contexts, including the other Aesop translation. All sample values were finite,
all override phonemes belonged to the pinned model alphabet, and the producer's
audio-burst check passed. Independent MMS_FA CTC diagnostics compared both
references against identical actual audio emissions:

| Context | Expected score / minimum token | Wrong reading score / minimum token |
| --- | --- | --- |
| Tolstoy Fox | .944 / .813 | .857 / .102 |
| Aesop Fox | .969 / .903 | .871 / .053 |
| Crow | .944 / .803 | .854 / .101 |

These measurements strongly support correction of this pronunciation. Forced
alignment is diagnostic, not a guarantee of every word, tone or translation.
MMS_FA is CC-BY-NC 4.0 research tooling and is never bundled with the app.

The focused artifact `mandarin-pronunciation-repaired` contains WAVs and a manifest
binding exact source text, content key, model, voice, speed and WAV SHA-256:

| WAV | SHA-256 |
| --- | --- |
| `fox-phrase-override.wav` | `b68256422a516a42196944a2cf09755b126c928a0aa8c278588d6edc2ef4c8a6` |
| `aesop-fox-phrase-override.wav` | `a184c3ef1a80854c8c10d35e65db945bebcc1c88dd7ca1aa8d65172c7615d5ac` |
| `crow-phrase-override.wav` | `4bdae52d001af1041958c964e77330c3e780ce1bd9e2545e8c14919bddcac3a9` |

Run `scripts/audio-alignment/compare-mandarin-pronunciation.py CORPUS OUTPUT` on
the downloaded artifact to reproduce the comparison. Environment:

```sh
uv run --python 3.11 --with torch==2.2.2 --with torchaudio==2.2.2 \
  --with numpy==1.26.4 --with jieba==0.42.1 --with uroman==1.3.1.1 \
  --with pypinyin==0.53.0 --with certifi \
  python scripts/audio-alignment/compare-mandarin-pronunciation.py CORPUS OUTPUT
```

The checker validates source WAV hashes before inference. Publication/encoding is
separate: these probe artifacts alone do not establish which audio is currently
served to app users. The native producer changes also require its normal release.
