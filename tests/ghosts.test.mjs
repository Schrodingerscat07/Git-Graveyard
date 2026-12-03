import test from 'node:test';
import assert from 'node:assert/strict';
import { hallEchoes, hallAmbientCount, maxVisibleSpecters } from '../src/lib/ghosts.ts';

function session(id, entries, source = 'public') {
  return { source, repository: { id }, records: { commits: entries } };
}

const commit = (key, title = 'Commit ' + key) => ({ key, title });

test('ghost IDs follow distinct entity keys and leave room for ambient spirits', () => {
  const page = { entries: [commit('a'), commit('a'), commit('b'), commit('c')] };
  const ghosts = hallEchoes(session(42, page));
  assert.equal(ghosts.length + hallAmbientCount, maxVisibleSpecters);
  assert.deepEqual(ghosts.map(ghost => ghost.entry.key), ['a', 'b']);
  const reordered = hallEchoes(session(42, { entries: [commit('b'), commit('a', 'New label')] }));
  assert.equal(reordered[1].id, ghosts[0].id);
  assert.notEqual(hallEchoes(session(43, page))[0].id, ghosts[0].id);
  assert.notEqual(hallEchoes(session(42, page, 'demo'))[0].id, ghosts[0].id);
});

test('absent, failed and empty snapshots produce no actionable evidence', () => {
  assert.deepEqual(hallEchoes(null), []);
  assert.deepEqual(hallEchoes(session(42, { error: 'Unavailable' })), []);
  assert.deepEqual(hallEchoes(session(42, { entries: [] })), []);
});
