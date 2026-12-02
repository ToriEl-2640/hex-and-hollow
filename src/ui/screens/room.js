import { h, svg, clear } from '../dom.js';
import { openDialog } from '../dialog.js';
import { roomScene, starSvg } from '../art.js';
import { roomById, nextRoomId } from '../../core/rooms.js';
import { confetti } from '../confetti.js';
import { roomLockStatus, roomRestoration, ACHIEVEMENTS } from '../../core/progress.js';
import { createHints, useHint, canUseHint, MAX_HINTS } from '../../core/hints.js';
import { sleep } from '../dom.js';

import * as matching from '../views/matching.js';
import * as clock from '../views/clock.js';
import * as memory from '../views/memory.js';
import * as potion from '../views/potion.js';
import * as mirrors from '../views/mirrors.js';
import * as garden from '../views/garden.js';
import * as heart from '../views/heart.js';

const VIEWS = { entrance: matching, clock, library: memory, potion, mirror: mirrors, garden, heart };

export function mount(container, ctx, { roomId } = {}) {
  const { store, audio } = ctx;
  const room = roomById(roomId);
  if (!room || !roomLockStatus(store.getState(), roomId).unlocked) {
    ctx.go('map');
    return { destroy() {} };
  }

  let destroyed = false;
  let view = null;
  let hints = createHints();
  let hintsTotal = 0;
  let provider = null;
  let finished = false;
  let victory = null;

  const alreadyRestored = store.getState().rooms[roomId].completed;
  const sceneWrap = h('div', { class: `scene-wrap banner ${alreadyRestored ? 'restored' : ''}` }, svg(roomScene(roomId), 'scene-holder'));
  const puzzleBox = h('section', { class: 'panel puzzle', 'aria-label': `${room.puzzle} puzzle` });
  const hintText = h('p', { class: 'hint-text', 'aria-live': 'polite' });
  const hintBadge = h('span', { class: 'badge hint-badge', hidden: true, text: 'Hint in use' });
  const hintBtn = h('button', { class: 'btn', type: 'button', onClick: onHint });
  const pctText = h('span', { class: 'pct', text: '' });

  function refreshHintBtn() {
    const left = MAX_HINTS - hints.used;
    hintBtn.textContent = left > 0 ? `Hint (${left} left)` : 'No hints left';
    hintBtn.disabled = !provider || !canUseHint(hints);
    hintBtn.setAttribute('aria-label', left > 0 ? `Use a hint. ${left} of ${MAX_HINTS} left this attempt.` : 'No hints left this attempt');
  }

  function onHint() {
    if (!provider) return;
    const r = useHint(hints);
    if (!r.level) return;
    hints = r.hints; hintsTotal += 1;
    const res = provider(r.level);
    const text = typeof res === 'string' ? res : res.text;
    hintText.textContent = `Hint ${r.level} of ${MAX_HINTS}: ${text}`;
    hintBadge.hidden = false;
    hintBadge.textContent = hintsTotal > 1 ? `Hints used: ${hintsTotal} (stars may drop)` : 'Hint in use (first is free)';
    audio.sfx('chime');
    refreshHintBtn();
  }

  const rc = {
    roomId,
    config: null,
    saved: null,
    settings: () => store.getState().settings,
    sfx: (n, a) => audio.sfx(n, a),
    announce: (m) => ctx.announce(m),
    motionReduced: ctx.motionReduced,
    hintsTotal: () => hintsTotal,
    setHintProvider(fn) { provider = fn; refreshHintBtn(); },
    clearHint() { hintText.textContent = ''; },
    resetAttempt() { hints = createHints(); hintText.textContent = ''; refreshHintBtn(); },
    save(snapshot, percent) { if (!finished) { store.savePartial(roomId, snapshot, percent); pctText.textContent = `${roomRestoration(store.getState(), roomId)}% restored`; } },
    complete: onComplete,
  };

  function mountView(fresh) {
    if (view && view.destroy) view.destroy();
    clear(puzzleBox);
    hints = createHints(); hintsTotal = 0; provider = null; finished = false;
    hintText.textContent = ''; hintBadge.hidden = true;
    rc.saved = fresh ? null : store.getSnapshot(roomId);
    if (fresh) store.savePartial(roomId, null, 0);
    view = VIEWS[roomId].mount(puzzleBox, rc) || null;
    refreshHintBtn();
  }

  async function onComplete({ stars, moves }) {
    if (finished || destroyed) return;
    finished = true;
    const award = store.completeRoom(roomId, stars, { moves, hints: hintsTotal });
    ctx.applySettings();
    pctText.textContent = '100% restored';
    sceneWrap.classList.add('restoring');
    sceneWrap.classList.add('restored');
    if (!ctx.motionReduced()) { sceneWrap.append(h('span', { class: 'burst', 'aria-hidden': 'true' })); confetti(document.body, false, 40); }
    audio.sfx('restore');
    ctx.announce(`${room.name} restored. ${award.stars} of 3 stars. ${award.fragments} fragments earned.`);
    await sleep(ctx.motionReduced() ? 400 : 1900);
    if (destroyed) return;
    showVictory(award);
  }

  function showVictory(award) {
    const next = nextRoomId(roomId);
    const isFinal = roomId === 'heart';
    const achievements = award.achievements.map((id) => ACHIEVEMENTS.find((a) => a.id === id)).filter(Boolean);
    const stars = h('div', { class: 'victory-stars', role: 'img', 'aria-label': `${award.stars} of 3 stars` },
      [1, 2, 3].map((n) => h('span', { class: `vstar ${n <= award.stars ? 'earned' : ''}`, style: { '--i': n } }, svg(starSvg(n <= award.stars), 'star-wrap'))));
    const lines = [
      h('p', { class: 'story', text: room.story }),
      award.fragments > 0
        ? h('p', { class: 'reward' }, h('span', { class: 'gem', 'aria-hidden': 'true' }), h('strong', { text: `+${award.fragments} magic fragments` }))
        : h('p', { class: 'muted', text: award.firstClear ? 'No fragments this time.' : 'No new fragments. Beat your best stars to earn the difference.' }),
      award.improved && !award.firstClear ? h('p', { class: 'muted', text: 'New best!' }) : null,
      award.unlockedRoom ? h('p', { class: 'unlock' }, h('span', { class: 'gem key', 'aria-hidden': 'true' }), h('strong', { text: `${roomById(award.unlockedRoom).name} unlocked!` })) : null,
      achievements.map((a) => h('p', { class: 'ach' }, h('span', { class: 'gem trophy', 'aria-hidden': 'true' }), h('strong', { text: a.name }), ` · ${a.desc}`)),
    ];
    if (award.unlockedRoom) audio.sfx('unlock'); else audio.sfx('success');
    confetti(document.body, ctx.motionReduced(), 60);
    victory = openDialog({
      title: isFinal ? 'Hollow House Lives Again' : `${room.name} Restored`,
      className: 'victory',
      dismissible: false,
      body: [stars, ...lines],
      actions: [
        isFinal
          ? h('button', { class: 'btn btn-primary', type: 'button', text: 'Behold the restored house', onClick: () => { victory.close(); ctx.go('ending'); } })
          : h('button', { class: 'btn btn-primary', type: 'button', text: 'Return to the Mansion', onClick: () => { victory.close(); ctx.go('map', { unlocked: award.unlockedRoom }); } }),
        !isFinal && award.unlockedRoom && next ? h('button', { class: 'btn', type: 'button', text: `Enter ${roomById(next).name}`, onClick: () => { victory.close(); ctx.go('room', { roomId: next }); } }) : null,
        h('button', { class: 'btn', type: 'button', text: 'Replay for more stars', onClick: () => { victory.close(); mountView(true); } }),
      ],
    });
    victory.el.querySelectorAll('.vstar.earned').forEach((el, i) => { setTimeout(() => audio.sfx('star'), 250 + i * 260); });
  }

  const done = store.getState().rooms[roomId].completed;
  pctText.textContent = `${roomRestoration(store.getState(), roomId)}% restored`;
  container.append(
    h('header', { class: 'room-head' },
      h('button', { class: 'btn', type: 'button', text: 'Mansion', 'aria-label': 'Back to the mansion map', onClick: () => { audio.sfx('click'); ctx.go('map'); } }),
      h('div', { class: 'room-titles' }, h('h1', { text: room.name }), h('p', { class: 'muted', text: room.puzzle }), pctText)),
    sceneWrap,
    h('section', { class: 'panel instructions' }, h('h2', { class: 'sr-only', text: 'Instructions' }), h('p', { text: done ? `${room.instructions} This room is restored. Replay to earn more stars.` : room.instructions })),
    h('div', { class: 'hint-bar' }, hintBtn, hintBadge, hintText),
    puzzleBox);

  mountView(false);
  return {
    destroy() {
      destroyed = true;
      if (view && view.destroy) view.destroy();
      if (victory) victory.close();
    },
  };
}
