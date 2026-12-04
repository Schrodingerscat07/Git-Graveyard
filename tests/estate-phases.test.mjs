import test from 'node:test';
import assert from 'node:assert/strict';
import { cellActivity } from '../src/lib/dungeon.ts';
import { lockedPackages } from '../src/lib/lockfile.ts';
import { queryOsvAdvisories } from '../src/lib/osv.ts';
import { resolveModule, reverseReach } from '../src/lib/module-graph.ts';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseMergeTree, simulateMerge } from '../src/lib/merge-simulation.ts';

test('dungeon classifies the 30-day cutoff without treating missing or future dates as stale', () => {
  const now = Date.parse('2026-12-01T00:00:00Z');
  assert.equal(cellActivity('2026-11-01T00:00:00Z', now), 'stale');
  assert.equal(cellActivity('2026-11-01T00:00:01Z', now), 'recent');
  assert.equal(cellActivity('', now), 'unknown');
  assert.equal(cellActivity('2026-12-02T00:00:00Z', now), 'unknown');
});

test('lockfile scanner identifies exact scoped and nested versions and reports unsupported packages', () => {
  assert.equal(lockedPackages({ lockfileVersion: 1 }), null);
  assert.deepEqual(lockedPackages({ packages: {
    '': { name: 'root' }, 'node_modules/@scan/tools': { version: '1.2.3' },
    'node_modules/another/node_modules/@scan/tools': { version: '1.2.3' },
    'node_modules/local': { version: '1.0.0', link: true }
  } }), { packages: [{ name: '@scan/tools', version: '1.2.3' }], partial: true });
});

test('OSV requests continuation pages only for packages with more results', async () => {
  const packages = [{ name: 'alpha', version: '1.0.0' }, { name: 'beta', version: '2.0.0' }];
  const calls = [];
  const pages = [
    { results: [{ vulns: [{ id: 'OSV-1' }], next_page_token: 'alpha-page-2' }, {}] },
    { results: [{ vulns: [{ id: 'OSV-1' }, { id: 'OSV-2' }] }] }
  ];
  const result = await queryOsvAdvisories(packages, AbortSignal.timeout(1000), async (_, options) => {
    calls.push(JSON.parse(options.body).queries);
    return Response.json(pages.shift());
  });

  assert.deepEqual(calls[1], [{ package: { ecosystem: 'npm', name: 'alpha' },
    version: '1.0.0', page_token: 'alpha-page-2' }]);
  assert.deepEqual(result.map(item => [item.advisories, item.advisoriesPartial]), [
    [[{ id: 'OSV-1' }, { id: 'OSV-2' }], false], [[], false]
  ]);
});

test('OSV keeps verified advisories and marks unfinished packages after a failed page', async () => {
  const packages = [{ name: 'alpha', version: '1.0.0' }, { name: 'beta', version: '2.0.0' }];
  const pages = [Response.json({ results: [
    { vulns: [{ id: 'OSV-1' }], next_page_token: 'next-alpha' }, { next_page_token: 'next-beta' }
  ] }), new Response(null, { status: 502 })];
  const result = await queryOsvAdvisories(packages, AbortSignal.timeout(1000), async () => pages.shift());

  assert.deepEqual(result.map(item => [item.advisories, item.advisoriesPartial]), [
    [[{ id: 'OSV-1' }], true], [null, true]
  ]);
});

test('module resolver confines paths to the repository and handles reverse cycles', () => {
  assert.equal(resolveModule('src/main.ts', '../lib/module', new Set(['lib/module/index.ts'])), 'lib/module/index.ts');
  assert.equal(resolveModule('src/main.ts', '../../lib/module', new Set(['lib/module.ts'])), undefined);
  const nodes = [
    { path: 'a', imports: ['b'], unresolved: 0 },
    { path: 'b', imports: ['a'], unresolved: 0 },
    { path: 'c', imports: ['b'], unresolved: 0 }
  ];
  assert.deepEqual(reverseReach(nodes, 'a'), ['b', 'c']);
});

test('isolated merge rejects non-GitHub URLs and revision expressions before launch', async () => {
  const sha = 'a'.repeat(40);
  await assert.rejects(simulateMerge('file:///tmp/local.git', sha, sha), /Invalid repository/);
  await assert.rejects(simulateMerge('https://github.com/owner/repo.git', 'main~1', sha), /Invalid repository/);
});


