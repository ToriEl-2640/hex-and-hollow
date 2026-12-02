import { createRng } from '../core/rng.js';
import { applyHintPenalty, starsByThreshold } from '../core/rewards.js';

export const BOOKS = [
  { id: 'ember', name: 'Ember Tome' },
  { id: 'tide', name: 'Tide Codex' },
  { id: 'leaf', name: 'Leaf Folio' },
  { id: 'star', name: 'Star Atlas' },
  { id: 'dusk', name: 'Dusk Grimoire' },
];

export const LIBRARY_ROUNDS = [3, 4, 5, 6];
export const MAX_RETRIES = 3;

export function makeSequence(seed, length, symbols = BOOKS.length) {
  const rng = createRng(seed);
  const seq = [];
  for (let i = 0; i < length; i++) {
    let v = rng.int(symbols);
    if (i > 0 && v === seq[i - 1] && rng.next() < 0.6) v = (v + 1 + rng.int(symbols - 1)) % symbols; // fewer boring repeats
    seq.push(v);
  }
  return seq;
}

/** @param {{seed:number, rounds?:number[], retries?:number}} opts */
export function createGame({ seed, rounds = LIBRARY_ROUNDS, retries = MAX_RETRIES }) {
  return {
    seed, rounds, maxRetries: retries, retries, attemptSeed: seed,
    round: 0, sequence: makeSequence(seed, rounds[0]), input: [],
    phase: 'show',          // 'show' | 'input' | 'won'
    mistakes: 0, restarts: 0,
  };
}

/** Called by the view when the sequence animation finished. */
export const startInput = (g) => (g.phase === 'show' ? { ...g, phase: 'input', input: [] } : g);
/** Replay the same sequence (e.g. hint or after a mistake). */
export const replay = (g) => (g.phase === 'won' ? g : { ...g, phase: 'show', input: [] });

/**
 * Press a symbol. Returns { game, event } with event in
 * 'ignored' | 'correct' | 'round' | 'wrong' | 'restart' | 'won'.
 * 'wrong' costs a retry and replays the same sequence; at zero retries the attempt restarts
 * from round 1 with a fresh sequence ('restart').
 */
export function press(g, symbol) {
  if (g.phase !== 'input' || !Number.isInteger(symbol) || symbol < 0 || symbol >= BOOKS.length) return { game: g, event: 'ignored' };
  const i = g.input.length;
  if (g.sequence[i] !== symbol) {
    const mistakes = g.mistakes + 1;
    if (g.retries <= 1) {
      const attemptSeed = g.attemptSeed + 7919;
      return {
        game: { ...g, mistakes, retries: g.maxRetries, attemptSeed, restarts: g.restarts + 1, round: 0, sequence: makeSequence(attemptSeed, g.rounds[0]), input: [], phase: 'show' },
        event: 'restart',
      };
    }
    return { game: { ...g, mistakes, retries: g.retries - 1, input: [], phase: 'show' }, event: 'wrong' };
  }
  const input = [...g.input, symbol];
  if (input.length < g.sequence.length) return { game: { ...g, input }, event: 'correct' };
  if (g.round === g.rounds.length - 1) return { game: { ...g, input, phase: 'won' }, event: 'won' };
  const round = g.round + 1;
  return { game: { ...g, round, input: [], sequence: makeSequence(g.attemptSeed + round * 101, g.rounds[round]), phase: 'show' }, event: 'round' };
}

export const progressPercent = (g) => Math.round(((g.phase === 'won' ? g.rounds.length : g.round) / g.rounds.length) * 100);
export const starsFor = (g, hintsUsed = 0) => applyHintPenalty(starsByThreshold(g.mistakes, 0, 2), hintsUsed);

/** Level 1: replay. Level 2: name the first symbol. Level 3: name the first half. */
export function getHint(g, level) {
  const names = g.sequence.map((s) => BOOKS[s].name);
  if (level <= 1) return { text: 'Watch the books once more. They will glow in order.', replay: true, reveal: 0 };
  if (level === 2) return { text: `The pattern begins with the ${names[0]}.`, replay: false, reveal: 1 };
  const n = Math.max(2, Math.ceil(names.length / 2));
  return { text: `The first ${n} books are: ${names.slice(0, n).join(', then ')}.`, replay: false, reveal: n };
}
