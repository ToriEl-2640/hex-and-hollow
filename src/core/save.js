import { defaultState, defaultSettings, SAVE_VERSION } from './progress.js';
import { ROOM_IDS, LORE, COSMETICS } from './rooms.js';

export const SAVE_KEY = 'hexhollow.save.v1';

const num = (v, lo, hi, d) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d);
const bool = (v, d) => (typeof v === 'boolean' ? v : d);

/** Turn untrusted parsed JSON into a valid state. Never throws. */
export function sanitize(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const out = { ...base, version: SAVE_VERSION, started: bool(raw.started, false) };
  for (const id of ROOM_IDS) {
    const r = raw.rooms && typeof raw.rooms === 'object' ? raw.rooms[id] : null;
    if (r && typeof r === 'object') {
      const completed = bool(r.completed, false);
      out.rooms[id] = {
        completed,
        stars: completed ? Math.round(num(r.stars, 1, 3, 1)) : 0,
        bestMoves: typeof r.bestMoves === 'number' && Number.isFinite(r.bestMoves) ? r.bestMoves : null,
        partial: completed ? 100 : Math.round(num(r.partial, 0, 99, 0)),
      };
    }
  }
  const f = raw.fragments || {};
  const earned = Math.round(num(f.earned, 0, 100000, 0));
  out.fragments = { earned, spent: Math.round(num(f.spent, 0, earned, 0)) };
  if (raw.achievements && typeof raw.achievements === 'object') {
    for (const [k, v] of Object.entries(raw.achievements)) if (typeof v === 'number') out.achievements[k] = v;
  }
  if (Array.isArray(raw.lore)) out.lore = LORE.map((l) => l.id).filter((id) => raw.lore.includes(id));
  if (raw.cosmetics && Array.isArray(raw.cosmetics.owned)) {
    const owned = COSMETICS.map((c) => c.id).filter((id) => id === 'theme_moon' || raw.cosmetics.owned.includes(id));
    out.cosmetics = { owned, active: owned.includes(raw.cosmetics.active) ? raw.cosmetics.active : 'theme_moon' };
  }
  if (raw.progress && typeof raw.progress === 'object') {
    for (const id of ROOM_IDS) if (raw.progress[id] && typeof raw.progress[id] === 'object' && !out.rooms[id].completed) out.progress[id] = raw.progress[id];
  }
  const st = raw.stats || {};
  out.stats = { hints: Math.round(num(st.hints, 0, 1e6, 0)), completions: Math.round(num(st.completions, 0, 1e6, 0)) };
  const s = raw.settings || {};
  const d = defaultSettings();
  out.settings = {
    music: num(s.music, 0, 1, d.music),
    sfx: num(s.sfx, 0, 1, d.sfx),
    muted: bool(s.muted, d.muted),
    reducedMotion: typeof s.reducedMotion === 'boolean' ? s.reducedMotion : null,
    particles: bool(s.particles, d.particles),
    timer: bool(s.timer, d.timer),
  };
  return out;
}

/** @returns {{state:object, status:'empty'|'loaded'|'corrupt'|'unavailable'}} */
export function loadState(storage) {
  if (!storage) return { state: defaultState(), status: 'unavailable' };
  let text;
  try {
    text = storage.getItem(SAVE_KEY);
  } catch {
    return { state: defaultState(), status: 'unavailable' };
  }
  if (text === null || text === undefined) return { state: defaultState(), status: 'empty' };
  try {
    return { state: sanitize(JSON.parse(text)), status: 'loaded' };
  } catch {
    return { state: defaultState(), status: 'corrupt' };
  }
}

export function saveState(storage, state) {
  if (!storage) return false;
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
