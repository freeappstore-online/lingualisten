// Run on main with GitHub OIDC. No user secrets or client credentials are required.
import { readFile, writeFile } from 'node:fs/promises';
import { TEXT_TEMPLATES } from '../src/data/texts.ts';
import { narrationKey, narrationText } from '../src/narration/identity.ts';
import profiles from '../src/narration/profiles.json' with { type: 'json' };

const API = 'https://api.freeappstore.online';
const base = '/v1/apps/lingualisten/generation';
const dry = process.argv.includes('--dry-run');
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
const summary = [];
for (const [language, voice] of Object.entries(profiles)) {
  const texts = [...new Set(TEXT_TEMPLATES.flatMap(t => t.translations[language] ?? []).map(narrationText).filter(Boolean))];
  const jobs = await Promise.all(texts.map(async text => ({ key: await narrationKey(text), input: { text } })));
  console.log(`${language}: ${jobs.length} unique short-text clips`);
  if (dry) { summary.push({ language, clips: jobs.length }); continue; }
  let set = existing.find(s => s.language === language && s.model === 'kokoro' && s.modelVersion === 'v1.0' && s.params.voice === voice && (s.params.speed ?? 1) === 1);
  if (!set) set = (await call('/sets', { kind: 'tts', model: 'kokoro', modelVersion: 'v1.0', language, params: { voice, speed: 1 }, formats: ['audio/mp4'], maxBytes: 5_000_000, replicas: 1 })).set;
  config.sets[language] = { id: set.id, model: 'kokoro', modelVersion: 'v1.0', voice, requestedClips: jobs.length };
  // Persist each newly discovered id before submitting work, making interrupted runs resumable.
  await writeFile(configPath, JSON.stringify(config, null, 2) + '\n');
  const statuses = {};
  for (let i = 0; i < jobs.length; i += 250) {
    for (const job of (await call(`/sets/${encodeURIComponent(set.id)}/jobs`, { jobs: jobs.slice(i, i + 250) })).jobs) statuses[job.status] = (statuses[job.status] ?? 0) + 1;
  }
  summary.push({ language, setId: set.id, clips: jobs.length, statuses });
}
console.log(JSON.stringify(summary, null, 2));
if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY, `## LinguaListen short-text narration\n\n\`\`\`json\n${JSON.stringify(summary, null, 2)}\n\`\`\`\n\nRegistration queues public text. Audio is available only after contributors generate and the platform accepts it. German uses device speech because the model catalogue has no German voice.\n`);
