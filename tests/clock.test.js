import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/puzzles/clock.js';
import { forAll } from './helpers/prop.js';

test('step wraps around the dial', () => {
  assert.equal(C.step(12, 3), 3);
  assert.equal(C.step(3, -4), 11);
  assert.equal(C.step(1, -1), 12);
  forAll('step inverse', (rng) => {
    const h = rng.int(12) + 1; const k = rng.int(41) - 20;
    const s = C.step(h, k);
    assert.ok(s >= 1 && s <= 12);
    assert.equal(C.step(s, -k), h);
  });
});

test('every round has exactly one solution and it matches the declared one', () => {
  for (const round of C.ROUNDS) {
    const sols = C.solve(round);
    assert.equal(sols.length, 1, `${round.title} has ${sols.length} solutions`);
    assert.deepEqual(sols[0], round.solution);
  }
});

test('hints exist for each round and reveal leading hours only', () => {
  for (const round of C.ROUNDS) assert.equal(round.hints.length, 3);
  const g = C.createGame();
  assert.equal(C.getHint(g, 1).reveal, 0);
  assert.equal(C.getHint(g, 2).reveal, 1);
  assert.equal(C.getHint(g, 3).reveal, 2);
});

test('wrong guesses report correct places and cost nothing but a counter', () => {
  const g = C.createGame();
  const { game, result } = C.submit(g, [12, 6, 3]);
  assert.equal(result.ok, false);
  assert.equal(result.correctPlaces, 1);
  assert.equal(game.wrong, 1);
  assert.equal(game.round, 0);
});

test('malformed guesses are rejected without counting as attempts', () => {
  const g = C.createGame();
  for (const bad of [[], [12, 3], [12, 12, 3], [0, 3, 6], [12, 3, 6, 9]]) {
    const r = C.submit(g, bad);
    assert.equal(r.result.ok, false);
    assert.equal(r.game.attempts, 0);
  }
});

test('solving all rounds wins and awards stars by mistakes', () => {
  let g = C.createGame();
  for (const round of C.ROUNDS) {
    const r = C.submit(g, round.solution);
    assert.ok(r.result.ok);
    g = r.game;
  }
  assert.equal(g.status, 'won');
  assert.equal(C.progressPercent(g), 100);
  assert.equal(C.starsFor(g, 0), 3);
  assert.equal(C.starsFor({ ...g, wrong: 3 }, 0), 2);
  assert.equal(C.starsFor({ ...g, wrong: 9 }, 0), 1);
  assert.equal(C.submit(g, [1, 2, 3]).result.reason, 'finished');
});

test('no non-solution sequence is ever accepted', () => {
  forAll('only solution passes', (rng) => {
    const round = C.ROUNDS[rng.int(C.ROUNDS.length)];
    const seq = [];
    while (seq.length < round.length) {
      const h = round.pool[rng.int(round.pool.length)];
      if (!seq.includes(h)) seq.push(h);
    }
    const ok = C.submit({ ...C.createGame(), round: C.ROUNDS.indexOf(round) }, seq).result.ok;
    assert.equal(ok, JSON.stringify(seq) === JSON.stringify(round.solution));
  });
});
