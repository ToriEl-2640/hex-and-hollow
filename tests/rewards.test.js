import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/core/rewards.js';
import * as Hints from '../src/core/hints.js';
import { ROOMS } from '../src/core/rooms.js';
import { forAll } from './helpers/prop.js';

test('fragments are base + stars and replays only award improvement', () => {
  assert.equal(R.fragmentsFor('entrance', 3), 7);
  assert.equal(R.fragmentsFor('entrance', 1), 5);
  assert.equal(R.fragmentsFor('heart', 3), 9);
  assert.equal(R.fragmentsFor('entrance', 0), 0);
  assert.equal(R.fragmentsFor('nope', 3), 0);
  assert.equal(R.fragmentsAwarded('entrance', 3, 0), 7);
  assert.equal(R.fragmentsAwarded('entrance', 3, 1), 2);
  assert.equal(R.fragmentsAwarded('entrance', 1, 3), 0);
  assert.equal(R.fragmentsAwarded('entrance', 2, 2), 0);
});

test('lifetime fragments for a room never exceed the 3-star value (no farming)', () => {
  forAll('no farming', (rng) => {
    const room = ROOMS[rng.int(ROOMS.length)].id;
    let best = 0; let total = 0;
    for (let i = 0; i < 20; i++) {
      const s = rng.int(3) + 1;
      total += R.fragmentsAwarded(room, s, best);
      best = Math.max(best, s);
    }
    assert.equal(total, R.fragmentsFor(room, best));
  });
});

test('hint penalty: first hint free, then -1, then -2, min 1 star', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 9].map(R.hintPenalty), [0, 0, 1, 1, 2, 2]);
  assert.equal(R.applyHintPenalty(3, 1), 3);
  assert.equal(R.applyHintPenalty(3, 2), 2);
  assert.equal(R.applyHintPenalty(2, 4), 1);
  assert.equal(R.applyHintPenalty(1, 4), 1);
});

test('starsByThreshold is monotone', () => {
  forAll('monotone', (rng) => {
    const a = rng.int(50); const b = a + rng.int(50);
    assert.ok(R.starsByThreshold(a, 10, 20) >= R.starsByThreshold(b, 10, 20));
  });
});

test('hints: at most 3, levels increase', () => {
  let h = Hints.createHints();
  const levels = [];
  for (let i = 0; i < 5; i++) { const r = Hints.useHint(h); h = r.hints; levels.push(r.level); }
  assert.deepEqual(levels, [1, 2, 3, 0, 0]);
  assert.equal(Hints.canUseHint(h), false);
  assert.equal(Hints.createHints(99).used, 3);
  assert.equal(Hints.createHints(-4).used, 0);
});
