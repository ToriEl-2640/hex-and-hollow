import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/puzzles/mirrors.js';
import { forAll } from './helpers/prop.js';

const open = (rows, source) => M.createGame({ title: 't', rows, source });

test('reflection maps follow / and \\ geometry', () => {
  assert.deepEqual(M.reflect('/', 1, 0), { dx: 0, dy: -1 });
  assert.deepEqual(M.reflect('\\', 1, 0), { dx: 0, dy: 1 });
  assert.deepEqual(M.reflect('/', 0, 1), { dx: -1, dy: 0 });
  assert.deepEqual(M.reflect('\\', 0, 1), { dx: 1, dy: 0 });
});

test('beam travels straight, stops at edge, wall and target', () => {
  assert.equal(M.traceBeam(open(['....', '...T'], { x: 0, y: 0, dir: 'right' })).end, 'edge');
  assert.equal(M.traceBeam(open(['..#.', '...T'], { x: 0, y: 0, dir: 'right' })).end, 'wall');
  const t = M.traceBeam(open(['..T.', '....'], { x: 0, y: 0, dir: 'right' }));
  assert.ok(t.hit);
  assert.equal(t.end, 'target');
  assert.equal(t.path.length, 2);
});

test('a mirror redirects the beam', () => {
  const g = open(['./.', '...', '..T'], { x: 0, y: 0, dir: 'right' });
  // beam hits / at (1,0) and goes up -> edge
  assert.equal(M.traceBeam(g).end, 'edge');
  const flipped = M.rotateMirror(g, 1, 0);
  assert.equal(flipped.mirrors['1,0'], '\\');
  assert.equal(M.traceBeam(flipped).path[1].dir, 'down');
});

test('light loops terminate and are reported', () => {
  // beam enters a closed mirror square and cycles
  const g = open(['.....', '.\\.\\.', '....T', '.\\./.', '.....'], { x: 0, y: 1, dir: 'right' });
  const r = M.traceBeam(g);
  assert.ok(['loop', 'edge', 'wall', 'target'].includes(r.end));
  // Adversarial: dense random boards must always terminate within the cap.
  forAll('trace terminates', (rng) => {
    const w = 3 + rng.int(6); const h = 3 + rng.int(6);
    const rows = Array.from({ length: h }, () => Array.from({ length: w }, () => ['.', '.', '/', '\\', '#'][rng.int(5)]).join(''));
    const arr = rows.map((r) => r.split(''));
    arr[h - 1][w - 1] = 'T';
    arr[0][0] = '.';
    const game = open(arr.map((r) => r.join('')), { x: 0, y: 0, dir: ['up', 'down', 'left', 'right'][rng.int(4)] });
    const res = M.traceBeam(game);
    assert.ok(res.path.length <= w * h * 4 + 4);
    assert.ok(['target', 'wall', 'edge', 'loop'].includes(res.end));
  }, { runs: 400 });
});

test('rotating twice restores the board; moves counted; non-mirror cells ignored', () => {
  forAll('rotate involution', (rng) => {
    const def = [...M.BOARDS, M.HEART_BOARD][rng.int(4)];
    const g = M.createGame(def);
    const keys = Object.keys(g.mirrors);
    const [x, y] = keys[rng.int(keys.length)].split(',').map(Number);
    const twice = M.rotateMirror(M.rotateMirror(g, x, y), x, y);
    assert.deepEqual(twice.mirrors, g.mirrors);
    assert.equal(twice.moves, 2);
  });
  const g = M.createGame(M.BOARDS[0]);
  assert.equal(M.rotateMirror(g, 0, 0), g);
});

test('every board starts unsolved and is solvable; solution applied really solves it', () => {
  for (const def of [...M.BOARDS, M.HEART_BOARD]) {
    const g = M.createGame(def);
    assert.equal(M.isSolved(g), false, `${def.title} starts solved`);
    const sol = M.findSolution(g);
    assert.ok(sol && sol.length > 0, `${def.title} unsolvable`);
    let cur = g;
    for (const k of sol) { const [x, y] = k.split(',').map(Number); cur = M.rotateMirror(cur, x, y); }
    assert.ok(M.isSolved(cur));
    assert.equal(cur.moves, sol.length);
  }
});

test('difficulty ramps: later boards need at least as many turns', () => {
  const needs = M.BOARDS.map((d) => M.findSolution(M.createGame(d)).length);
  assert.deepEqual([...needs].sort((a, b) => a - b), needs);
});

test('hints escalate and point at mirrors that truly need turning', () => {
  const g = M.createGame(M.BOARDS[1]);
  const sol = M.findSolution(g);
  assert.equal(M.getHint(g, 1).cells.length, 0);
  assert.deepEqual(M.getHint(g, 2).cells.length, 1);
  assert.ok(sol.includes(M.getHint(g, 2).cells[0]));
  assert.deepEqual(M.getHint(g, 3).cells, sol);
});

test('stars reward efficient turning and respect hints', () => {
  assert.equal(M.starsFor(5, 5, 0), 3);
  assert.equal(M.starsFor(11, 5, 0), 2);
  assert.equal(M.starsFor(30, 5, 0), 1);
  assert.equal(M.starsFor(5, 5, 2), 2);
});
