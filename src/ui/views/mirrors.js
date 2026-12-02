import { h, svg } from '../dom.js';
import { wallSvg, crystalSvg, lampSvg, chevronSvg } from '../art.js';
import * as M from '../../puzzles/mirrors.js';

const DIR_VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const NS = 'http://www.w3.org/2000/svg';

export function mount(container, rc) {
  const defs = (rc.config && rc.config.boards) || M.BOARDS;
  const saved = !(rc.config && rc.config.boards) ? rc.saved : null;
  const mins = defs.map((d) => M.findSolution(M.createGame(d)).length);
  let idx = saved && Number.isInteger(saved.board) && saved.board >= 0 && saved.board < defs.length ? saved.board : 0;
  let total = saved ? Math.max(0, saved.total | 0) : 0;
  let game; let hintCells = []; let over = false; let solvedShown = false;
  const timers = [];

  const gridEl = h('div', { class: 'mirror-grid', role: 'group' });
  const beamEl = document.createElementNS(NS, 'svg');
  beamEl.setAttribute('class', 'beam-layer'); beamEl.setAttribute('aria-hidden', 'true');
  const board = h('div', { class: 'mirror-board' }, gridEl, beamEl);
  const status = h('p', { class: 'status', role: 'status', 'aria-live': 'polite' });
  const movesEl = h('strong', { text: '0' });
  const title = h('h2', { class: 'puzzle-title' });
  const pips = h('ol', { class: 'pips', 'aria-label': 'Boards' });

  function load(i, restoreMirrors) {
    game = M.createGame(defs[i]);
    if (restoreMirrors && saved && saved.mirrors) {
      const keys = Object.keys(game.mirrors);
      const ok = keys.every((k) => saved.mirrors[k] === '/' || saved.mirrors[k] === '\\');
      if (ok) game = { ...game, mirrors: Object.fromEntries(keys.map((k) => [k, saved.mirrors[k]])) };
    }
    hintCells = []; solvedShown = false;
    build();
  }

  function build() {
    title.textContent = `${game.title} · Board ${idx + 1} of ${defs.length}`;
    gridEl.style.setProperty('--cols', String(game.w));
    gridEl.setAttribute('aria-label', `Mirror board, ${game.w} columns by ${game.h} rows`);
    gridEl.replaceChildren();
    for (let y = 0; y < game.h; y++) for (let x = 0; x < game.w; x++) {
      const key = `${x},${y}`;
      const pos = `column ${x + 1}, row ${y + 1}`;
      let el;
      if (game.mirrors[key]) {
        el = h('button', { class: 'cell mirror', type: 'button', 'data-k': key, onClick: () => turn(x, y) });
      } else if (game.walls.includes(key)) {
        el = h('div', { class: 'cell wall', role: 'img', 'aria-label': `Stone wall, ${pos}` }, svg(wallSvg(), 'cell-art'));
      } else if (x === game.target.x && y === game.target.y) {
        el = h('div', { class: 'cell target', 'data-k': key, role: 'img' }, svg(crystalSvg(), 'cell-art'));
      } else if (x === game.source.x && y === game.source.y) {
        el = h('div', { class: 'cell source', role: 'img', 'aria-label': `Light source, shining ${game.source.dir}, ${pos}` }, svg(lampSvg(), 'cell-art'), h('span', { class: 'cell-tag', 'aria-hidden': 'true' }, svg(chevronSvg(game.source.dir), 'ico')));
      } else el = h('div', { class: 'cell empty', 'aria-hidden': 'true' });
      gridEl.append(el);
    }
    update();
  }

  function update() {
    const t = M.traceBeam(game);
    movesEl.textContent = String(total + game.moves);
    for (const el of gridEl.querySelectorAll('.cell')) {
      const k = el.getAttribute('data-k');
      if (!k) continue;
      const [x, y] = k.split(',').map(Number);
      const pos = `column ${x + 1}, row ${y + 1}`;
      if (el.classList.contains('mirror')) {
        const m = game.mirrors[k];
        el.replaceChildren(svg(`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${m === '/' ? 'M8 32L32 8' : 'M8 8L32 32'}" class="mirror-line"/><circle cx="${m === '/' ? 8 : 8}" cy="${m === '/' ? 32 : 8}" r="2.6" class="mirror-dot"/></svg>`, 'cell-art'));
        el.classList.toggle('hinted', hintCells.includes(k));
        el.setAttribute('aria-label', `Mirror, ${pos}, leaning ${m === '/' ? 'right, like a slash' : 'left, like a backslash'}${hintCells.includes(k) ? ', hint: needs turning' : ''}. Press to rotate.`);
      }
      if (el.classList.contains('target')) {
        el.classList.toggle('lit', t.hit);
        el.setAttribute('aria-label', `Target crystal, ${pos}, ${t.hit ? 'lit' : 'dark'}`);
      }
    }
    drawBeam(t);
    pips.replaceChildren(...defs.map((_, i) => h('li', { class: `pip ${i < idx ? 'done' : i === idx ? 'now' : ''}`, 'aria-label': `Board ${i + 1}, ${i < idx ? 'done' : i === idx ? 'current' : 'upcoming'}`, text: String(i + 1) })));
  }

  function drawBeam(t) {
    const W = game.w * 100; const H = game.h * 100;
    beamEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const c = (x, y) => [x * 100 + 50, y * 100 + 50];
    const pts = [c(game.source.x, game.source.y), ...t.path.map((p) => c(p.x, p.y))];
    if (t.end !== 'target' && t.end !== 'loop') {
      const [lx, ly] = pts[pts.length - 1]; const v = DIR_VEC[t.endDir] || [0, 0];
      pts.push([lx + v[0] * 50, ly + v[1] * 50]);
    }
    beamEl.replaceChildren();
    const line = document.createElementNS(NS, 'polyline');
    line.setAttribute('points', pts.map((p) => p.join(',')).join(' '));
    line.setAttribute('class', `beam-line ${t.hit ? 'hit' : ''}`);
    beamEl.append(line);
  }

  function turn(x, y) {
    if (over || solvedShown) return;
    game = M.rotateMirror(game, x, y);
    hintCells = [];
    rc.sfx('rotate');
    update();
    persist();
    const t = M.traceBeam(game);
    if (t.hit) onSolved();
    else status.textContent = t.end === 'loop' ? 'The light is going in circles.' : t.end === 'wall' ? 'The beam is stopped by a wall.' : 'The beam leaves the chamber.';
  }

  function persist() {
    if (rc.config && rc.config.boards) return;
    rc.save({ board: idx, total, mirrors: game.mirrors }, ((idx + (0)) / defs.length) * 100);
  }

  function onSolved() {
    solvedShown = true;
    rc.sfx('beam');
    status.textContent = 'The crystal blazes with light!';
    total += game.moves;
    const last = idx === defs.length - 1;
    if (last) {
      over = true;
      const min = mins.reduce((a, b) => a + b, 0);
      timers.push(setTimeout(() => rc.complete({ stars: M.starsFor(total, min, rc.hintsTotal()), moves: total }), 1200));
    } else {
      timers.push(setTimeout(() => { idx += 1; rc.save({ board: idx, total, mirrors: null }, (idx / defs.length) * 100); rc.resetAttempt(); rc.clearHint(); status.textContent = 'Next board. The mirrors are crooked again.'; load(idx, false); }, 1500));
    }
  }

  rc.setHintProvider((level) => {
    const hint = M.getHint(game, level);
    hintCells = hint.cells; update();
    return hint.text;
  });

  container.append(title,
    h('div', { class: 'hud' }, pips, h('span', { class: 'chip' }, 'Turns ', movesEl),
      h('button', { class: 'btn btn-small', type: 'button', text: 'Reset board', onClick: () => { total -= 0; rc.sfx('click'); load(idx, false); status.textContent = 'Board reset.'; } })),
    board,
    h('p', { class: 'legend muted small', text: 'Lamp: light source. Crystal: target. Stone block: wall. Diagonal bars are mirrors: press one to rotate it.' }),
    status);
  load(idx, true);
  return { destroy() { timers.forEach(clearTimeout); over = true; } };
}
