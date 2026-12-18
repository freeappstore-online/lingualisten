**Audio planning update (#35):** Isolated clause translation is disabled. Translate with context first; derive optional audio boundaries from fixed reviewed texts. Existing older versions remain unreviewed provenance, not newly certified translations.

# Priority Mandarin translation batch

Issue #28 adds four owner-requested complete direct-assistant fables in `web/src/data/directMandarin.json`, with [separate full model review of the first three](DIRECT-MANDARIN-FABLES-REVIEW.md) and [Town Mouse](TOWN-MOUSE-MANDARIN-REVIEW.md). Their source-bound targets take precedence after generated overlays; their matching groups take precedence in the runtime alignment registry. The scheduled runner skips clause replacements for these exact source editions; original shared contributions remain unchanged. All 24 passages support default 35-word/200-character paired playback in both directions. Smaller custom caps may need larger minimum groups. This is model-only review, not human verification or an accuracy guarantee.

Issue #4 tracks English→Simplified Chinese text for spoken Mandarin. This batch
prioritizes recognizable familiar works, with Little Red-Cap first because the
owner explicitly requested it. It is an editorial choice, not measured reader
popularity. The durable schedule is `scripts/translation-runner/manifest.json`.

The first five complete works contain 94 source passages: Margaret Hunt's exact
70-passage Little Red-Cap from Project Gutenberg #5314; then Townsend's Lion and
Mouse (5), Fox and Grapes (3), North Wind and Sun (5), and Town Mouse and Country
Mouse (11) from Project Gutenberg #21. Their existing author/English-translator
credits and public-domain sources are retained. English text, IDs, source
fingerprints, ordering and existing English audio identities are unchanged.

**Generate priority Mandarin translations** runs manually and daily at 03:17 UTC.
It generates at most 100 new passages per run, one at a time, on a GitHub Actions
CPU runner. It does not install a model on a user's phone or desktop. The isolated
runtime lock pins Transformers.js 3.8.1; OPUS-MT eng-zho's Xenova q8 conversion is
pinned to revision `046f55aec303cdee3e0318604406d4df20f1e8ea`. All ten model/config/
tokenizer files are checked against committed byte sizes and SHA-256 digests and
the platform's approved profile before local-only inference. Upstream OPUS-MT is
Apache-2.0, credited to Helsinki-NLP/OPUS-MT, with the Xenova ONNX conversion.
Generated translations are explicitly machine-generated and published as CC0 1.0;
this does not relicense the model or source edition.

Input is NFC-normalized, prefixed with `>>cmn_Hans<<`, limited to 500 characters
and checked against the model's 512-token input window without truncation. Output
must finish with EOS before its 384-new-token limit, contain Han characters, be
nonempty and satisfy the platform's placeholder/shape checks. These integrity
checks do not establish semantic correctness. There is no required human review:
published versions are unreviewed, and users report problems afterward.

The runner first looks up the exact source edition, source text, language/script
and stable passage ID. Matching published model versions are reused. Misses alone
are inferred and published to FAS with model/runtime, input/output SHA-256 and
the workflow run URL. Auth is pinned-main GitHub OIDC; no human secret is stored.
The public library holds immutable version IDs. Interrupted runs reuse completed
shared passages on retry rather than submitting a new copy.

`docs/mandarin-generation-state.json` records progress. A partially published
work stays English-only in the app. Only a complete exact-source passage array
enters `web/src/data/generatedMandarin.json`; its source passages, full-array
digest, per-passage shared version IDs and model credit remain inspectable.
The normal app deployment generates pinyin. The workflow explicitly dispatches
app deployment and existing narration registration after committing outputs,
because a GitHub-token push does not trigger another workflow automatically.
Existing Mandarin narration priority applies to the new actual Chinese text.
Queued narration is not a claim that recordings have already been generated.

`node --experimental-strip-types scripts/translation-runner/run.mjs --dry-run`
only inspects the batch; it downloads no model, runs no inference and publishes
nothing. Normal inference refuses to run outside GitHub Actions.