test('reads real Git clean and conflict results and preserves fixture refs and worktree', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'gitgraveyard-fixture-'));
  function git(...args) {
    const result = spawnSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
      '-c', 'core.hooksPath=' + join(cwd, 'disabled-hooks'), ...args], { cwd, encoding: 'utf8', windowsHide: true });
    assert.ifError(result.error);
    return result;
  }
  const commit = (...args) => {
    assert.equal(git('add', '.').status, 0);
    assert.equal(git('commit', '-m', ...args).status, 0);
    return git('rev-parse', 'HEAD').stdout.trim();
  };
  try {
    assert.equal(git('init', '--template=').status, 0);
    writeFileSync(join(cwd, 'ledger.txt'), 'baseline\n');
    const base = commit('baseline');
    writeFileSync(join(cwd, 'ledger.txt'), 'target\n');
    const target = commit('target');
    assert.equal(git('checkout', '--detach', base).status, 0);
    writeFileSync(join(cwd, 'ledger.txt'), 'source\n');
    const source = commit('source');
    const refs = git('show-ref').stdout;
    const clean = git('merge-tree', '--write-tree', '--name-only', '-z', target, base);
    assert.deepEqual(parseMergeTree(clean.status, clean.stdout), { status: 'clean', files: [] });
    const conflict = git('merge-tree', '--write-tree', '--name-only', '-z', target, source);
    assert.deepEqual(parseMergeTree(conflict.status, conflict.stdout), { status: 'conflicted', files: ['ledger.txt'] });
    assert.equal(git('show-ref').stdout, refs);
    assert.equal(git('rev-parse', 'HEAD').stdout.trim(), source);
    assert.equal(git('status', '--porcelain').stdout, '');
  } finally {
    rmSync(cwd, { recursive: true, force: true, maxRetries: 3 });
  }
});

import { canWalk, exhibits, groundElevation, roomAt, tileAt, tileSize } from '../src/lib/mansion-floor.ts';
import { confirmedResolutions, restorationState } from '../src/lib/restoration.ts';

test('mansion floors connect every room and enforce wall and plinth clearance', () => {
  const reached = new Map([['0,0', [0, 0]]]);
  for (const [x, z] of reached.values()) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const next = [x + dx, z + dz];
    if (tileAt(...next) && !reached.has(next.join(','))) reached.set(next.join(','), next);
  }
  for (const [room, [x, z]] of Object.entries(exhibits)) {
    assert.equal(roomAt(x, z), room);
    assert.equal(canWalk(x, z), false);
    assert.ok(canWalk(x, z + 1.1));
    assert.ok(reached.has([x / tileSize, z / tileSize].join(',')));
  }
  assert.equal(canWalk(4.3, 6), false);
  assert.equal(canWalk(4.3, 0), true);
  assert.equal(canWalk(-15, -6), false);
});

test('restoration only lights for a confirmed closed or merged pull request', () => {
  const statuses = [
    { id: '1', state: restorationState('open', null) },
    { id: '2', state: restorationState('closed', null) },
    { id: '3', state: restorationState('closed', '2026-12-04T12:00:00Z') },
    { id: '4', state: restorationState('unavailable', null) }
  ];
  assert.deepEqual(statuses.map(item => item.state), ['still open', 'closed', 'merged', 'unknown']);
  assert.deepEqual(confirmedResolutions(statuses), ['2', '3']);
});

test('both staircases rise continuously from the hall to the upper floor', () => {
  for (const side of [-1, 1]) {
    assert.equal(groundElevation(side * 4.5, 12), 0);
    assert.equal(groundElevation(side * 7.5, 12), 2.25);
    assert.equal(groundElevation(side * 12, 12), 4.5);
    assert.ok(canWalk(side * 7.5, 12));
    assert.equal(canWalk(side * 7.5, 13.48), false);
  }
  assert.equal(groundElevation(9, 0), 0);
});

import { advanceExposure, defenseStage } from '../src/lib/torch-defense.ts';

test('blue torch must illuminate continuously for three seconds even after a grab', () => {
  assert.equal(defenseStage(1.1, 0, false), 'approaching');
  assert.equal(defenseStage(.99, 2.99, false), 'grabbed');
  assert.equal(advanceExposure(2.99, .1, false), 0);
  assert.equal(defenseStage(2, 0, true), 'grabbed');
  const exposure = advanceExposure(2.98, .02, true);
  assert.equal(defenseStage(.8, exposure, true), 'repelled');
});
