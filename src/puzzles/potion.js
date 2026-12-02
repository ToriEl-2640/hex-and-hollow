import { applyHintPenalty, starsByThreshold } from '../core/rewards.js';

export const INGREDIENTS = [
  { id: 'moonflower', name: 'Moonflower' },
  { id: 'crystal_dust', name: 'Crystal Dust' },
  { id: 'star_petals', name: 'Star Petals' },
  { id: 'shadow_berries', name: 'Shadow Berries' },
  { id: 'embers', name: 'Magical Embers' },
  { id: 'moonwater', name: 'Moonwater' },
  { id: 'lavender_mist', name: 'Lavender Mist' },
];
export const ingredientName = (id) => (INGREDIENTS.find((i) => i.id === id) || { name: id }).name;
const ALL = INGREDIENTS.map((i) => i.id);
const has = (s, x) => s.includes(x);
const before = (s, a, b) => has(s, a) && has(s, b) && s.indexOf(a) < s.indexOf(b);

export const RECIPES = [
  {
    id: 'waking_light',
    name: 'Draught of Waking Light',
    length: 3,
    pool: ALL,
    clues: [
      { text: 'Use only Moonwater, Star Petals and Crystal Dust.', test: (s) => s.every((x) => ['moonwater', 'star_petals', 'crystal_dust'].includes(x)) },
      { text: 'Moonwater is always the base: it goes in first.', test: (s) => s[0] === 'moonwater' },
      { text: 'Crystal Dust is added after the Star Petals.', test: (s) => before(s, 'star_petals', 'crystal_dust') },
    ],
    solution: ['moonwater', 'star_petals', 'crystal_dust'],
    hints: ['Start with the base. Which ingredient must go first?', 'The recipe begins Moonwater, then Star Petals.', 'The full order is Moonwater, Star Petals, Crystal Dust.'],
  },
  {
    id: 'quiet_hours',
    name: 'Tonic of Quiet Hours',
    length: 4,
    pool: ALL,
    clues: [
      { text: 'Neither Moonwater nor Shadow Berries are used. Crystal Dust is not used either.', test: (s) => !has(s, 'moonwater') && !has(s, 'shadow_berries') && !has(s, 'crystal_dust') },
      { text: 'Magical Embers go in last.', test: (s) => s[s.length - 1] === 'embers' },
      { text: 'Lavender Mist is added immediately before the Embers.', test: (s) => s.indexOf('lavender_mist') === s.indexOf('embers') - 1 && has(s, 'lavender_mist') },
      { text: 'Moonflower is added before the Star Petals.', test: (s) => before(s, 'moonflower', 'star_petals') },
    ],
    solution: ['moonflower', 'star_petals', 'lavender_mist', 'embers'],
    hints: ['Cross out the forbidden ingredients. Four remain, which is exactly the recipe length.', 'Embers are last, with Lavender Mist right before them.', 'Moonflower comes first, then Star Petals.'],
  },
  {
    id: 'hollow_dawn',
    name: 'Elixir of Hollow Dawn',
    length: 5,
    pool: ALL,
    clues: [
      { text: 'Shadow Berries and Crystal Dust spoil this elixir. Leave them out.', test: (s) => !has(s, 'shadow_berries') && !has(s, 'crystal_dust') },
      { text: 'Moonwater is the base and goes in first.', test: (s) => s[0] === 'moonwater' },
      { text: 'Moonflower is added immediately before the Lavender Mist.', test: (s) => has(s, 'moonflower') && s.indexOf('lavender_mist') === s.indexOf('moonflower') + 1 },
      { text: 'Star Petals are added after the Lavender Mist.', test: (s) => before(s, 'lavender_mist', 'star_petals') },
      { text: 'Magical Embers finish the brew.', test: (s) => s[s.length - 1] === 'embers' },
    ],
    solution: ['moonwater', 'moonflower', 'lavender_mist', 'star_petals', 'embers'],
    hints: ['Five ingredients remain after the spoilers are removed. Use them all.', 'Moonwater first, Embers last. Three ingredients fill the middle.', 'The middle runs Moonflower, Lavender Mist, Star Petals.'],
  },
];

