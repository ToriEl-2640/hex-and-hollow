import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/puzzles/matching.js';
import { forAll } from './helpers/prop.js';

const partnerOf = (b, i) => b.tiles.findIndex((t, j) => j !== i && t === b.tiles[i]);

function playPerfect(b) {
  for (let i = 0; i < b.tiles.length; i++) {
    if (b.matched[i]) continue;
    b = M.flip(b, i).board;
    b = M.flip(b, partnerOf(b, i)).board;
  }
  return b;
}

test('board has exactly two of each symbol and is deterministic per seed', () => {
  forAll('board shape', (rng) => {
    const seed = rng.int(1e9) + 1;
    const b = M.createBoard(seed, 6);
    const counts = {};
    b.tiles.forEach((t) => { counts[t] = (counts[t] || 0) + 1; });
    assert.equal(b.tiles.length, 12);
    assert.ok(Object.values(counts).every((c) => c === 2));
    assert.deepEqual(M.createBoard(seed, 6).tiles, b.tiles);
  });
});

test('matching tiles stay revealed and count a move', () => {
  const b = M.createBoard(7);
  const j = partnerOf(b, 0);
  let r = M.flip(b, 0);
  assert.equal(r.event, 'flip');
  r = M.flip(r.board, j);
  assert.equal(r.event, 'match');
  assert.equal(r.board.moves, 1);
  assert.ok(r.board.matched[0] && r.board.matched[j]);
  assert.deepEqual(r.board.flipped, []);
});

test('non-matching tiles block input until resolved', () => {
  const b = M.createBoard(7);
  const wrong = b.tiles.findIndex((t, i) => i !== 0 && t !== b.tiles[0]);
  let r = M.flip(b, 0);
  r = M.flip(r.board, wrong);
  assert.equal(r.event, 'mismatch');
  assert.ok(M.isResolving(r.board));
  assert.equal(M.flip(r.board, 5).event, 'ignored'); // third flip refused while resolving
  const resolved = M.resolve(r.board);
  assert.deepEqual(resolved.flipped, []);
  assert.ok(!resolved.matched[0]);
});

test('ignores invalid, repeated and matched flips', () => {
  const b = M.createBoard(3);
  assert.equal(M.flip(b, -1).event, 'ignored');
  assert.equal(M.flip(b, 99).event, 'ignored');
  assert.equal(M.flip(b, 1.5).event, 'ignored');
  const once = M.flip(b, 0).board;
  assert.equal(M.flip(once, 0).event, 'ignored');
});

test('perfect play completes in exactly `pairs` moves with 3 stars', () => {
  forAll('perfect play', (rng) => {
    const b = playPerfect(M.createBoard(rng.int(1e9) + 1));
    assert.ok(M.isComplete(b));
    assert.equal(b.status, 'won');
    assert.equal(b.moves, b.pairs);
    assert.equal(M.progressPercent(b), 100);
    assert.equal(M.starsFor(b, 0), 3);
  }, { runs: 50 });
});

test('random play always terminates complete and moves >= pairs (invariant)', () => {
  forAll('random play', (rng) => {
    let b = M.createBoard(rng.int(1e9) + 1);
    let guard = 0;
    while (!M.isComplete(b) && guard++ < 5000) {
      const hidden = b.tiles.map((_, i) => i).filter((i) => !b.matched[i] && !b.flipped.includes(i));
      b = M.flip(b, hidden[rng.int(hidden.length)]).board;
      b = M.resolve(b);
      assert.ok(b.flipped.length <= 1);
    }
    assert.ok(M.isComplete(b));
    assert.ok(b.moves >= b.pairs);
    assert.ok(M.starsFor(b) >= 1 && M.starsFor(b) <= 3);
  }, { runs: 50 });
});

test('stars drop with moves and hints but never below 1', () => {
  const b = { ...M.createBoard(1), moves: 30 };
  assert.equal(M.starsFor(b, 0), 1);
  assert.equal(M.starsFor({ ...b, moves: 6 }, 0), 3);
  assert.equal(M.starsFor({ ...b, moves: 6 }, 2), 2);
  assert.equal(M.starsFor({ ...b, moves: 6 }, 4), 1);
  assert.equal(M.starsFor({ ...b, moves: 6 }, 3), 2);
});

test('hints get progressively stronger and point at real pairs', () => {
  const b = M.createBoard(11);
  const h1 = M.getHint(b, 1); const h2 = M.getHint(b, 2); const h3 = M.getHint(b, 3);
  assert.equal(h1.tiles.length, 0);
  assert.equal(h2.tiles.length, 1);
  assert.equal(h3.tiles.length, 2);
  assert.equal(b.tiles[h3.tiles[0]], b.tiles[h3.tiles[1]]);
});
