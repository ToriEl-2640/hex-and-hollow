import { ROOMS, ROOM_IDS, roomById, roomIndex, nextRoomId, LORE, COSMETICS, HEART_FRAGMENT_REQUIREMENT } from './rooms.js';
import { fragmentsAwarded } from './rewards.js';

export const SAVE_VERSION = 1;

export function defaultSettings() {
  return { music: 0.5, sfx: 0.7, muted: false, reducedMotion: null, particles: true, timer: true };
}

export function defaultState() {
  const rooms = {};
  for (const id of ROOM_IDS) rooms[id] = { completed: false, stars: 0, bestMoves: null, partial: 0 };
  return {
    version: SAVE_VERSION,
    started: false,
    rooms,
    fragments: { earned: 0, spent: 0 },
    achievements: {},
    lore: [],
    cosmetics: { owned: ['theme_moon'], active: 'theme_moon' },
    progress: {},
    stats: { hints: 0, completions: 0 },
    settings: defaultSettings(),
  };
}

export const balance = (s) => s.fragments.earned - s.fragments.spent;

/** @returns {{unlocked:boolean, reason:string}} */
export function roomLockStatus(state, roomId) {
  const i = roomIndex(roomId);
  if (i < 0) return { unlocked: false, reason: 'Unknown room' };
  if (i > 0) {
    const prev = ROOMS[i - 1];
    if (!state.rooms[prev.id].completed) return { unlocked: false, reason: `Restore the ${prev.name} first` };
  }
  if (roomId === 'heart' && state.fragments.earned < HEART_FRAGMENT_REQUIREMENT) {
    return { unlocked: false, reason: `Needs ${HEART_FRAGMENT_REQUIREMENT} magic fragments` };
  }
  return { unlocked: true, reason: '' };
}

export const isRoomUnlocked = (state, roomId) => roomLockStatus(state, roomId).unlocked;

export function roomRestoration(state, roomId) {
  const r = state.rooms[roomId];
  if (!r) return 0;
  return r.completed ? 100 : Math.max(0, Math.min(99, Math.round(r.partial || 0)));
}

export function mansionRestoration(state) {
  const total = ROOM_IDS.reduce((sum, id) => sum + roomRestoration(state, id), 0);
  return Math.round(total / ROOM_IDS.length);
}

export const totalStars = (s) => ROOM_IDS.reduce((n, id) => n + s.rooms[id].stars, 0);
export const roomsRestored = (s) => ROOM_IDS.filter((id) => s.rooms[id].completed).length;

export const ACHIEVEMENTS = [
  { id: 'first_awakening', name: 'First Awakening', desc: 'Complete the first puzzle.', check: (s) => s.rooms.entrance.completed },
  { id: 'time_keeper', name: 'Time Keeper', desc: 'Restart the enchanted clock.', check: (s) => s.rooms.clock.completed },
  { id: 'master_of_patterns', name: 'Master of Patterns', desc: 'Complete the memory puzzle.', check: (s) => s.rooms.library.completed },
  { id: 'alchemist', name: 'Alchemist', desc: 'Complete the potion puzzle.', check: (s) => s.rooms.potion.completed },
  { id: 'lightkeeper', name: 'Lightkeeper', desc: 'Complete the mirror puzzle.', check: (s) => s.rooms.mirror.completed },
  { id: 'garden_guardian', name: 'Garden Guardian', desc: 'Restore the garden.', check: (s) => s.rooms.garden.completed },
  { id: 'keeper', name: 'Keeper of Hollow House', desc: 'Complete the final level.', check: (s) => s.rooms.heart.completed },
  { id: 'star_collector', name: 'Star Collector', desc: 'Earn 15 stars.', check: (s) => totalStars(s) >= 15 },
  { id: 'perfectionist', name: 'Perfectionist', desc: 'Earn 3 stars in any room.', check: (s) => ROOM_IDS.some((id) => s.rooms[id].stars === 3) },
  { id: 'scholar', name: 'Scholar', desc: 'Read all optional lore.', check: (s) => LORE.every((l) => s.lore.includes(l.id)) },
];

