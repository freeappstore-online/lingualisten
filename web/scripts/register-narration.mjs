// Run on main with GitHub OIDC. No user secrets or client credentials are required.
import { readFile, writeFile } from 'node:fs/promises';
import { TEXT_TEMPLATES, buildBilingualText } from '../src/data/texts.ts';
import { planPairedPassage } from '../src/reading/pairedPassages.ts';
import { narrationKey } from '../src/narration/identity.ts';
import { narrationBacklog } from '../src/narration/backlog.ts';
import profiles from '../src/narration/profiles.json' with { type: 'json' };

const API = 'https://api.freeappstore.online';
const base = '/v1/apps/lingualisten/generation';
const dry = process.argv.includes('--dry-run');
const statusOnly = process.argv.includes('--status');
const configPath = new URL('../public/narration.json', import.meta.url);
const config = JSON.parse(await readFile(configPath, 'utf8'));
let credential;
async function token() {
  if (!credential || credential.expires < Date.now()) {
    const url = new URL(process.env.ACTIONS_ID_TOKEN_REQUEST_URL);
    url.searchParams.set('audience', API);
    const response = await fetch(url, { headers: { Authorization: `Bearer ${process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` } });
    if (!response.ok) throw new Error(`GitHub OIDC: ${response.status}`);
    credential = { value: (await response.json()).value, expires: Date.now() + 180_000 };
  }
  return credential.value;
}
async function call(path, body) {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(API + base + path, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) {
      if (attempt < 4 && (response.status >= 500 || (response.status === 429 && response.headers.has('Retry-After')))) {
        await new Promise(resolve => setTimeout(resolve, Math.min(60_000, Number(response.headers.get('Retry-After') ?? 2 ** attempt) * 1000)));
        continue;
      }
      throw new Error(`${path}: ${response.status} ${await response.text()}`);
    }
    return response.json();
  }
}
const existing = dry ? [] : (await call('/sets')).sets;
if (statusOnly) {
  const status = existing.map(set => ({ language: set.language, setId: set.id,
    model: set.model, modelVersion: set.modelVersion, voice: set.params.voice, counts: set.counts }));
  console.log(JSON.stringify({ checkedAt: new Date().toISOString(), sets: status }, null, 2));
  if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY,
    `## Narration generation status\n\n\`\`\`json\n${JSON.stringify(status, null, 2)}\n\`\`\`\n`);
  process.exit(0);
}
const summary = [];
for (const [language, voice] of Object.entries(profiles)) {
  const clips = narrationBacklog(TEXT_TEMPLATES, language);
  const jobs = await Promise.all(clips.map(async ({ text, priority }) => ({ key: await narrationKey(text), input: { text }, priority })));
  console.log(`${language}: ${jobs.length} unique short-text clips`);
  if (dry) { summary.push({ language, clips: jobs.length, prioritized: jobs.filter(j => j.priority > 0).length }); continue; }
  let set = existing.find(s => s.language === language && s.model === 'kokoro' && s.modelVersion === 'v1.0' && s.params.voice === voice && (s.params.speed ?? 1) === 1);
  if (!set) set = (await call('/sets', { kind: 'tts', model: 'kokoro', modelVersion: 'v1.0', language, params: { voice, speed: 1 }, formats: ['audio/mp4'], maxBytes: 5_000_000, replicas: 1 })).set;
  config.sets[language] = { id: set.id, model: 'kokoro', modelVersion: 'v1.0', voice, requestedClips: jobs.length };
  // Persist each newly discovered id before submitting work, making interrupted runs resumable.
  await writeFile(configPath, JSON.stringify(config, null, 2) + '\n');
  const statuses = {};
  const priorities = {};
  const submitted = new Map();
  const expectedPriority = new Map(jobs.map(job => [job.key, job.priority]));
  for (let i = 0; i < jobs.length; i += 250) {
    const batch = jobs.slice(i, i + 250);
    const returned = (await call(`/sets/${encodeURIComponent(set.id)}/jobs`, { jobs: batch })).jobs;
    const returnedKeys = new Set(returned.map(job => job.key));
    if (returned.length !== batch.length || returnedKeys.size !== batch.length || batch.some(job => !returnedKeys.has(job.key))) {
      throw new Error(`Incomplete narration submission receipt for ${language} batch ${i}`);
    }
    for (const job of returned) {
      submitted.set(job.key, job.status);
      if (job.priority !== expectedPriority.get(job.key)) throw new Error(`Generation API did not retain the requested priority for ${language}/${job.key}`);
      statuses[job.status] = (statuses[job.status] ?? 0) + 1;
      priorities[job.priority] = (priorities[job.priority] ?? 0) + 1;
    }
  }
  const pairedWorks = [];
  if (language === 'en' || language === 'zh') for (const work of TEXT_TEMPLATES) {
    const reader = buildBilingualText(work, 'en', 'zh');
    if (!reader?.hasKnownTranslation) continue;
    const keys = new Set(await Promise.all(reader.sentences.flatMap(sentence => planPairedPassage(sentence).parts)
      .map(part => narrationKey(language === 'en' ? part.learn : part.known))));
    const receiptStatuses = {};
    for (const key of keys) {
      const status = submitted.get(key);
      if (!status) throw new Error(`Missing default-reader narration receipt: ${work.id}/${language}/${key}`);
      receiptStatuses[status] = (receiptStatuses[status] ?? 0) + 1;
    }
    pairedWorks.push({ id: work.id, title: work.title, defaultClips: keys.size, statuses: receiptStatuses });
  }
  summary.push({ language, setId: set.id, clips: jobs.length, prioritized: jobs.filter(j => j.priority > 0).length, statuses, priorities, pairedWorks });
}
console.log(JSON.stringify(summary, null, 2));
if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY, `## LinguaListen short-text narration\n\n\`\`\`json\n${JSON.stringify(summary, null, 2)}\n\`\`\`\n\nRegistration queues public text. Audio is available only after contributors generate and the platform accepts it. German uses device speech because the model catalogue has no German voice.\n`);
