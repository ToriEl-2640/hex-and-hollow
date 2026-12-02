import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/puzzles/potion.js';
import { forAll } from './helpers/prop.js';

test('every recipe (including the Heart elixir) has exactly one solution, the declared one', () => {
  for (const r of [...P.RECIPES, P.HEART_RECIPE]) {
    const sols = P.solve(r);
    assert.equal(sols.length, 1, `${r.name} has ${sols.length} solutions`);
    assert.deepEqual(sols[0], r.solution);
    assert.equal(r.hints.length, 3);
  }
});

test('feedback marks exact, present and absent', () => {
  const r = P.RECIPES[0];
  assert.deepEqual(P.feedback(r, ['moonwater', 'crystal_dust', 'embers']), ['exact', 'present', 'absent']);
});

test('invalid cauldron contents are rejected without penalty', () => {
  const g = P.createGame();
  for (const bad of [[], ['moonwater'], ['moonwater', 'moonwater', 'star_petals'], ['moonwater', 'star_petals', 'nope']]) {
    const r = P.brew(g, bad);
    assert.equal(r.result.ok, false);
    assert.equal(r.game.wrong, 0);
  }
});

test('correct recipes advance and the last one wins', () => {
  let g = P.createGame();
  for (const r of P.RECIPES) g = P.brew(g, r.solution).game;
  assert.equal(g.status, 'won');
  assert.equal(P.progressPercent(g), 100);
  assert.equal(P.starsFor(g, 0), 3);
});

test('wrong brews count and reduce stars', () => {
  let g = P.createGame();
  g = P.brew(g, ['moonwater', 'crystal_dust', 'star_petals']).game;
  assert.equal(g.wrong, 1);
  assert.equal(P.starsFor({ ...g, wrong: 3 }, 0), 2);
  assert.equal(P.starsFor({ ...g, wrong: 7 }, 0), 1);
});

test('queue helpers: add, remove, reorder keep invariants', () => {
  forAll('queue ops', (rng) => {
    let q = [];
    for (let i = 0; i < 40; i++) {
      const op = rng.int(3);
      if (op === 0) q = P.addIngredient(q, P.INGREDIENTS[rng.int(7)].id, 5);
      else if (op === 1) q = P.removeAt(q, rng.int(6) - 1);
      else q = P.move(q, rng.int(6) - 1, rng.int(2) ? 1 : -1);
      assert.equal(new Set(q).size, q.length, 'no duplicates');
      assert.ok(q.length <= 5);
    }
  });
  assert.deepEqual(P.move(['a', 'b', 'c'], 0, 1), ['b', 'a', 'c']);
  assert.deepEqual(P.move(['a', 'b'], 0, -1), ['a', 'b']);
});

test('only the solution is accepted', () => {
  forAll('recipe acceptance', (rng) => {
    const rec = P.RECIPES[rng.int(3)];
    const pool = P.INGREDIENTS.map((i) => i.id);
    const seq = [];
    while (seq.length < rec.length) { const id = pool[rng.int(pool.length)]; if (!seq.includes(id)) seq.push(id); }
    assert.equal(P.satisfies(rec, seq), JSON.stringify(seq) === JSON.stringify(rec.solution));
  }, { runs: 300 });
});