/** Adds any newly satisfied achievements. Returns { state, unlocked: ids[] }. */
export function evaluateAchievements(state, now = Date.now()) {
  const unlocked = [];
  const achievements = { ...state.achievements };
  for (const a of ACHIEVEMENTS) {
    if (!achievements[a.id] && a.check(state)) {
      achievements[a.id] = now;
      unlocked.push(a.id);
    }
  }
  return { state: unlocked.length ? { ...state, achievements } : state, unlocked };
}

/**
 * Record a puzzle completion.
 * @returns {{state:object, award:{fragments:number, stars:number, bestStars:number, improved:boolean, firstClear:boolean, unlockedRoom:string|null, achievements:string[]}}}
 */
export function applyCompletion(state, roomId, stars, stats = {}, now = Date.now()) {
  const room = roomById(roomId);
  if (!room) throw new Error(`Unknown room: ${roomId}`);
  if (!isRoomUnlocked(state, roomId)) throw new Error(`Room is locked: ${roomId}`);
  const s = Math.max(1, Math.min(3, Math.round(stars)));
  const prev = state.rooms[roomId];
  const fragments = fragmentsAwarded(roomId, s, prev.stars);
  const bestStars = Math.max(prev.stars, s);
  const moves = Number.isFinite(stats.moves) ? stats.moves : null;
  const bestMoves = moves === null ? prev.bestMoves : prev.bestMoves === null ? moves : Math.min(prev.bestMoves, moves);
  const next = nextRoomId(roomId);
  const wasUnlocked = next ? isRoomUnlocked(state, next) : true;
  const progress = { ...state.progress };
  delete progress[roomId];
  let out = {
    ...state,
    started: true,
    rooms: { ...state.rooms, [roomId]: { completed: true, stars: bestStars, bestMoves, partial: 100 } },
    fragments: { ...state.fragments, earned: state.fragments.earned + fragments },
    progress,
    stats: {
      hints: state.stats.hints + (Number.isFinite(stats.hints) ? stats.hints : 0),
      completions: state.stats.completions + 1,
    },
  };
  const unlockedRoom = next && !wasUnlocked && isRoomUnlocked(out, next) ? next : null;
  const ach = evaluateAchievements(out, now);
  out = ach.state;
  return {
    state: out,
    award: {
      fragments, stars: s, bestStars, improved: bestStars > prev.stars, firstClear: !prev.completed,
      unlockedRoom, achievements: ach.unlocked,
    },
  };
}

/** Store partial puzzle progress (snapshot + percent). Ignored for completed rooms' percent. */
export function applyPartial(state, roomId, snapshot, percent) {
  if (!state.rooms[roomId]) return state;
  const room = state.rooms[roomId];
  const pct = Math.max(0, Math.min(99, Math.round(percent || 0)));
  const progress = { ...state.progress };
  if (snapshot === null || snapshot === undefined) delete progress[roomId];
  else progress[roomId] = snapshot;
  return {
    ...state,
    started: true,
    progress,
    rooms: { ...state.rooms, [roomId]: room.completed ? room : { ...room, partial: pct } },
  };
}

export function buyLore(state, loreId, now = Date.now()) {
  const lore = LORE.find((l) => l.id === loreId);
  if (!lore || state.lore.includes(loreId) || balance(state) < lore.cost) return { state, ok: false, unlocked: [] };
  const next = { ...state, lore: [...state.lore, loreId], fragments: { ...state.fragments, spent: state.fragments.spent + lore.cost } };
  const ach = evaluateAchievements(next, now);
  return { state: ach.state, ok: true, unlocked: ach.unlocked };
}

export function buyCosmetic(state, id) {
  const c = COSMETICS.find((x) => x.id === id);
  if (!c || state.cosmetics.owned.includes(id) || balance(state) < c.cost) return { state, ok: false };
  return {
    ok: true,
    state: {
      ...state,
      cosmetics: { ...state.cosmetics, owned: [...state.cosmetics.owned, id], active: id },
      fragments: { ...state.fragments, spent: state.fragments.spent + c.cost },
    },
  };
}

export function setActiveCosmetic(state, id) {
  if (!state.cosmetics.owned.includes(id)) return state;
  return { ...state, cosmetics: { ...state.cosmetics, active: id } };
}

export const hasProgress = (s) => s.started || ROOM_IDS.some((id) => s.rooms[id].completed || s.rooms[id].partial > 0);
