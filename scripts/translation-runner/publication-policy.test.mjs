import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const protectedFiles = ['docs/mandarin-generation-state.json', 'web/src/data/generatedMandarin.json', 'web/src/data/alignedPassages.json'];
const snapshot = () => protectedFiles.map(file => readFileSync(new URL(file, root), 'utf8'));
const noNetwork = 'data:text/javascript,' + encodeURIComponent("globalThis.fetch = () => { throw new Error('NETWORK_DISABLED_IN_POLICY_TEST'); };");
const run = args => spawnSync(process.execPath, ['--experimental-strip-types', '--import', noNetwork, 'scripts/translation-runner/run.mjs', ...args], {
  cwd: root, encoding: 'utf8', timeout: 15_000,
  env: { ...process.env, GITHUB_ACTIONS: 'true', GITHUB_STEP_SUMMARY: '', ACTIONS_ID_TOKEN_REQUEST_URL: 'http://127.0.0.1:1/forbidden' },
});

test('legacy production invocation is refused before API access or catalogue writes, even on Actions', () => {
  const before = snapshot();
  const result = run([]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Legacy OPUS publication is disabled by owner decision #62/);
  assert.doesNotMatch(result.stderr, /NETWORK_DISABLED_IN_POLICY_TEST|fetch failed|ECONNREFUSED/);
  assert.deepEqual(snapshot(), before);
});

test('explicit legacy inspection preserves historical progress and catalogue bytes', () => {
  const before = snapshot();
  const result = run(['--dry-run']);
  assert.equal(result.status, 0, result.stderr);
  const inspection = JSON.parse(result.stdout);
  assert.equal(inspection.generated, 0);
  assert.equal(inspection.reused, 0);
  assert.ok(inspection.works.length > 0);
  assert.deepEqual(snapshot(), before);
});
