import { h, svg } from '../dom.js';
import { brambleSvg, flowerSvg, gardenerSvg, chevronSvg } from '../art.js';
import * as G from '../../puzzles/garden.js';

const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };

export function mount(container, rc) {
  const defs = G.GARDENS;
  const saved = rc.saved;
  let stage = saved && Number.isInteger(saved.stage) && saved.stage >= 0 && saved.stage < defs.length ? saved.stage : 0;
  let total = saved ? Math.max(0, saved.total | 0) : 0;
  const shortestTotal = defs.map((d) => G.shortestPath(G.createGame(d)).length);
  let game = G.createGame(defs[stage]);
  if (saved && saved.trail && saved.stage === stage) game = G.restore(game, { trail: saved.trail });
  let hintCells = []; let over = false; let locked = false;
  const timers = [];

  const title = h('h2', { class: 'puzzle-title' });
  const gridEl = h('div', { class: 'garden-grid', role: 'application', 'aria-label': 'Garden. Use arrow keys or W A S D to move the caretaker.', tabindex: '0' });
  const status = h('p', { class: 'status', role: 'status', 'aria-live': 'polite' });
  const movesEl = h('strong', { text: '0' });
  const pips = h('ol', { class: 'pips', 'aria-label': 'Gardens' });

  function build() {
    title.textContent = `${game.title} · Garden ${stage + 1} of ${defs.length}`;
    gridEl.style.setProperty('--cols', String(game.w));
    gridEl.replaceChildren();
    for (let y = 0; y < game.h; y++) for (let x = 0; x < game.w; x++) {
      const c = game.grid[y][x];
      gridEl.append(h('div', { class: `g-cell ${c === '#' ? 'bramble' : 'path'}`, 'data-k': `${x},${y}` },
        c === '#' ? svg(brambleSvg(), 'g-art') : null,
        c === 'F' ? svg(flowerSvg(), 'g-art flower') : null,
        h('span', { class: 'petal', 'aria-hidden': 'true' })));
    }
    gridEl.append(h('div', { class: 'player', 'aria-hidden': 'true' }, svg(gardenerSvg(), 'g-art')));
    update();
  }

  function update() {
    const trail = new Set(game.trail.map((p) => `${p.x},${p.y}`));
    for (const el of gridEl.querySelectorAll('.g-cell')) {
      const k = el.getAttribute('data-k');
      el.classList.toggle('trail', trail.has(k));
      el.classList.toggle('hinted', hintCells.some((p) => `${p.x},${p.y}` === k));
    }
    const pl = gridEl.querySelector('.player');
    pl.style.setProperty('--x', String(game.pos.x)); pl.style.setProperty('--y', String(game.pos.y));
    movesEl.textContent = String(total + game.moves);
    gridEl.classList.toggle('celebrate', G.isSolved(game));
    pips.replaceChildren(...defs.map((_, i) => h('li', { class: `pip ${i < stage ? 'done' : i === stage ? 'now' : ''}`, 'aria-label': `Garden ${i + 1}, ${i < stage ? 'done' : i === stage ? 'current' : 'upcoming'}`, text: String(i + 1) })));
  }

  function go(dir) {
    if (over || locked) return;
    const r = G.move(game, dir);
    if (r.event === 'ignored') return;
    if (r.event === 'blocked') {
      rc.sfx('blocked');
      status.textContent = 'Brambles block the way.';
      gridEl.classList.remove('shake'); void gridEl.offsetWidth; gridEl.classList.add('shake');
      return;
    }
    game = r.game; hintCells = [];
    rc.sfx('step');
    status.textContent = `Moved ${dir}.`;
    update();
    rc.save({ stage, total, trail: game.trail }, ((stage + G.progressPercent(game) / 100) / defs.length) * 100);
    if (r.event === 'goal') onGoal();
  }

  function onGoal() {
    locked = true;
    rc.sfx('beam');
    status.textContent = 'The moonbloom opens! Flowers bloom along the path.';
    total += game.moves;
    if (stage === defs.length - 1) {
      over = true;
      const min = shortestTotal.reduce((a, b) => a + b, 0);
      timers.push(setTimeout(() => rc.complete({ stars: G.starsFor(total, min, rc.hintsTotal()), moves: total }), 1500));
    } else {
      timers.push(setTimeout(() => {
        stage += 1; game = G.createGame(defs[stage]); hintCells = []; locked = false;
        rc.save({ stage, total, trail: game.trail }, (stage / defs.length) * 100);
        rc.resetAttempt(); rc.clearHint();
        status.textContent = 'A deeper part of the garden awaits.'; build();
      }, 1700));
    }
  }

  function restart() {
    game = G.createGame(defs[stage]); hintCells = []; locked = false; rc.sfx('click');
    status.textContent = 'Back at the gate.'; update();
  }

  function onKey(e) {
    if (document.querySelector('[role="dialog"]')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA')) return;
    const dir = KEYS[e.key];
    if (!dir) return;
    e.preventDefault();
    go(dir);
  }
  document.addEventListener('keydown', onKey);

  // Swipe support
  let sx = 0; let sy = 0;
  gridEl.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  gridEl.addEventListener('pointerup', (e) => {
    const dx = e.clientX - sx; const dy = e.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });

  rc.setHintProvider((level) => {
    const hint = G.getHint(game, level);
    hintCells = hint.cells; update();
    return hint.text;
  });

  const pad = h('div', { class: 'dpad', role: 'group', 'aria-label': 'Movement pad' },
    ...['up', 'left', 'down', 'right'].map((d) => h('button', { class: `btn dpad-btn dp-${d}`, type: 'button', 'aria-label': `Move ${d}`, onClick: () => go(d) }, svg(chevronSvg(d), 'ico'))));

  container.append(title,
    h('div', { class: 'hud' }, pips, h('span', { class: 'chip' }, 'Steps ', movesEl),
      h('button', { class: 'btn btn-small', type: 'button', text: 'Back to gate', onClick: restart })),
    gridEl, pad,
    h('p', { class: 'legend muted small', text: 'Guide the caretaker to the moonbloom. Brambles block the way. Swipe the garden, use the pad, or press arrow keys / WASD.' }),
    status);
  build();
  if (game.moves > 0) status.textContent = 'Welcome back. You are where you left off.';
  return { destroy() { document.removeEventListener('keydown', onKey); timers.forEach(clearTimeout); over = true; } };
}
