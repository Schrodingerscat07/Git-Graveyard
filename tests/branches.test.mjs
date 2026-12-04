import assert from 'node:assert/strict';
import test from 'node:test';
import { appendBranchSurvey, branchAge, branchStatus, validBranchName } from '../src/lib/branches.ts';

const asOf = '2025-04-01T00:00:00Z';
const branch = (name, committedAt) => ({ name, committedAt, protected: false });

test('classifies the exact threshold and excludes the default branch', () => {
  const dated = branch('feature/slash', '2025-01-31T00:00:00Z');
  assert.equal(branchAge(dated.committedAt, asOf), 60);
  assert.equal(branchStatus(dated, 'main', asOf), 'stale');
  assert.equal(branchStatus(dated, 'main', asOf, 90), 'recent');
  assert.equal(branchStatus({ ...dated, name: 'main' }, 'main', asOf), 'default');
});

test('missing, invalid and future dates and missing default context remain unknown', () => {
  for (const date of [null, 'invalid', '2025-04-02T00:00:00Z']) {
    assert.equal(branchStatus(branch('feature', date), 'main', asOf), 'unknown');
  }
  assert.equal(branchStatus(branch('feature', '2024-01-01T00:00:00Z'), '', asOf), 'unknown');
});

test('accepts branch paths and rejects invalid Git ref characters and segments', () => {
  for (const name of ['topic/foo', 'release-2.0', 'тема']) assert.equal(validBranchName(name), true);
  for (const name of ['', '../main', 'foo//bar', 'foo.lock/bar', 'main?x', 'owner:topic', 'topic@{0}', '.hidden', 'foo\\bar']) {
    assert.equal(validBranchName(name), false, name);
  }
});

test('merges successful survey pages and keeps duplicate branches out of the groups', () => {
  const previous = { branches: [branch('first', null), branch('shared', null)], nextPage: 2, defaultBranch: 'main', asOf };
  const next = { branches: [branch('shared', asOf), branch('last', null)], nextPage: null, defaultBranch: 'main', asOf };
  const result = appendBranchSurvey(previous, next);
  assert.deepEqual(result.branches.map(item => item.name), ['first', 'shared', 'last']);
  assert.equal(result.branches[1].committedAt, asOf);
  assert.equal(result.nextPage, null);
});

test('retains a known tip date during a throttled rescan only for the same SHA', () => {
  const make = (sha, date) => ({ ...branch('feature', date), headSha: sha });
  const previous = { branches: [make('first', asOf)], nextPage: 2, defaultBranch: 'main', asOf };
  const partial = { ...previous, branches: [make('first', null)] };
  assert.equal(appendBranchSurvey(previous, partial).branches[0].committedAt, asOf);
  const moved = { ...partial, branches: [make('second', null)] };
  assert.equal(appendBranchSurvey(previous, moved).branches[0].committedAt, null);
});
