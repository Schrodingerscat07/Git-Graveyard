import assert from 'node:assert/strict';
import test from 'node:test';
import { maxMemoryRecords, removedFileMemories } from '../src/lib/memories.ts';

const path = (key, detail) => ({ key, title: key, detail });
const knownSha = '48ef8aecbfb111aa0125aa5c01c4fd8f6dcc546e';
const repo = 'https://github.com/SH1ROdev/Freelance-Flipper';

test('keeps the known public README.md deletion attached to its exact SHA', () => {
  // Minimal normalized record from the public SHA's GitHub patch.
  const detail = {
    sha: knownSha, message: 'Delete README.md', authoredAt: '2026-05-25T18:17:20Z',
    changedFiles: [path('README.md', 'removed')]
  };
  const result = removedFileMemories([detail], repo);
  assert.equal(result.memories.length, 1);
  assert.equal(result.memories[0].path, 'README.md');
  assert.equal(result.memories[0].sha, knownSha);
  assert.equal(result.memories[0].diffUrl, repo + '/commit/' + knownSha);
});

test('excludes renames, additions, modified files and missing change statuses', () => {
  const changes = ['renamed', 'added', 'modified', 'deleted', undefined].map((status, index) => path('file-' + index, status));
  assert.deepEqual(removedFileMemories([{ sha: 'a', message: 'Changes', changedFiles: changes }]).memories, []);
});

test('deduplicates a single event and keeps separate removals of the same path', () => {
  const first = { sha: 'a', firstParent: 'p', message: 'Remove a file', changedFiles: [path('folder/a #.txt', 'removed')] };
  const second = { ...first, sha: 'b' };
  const result = removedFileMemories([first, first, second], repo);
  assert.equal(result.memories.length, 2);
  assert.notEqual(result.memories[0].id, result.memories[1].id);
  assert.equal(result.memories[0].sourceUrl, repo + '/blob/p/folder/a%20%23.txt');
});

test('caps displayed removals and signals when records were omitted', () => {
  const changes = Array.from({ length: maxMemoryRecords + 1 }, (_, index) => path('file-' + index, 'removed'));
  const result = removedFileMemories([{ sha: 'a', message: 'Remove files', changedFiles: changes }]);
  assert.equal(result.memories.length, maxMemoryRecords);
  assert.equal(result.limited, true);
});
