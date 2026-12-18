# Mandarin translation and narration workflow

## Current production choice — 18 December 2026 (#62)

Use capable LLM assistants for new story translations and sentence mapping for now. This follows the owner's decision after [the paragraph-first benchmark](PARAGRAPH-TRANSLATION-ASSESSMENT.md): the tested OPUS configuration corrupted meaning, and the tested small and larger local aligners failed. A stronger dedicated translation model plus a reliable aligner might work in future; that has not been demonstrated here.

1. Select the complete exact source edition and record its text, attribution and rights.
2. Read the full story and translate true paragraphs with that context into natural modern Mandarin. Freeze the complete paragraph draft before mapping.
3. Map the frozen text into complete corresponding sentence groups, allowing one-to-many or many-to-one mappings. Preserve every source and target span exactly once. Audio preferences never justify cutting words or arbitrary sentence interiors.
4. Have a separate reviewer compare the complete translation and every group against the source. Correct and re-review defects, retain exact hashes and the review decision, and identify the result as model-reviewed, not human-verified.
5. Integrate the reviewed source-bound records, regenerate pinyin/backlog metadata, check both learning directions and publish through the normal app workflow.
6. Submit the actual reader units to the independent narration queue through `community-narration.yml`. Dedicated TTS produces audio; a translation LLM does not need to synthesize voices. Queued recordings are distinct from generated, accepted and audited recordings.

The [translation skill](../skills/lingualisten-story-translation/SKILL.md) and [acceptance policy](TRANSLATION-QUALITY.md) define the checks. No hosted LLM endpoint or autonomous publication service is configured by this decision. Current delivery uses assistant drafting and a separate model reviewer; fully unattended translation/alignment remains future work.

## Legacy OPUS route is paused

`.github/workflows/mandarin-translations.yml` is now manual read-only inspection. Its daily schedule, write/OIDC permissions, inference and commit/deploy/narration steps were removed. It invokes `run.mjs --dry-run` and retains an inspection artifact outside the checkout. The CLI also rejects every non-dry invocation before network access or writes, including an attempted GitHub Actions invocation. Inspection does not download a model, generate translations, publish shared versions, modify catalogue files or overwrite the historical progress snapshot.

Run `node --experimental-strip-types scripts/translation-runner/run.mjs --dry-run` to inspect the retained manifest. Existing model files, runtime lock, old shared version IDs, `generatedMandarin.json`, and dated `mandarin-generation-state.json` remain historical evidence. The manifest is not an active production schedule. Benchmark scripts in `scripts/paragraph-benchmark/` remain available for explicit research, without automatic catalogue acceptance.

## Historical implementation (superseded by #62)

The previous route used GitHub Actions CPU inference, Transformers.js 3.8.1 and the pinned OPUS-MT eng-zho Xenova q8 revision `046f55aec303cdee3e0318604406d4df20f1e8ea`. It generated and published unreviewed passages, retained input/output hashes and shared version IDs, and entered complete arrays into the app before dispatching narration. Integrity, EOS, token-window and shape checks did not establish semantic quality. The old source and immutable outputs remain inspectable; this description is not permission to resume that publication route.

Reviewed direct-assistant renditions in `directMandarin.json` continue to take precedence for matching exact source editions. Old source versions are not silently rewritten or newly certified. A new or changed source, translation or map needs new review evidence.
