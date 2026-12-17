// Inference runs on GitHub Actions only. --dry-run reads the durable manifest without loading a model.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { TEXT_TEMPLATES } from '../../web/src/data/texts.ts';
import { DEFAULT_PASSAGE_LIMITS, passageWordCount, passageCharacterCount } from '../../web/src/reading/passageChunks.ts';

const API = 'https://api.freeappstore.online';
const ROOT = new URL('../../', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('./manifest.json', import.meta.url), 'utf8'));
const files = JSON.parse(await readFile(new URL('./model-files.json', import.meta.url), 'utf8'));
const overlayPath = new URL('web/src/data/generatedMandarin.json', ROOT);
const overlay = JSON.parse(await readFile(overlayPath, 'utf8'));
const alignedPath = new URL('web/src/data/alignedPassages.json', ROOT);
const aligned = JSON.parse(await readFile(alignedPath, 'utf8'));
const direct = JSON.parse(await readFile(new URL('web/src/data/directMandarin.json', ROOT), 'utf8'));
const { sourceClauses } = await import('./source-clauses.mjs');
const statePath = new URL('docs/mandarin-generation-state.json', ROOT);
const state = { version: 1, checkedAt: new Date().toISOString(), profileId: manifest.profileId,
  priorityBasis: manifest.priorityBasis, works: [] };