/** Heart-room recipe, used in the final puzzle. */
export const HEART_RECIPE = {
  id: 'heart_elixir',
  name: 'Elixir of the Heart',
  length: 4,
  pool: ALL,
  clues: [
    { text: 'Moonwater, Moonflower and Star Petals are all needed.', test: (s) => ['moonwater', 'moonflower', 'star_petals'].every((x) => has(s, x)) },
    { text: 'The fourth ingredient is neither Crystal Dust, Shadow Berries nor Lavender Mist.', test: (s) => !has(s, 'crystal_dust') && !has(s, 'shadow_berries') && !has(s, 'lavender_mist') },
    { text: 'Moonwater is the base, so it goes in first.', test: (s) => s[0] === 'moonwater' },
    { text: 'Embers go in last.', test: (s) => s[s.length - 1] === 'embers' },
    { text: 'Moonflower is added before Star Petals.', test: (s) => before(s, 'moonflower', 'star_petals') },
  ],
  solution: ['moonwater', 'moonflower', 'star_petals', 'embers'],
  hints: ['Three ingredients are named. The fourth must be the only one left after the exclusions.', 'Moonwater first, Embers last.', 'The middle is Moonflower, then Star Petals.'],
};

export const satisfies = (recipe, seq) => seq.length === recipe.length && recipe.clues.every((c) => c.test(seq));
export const isValidShape = (recipe, seq) =>
  Array.isArray(seq) && seq.length === recipe.length && new Set(seq).size === seq.length && seq.every((x) => recipe.pool.includes(x));

export function solve(recipe) {
  const out = [];
  const walk = (seq) => {
    if (seq.length === recipe.length) { if (satisfies(recipe, seq)) out.push(seq.slice()); return; }
    for (const id of recipe.pool) if (!seq.includes(id)) { seq.push(id); walk(seq); seq.pop(); }
  };
  walk([]);
  return out;
}

/**
 * Per-slot feedback. 'exact' right ingredient right slot, 'present' in recipe but wrong slot, 'absent' not in recipe.
 */
export function feedback(recipe, seq) {
  return seq.map((id, i) => (id === recipe.solution[i] ? 'exact' : recipe.solution.includes(id) ? 'present' : 'absent'));
}

/** Pure list helpers for the cauldron queue. */
export function addIngredient(seq, id, max) {
  if (seq.includes(id) || seq.length >= max || !ALL.includes(id)) return seq;
  return [...seq, id];
}
export const removeAt = (seq, i) => (i >= 0 && i < seq.length ? seq.filter((_, k) => k !== i) : seq);
export function move(seq, i, dir) {
  const j = i + dir;
  if (i < 0 || i >= seq.length || j < 0 || j >= seq.length) return seq;
  const out = seq.slice();
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

export function createGame(recipes = RECIPES) {
  return { recipes, round: 0, wrong: 0, status: 'playing' };
}

/** @returns {{game, result:{ok:boolean, feedback:string[], reason?:string, roundComplete:boolean, won:boolean}}} */
export function brew(game, seq) {
  const recipe = game.recipes[game.round];
  if (!recipe || game.status === 'won') return { game, result: { ok: false, feedback: [], reason: 'finished', roundComplete: false, won: false } };
  if (!isValidShape(recipe, seq)) {
    return { game, result: { ok: false, feedback: [], reason: `The cauldron needs exactly ${recipe.length} different ingredients.`, roundComplete: false, won: false } };
  }
  if (satisfies(recipe, seq)) {
    const last = game.round === game.recipes.length - 1;
    return {
      game: { ...game, round: last ? game.round : game.round + 1, status: last ? 'won' : 'playing' },
      result: { ok: true, feedback: seq.map(() => 'exact'), roundComplete: true, won: last },
    };
  }
  return {
    game: { ...game, wrong: game.wrong + 1 },
    result: { ok: false, feedback: feedback(recipe, seq), reason: 'The brew fizzles. Check the clues.', roundComplete: false, won: false },
  };
}

export const progressPercent = (g) => Math.round((g.status === 'won' ? 1 : g.round / g.recipes.length) * 100);
export const starsFor = (g, hintsUsed = 0) => applyHintPenalty(starsByThreshold(g.wrong, 1, 4), hintsUsed);
export function getHint(game, level) {
  const recipe = game.recipes[Math.min(game.round, game.recipes.length - 1)];
  const l = Math.max(1, Math.min(3, level));
  return { text: recipe.hints[l - 1], reveal: l === 2 ? 1 : l === 3 ? 2 : 0 };
}
