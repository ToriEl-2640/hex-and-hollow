import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../src/puzzles/heart.js';
import * as Mem from '../src/puzzles/memory.js';
import * as M from '../src/puzzles/mirrors.js';
import * as P from '../src/puzzles/potion.js';

test('heart advances through three seals and wins', () => {
  let g = H.createGame();
  assert.equal(g.stage, 0);
  g = H.completeStage(g, 3);
  g = H.completeStage(g, 3);
  assert.equal(g.status, 'playing');
  assert.equal(H.progressPercent(g), 67);
  g = H.completeStage(g, 2);
  assert.equal(g.status, 'won');
  assert.equal(H.progressPercent(g), 100);
  assert.equal(H.completeStage(g, 3), g);
});

test('stars: all 3 -> 3, mixed -> 2 or 3, all 1 -> 1', () => {
  const mk = (a) => a.reduce((g, s) => H.completeStage(g, s), H.createGame());
  assert.equal(H.starsFor(mk([3, 3, 3])), 3);
  assert.equal(H.starsFor(mk([3, 3, 2])), 3);
  assert.equal(H.starsFor(mk([2, 2, 2])), 2);
  assert.equal(H.starsFor(mk([1, 1, 1])), 1);
});

test('each seal has a valid, solvable configuration from earlier mechanics', () => {
  const mem = Mem.createGame({ seed: 3, rounds: H.SEALS[0].rounds, retries: H.SEALS[0].retries });
  assert.equal(mem.sequence.length, 5);
  assert.ok(M.findSolution(M.createGame(M.HEART_BOARD)).length >= 2);
  assert.equal(P.solve(P.HEART_RECIPE).length, 1);
});
