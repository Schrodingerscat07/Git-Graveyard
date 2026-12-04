import test from 'node:test';
import assert from 'node:assert/strict';
import { apparitionLane, encounterDelay } from '../src/lib/haunting.ts';

test('encounter delays stay in the intended range', () => {
  assert.equal(encounterDelay(() => 0), 13000);
  assert.equal(encounterDelay(() => .99999), 35999);
});

test('an apparition can appear at any initial position but cannot repeat a lane consecutively', () => {
  assert.equal(apparitionLane(-1, 3, () => .99), 2);
  assert.equal(apparitionLane(1, 3, () => 0), 0);
  assert.equal(apparitionLane(1, 3, () => .99), 2);
  assert.equal(apparitionLane(0, 1, () => .99), 0);
});
