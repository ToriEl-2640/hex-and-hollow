import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitize, loadState, saveState, SAVE_KEY } from '../src/core/save.js';
import { createStore } from '../src/core/store.js';
import * as P from '../src/core/progress.js';
import { memoryStorage, forAll } from './helpers/prop.js';

test('progress survives a reload through storage', () => {
  const storage = memoryStorage();
  const a = createStore(storage);
  a.completeRoom('entrance', 3, { moves: 8, hints: 0 });
  a.savePartial('clock', { round: 1 }, 40);
  a.updateSettings({ music: 0.2, muted: true });
  a.buyLore('lore_founder');
  const b = createStore(storage);
  const s = b.getState();
  assert.equal(b.loadStatus, 'loaded');
  assert.ok(s.rooms.entrance.completed);
  assert.equal(s.rooms.entrance.stars, 3);
  assert.equal(s.fragments.earned, 7);
  assert.equal(s.fragments.spent, 3);
  assert.deepEqual(s.lore, ['lore_founder']);
  assert.equal(s.settings.music, 0.2);
  assert.equal(s.settings.muted, true);
  assert.deepEqual(s.progress.clock, { round: 1 });
  assert.equal(P.roomRestoration(s, 'clock'), 40);
  assert.ok(s.achievements.first_awakening);
  assert.ok(P.isRoomUnlocked(s, 'clock'));
});

test('empty, corrupt and unavailable storage fall back to a fresh game', () => {
  assert.equal(loadState(memoryStorage()).status, 'empty');
  assert.equal(loadState(memoryStorage({ [SAVE_KEY]: '{not json' })).status, 'corrupt');
  assert.equal(loadState(null).status, 'unavailable');
  const throwing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() {} };
  assert.equal(loadState(throwing).status, 'unavailable');
  const store = createStore(throwing);
  store.completeRoom('entrance', 2, {});
  assert.equal(store.isPersisting(), false);
  assert.ok(store.getState().rooms.entrance.completed); // still playable in memory
  assert.equal(saveState(throwing, P.defaultState()), false);
});

test('sanitize repairs hostile or malformed data', () => {
  forAll('sanitize', (rng) => {
    const junk = [null, 5, 'x', [], {}, { rooms: 7 }, { rooms: { entrance: { completed: 'yes', stars: 99 } } },
      { fragments: { earned: -5, spent: 1e9 } }, { settings: { music: 9, sfx: 'loud' } }, { lore: 'all' }, { cosmetics: { owned: ['theme_gold', 'evil'], active: 'evil' } }];
    const s = sanitize(junk[rng.int(junk.length)]);
    assert.ok(s.fragments.earned >= 0 && s.fragments.spent <= s.fragments.earned);
    assert.ok(s.settings.music >= 0 && s.settings.music <= 1);
    assert.ok(s.settings.sfx >= 0 && s.settings.sfx <= 1);
    assert.ok(s.cosmetics.owned.includes('theme_moon') && s.cosmetics.owned.includes(s.cosmetics.active));
    for (const r of Object.values(s.rooms)) assert.ok(r.stars >= 0 && r.stars <= 3);
  });
});

test('sanitize round-trips a valid state unchanged', () => {
  let s = P.defaultState();
  s = P.applyCompletion(s, 'entrance', 2, { moves: 11 }).state;
  s = P.applyPartial(s, 'clock', { round: 1 }, 33);
  s = P.buyLore({ ...s, fragments: { earned: 20, spent: 0 } }, 'lore_hush').state;
  assert.deepEqual(sanitize(JSON.parse(JSON.stringify(s))), s);
});

test('sanitize drops progress for completed rooms and unknown rooms', () => {
  const s = sanitize({ rooms: { entrance: { completed: true, stars: 2 } }, progress: { entrance: { x: 1 }, bogus: { y: 2 }, clock: { z: 3 } } });
  assert.equal(s.progress.entrance, undefined);
  assert.equal(s.progress.bogus, undefined);
  assert.deepEqual(s.progress.clock, { z: 3 });
});

test('reset wipes progress with confirmation handled by UI, keeps settings, and persists', () => {
  const storage = memoryStorage();
  const store = createStore(storage);
  store.updateSettings({ music: 0.1 });
  store.completeRoom('entrance', 3, {});
  store.reset();
  const s = store.getState();
  assert.equal(P.hasProgress(s), false);
  assert.equal(s.settings.music, 0.1);
  assert.equal(P.hasProgress(createStore(storage).getState()), false);
});

test('store notifies subscribers and returns award info', () => {
  const store = createStore(null);
  let calls = 0;
  const off = store.subscribe(() => { calls++; });
  const award = store.completeRoom('entrance', 3, { moves: 7 });
  assert.equal(award.unlockedRoom, 'clock');
  assert.equal(calls, 1);
  off();
  store.begin();
  assert.equal(calls, 1);
  assert.equal(store.getState().rooms.entrance.bestMoves, 7);
});
