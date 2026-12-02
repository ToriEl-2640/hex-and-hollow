import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/core/progress.js';
import { ROOM_IDS, HEART_FRAGMENT_REQUIREMENT, LORE } from '../src/core/rooms.js';
import { forAll } from './helpers/prop.js';

const complete = (s, id, stars = 3) => P.applyCompletion(s, id, stars, { moves: 10, hints: 0 });

function playThrough(stars = 3) {
  let s = P.defaultState();
  for (const id of ROOM_IDS) s = complete(s, id, stars).state;
  return s;
}

test('new game: only the Entrance Hall is unlocked', () => {
  const s = P.defaultState();
  assert.deepEqual(ROOM_IDS.filter((id) => P.isRoomUnlocked(s, id)), ['entrance']);
  assert.match(P.roomLockStatus(s, 'clock').reason, /Entrance Hall/);
  assert.equal(P.mansionRestoration(s), 0);
  assert.equal(P.hasProgress(s), false);
});

test('completing a room unlocks exactly the next one and awards rewards', () => {
  const { state, award } = complete(P.defaultState(), 'entrance', 3);
  assert.equal(award.fragments, 7);
  assert.equal(award.unlockedRoom, 'clock');
  assert.ok(award.firstClear);
  assert.ok(P.isRoomUnlocked(state, 'clock'));
  assert.ok(!P.isRoomUnlocked(state, 'library'));
  assert.equal(state.fragments.earned, 7);
  assert.equal(state.rooms.entrance.stars, 3);
  assert.deepEqual(award.achievements, ['first_awakening', 'perfectionist']);
});

test('locked rooms cannot be completed', () => {
  assert.throws(() => complete(P.defaultState(), 'library'), /locked/);
  assert.throws(() => complete(P.defaultState(), 'bogus'), /Unknown/);
});

test('replaying gives only the improvement and never lowers stars', () => {
  let { state } = complete(P.defaultState(), 'entrance', 1);
  let r = complete(state, 'entrance', 3);
  assert.equal(r.award.fragments, 2);
  assert.ok(r.award.improved && !r.award.firstClear);
  r = complete(r.state, 'entrance', 1);
  assert.equal(r.award.fragments, 0);
  assert.equal(r.state.rooms.entrance.stars, 3);
  assert.equal(r.award.unlockedRoom, null);
});

test('Heart needs fragments earned as well as the Garden', () => {
  let s = P.defaultState();
  for (const id of ROOM_IDS.slice(0, 6)) s = complete(s, id, 1).state;
  assert.equal(s.fragments.earned, 30);
  assert.ok(P.isRoomUnlocked(s, 'heart'));
  const poor = { ...s, fragments: { earned: HEART_FRAGMENT_REQUIREMENT - 1, spent: 0 } };
  assert.equal(P.isRoomUnlocked(poor, 'heart'), false);
  assert.match(P.roomLockStatus(poor, 'heart').reason, /24/);
});

test('spending fragments never re-locks the Heart (gate uses lifetime earned)', () => {
  let s = P.defaultState();
  for (const id of ROOM_IDS.slice(0, 6)) s = complete(s, id, 1).state;
  for (const l of LORE) s = P.buyLore(s, l.id).state;
  s = P.buyCosmetic(s, 'theme_gold').state;
  assert.ok(P.isRoomUnlocked(s, 'heart'));
});

test('full playthrough restores the mansion, unlocks every achievement but Scholar', () => {
  const s = playThrough(3);
  assert.equal(P.mansionRestoration(s), 100);
  assert.equal(P.roomsRestored(s), 7);
  assert.equal(P.totalStars(s), 21);
  const ids = P.ACHIEVEMENTS.map((a) => a.id).filter((id) => s.achievements[id]);
  assert.equal(ids.length, P.ACHIEVEMENTS.length - 1);
  assert.ok(!s.achievements.scholar);
  assert.ok(s.achievements.keeper && s.achievements.garden_guardian && s.achievements.lightkeeper && s.achievements.alchemist && s.achievements.master_of_patterns);
});

test('achievements only unlock from real state and never twice', () => {
  const s = P.defaultState();
  assert.deepEqual(P.evaluateAchievements(s).unlocked, []);
  const a = complete(s, 'entrance', 1).state;
  assert.ok(a.achievements.first_awakening);
  assert.ok(!a.achievements.perfectionist);
  assert.deepEqual(P.evaluateAchievements(a).unlocked, []);
});

test('partial progress feeds restoration percent and is cleared on completion', () => {
  let s = P.applyPartial(P.defaultState(), 'entrance', { a: 1 }, 50);
  assert.equal(P.roomRestoration(s, 'entrance'), 50);
  assert.equal(P.mansionRestoration(s), Math.round(50 / 7));
  assert.deepEqual(s.progress.entrance, { a: 1 });
  s = complete(s, 'entrance', 2).state;
  assert.equal(P.roomRestoration(s, 'entrance'), 100);
  assert.equal(s.progress.entrance, undefined);
  s = P.applyPartial(s, 'entrance', { b: 2 }, 10);
  assert.equal(P.roomRestoration(s, 'entrance'), 100);
  assert.equal(P.applyPartial(s, 'nope', {}, 5), s);
});

test('fragment balance and purchases', () => {
  let s = complete(P.defaultState(), 'entrance', 3).state; // 7 fragments
  assert.equal(P.balance(s), 7);
  let r = P.buyLore(s, 'lore_founder');
  assert.ok(r.ok);
  assert.equal(P.balance(r.state), 4);
  assert.equal(P.buyLore(r.state, 'lore_founder').ok, false); // already owned
  assert.equal(P.buyLore(P.defaultState(), 'lore_hush').ok, false); // cannot afford
  const c = P.buyCosmetic(r.state, 'theme_gold');
  assert.ok(c.ok);
  assert.equal(c.state.cosmetics.active, 'theme_gold');
  assert.equal(P.balance(c.state), 0);
  assert.equal(P.buyCosmetic(c.state, 'theme_violet').ok, false);
  assert.equal(P.setActiveCosmetic(c.state, 'theme_violet'), c.state);
  assert.equal(P.setActiveCosmetic(c.state, 'theme_moon').cosmetics.active, 'theme_moon');
});

test('invariants over random legal play: unlock chain, balance >= 0, stars bounded', () => {
  forAll('random campaign', (rng) => {
    let s = P.defaultState();
    for (let i = 0; i < 40; i++) {
      const id = ROOM_IDS[rng.int(ROOM_IDS.length)];
      if (P.isRoomUnlocked(s, id)) s = P.applyCompletion(s, id, rng.int(5), { moves: rng.int(50) }).state;
      else assert.throws(() => P.applyCompletion(s, id, 3));
      assert.ok(P.balance(s) >= 0);
      ROOM_IDS.forEach((rid, k) => {
        if (s.rooms[rid].completed && k > 0) assert.ok(s.rooms[ROOM_IDS[k - 1]].completed, 'completed rooms form a prefix');
        assert.ok(s.rooms[rid].stars >= 0 && s.rooms[rid].stars <= 3);
      });
    }
  }, { runs: 100 });
});
