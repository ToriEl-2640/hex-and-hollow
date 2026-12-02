/**
 * The Heart combines mechanics from earlier rooms as three seals.
 * Each seal is solved with the same pure logic as its source room, with its own configuration.
 */
export const SEALS = [
  { id: 'memory', name: 'Seal of Remembrance', from: 'Forgotten Library', rounds: [5], retries: 3,
    intro: 'Watch the five books glow, then repeat them. This is what the library taught you.' },
  { id: 'mirror', name: 'Seal of Light', from: 'Mirror Chamber',
    intro: 'Turn the mirrors so the beam reaches the heart crystal.' },
  { id: 'potion', name: 'Seal of Renewal', from: 'Potion Room',
    intro: 'Brew the Elixir of the Heart from the clues on the recipe page.' },
];

export function createGame() {
  return { stage: 0, results: [], status: 'playing' };
}

/** Record a solved seal with its star rating (1..3). */
export function completeStage(game, stars) {
  if (game.status === 'won') return game;
  const results = [...game.results, Math.max(1, Math.min(3, Math.round(stars)))];
  const done = results.length >= SEALS.length;
  return { stage: done ? game.stage : game.stage + 1, results, status: done ? 'won' : 'playing' };
}

export const progressPercent = (g) => Math.round((g.results.length / SEALS.length) * 100);

/** Overall stars: average of seal stars, rounded down so 3 needs flawless seals. */
export function starsFor(game) {
  if (!game.results.length) return 1;
  const avg = game.results.reduce((a, b) => a + b, 0) / game.results.length;
  return Math.max(1, Math.min(3, Math.floor(avg + 0.34)));
}
