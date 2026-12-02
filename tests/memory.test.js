import test from 'node:test';
import assert from 'node:assert/strict';
import * as Mem from '../src/puzzles/memory.js';
import { forAll } from './helpers/prop.js';

const inputAll = (g) => {
  let ev = null;
  for (const s of g.sequence) ({ game: g, event: ev } = Mem.press(g, s));
  return { g, ev };
};

test('sequences are deterministic, right length and in range', () => {
  forAll('sequence', (rng) => {
    const seed = rng.int(1e9) + 1; const len = rng.int(8) + 1;
    const a = Mem.makeSequence(seed, len);
    assert.deepEqual(a, Mem.makeSequence(seed, len));
    assert.equal(a.length, len);
    assert.ok(a.every((v) => v >= 0 && v < Mem.BOOKS.length));
  });
});

test('input is ignored while the sequence is being shown', () => {
  const g = Mem.createGame({ seed: 5 });
  assert.equal(Mem.press(g, g.sequence[0]).event, 'ignored');
});

test('correct input advances rounds with increasing length until won', () => {
  let g = Mem.startInput(Mem.createGame({ seed: 9 }));
  const lengths = [];
  for (let r = 0; r < Mem.LIBRARY_ROUNDS.length; r++) {
    lengths.push(g.sequence.length);
    const res = inputAll(g);
    g = res.g;
    if (r < Mem.LIBRARY_ROUNDS.length - 1) { assert.equal(res.ev, 'round'); g = Mem.startInput(g); }
    else assert.equal(res.ev, 'won');
  }
  assert.deepEqual(lengths, Mem.LIBRARY_ROUNDS);
  assert.equal(g.phase, 'won');
  assert.equal(Mem.progressPercent(g), 100);
  assert.equal(Mem.starsFor(g, 0), 3);
});

test('a wrong press costs one retry and replays the same sequence', () => {
  let g = Mem.startInput(Mem.createGame({ seed: 9 }));
  const wrong = (g.sequence[0] + 1) % Mem.BOOKS.length;
  const before = g.sequence;
  const r = Mem.press(g, wrong);
  assert.equal(r.event, 'wrong');
  assert.equal(r.game.retries, Mem.MAX_RETRIES - 1);
  assert.equal(r.game.phase, 'show');
  assert.deepEqual(r.game.sequence, before);
});

test('running out of retries restarts from round 1 with a new sequence and full retries', () => {
  let g = Mem.createGame({ seed: 9 });
  let event;
  for (let i = 0; i < Mem.MAX_RETRIES; i++) {
    g = Mem.startInput(g);
    ({ game: g, event } = Mem.press(g, (g.sequence[0] + 1) % Mem.BOOKS.length));
  }
  assert.equal(event, 'restart');
  assert.equal(g.round, 0);
  assert.equal(g.retries, Mem.MAX_RETRIES);
  assert.equal(g.restarts, 1);
  assert.equal(g.mistakes, Mem.MAX_RETRIES);
});

test('hints reveal more of the sequence at higher levels', () => {
  const g = Mem.createGame({ seed: 4 });
  assert.equal(Mem.getHint(g, 1).replay, true);
  assert.equal(Mem.getHint(g, 2).reveal, 1);
  assert.ok(Mem.getHint(g, 3).reveal >= 2);
});

test('random play never leaves invalid state (invariant)', () => {
  forAll('random presses', (rng) => {
    let g = Mem.createGame({ seed: rng.int(1e6) + 1 });
    for (let i = 0; i < 200 && g.phase !== 'won'; i++) {
      g = Mem.startInput(g);
      g = Mem.press(g, rng.int(Mem.BOOKS.length)).game;
      assert.ok(g.retries >= 1 && g.retries <= Mem.MAX_RETRIES);
      assert.ok(g.input.length <= g.sequence.length);
    }
  }, { runs: 50 });
});
