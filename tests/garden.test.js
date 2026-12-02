import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/puzzles/garden.js';
import { forAll } from './helpers/prop.js';

test('every garden is solvable and the shortest path is walkable', () => {
  for (const def of G.GARDENS) {
    let g = G.createGame(def);
    const path = G.shortestPath(g);
    assert.ok(path && path.length > 5, `${def.title} unsolvable`);
    for (const p of path) {
      const r = G.move(g, G.dirBetween(g.pos, p));
      assert.ok(r.moved);
      g = r.game;
    }
    assert.ok(G.isSolved(g));
    assert.equal(g.moves, path.length);
  }
});

test('movement is blocked by brambles and edges and does not count', () => {
  const g = G.createGame({ title: 't', rows: ['S#.', '..F'] });
  const blocked = G.move(g, 'right');
  assert.equal(blocked.event, 'blocked');
  assert.equal(blocked.game.moves, 0);
  assert.equal(G.move(g, 'up').event, 'blocked');
  assert.equal(G.move(g, 'left').event, 'blocked');
  assert.equal(G.move(g, 'bogus').event, 'ignored');
});

test('reaching the flower ends play', () => {
  let g = G.createGame({ title: 't', rows: ['SF'] });
  const r = G.move(g, 'right');
  assert.equal(r.event, 'goal');
  assert.ok(G.isSolved(r.game));
  assert.equal(G.move(r.game, 'left').event, 'ignored');
});

test('random walks never enter obstacles or leave the grid (invariant)', () => {
  forAll('random walk', (rng) => {
    let g = G.createGame(G.GARDENS[rng.int(G.GARDENS.length)]);
    for (let i = 0; i < 300 && !G.isSolved(g); i++) {
      g = G.move(g, ['up', 'down', 'left', 'right'][rng.int(4)]).game;
      assert.ok(!G.isBlocked(g, g.pos.x, g.pos.y));
    }
    assert.equal(g.trail.length, g.moves + 1);
  });
});

test('hints escalate to the full route', () => {
  const g = G.createGame(G.GARDENS[0]);
  const path = G.shortestPath(g);
  assert.equal(G.getHint(g, 1).cells.length, 0);
  assert.ok(G.getHint(g, 1).text.includes(G.dirBetween(g.pos, path[0])));
  assert.equal(G.getHint(g, 2).cells.length, 3);
  assert.deepEqual(G.getHint(g, 3).cells, path);
});

test('progress rises as the player nears the flower; restore replays a saved trail', () => {
  let g = G.createGame(G.GARDENS[0]);
  assert.equal(G.progressPercent(g), 0);
  const path = G.shortestPath(g);
  for (const p of path.slice(0, 5)) g = G.move(g, G.dirBetween(g.pos, p)).game;
  assert.ok(G.progressPercent(g) > 0);
  const fresh = G.createGame(G.GARDENS[0]);
  const back = G.restore(fresh, { trail: g.trail });
  assert.deepEqual(back.pos, g.pos);
  assert.equal(back.moves, g.moves);
  assert.deepEqual(G.restore(fresh, { trail: [{ x: 5, y: 5 }] }).pos, fresh.start); // invalid ignored
  assert.deepEqual(G.restore(fresh, { trail: [fresh.start, { x: 6, y: 6 }] }).pos, fresh.start);
});

test('stars reward near-optimal routes', () => {
  assert.equal(G.starsFor(12, 12, 0), 3);
  assert.equal(G.starsFor(30, 12, 0), 1);
  assert.equal(G.starsFor(12, 12, 4), 1);
});
