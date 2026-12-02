import { h } from '../dom.js';
import * as H from '../../puzzles/heart.js';
import * as memory from './memory.js';
import * as mirrors from './mirrors.js';
import * as potion from './potion.js';
import { HEART_BOARD } from '../../puzzles/mirrors.js';
import { HEART_RECIPE } from '../../puzzles/potion.js';

const VIEW = { memory, mirror: mirrors, potion };

export function mount(container, rc) {
  let game = H.createGame();
  let sub = null; let destroyed = false; let base = 0;
  const timers = [];

  const seals = h('ol', { class: 'seals', 'aria-label': 'Three seals' });
  const intro = h('p', { class: 'status big', role: 'status', 'aria-live': 'polite' });
  const stageBox = h('div', { class: 'stage' });

  function renderSeals() {
    seals.replaceChildren(...H.SEALS.map((s, i) => {
      const state = i < game.results.length ? 'broken' : i === game.stage && game.status !== 'won' ? 'active' : 'sealed';
      const label = { broken: 'Seal broken', active: 'Current seal', sealed: 'Still sealed' }[state];
      return h('li', { class: `seal ${state}`, 'aria-label': `${s.name}, from the ${s.from}. ${label}.` },
        h('span', { class: `gem seal-gem ${state}`, 'aria-hidden': 'true' }),
        h('span', { class: 'seal-name', text: s.name }), h('small', { text: state === 'broken' ? 'Broken' : state === 'active' ? 'Now' : 'Sealed' }));
    }));
  }

  function mountStage() {
    if (sub && sub.destroy) sub.destroy();
    stageBox.replaceChildren();
    if (game.status === 'won') return;
    const seal = H.SEALS[game.stage];
    base = rc.hintsTotal();
    rc.resetAttempt(); rc.clearHint();
    intro.textContent = `${seal.name} (from the ${seal.from}): ${seal.intro}`;
    renderSeals();
    const config = seal.id === 'memory' ? { rounds: seal.rounds, retries: seal.retries }
      : seal.id === 'mirror' ? { boards: [HEART_BOARD] } : { recipes: [HEART_RECIPE] };
    const subRc = {
      ...rc, config, saved: null,
      hintsTotal: () => rc.hintsTotal() - base,
      save: () => {},
      complete: ({ stars }) => onSeal(stars),
    };
    sub = VIEW[seal.id].mount(stageBox, subRc);
  }

  function onSeal(stars) {
    game = H.completeStage(game, stars);
    rc.sfx('unlock');
    rc.save({ results: game.results }, H.progressPercent(game));
    renderSeals();
    if (game.status === 'won') {
      intro.textContent = 'The last seal shatters. Light pours through every wall.';
      stageBox.replaceChildren();
      timers.push(setTimeout(() => rc.complete({ stars: H.starsFor(game), moves: game.results.length }), 1400));
    } else {
      intro.textContent = 'A seal breaks. The next one stirs.';
      timers.push(setTimeout(() => { if (!destroyed) mountStage(); }, 1500));
    }
  }

  const saved = rc.saved;
  if (saved && Array.isArray(saved.results) && saved.results.length < H.SEALS.length) {
    for (const s of saved.results.slice(0, H.SEALS.length - 1)) game = H.completeStage(game, s);
  }

  container.append(h('h2', { class: 'puzzle-title', text: 'The Three Seals' }), seals, intro, stageBox);
  renderSeals();
  mountStage();
  return { destroy() { destroyed = true; if (sub && sub.destroy) sub.destroy(); timers.forEach(clearTimeout); } };
}
