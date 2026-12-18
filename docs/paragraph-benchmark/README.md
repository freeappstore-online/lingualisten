# Local paragraph benchmark (#37)

These are experimental outputs, **not accepted catalogue translations**. The fixed inputs restore actual paragraphs from the bundled Project Gutenberg Townsend Aesop snapshot: Crow has one narrative paragraph plus its moral; Dog and Wolf each have one complete paragraph. The runtime catalogue's earlier arrays are not reliable paragraph boundaries (Wolf's “Well!” had been isolated). No input was split into individual sentences for model translation.

`inputs.json` contains source only. The direct assistant candidates were frozen separately before local outputs were exposed. Each local request uses the identical source paragraph. OPUS is a dedicated translation model and receives only that paragraph; the LLM receives the full story as context and is asked to translate the selected whole paragraph. This is a practical workflow comparison, not a controlled same-architecture experiment.

## Reproduce

The user explicitly authorized local inference for this benchmark. This harness is separate from the scheduled, approved GitHub Actions publication runner and never calls publication APIs.

1. In `scripts/translation-runner`, run `npm ci --no-audit --no-fund` for the existing pinned Transformers.js 3.8.1 runtime.
2. Run `node scripts/paragraph-benchmark/run-opus.mjs`. The exact pinned Xenova revision and SHA-256 checks come from the existing model manifest. Files are cached in the OS temporary directory. Inputs over 512 tokens are refused, never truncated; output token IDs and EOS checks are recorded.
3. Start Ollama on the dedicated local endpoint: `OLLAMA_HOST=127.0.0.1:11435 OLLAMA_NUM_PARALLEL=1 ollama serve`. Default model is the already-installed `llama3.2:latest` 3.2B Q4_K_M. Run `python3 scripts/paragraph-benchmark/run-llama.py`. The output records the actual model digest, not just its mutable tag.
4. For another model set `BENCHMARK_MODEL`, `BENCHMARK_OUTPUT`, and optionally `BENCHMARK_WORK_ID`. For example use `qwen2.5:1.5b`, output `qwen-raw.json`. Install the selected model with `OLLAMA_HOST=127.0.0.1:11435 ollama pull MODEL` first. All requests use temperature 0, seed 37 and a 4096-token context.
5. Run `node scripts/paragraph-benchmark/segment.mjs` to derive sentence spans *after* translation. These UTF-16 half-open spans preserve every target character. They establish structural coverage only; equal sentence counts do not establish semantic correspondence.

For the beam diagnostic use `BEAMS=4 WORK_ID=aesop-the-dog-and-the-shadow-e24a05de OUTPUT=opus-beam4-dog-raw.json node scripts/paragraph-benchmark/run-opus.mjs`.

## Interpretation limits

The machine was Intel x86_64 i7-8700B, 6 cores, 64 GiB; inference used CPU. Ollama was 0.15.4. Some LLM runs overlapped with each other and other development checks, so elapsed wall times include contention/queueing and are not a controlled latency comparison. Raw Ollama responses also retain prompt/evaluation durations and counts.

Llama 3.2's eight officially supported languages **do not include Chinese** ([official Ollama model card](https://ollama.com/library/llama3.2)); its Mandarin results cannot stand for all LLMs. Qwen2.5 explicitly includes Chinese ([official card](https://ollama.com/library/qwen2.5)). OPUS model details are on the [Helsinki-NLP model card](https://huggingface.co/Helsinki-NLP/opus-mt-en-zh); the deployed ONNX conversion/revision is recorded with the raw output. Three deliberately short classic stories are a bounded diagnostic, not a statistical evaluation of every local model or genre.

Read the independent semantic assessment separately. Do not describe schema-valid, EOS-complete, equal-count or structurally mapped output as semantically verified. Failed model output remains in these research artifacts and must not enter the reading overlay.

