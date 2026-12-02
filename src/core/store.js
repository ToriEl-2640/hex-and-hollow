import { loadState, saveState, SAVE_KEY } from './save.js';
import {
  defaultState, applyCompletion, applyPartial, buyLore, buyCosmetic, setActiveCosmetic, evaluateAchievements,
} from './progress.js';

/** Game state container. `storage` is injected (localStorage-like) or null for memory only. */
export function createStore(storage) {
  const loaded = loadState(storage);
  let state = loaded.state;
  let saveOk = loaded.status !== 'unavailable';
  const listeners = new Set();

  const commit = (next) => {
    if (next === state) return;
    state = next;
    saveOk = storage ? saveState(storage, state) : false;
    for (const fn of listeners) fn(state);
  };

  return {
    loadStatus: loaded.status,
    getState: () => state,
    isPersisting: () => saveOk && !!storage,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    flush() { saveOk = storage ? saveState(storage, state) : false; return saveOk; },
    begin() { commit({ ...state, started: true }); },
    completeRoom(roomId, stars, stats) {
      const res = applyCompletion(state, roomId, stars, stats);
      commit(res.state);
      return res.award;
    },
    savePartial(roomId, snapshot, percent) { commit(applyPartial(state, roomId, snapshot, percent)); },
    getSnapshot: (roomId) => state.progress[roomId] || null,
    buyLore(id) { const r = buyLore(state, id); commit(r.state); return r; },
    buyCosmetic(id) { const r = buyCosmetic(state, id); commit(r.state); return r; },
    setCosmetic(id) { commit(setActiveCosmetic(state, id)); },
    updateSettings(patch) { commit({ ...state, settings: { ...state.settings, ...patch } }); },
    addHints(n) { commit({ ...state, stats: { ...state.stats, hints: state.stats.hints + n } }); },
    recheckAchievements() { const r = evaluateAchievements(state); commit(r.state); return r.unlocked; },
    reset() {
      const settings = state.settings;
      try { storage && storage.removeItem(SAVE_KEY); } catch { /* ignore */ }
      state = { ...defaultState(), settings };
      saveOk = storage ? saveState(storage, state) : false;
      for (const fn of listeners) fn(state);
    },
  };
}
