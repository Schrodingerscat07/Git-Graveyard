import assert from 'node:assert/strict';
import test from 'node:test';
import { indexLabel, measureHealth } from '../src/lib/health.ts';

const page = (keys, nextPage = null, truncated = false) => ({
  entries: keys.map(key => ({ key, title: key })), nextPage, truncated
});
const unavailable = { error: 'GitHub unavailable' };

function health(branches, pulls) {
  return measureHealth({ repository: { default_branch: 'main' }, records: { branches, pulls } });
}

test('counts only distinct non-default branches and uses the documented weights', () => {
  const result = health(page(['main', 'feature', 'feature']), page(['1', '2']));
  assert.equal(result.branches.count, 1);
  assert.equal(result.index, 5);
  assert.equal(result.complete, 2);
  assert.equal(indexLabel(result), '5 / 100');
});

test('unavailable inputs stay unknown while genuine empty collections score zero', () => {
  const missing = health(unavailable, unavailable);
  assert.equal(missing.branches.count, null);
  assert.equal(missing.available, 0);
  assert.equal(indexLabel(missing), 'Unknown');
  assert.equal(indexLabel(health(unavailable, page([]))), 'Unknown');
  assert.equal(indexLabel(health(page(['main']), page([]))), '0 / 100');
});

test('pagination and truncation produce a lower bound rather than an exact total', () => {
  const result = health(page(['main', 'feature'], 2), page(['1'], null, true));
  assert.equal(result.available, 2);
  assert.equal(result.complete, 0);
  assert.equal(indexLabel(result), '≥ 3 / 100');
  assert.equal(indexLabel(health(unavailable, page(['1']))), '≥ 2 / 100');
});

test('the index is capped at 100 points', () => {
  const pulls = Array.from({ length: 60 }, (_, index) => String(index));
  assert.equal(indexLabel(health(page(['main']), page(pulls, 5))), '100 / 100');
});
