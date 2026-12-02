import { h, svg } from '../dom.js';
import { symbolSvg, checkSvg } from '../art.js';
import * as M from '../../puzzles/matching.js';
import { newSeed } from '../../core/rng.js';

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function mount(container, rc) {
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
  let board; let elapsed = 0; let hinted = []; let locked = false; let over = false;
  let tick = null;

  const saved = rc.saved;
  const valid = saved && Number.isInteger(saved.seed) && Array.isArray(saved.matched);
  board = M.createBoard(valid ? saved.seed : newSeed());
  if (valid && saved.matched.length === board.tiles.length) {
    const matched = saved.matched.map((m, i) => !!m && saved.matched[board.tiles.findIndex((t, j) => j !== i && t === board.tiles[i])] === true);
    board = { ...board, matched, moves: Math.max(0, saved.moves | 0) };
    elapsed = Math.max(0, saved.elapsed | 0);
  }

  const movesEl = h('strong', { text: '0' });
  const pairsEl = h('strong', { text: '' });
  const timerEl = h('strong', { text: '0:00' });
  const barFill = h('span', { class: 'bar-fill' });
  const grid = h('div', { class: 'tile-grid', role: 'group', 'aria-label': 'Sigil tiles' });
  const status = h('p', { class: 'status', role: 'status', 'aria-live': 'polite' });
  const timerBox = h('span', { class: 'chip' }, 'Time ', timerEl);

  const tiles = board.tiles.map((id, i) => {
    const btn = h('button', { class: `tile sym-${id}`, type: 'button', onClick: () => onFlip(i) },
      h('span', { class: 'tile-inner' },
        h('span', { class: 'tile-face tile-back', 'aria-hidden': 'true' }, h('span', { class: 'gem' })),
        h('span', { class: 'tile-face tile-front' }, svg(symbolSvg(id), 'tile-glyph'), h('span', { class: 'tile-check', 'aria-hidden': 'true' }, svg(checkSvg(), 'ico')))));
    grid.append(btn);
    return btn;
  });

  function render() {
    tiles.forEach((btn, i) => {
      const up = board.matched[i] || board.flipped.includes(i);
      const name = M.symbolName(board.tiles[i]);
      btn.classList.toggle('up', up);
      btn.classList.toggle('matched', board.matched[i]);
      btn.classList.toggle('hinted', hinted.includes(i));
      btn.setAttribute('aria-label', board.matched[i] ? `${name}, matched` : up ? `${name}, face up` : `Hidden tile ${i + 1} of ${board.tiles.length}${hinted.includes(i) ? ', hint: glowing' : ''}`);
      btn.setAttribute('aria-disabled', board.matched[i] ? 'true' : 'false');
    });
    movesEl.textContent = String(board.moves);
    pairsEl.textContent = `${M.matchedPairs(board)} / ${board.pairs}`;
    barFill.style.width = `${M.progressPercent(board)}%`;
    timerEl.textContent = fmt(elapsed);
  }

  function persist() {
    rc.save({ seed: board.seed, matched: board.matched, moves: board.moves, elapsed }, M.progressPercent(board));
  }

  function onFlip(i) {
    if (locked || over) return;
    hinted = [];
    const r = M.flip(board, i);
    if (r.event === 'ignored') return;
    board = r.board;
    rc.sfx(r.event === 'match' ? 'match' : 'flip');
    if (r.event === 'flip') status.textContent = `${M.symbolName(board.tiles[i])}. Pick a second tile.`;
    if (r.event === 'match') { status.textContent = `Matched: ${M.symbolName(board.tiles[i])}!`; }
    if (r.event === 'mismatch') {
      status.textContent = `${M.symbolName(board.tiles[board.flipped[0]])} and ${M.symbolName(board.tiles[board.flipped[1]])} do not match.`;
      locked = true;
      later(() => { rc.sfx('mismatch'); }, 120);
      later(() => { board = M.resolve(board); locked = false; render(); }, 950);
    }
    render();
    if (r.event === 'match' || r.event === 'mismatch') persist();
    if (M.isComplete(board)) {
      over = true; clearInterval(tick);
      status.textContent = 'Every pair is found!';
      later(() => rc.complete({ stars: M.starsFor(board, rc.hintsTotal()), moves: board.moves }), 700);
    }
  }

  function reset() {
    board = M.createBoard(newSeed());
    elapsed = 0; hinted = []; locked = false; over = false;
    rc.resetAttempt();
    status.textContent = 'Tiles shuffled. Begin again.';
    rc.save(null, 0);
    render();
  }

  rc.setHintProvider((level) => {
    const hint = M.getHint(board, level);
    hinted = hint.tiles;
    render();
    later(() => { hinted = []; render(); }, 4000);
    return hint.text;
  });

  tick = setInterval(() => { if (!over && rc.settings().timer) { elapsed += 1; timerEl.textContent = fmt(elapsed); } }, 1000);
  const settingsTimer = rc.settings().timer;

  container.append(
    h('div', { class: 'hud' },
      h('span', { class: 'chip' }, 'Moves ', movesEl),
      h('span', { class: 'chip' }, 'Pairs ', pairsEl),
      settingsTimer ? timerBox : null,
      h('button', { class: 'btn btn-small', type: 'button', text: 'Reset', 'aria-label': 'Reset: shuffle the tiles and start again', onClick: () => { rc.sfx('click'); reset(); } })),
    h('div', { class: 'bar wide', role: 'progressbar', 'aria-label': 'Pairs found', 'aria-valuemin': 0, 'aria-valuemax': 100 }, barFill),
    grid, status);
  render();
  if (M.matchedPairs(board) > 0) status.textContent = 'Welcome back. Your matched pairs were kept.';
  return { destroy() { clearInterval(tick); timers.forEach(clearTimeout); timers.clear(); } };
}
