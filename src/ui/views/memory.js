import { h, svg } from '../dom.js';
import { bookSvg } from '../art.js';
import * as Mem from '../../puzzles/memory.js';
import { newSeed } from '../../core/rng.js';

export function mount(container, rc) {
  const cfg = rc.config || {};
  const rounds = cfg.rounds || Mem.LIBRARY_ROUNDS;
  const retries = cfg.retries || Mem.MAX_RETRIES;
  let game = Mem.createGame({ seed: newSeed(), rounds, retries });
  if (!cfg.rounds && rc.saved && Number.isInteger(rc.saved.round) && rc.saved.round > 0 && rc.saved.round < rounds.length) {
    const seed = game.seed;
    const round = rc.saved.round;
    game = { ...game, round, sequence: Mem.makeSequence(seed + round * 101, rounds[round]), mistakes: Math.max(0, rc.saved.mistakes | 0) };
    game.attemptSeed = seed;
  }
  let token = 0; let lit = -1; let hintLit = false; let over = false;
  const timers = new Set();
  const wait = (ms) => new Promise((res) => { const id = setTimeout(() => { timers.delete(id); res(); }, ms); timers.add(id); });

  const pips = h('ol', { class: 'pips', 'aria-label': 'Rounds' });
  const prompt = h('p', { class: 'status big', role: 'status', 'aria-live': 'polite' });
  const retriesEl = h('strong', { text: '' });
  const inputEl = h('strong', { text: '' });
  const shelf = h('div', { class: 'shelf', role: 'group', 'aria-label': 'Magic books' });
  const watchBtn = h('button', { class: 'btn btn-small', type: 'button', text: 'Watch again', onClick: () => { if (game.phase === 'input') play(Mem.replay(game)); } });

  const books = Mem.BOOKS.map((b, i) => {
    const btn = h('button', { class: `book book-${b.id}`, type: 'button', onClick: () => onPress(i) }, svg(bookSvg(b.id), 'book-art'), h('span', { class: 'book-name', text: b.name }));
    shelf.append(btn);
    return btn;
  });

  function render() {
    books.forEach((b, i) => {
      b.classList.toggle('lit', lit === i);
      b.setAttribute('aria-label', `${Mem.BOOKS[i].name}${lit === i ? ', glowing' : ''}`);
      b.setAttribute('aria-disabled', game.phase === 'input' ? 'false' : 'true');
    });
    pips.replaceChildren(...game.rounds.map((len, i) => h('li', { class: `pip ${i < game.round || game.phase === 'won' ? 'done' : i === game.round ? 'now' : ''}`, 'aria-label': `Round ${i + 1}, ${len} books, ${i < game.round || game.phase === 'won' ? 'done' : i === game.round ? 'current' : 'upcoming'}`, text: `${i + 1}` })));
    retriesEl.textContent = String(game.retries);
    inputEl.textContent = `${game.input.length} / ${game.sequence.length}`;
    watchBtn.disabled = game.phase !== 'input';
  }

  async function play(g, seqLimit) {
    const my = ++token;
    game = { ...g, phase: 'show', input: [] };
    const seq = game.sequence.slice(0, seqLimit || game.sequence.length);
    prompt.textContent = 'Watch the books glow…';
    render();
    await wait(650);
    for (const s of seq) {
      if (my !== token) return;
      lit = s; rc.sfx('note', s); render();
      await wait(rc.motionReduced() ? 800 : 620);
      lit = -1; render();
      await wait(240);
    }
    if (my !== token) return;
    if (seqLimit && seqLimit < game.sequence.length) { game = Mem.startInput(game); }
    else game = Mem.startInput(game);
    prompt.textContent = 'Your turn. Repeat the pattern.';
    render();
  }

  function onPress(i) {
    if (over) return;
    const r = Mem.press(game, i);
    if (r.event === 'ignored') return;
    game = r.game;
    lit = i; rc.sfx('note', i); render();
    setTimeout(() => { lit = -1; render(); }, 220);
    if (r.event === 'correct') prompt.textContent = `Good. ${game.sequence.length - game.input.length} to go.`;
    if (r.event === 'wrong') {
      rc.sfx('error');
      prompt.textContent = `Not that one. The books will show the pattern again. ${game.retries} ${game.retries === 1 ? 'retry' : 'retries'} left.`;
      setTimeout(() => play(game), 1200);
    }
    if (r.event === 'restart') {
      rc.sfx('error'); rc.resetAttempt();
      prompt.textContent = 'The books scatter and settle. A fresh pattern begins from round 1.';
      setTimeout(() => play(game), 1500);
    }
    if (r.event === 'round') {
      rc.sfx('match');
      prompt.textContent = `Round complete! Round ${game.round + 1} has ${game.sequence.length} books.`;
      if (!cfg.rounds) rc.save({ round: game.round, mistakes: game.mistakes }, Mem.progressPercent(game));
      setTimeout(() => play(game), 1500);
    }
    if (r.event === 'won') {
      over = true;
      prompt.textContent = 'Every book returns to its shelf!';
      render();
      setTimeout(() => rc.complete({ stars: Mem.starsFor(game, rc.hintsTotal()), moves: game.mistakes }), 1100);
    }
  }

  rc.setHintProvider((level) => {
    const hint = Mem.getHint(game, level);
    if (game.phase === 'input') {
      if (hint.replay) play(Mem.replay(game));
      else if (hint.reveal) play(Mem.replay(game), hint.reveal);
    }
    return hint.text;
  });

  container.append(
    h('div', { class: 'hud' }, pips, h('span', { class: 'chip' }, 'Retries ', retriesEl), h('span', { class: 'chip' }, 'Input ', inputEl), watchBtn),
    shelf, prompt);
  render();
  play(game);
  return { destroy() { token += 1; over = true; timers.forEach(clearTimeout); } };
}
