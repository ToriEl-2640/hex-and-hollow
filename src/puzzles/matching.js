import { createRng, shuffle } from '../core/rng.js';
import { applyHintPenalty, starsByThreshold } from '../core/rewards.js';

export const SYMBOLS = [
  { id: 'moon', name: 'Crescent Moon' },
  { id: 'key', name: 'Iron Key' },
  { id: 'star', name: 'Star' },
  { id: 'eye', name: 'Watching Eye' },
  { id: 'flame', name: 'Candle Flame' },
  { id: 'leaf', name: 'Oak Leaf' },
];

export const symbolName = (id) => (SYMBOLS.find((s) => s.id === id) || { name: id }).name;

/** Create a fresh board. Serializable. */
export function createBoard(seed, pairs = 6) {
  const ids = SYMBOLS.slice(0, pairs).map((s) => s.id);
  const rng = createRng(seed);
  const tiles = shuffle([...ids, ...ids], rng);
  return {
    seed, pairs, tiles,
    matched: tiles.map(() => false),
    flipped: [],      // indices currently face-up and unresolved (0..2)
    moves: 0,         // number of pairs attempted
    status: 'playing',
  };
}

export const isComplete = (b) => b.matched.every(Boolean);
export const matchedPairs = (b) => b.matched.filter(Boolean).length / 2;
export const progressPercent = (b) => Math.round((matchedPairs(b) / b.pairs) * 100);
/** True while two unequal tiles are face up awaiting resolve(). */
export const isResolving = (b) => b.flipped.length === 2;

/**
 * Flip a tile. Returns { board, event } where event is one of
 * 'ignored' | 'flip' | 'match' | 'mismatch'.
 * On 'mismatch' the caller should call resolve() after a short delay.
 */
export function flip(b, index) {
  if (!Number.isInteger(index) || index < 0 || index >= b.tiles.length) return { board: b, event: 'ignored' };
  if (b.matched[index] || b.flipped.includes(index) || b.flipped.length >= 2) return { board: b, event: 'ignored' };
  if (b.flipped.length === 0) return { board: { ...b, flipped: [index] }, event: 'flip' };
  const first = b.flipped[0];
  const moves = b.moves + 1;
  if (b.tiles[first] === b.tiles[index]) {
    const matched = b.matched.slice();
    matched[first] = true;
    matched[index] = true;
    const next = { ...b, matched, flipped: [], moves };
    if (isComplete(next)) next.status = 'won';
    return { board: next, event: 'match' };
  }
  return { board: { ...b, flipped: [first, index], moves }, event: 'mismatch' };
}

/** Turn mismatched tiles face down again. */
export function resolve(b) {
  return b.flipped.length === 2 ? { ...b, flipped: [] } : b;
}

export function starsFor(board, hintsUsed = 0) {
  const base = starsByThreshold(board.moves, Math.ceil(board.pairs * 1.75), Math.ceil(board.pairs * 2.75));
  return applyHintPenalty(base, hintsUsed);
}

/**
 * Progressive hints. Level 1: name a symbol still hidden. Level 2: highlight one tile of a pair.
 * Level 3: highlight both tiles of a pair. Returns { text, tiles }.
 */
export function getHint(b, level) {
  const pairIndex = new Map();
  b.tiles.forEach((t, i) => {
    if (!b.matched[i]) pairIndex.set(t, [...(pairIndex.get(t) || []), i]);
  });
  const open = [...pairIndex.entries()];
  if (!open.length) return { text: 'Every pair is already found.', tiles: [] };
  // prefer a pair with a face-up tile so hints help the current attempt
  const [symbol, idx] = open.find(([, v]) => v.some((i) => b.flipped.includes(i))) || open[0];
  if (level <= 1) return { text: `A pair of the ${symbolName(symbol)} sigil is still hidden.`, tiles: [] };
  if (level === 2) return { text: `One ${symbolName(symbol)} tile is glowing faintly.`, tiles: [idx[0]] };
  return { text: `Both ${symbolName(symbol)} tiles are glowing.`, tiles: idx.slice() };
}
