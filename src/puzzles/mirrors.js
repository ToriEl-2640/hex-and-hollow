import { applyHintPenalty, starsByThreshold } from '../core/rewards.js';

export const DIRS = { up: { dx: 0, dy: -1 }, down: { dx: 0, dy: 1 }, left: { dx: -1, dy: 0 }, right: { dx: 1, dy: 0 } };
const NAME_OF = (dx, dy) => Object.keys(DIRS).find((k) => DIRS[k].dx === dx && DIRS[k].dy === dy);

/**
 * Legend: '.' empty, '#' wall, '/' and '\' rotatable mirrors (initial orientation), 'T' target.
 * The source sits on an empty cell given by `source`.
 */
export const BOARDS = [
  {
    title: 'First Light',
    rows: ['......', '.../..', '.#....', '....#.', '.../.T', '......'],
    source: { x: 0, y: 1, dir: 'right' },
  },
  {
    title: 'Winding Beam',
    rows: ['...#..', '.#....', '\\.../.', '......', '..T.\\.', '......'],
    source: { x: 0, y: 5, dir: 'up' },
  },
  {
    title: 'The Long Reflection',
    rows: ['...../', '..\\.T.', '...#..', '.#/..\\', '....#.', '......'],
    source: { x: 0, y: 0, dir: 'right' },
  },
];

/** Smaller board used in the Heart of Hollow House. */
export const HEART_BOARD = {
  title: 'Heart Beam',
  rows: ['.....', '../..', '.#...', '../.T', '.....'],
  source: { x: 0, y: 1, dir: 'right' },
};

/** Parse a board definition into a playable, serializable state. */
export function createGame(def) {
  const h = def.rows.length;
  const w = def.rows[0].length;
  const cells = def.rows.map((r) => r.split(''));
  let target = null;
  const mirrors = {};
  const walls = [];
  cells.forEach((row, y) => row.forEach((c, x) => {
    if (c === 'T') target = { x, y };
    if (c === '/' || c === '\\') mirrors[`${x},${y}`] = c;
    if (c === '#') walls.push(`${x},${y}`);
  }));
  if (!target) throw new Error('Board has no target');
  return { title: def.title, w, h, source: def.source, target, mirrors, walls, moves: 0 };
}

export const rotate = (c) => (c === '/' ? '\\' : '/');

/** Rotate one mirror. Ignores cells without a mirror. */
export function rotateMirror(game, x, y) {
  const k = `${x},${y}`;
  if (!game.mirrors[k]) return game;
  return { ...game, mirrors: { ...game.mirrors, [k]: rotate(game.mirrors[k]) }, moves: game.moves + 1 };
}

export function reflect(mirror, dx, dy) {
  return mirror === '/' ? { dx: 0 - dy, dy: 0 - dx } : { dx: dy, dy: dx };
}

/**
 * Trace the beam. Returns { path:[{x,y,dir}], hit:boolean, end:'target'|'wall'|'edge'|'loop', endDir }.
 * `path` lists every cell the beam occupies in order (excluding the source cell's entry), with the direction it travels INTO that cell.
 * Loops are detected by revisiting an (x,y,dir) state; there is also a hard step cap.
 */
export function traceBeam(game) {
  const path = [];
  const seen = new Set();
  let { x, y } = game.source;
  let { dx, dy } = DIRS[game.source.dir];
  const cap = game.w * game.h * 4 + 4;
  const done = (hit, end) => ({ path, hit, end, endDir: NAME_OF(dx, dy) });
  for (let i = 0; i < cap; i++) {
    x += dx; y += dy;
    if (x < 0 || y < 0 || x >= game.w || y >= game.h) return done(false, 'edge');
    const key = `${x},${y}`;
    if (game.walls.includes(key)) return done(false, 'wall');
    const state = `${key},${dx},${dy}`;
    if (seen.has(state)) return done(false, 'loop');
    seen.add(state);
    path.push({ x, y, dir: NAME_OF(dx, dy) });
    if (x === game.target.x && y === game.target.y) return done(true, 'target');
    const m = game.mirrors[key];
    if (m) ({ dx, dy } = reflect(m, dx, dy));
  }
  return done(false, 'loop');
}

export const isSolved = (game) => traceBeam(game).hit;

/** Cheapest orientation set that solves the board, as a list of mirror keys to flip. Brute force (2^n, n small). */
export function findSolution(game) {
  const keys = Object.keys(game.mirrors);
  let best = null;
  for (let mask = 0; mask < 1 << keys.length; mask++) {
    const flips = keys.filter((_, i) => mask & (1 << i));
    const mirrors = { ...game.mirrors };
    flips.forEach((k) => { mirrors[k] = rotate(mirrors[k]); });
    if (traceBeam({ ...game, mirrors }).hit && (!best || flips.length < best.length)) best = flips;
  }
  return best; // null if unsolvable
}

export const progressPercent = (game, solved) => (solved ? 100 : 0);

/** Stars by rotations compared to the minimum possible. */
export function starsFor(totalMoves, minMoves, hintsUsed = 0) {
  return applyHintPenalty(starsByThreshold(totalMoves - minMoves, 2, 8), hintsUsed);
}

/** Level 1: say where the beam ends. Level 2: point at one mirror that needs a turn. Level 3: say how many mirrors need turning and mark them. */
export function getHint(game, level) {
  const flips = findSolution(game) || [];
  const t = traceBeam(game);
  if (!flips.length) return { text: 'The beam already reaches the crystal.', cells: [] };
  const parse = (k) => k.split(',').map(Number);
  if (level <= 1) {
    const last = t.path[t.path.length - 1];
    const where = t.end === 'edge' ? 'leaves the room' : t.end === 'wall' ? 'hits a wall' : t.end === 'loop' ? 'loops' : 'ends';
    return { text: `The beam currently ${where}${last ? ` near column ${last.x + 1}, row ${last.y + 1}` : ' at once'}. Follow it and find where it should turn.`, cells: [] };
  }
  if (level === 2) {
    const [x, y] = parse(flips[0]);
    return { text: `The mirror at column ${x + 1}, row ${y + 1} is facing the wrong way.`, cells: [flips[0]] };
  }
  return { text: `${flips.length} mirror${flips.length > 1 ? 's need' : ' needs'} turning. They are highlighted.`, cells: flips };
}
