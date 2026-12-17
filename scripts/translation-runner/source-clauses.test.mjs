import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sourceClauses } from './source-clauses.mjs';

test('canonical source clauses preserve exact content without guessing target matches', () => {
  const source = 'Once she gave her a little cap of red velvet, which suited her so well that she would never wear anything else; so she was always called “Little Red-Cap.”';
  assert.equal(sourceClauses(source).length, 3);
  assert.equal(sourceClauses(source).join(' '), source);
  assert.deepEqual(sourceClauses('A long clause without punctuation needs explicit editorial alignment'), ['A long clause without punctuation needs explicit editorial alignment']);
  assert.deepEqual(sourceClauses('First,  second.'), ['First,  second.']);
});
