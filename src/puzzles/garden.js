import { applyHintPenalty, starsByThreshold } from '../core/rewards.js';

/** Legend: '.' path, '#' bramble, 'S' start, 'F' moonbloom. */
export const GARDENS = [
  {
    title: 'The Overgrown Path',
    rows: ['S.#....', '.##.##.', '...#...', '.#...#.', '.###.#.', '...#...', '.#...#F'],
  },
  {
    title: 'The Hedge Maze',
    rows: [
      'S...#....',
      '.##.#.##.',
      '.#..#..#.',
      '.#.####..',
      '.#......#',
      '.######.#',
      '......#..',
      '.####.#.#',
      '....#...F',
    ],
  },
];

export const HEART_GARDEN = null; // the Heart uses other mechanics

export const MOVES = {
  up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0],
};

export function createGame(def) {
  const grid = def.rows.map((r) => r.split(''));
  let start = null; let goal = null;
  grid.forEach((row, y) => row.forEach((c, x) => {
    if (c === 'S') start = { x, y };
    if (c === 'F') goal = { x, y };
  }));
  if (!start || !goal) throw new Error('Garden needs a start and a flower');
  return { title: def.title, w: grid[0].length, h: grid.length, grid, start, goal, pos: { ...start }, moves: 0, trail: [{ ...start }] };
}

export const isBlocked = (g, x, y) => x < 0 || y < 0 || x >= g.w || y >= g.h || g.grid[y][x] === '#';
export const isSolved = (g) => g.pos.x === g.goal.x && g.pos.y === g.goal.y;

/** Returns { game, moved:boolean, event:'move'|'blocked'|'goal'|'ignored' } */
export function move(g, dir) {
  const d = MOVES[dir];
  if (!d || isSolved(g)) return { game: g, moved: false, event: 'ignored' };
  const x = g.pos.x + d[0]; const y = g.pos.y + d[1];
  if (isBlocked(g, x, y)) return { game: g, moved: false, event: 'blocked' };
  const next = { ...g, pos: { x, y }, moves: g.moves + 1, trail: [...g.trail, { x, y }] };
  return { game: next, moved: true, event: isSolved(next) ? 'goal' : 'move' };
}

/** Shortest path (list of {x,y}, excluding the origin) from `from` to the flower, or null. BFS. */
export function shortestPath(g, from = g.pos) {
  const key = (p) => `${p.x},${p.y}`;
  const prev = new Map([[key(from), null]]);
  const queue = [from];
  for (let qi = 0; qi < queue.length; qi++) {
    const cur = queue[qi];
    if (cur.x === g.goal.x && cur.y === g.goal.y) {
      const out = [];
      for (let p = cur; key(p) !== key(from); p = prev.get(key(p))) out.unshift(p);
      return out;
    }
    for (const [dx, dy] of Object.values(MOVES)) {
      const n = { x: cur.x + dx, y: cur.y + dy };
      if (!isBlocked(g, n.x, n.y) && !prev.has(key(n))) { prev.set(key(n), cur); queue.push(n); }
    }
  }
  return null;
}

export const dirBetween = (a, b) => (b.x > a.x ? 'right' : b.x < a.x ? 'left' : b.y > a.y ? 'down' : 'up');
export const progressPercent = (g) => {
  const total = (shortestPath({ ...g, pos: g.start }, g.start) || []).length || 1;
  const left = (shortestPath(g) || []).length;
  return Math.max(0, Math.min(99, Math.round(((total - left) / total) * 100)));
};

export function starsFor(moves, shortest, hintsUsed = 0) {
  return applyHintPenalty(starsByThreshold(moves - shortest, 4, Math.ceil(shortest * 0.8) + 6), hintsUsed);
}

/** Level 1: direction of next best step. Level 2: highlight next 3 cells. Level 3: whole route. */
export function getHint(g, level) {
  const path = shortestPath(g);
  if (!path || !path.length) return { text: 'You are at the moonbloom.', cells: [] };
  if (level <= 1) return { text: `From here, head ${dirBetween(g.pos, path[0])} first.`, cells: [] };
  if (level === 2) return { text: 'The next three steps are marked with petals.', cells: path.slice(0, 3) };
  return { text: 'The whole route is marked with petals.', cells: path };
}

/** Restore a saved position/trail if it is still valid for this board. */
export function restore(g, saved) {
  if (!saved || !Array.isArray(saved.trail) || !saved.trail.length) return g;
  let cur = createGame({ title: g.title, rows: g.grid.map((r) => r.join('')) });
  const first = saved.trail[0];
  if (first.x !== cur.start.x || first.y !== cur.start.y) return g;
  for (const p of saved.trail.slice(1)) {
    const dir = dirBetween(cur.pos, p);
    if (Math.abs(p.x - cur.pos.x) + Math.abs(p.y - cur.pos.y) !== 1) return g;
    const r = move(cur, dir);
    if (!r.moved) return g;
    cur = r.game;
  }
  return cur;
}