const normalize = value => value.normalize('NFC').trim();
const digest = value => createHash('sha256').update(value).digest('hex');
const dry = process.argv.includes('--dry-run');
const budget = Number(process.env.MAX_PASSAGES ?? 100);
if (!Number.isSafeInteger(budget) || budget < 1 || budget > 100) throw new Error('MAX_PASSAGES must be 1–100');
let generated = 0, reused = 0, credential, tokenizer, model;
const runUrl = `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`;
async function token() {
  if (!credential || credential.expires < Date.now()) {
    const url = new URL(process.env.ACTIONS_ID_TOKEN_REQUEST_URL);
    url.searchParams.set('audience', API);
    const response = await fetch(url, { headers: { Authorization: `Bearer ${process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` } });
    if (!response.ok) throw new Error(`OIDC ${response.status}`);
    credential = { value: (await response.json()).value, expires: Date.now() + 180000 };
  }
  return credential.value;
}
async function call(path, body, publish = false) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const response = await fetch(API + path, { method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', ...(publish ? { Authorization: `Bearer ${await token()}` } : {}) },
      body: body ? JSON.stringify(body) : undefined });
    if (response.ok) return response.json();
    if ((response.status >= 500 || response.status === 429) && attempt < 4) {
      await new Promise(resolve => setTimeout(resolve, Math.min(60000, Number(response.headers.get('Retry-After') ?? 2 ** attempt) * 1000))); continue;
    }
    throw new Error(`${path} HTTP ${response.status}: ${await response.text()}`);
  }
}
async function loadModel() {
  if (model) return;
  const root = process.env.RUNNER_TEMP;
  if (!root || process.env.GITHUB_ACTIONS !== 'true') throw new Error('Inference is supported only on GitHub Actions');
  const base = join(root, 'lingualisten-models');
  const local = join(base, 'opus-mt-en-zh');
  for (const file of files) {
    const url = `https://huggingface.co/Xenova/opus-mt-en-zh/resolve/046f55aec303cdee3e0318604406d4df20f1e8ea/${file.path}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Model download ${file.path}: ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length !== file.bytes || digest(bytes) !== file.sha256) throw new Error(`Model integrity mismatch ${file.path}`);
    const path = join(local, file.path); await mkdir(join(path, '..'), { recursive: true }); await writeFile(path, bytes);
  }
  const transformers = await import('@huggingface/transformers');
  transformers.env.allowRemoteModels = false;
  transformers.env.localModelPath = base + '/';
  tokenizer = await transformers.AutoTokenizer.from_pretrained('opus-mt-en-zh', { local_files_only: true });
  model = await transformers.AutoModelForSeq2SeqLM.from_pretrained('opus-mt-en-zh', { local_files_only: true, dtype: 'q8', device: 'cpu' });
}
async function translate(source) {
  await loadModel();
  const input = tokenizer(`>>cmn_Hans<< ${source}`, { truncation: false, padding: false });
  if (input.input_ids.data.length > 512) throw new Error('Source exceeds model token window; refusing truncation');
  const output = await model.generate({ ...input, max_new_tokens: 384, do_sample: false, num_beams: 1 });
  const ids = Array.from(output.data, Number);
  const eos = model.config.eos_token_id;
  if (!ids.slice(1).includes(eos)) throw new Error('Output reached token limit without EOS; refusing partial translation');
  const text = normalize(tokenizer.decode(ids, { skip_special_tokens: true }));
  if (!text || !/\p{Script=Han}/u.test(text) || text.length > 10000) throw new Error('Invalid Mandarin output shape');
  return text;
}

let failure;
try {
  if (!dry) {
    const { profiles } = await call('/v1/translations/profiles');
    const profile = profiles.find(profile => profile.id === manifest.profileId && profile.state === 'approved');
    if (!profile || profile.revision !== '046f55aec303cdee3e0318604406d4df20f1e8ea' ||
      profile.runtimeVersion !== '3.8.1' || profile.execution !== 'github-actions-cpu' ||
      profile.targetToken !== '>>cmn_Hans<<' || profile.dtype !== 'q8' ||
      files.some(file => !profile.files.some(approved => approved.path === file.path && approved.bytes === file.bytes && approved.sha256 === file.sha256))) {
      throw new Error('Pinned runner does not match the active approved translation profile');
    }
  }
  for (const spec of [...manifest.works].sort((a, b) => b.priority - a.priority)) {
    const work = TEXT_TEMPLATES.find(text => text.id === spec.id);
    const en = work?.translations.en;
    if (!en || en.length !== spec.passages || digest(JSON.stringify(en)) !== spec.sourceSha256) throw new Error(`Source edition changed: ${spec.id}`);
    if (en.some(text => normalize(text).length > 500)) throw new Error(`Source passage too large: ${spec.id}`);
    const sourceCredit = work.translationCredits?.en ?? work.source;
    if (!sourceCredit || !['Public domain', 'Public domain in the USA'].includes(sourceCredit.license)) throw new Error(`Source is not explicitly public domain: ${spec.id}`);
    const progress = { id: spec.id, title: work.title, priority: spec.priority, sourceSha256: spec.sourceSha256,
      edition: spec.edition, total: en.length, published: 0, state: dry ? 'scheduled' : 'pending' };
    state.works.push(progress);
    if (dry) continue;
    const translations = [], versions = [];
    for (let index = 0; index < en.length; index++) {
      const source = normalize(en[index]);
      const passage = `${spec.id}:${String(index + 1).padStart(4, '0')}`;
      const result = await call('/v1/translations/lookup', { sourceLang: 'eng', targetLang: 'cmn', sourceScript: 'Latn', targetScript: 'Hans',
        edition: spec.edition, passage, texts: [source] });
      let item = result.results[0].matches.find(item => item.provenance?.generation?.profileId === manifest.profileId);
      if (overlay.works[spec.id]?.versions[index]?.id !== item?.id) {
        // Withdrawn/replaced bytes cannot remain the app's current bundled rendition.
        delete overlay.works[spec.id];
        await writeFile(overlayPath, JSON.stringify(overlay, null, 2) + '\n');
      }
      if (item) reused++;
      else {
        if (generated >= budget) break;
        const target = await translate(source);
        const payload = { origin: 'model', publicConsent: true, sourceText: source, targetText: target,
          sourceLang: 'eng', targetLang: 'cmn', sourceScript: 'Latn', targetScript: 'Hans', edition: spec.edition, passage,
          sourceAttribution: { author: work.author + (sourceCredit?.translator ? `; English translation: ${sourceCredit.translator}` : ''), license: 'public-domain', url: sourceCredit.url },
          targetAttribution: { author: 'OPUS-MT / Helsinki-NLP; Xenova ONNX; LinguaListen automated runner', license: 'CC0-1.0', url: runUrl },
          generation: { profileId: manifest.profileId, runtimeVersion: '3.8.1', inputSha256: digest(source), outputSha256: digest(target), runUrl, segmentation: 'passage-v1' } };
        ({ item } = await call('/v1/apps/lingualisten/translations/contributions', payload, true)); generated++;
      }
      if (item.review !== undefined && item.review !== 'unreviewed') throw new Error('Unexpected review status');
      translations.push(item.targetText);
      versions.push({ id: item.id, contentHash: item.provenance?.contentHash ?? item.contentHash,
        runUrl: item.provenance?.generation?.runUrl ?? item.generation?.runUrl ?? runUrl });
      progress.published++;
      await writeFile(statePath, JSON.stringify(state, null, 2) + '\n');
    }
    if (translations.length === en.length) {
      overlay.works[spec.id] = { sourceSha256: spec.sourceSha256, sourcePassages: en, translations, versions, profileId: manifest.profileId };
      progress.state = 'published';
      await writeFile(overlayPath, JSON.stringify(overlay, null, 2) + '\n');
    } else progress.state = 'partially_published';
    // The same approved runner publishes translations of explicit source clauses.
    // A separately translated paragraph is never cut proportionally or paired by punctuation.
    if (translations.length === en.length && JSON.stringify(direct.works[spec.id]?.sourcePassages) !== JSON.stringify(en)) {
      const alignedWork = aligned.works[spec.id] ??= { sourceSha256: spec.sourceSha256, sourcePassages: en, passages: {} };
      if (alignedWork.sourceSha256 !== spec.sourceSha256) throw new Error('Aligned source edition drift');
      // Unblock the default learner limits before spending the budget on already short pairs.
      const needsParts = index => [en[index], translations[index]].some(text =>
        passageWordCount(text) > DEFAULT_PASSAGE_LIMITS.maxWords || passageCharacterCount(text) > DEFAULT_PASSAGE_LIMITS.maxCharacters);
      const indices = en.map((_, index) => index).sort((a, b) => Number(needsParts(b)) - Number(needsParts(a)) || a - b);
      for (const index of indices) {
        if (alignedWork.passages[index]?.provenance.origin === 'assistant-correction') continue;
        const sources = sourceClauses(en[index]);
        if (sources.length < 2) continue;
        const parts = [];
        for (let partIndex = 0; partIndex < sources.length; partIndex++) {
          const source = sources[partIndex];
          const edition = `${spec.edition}:source-clauses-v1`;
          const passage = `${spec.id}:${String(index + 1).padStart(4, '0')}:part${String(partIndex + 1).padStart(4, '0')}`;
          const result = await call('/v1/translations/lookup', { sourceLang: 'eng', targetLang: 'cmn', sourceScript: 'Latn', targetScript: 'Hans', edition, passage, texts: [source] });
          let item = result.results[0].matches.find(item => item.provenance?.generation?.profileId === manifest.profileId);
          if (alignedWork.passages[index]?.parts[partIndex]?.version?.id !== item?.id) {
            delete alignedWork.passages[index];
            await writeFile(alignedPath, JSON.stringify(aligned, null, 2) + '\n');
          }
          if (item) reused++;
          else {
            if (generated >= budget) break;
            const target = await translate(source);
            ({ item } = await call('/v1/apps/lingualisten/translations/contributions', {
              origin: 'model', publicConsent: true, sourceText: source, targetText: target,
              sourceLang: 'eng', targetLang: 'cmn', sourceScript: 'Latn', targetScript: 'Hans', edition, passage,
              sourceAttribution: { author: work.author + (sourceCredit.translator ? `; English translation: ${sourceCredit.translator}` : ''), license: 'public-domain', url: sourceCredit.url },
              targetAttribution: { author: 'OPUS-MT / Helsinki-NLP; Xenova ONNX; LinguaListen automated runner', license: 'CC0-1.0', url: runUrl },
              generation: { profileId: manifest.profileId, runtimeVersion: '3.8.1', inputSha256: digest(source), outputSha256: digest(target), runUrl, segmentation: 'passage-v1' }
            }, true));
            generated++;
          }
          if (item.review !== undefined && item.review !== 'unreviewed') throw new Error('Unexpected review status');
          parts.push({ source, target: item.targetText, version: { id: item.id, contentHash: item.provenance?.contentHash ?? item.contentHash,
            runUrl: item.provenance?.generation?.runUrl ?? item.generation?.runUrl ?? runUrl } });
        }
        if (parts.length !== sources.length) break;
        alignedWork.passages[index] = { sourceText: en[index], targetText: parts.map(part => part.target).join(''), supersededTargetText: translations[index], parts,
          provenance: { origin: 'model', profileId: manifest.profileId, segmentation: 'source-clauses-v1', review: 'unreviewed',
            sourceSha256: digest(en[index]), sourceEditionSha256: spec.sourceSha256,
            targetSha256: digest(parts.map(part => part.target).join('')), runUrl } };
        await writeFile(alignedPath, JSON.stringify(aligned, null, 2) + '\n');
      }
      progress.alignedPublished = Object.keys(alignedWork.passages).length;
      progress.defaultOversized = indices.filter(needsParts).length;
      progress.defaultOversizedAligned = indices.filter(index => needsParts(index) && alignedWork.passages[index]).length;
    }
  }
} catch (error) { failure = error; state.error = String(error.message); }
finally {
  state.generated = generated; state.reused = reused;
  await writeFile(statePath, JSON.stringify(state, null, 2) + '\n');
  console.log(JSON.stringify(state, null, 2));
  if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY, `## Mandarin translation batch\n\nMachine-generated, no pre-review. Complete works alone enter the app; published shared passages are reused on retry.\n\n\`\`\`json\n${JSON.stringify(state, null, 2)}\n\`\`\`\n`);
  await model?.dispose();
}
if (failure) throw failure;