`opus-reviewed-mapping.json` records attempted semantic correspondences after full paragraph translation. All spans are covered, but each story is rejected. Wolf English sentence 4 maps to Chinese 4+5, source 5 to target 6, source 6 to target 7, and source 7+8 (continuous “Well!” quotation) to target 8. Both languages have ten deterministic sentence spans, yet a one-to-one zip is wrong. Coverage cannot repair wrong speakers, facts or negation.

`align.py` probes local model mapping of frozen OPUS Dog without rewriting text. Structural coverage is distinct from semantic assessment. The streaming LLM harness checkpoints every chunk, stores partial/failure artifacts and bounds paragraphs to 900 seconds. `check.mjs` verifies source hashes, raw-target equality, result/span counts and full reconstruction; none establishes quality.

Typography diagnostic: `INPUT=inputs-case-normalized.json OUTPUT=opus-case-normalized-raw.json node scripts/paragraph-benchmark/run-opus.mjs`. Only conspicuously capitalized animal labels change, with distinct input hashes. Animal names then translate, but pitcher, causality and speakers remain corrupted. Beam-4 Dog produced the same faulty target as greedy decoding.

Stronger sequential diagnostic: `BENCHMARK_MODEL=qwen2.5:7b BENCHMARK_OUTPUT=qwen7-dog-raw.json BENCHMARK_WORK_ID=aesop-the-dog-and-the-shadow-e24a05de BENCHMARK_MAX_TOKENS=600 BENCHMARK_SINGLE_COPY=1 python3 scripts/paragraph-benchmark/run-llama.py`. The one-paragraph story supplies source once because context and requested paragraph are identical. Prompt difference is recorded; latency is not a controlled comparison.

A positive one-to-many mapping control uses the reviewed direct Dog paragraph, frozen independently of local translation output: `ALIGNMENT_INPUT=direct-dog-alignment-input.json ALIGNMENT_OUTPUT=alignment-positive-raw.json python3 scripts/paragraph-benchmark/align.py`. The manual expected groups are English 0 → Mandarin 0+1, English 1 → Mandarin 2, and English 2 → Mandarin 3. These expectations are assessment metadata, never included in the local model's prompt. The negative OPUS probe returned duplicate/missing sentence IDs and no reported semantic problems; its source and target coverage flags are both false.

At completion, the task-owned server on loopback port 11435 is stopped. Installed model weights stay cached; no Desktop Local AI configuration or existing default-port service is changed. Llama 3.2 was already installed and reused; Qwen2.5 1.5B and 7B were downloaded for this experiment. Successful streaming checkpoints can be removed after equality with the final stored output is verified; partial/failure checkpoints must be retained when a run does not finish.

Ollama tags are mutable: before reproducing, compare `/api/tags` against the exact model digests recorded in the raw output. A different digest is a different experiment even with the same tag. To repeat the stronger positive mapping control use `ALIGNMENT_MODEL=qwen2.5:7b ALIGNMENT_INPUT=direct-dog-alignment-input.json ALIGNMENT_OUTPUT=alignment-positive-qwen7-raw.json python3 scripts/paragraph-benchmark/align.py`. The 1.5B positive control omitted IDs and returned the wrong groups; its valid JSON did not establish usable alignment. Output order is canonicalized only for structural comparison with the separately reviewed expectation; translation bytes remain unchanged.

The 7B positive mapping control completed in 632.14 seconds (409 prompt tokens, 71 generated tokens) under uncontrolled CPU load. It returned source [0,1] → target [0,1], source [2] → target [3], with target [2] unmatched. Its exactly-once accounting checks pass because unmatched IDs count toward accounting, but the expected semantic grouping check fails. The faithful attack/purpose sentence is wrongly unmatched and its source is incorrectly grouped with setup. Thus “all IDs accounted for” is weaker than “all meanings correctly matched”. Both negative and positive raw probes preserve the actual model output; none is an accepted automatic mapping.

Future alignment runs now stream and checkpoint partial text as well as retaining timeout/failure artifacts. The recorded probes were completed with non-stream requests, as preserved in their raw request objects. Successful checkpoints are deleted only after their text matches the stored final response. These harness changes do not retroactively alter recorded requests or model outputs.
