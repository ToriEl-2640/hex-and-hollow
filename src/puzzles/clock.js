import { applyHintPenalty, starsByThreshold } from '../core/rewards.js';

/** Step clockwise by k hours on a 1..12 dial. */
export const step = (h, k) => ((((h - 1 + k) % 12) + 12) % 12) + 1;

/**
 * Rounds. Each clue is { text, test(seq) }. Candidate sequences are distinct hours from `pool`.
 * `solution` must be the single sequence satisfying every clue (verified by tests).
 */
export const ROUNDS = [
  {
    title: 'The First Chimes',
    length: 3,
    pool: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    clues: [
      { text: 'The first chime rings at the top of the clock, at 12.', test: (s) => s[0] === 12 },
      { text: 'Each chime is a quarter turn clockwise from the one before.', test: (s) => s[1] === step(s[0], 3) && s[2] === step(s[1], 3) },
    ],
    solution: [12, 3, 6],
    hints: ['Start at the very top, then keep turning clockwise by three hours at a time.', 'The second chime rings at 3.', 'The sequence is 12, 3, then one more quarter turn.'],
  },
  {
    title: 'The Cardinal Hours',
    length: 4,
    pool: [3, 6, 9, 12],
    clues: [
      { text: 'Only the four cardinal hours (3, 6, 9, 12) chime, each once.', test: () => true },
      { text: 'The 12 is neither the first nor the last chime.', test: (s) => s[0] !== 12 && s[3] !== 12 },
      { text: 'The 6 chimes somewhere before the 9.', test: (s) => s.indexOf(6) < s.indexOf(9) },
      { text: 'The 3 chimes immediately after the 12.', test: (s) => s.indexOf(3) === s.indexOf(12) + 1 },
      { text: 'The 9 is not the last chime.', test: (s) => s[3] !== 9 },
    ],
    solution: [6, 9, 12, 3],
    hints: ['Place the 12 and 3 together as a pair, with 12 first. Where can that pair fit?', 'The pair 12 then 3 must end the sequence, since the 9 cannot be last.', 'The first two chimes are 6 then 9.'],
  },
  {
    title: 'The Midnight Peal',
    length: 4,
    pool: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    clues: [
      { text: 'The first chime rings in the top-right quarter (1, 2 or 3).', test: (s) => s[0] >= 1 && s[0] <= 3 },
      { text: 'The second chime is exactly opposite the first (6 hours away).', test: (s) => s[1] === step(s[0], 6) },
      { text: 'The third chime is a quarter turn clockwise from the second.', test: (s) => s[2] === step(s[1], 3) },
      { text: 'The last chime is a third of a turn counter-clockwise from the third (4 hours back).', test: (s) => s[3] === step(s[2], -4) },
      { text: 'Adding the four hours together gives 28.', test: (s) => s.reduce((a, b) => a + b, 0) === 28 },
    ],
    solution: [2, 8, 11, 7],
    hints: ['Try each hour 1, 2, 3 as the first chime and follow the rules. Only one makes the total 28.', 'The first chime rings at 2.', 'The first two chimes are 2 and 8.'],
  },
];

export const satisfies = (round, seq) => seq.length === round.length && round.clues.every((c) => c.test(seq));
export const isValidShape = (round, seq) =>
  Array.isArray(seq) && seq.length === round.length && new Set(seq).size === seq.length && seq.every((h) => round.pool.includes(h));

/** All candidate sequences (distinct hours from the pool) that satisfy every clue. */
export function solve(round) {
  const out = [];
  const walk = (seq) => {
    if (seq.length === round.length) { if (satisfies(round, seq)) out.push(seq.slice()); return; }
    for (const h of round.pool) if (!seq.includes(h)) { seq.push(h); walk(seq); seq.pop(); }
  };
  walk([]);
  return out;
}

export function createGame() {
  return { round: 0, attempts: 0, wrong: 0, status: 'playing' };
}

/**
 * Submit a guess. Returns { game, result } with
 * result = { ok, correctPlaces, reason?, roundComplete, won }.
 */
export function submit(game, seq) {
  const round = ROUNDS[game.round];
  if (!round || game.status === 'won') return { game, result: { ok: false, correctPlaces: 0, reason: 'finished', roundComplete: false, won: false } };
  if (!isValidShape(round, seq)) {
    return { game, result: { ok: false, correctPlaces: 0, reason: `Choose exactly ${round.length} different hours.`, roundComplete: false, won: false } };
  }
  const attempts = game.attempts + 1;
  if (satisfies(round, seq)) {
    const last = game.round === ROUNDS.length - 1;
    return {
      game: { ...game, attempts, round: last ? game.round : game.round + 1, status: last ? 'won' : 'playing' },
      result: { ok: true, correctPlaces: round.length, roundComplete: true, won: last },
    };
  }
  const correctPlaces = seq.filter((h, i) => h === round.solution[i]).length;
  return {
    game: { ...game, attempts, wrong: game.wrong + 1 },
    result: { ok: false, correctPlaces, reason: 'The clock shudders. Not quite right.', roundComplete: false, won: false },
  };
}

export const progressPercent = (g) => Math.round((g.status === 'won' ? 1 : g.round / ROUNDS.length) * 100);
export const starsFor = (g, hintsUsed = 0) => applyHintPenalty(starsByThreshold(g.wrong, 1, 4), hintsUsed);

/** Hint for current round. Level 1-3. Returns { text, reveal } where reveal is how many leading hours to show. */
export function getHint(game, level) {
  const round = ROUNDS[Math.min(game.round, ROUNDS.length - 1)];
  const l = Math.max(1, Math.min(3, level));
  return { text: round.hints[l - 1], reveal: l === 2 ? 1 : l === 3 ? 2 : 0 };
}
