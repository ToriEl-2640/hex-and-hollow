import { h } from '../dom.js';
import * as C from '../../puzzles/clock.js';

const posOf = (hour, r = 40) => {
  const a = (hour % 12) * (Math.PI / 6);
  return { left: `${50 + Math.sin(a) * r}%`, top: `${50 - Math.cos(a) * r}%` };
};

export function mount(container, rc) {
  let game = C.createGame();
  if (rc.saved && Number.isInteger(rc.saved.round) && rc.saved.round >= 0 && rc.saved.round < C.ROUNDS.length) {
    game = { ...game, round: rc.saved.round, wrong: Math.max(0, rc.saved.wrong | 0) };
  }
  let seq = []; let over = false; let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  const roundTitle = h('h2', { class: 'puzzle-title' });
  const clueList = h('ol', { class: 'clues' });
  const dial = h('div', { class: 'dial', role: 'group', 'aria-label': 'Clock hours' });
  const slots = h('ol', { class: 'slots', 'aria-label': 'Chime order' });
  const feedback = h('p', { class: 'status', role: 'status', 'aria-live': 'polite' });
  const strike = h('button', { class: 'btn btn-primary', type: 'button', text: 'Strike the clock', onClick: onStrike });
  const hands = h('div', { class: 'dial-hands', 'aria-hidden': 'true' }, h('span', { class: 'dh dh-min' }), h('span', { class: 'dh dh-hr' }), h('span', { class: 'dh-pin' }));

  const buttons = [...Array(12)].map((_, i) => {
    const hour = i + 1;
    const b = h('button', { class: 'dial-btn', type: 'button', style: posOf(hour), onClick: () => toggle(hour) }, h('span', { class: 'hour', text: String(hour) }), h('span', { class: 'order', 'aria-hidden': 'true' }));
    dial.append(b);
    return b;
  });
  dial.append(hands);

  const round = () => C.ROUNDS[game.round];

  function renderRound() {
    const r = round();
    roundTitle.textContent = `Round ${game.round + 1} of ${C.ROUNDS.length}: ${r.title}`;
    clueList.replaceChildren(...r.clues.map((c) => h('li', { text: c.text })));
    seq = [];
    rc.clearHint();
    render();
  }

  function render() {
    const r = round();
    buttons.forEach((b, i) => {
      const hour = i + 1;
      const idx = seq.indexOf(hour);
      const allowed = r.pool.includes(hour);
      b.classList.toggle('chosen', idx >= 0);
      b.classList.toggle('muted-hour', !allowed);
      b.querySelector('.order').textContent = idx >= 0 ? String(idx + 1) : '';
      b.setAttribute('aria-disabled', allowed ? 'false' : 'true');
      b.setAttribute('aria-label', !allowed ? `${hour} o'clock, not used in this round` : idx >= 0 ? `${hour} o'clock, chime number ${idx + 1}. Press to remove.` : `${hour} o'clock, not chosen`);
    });
    slots.replaceChildren(...[...Array(r.length)].map((_, i) => h('li', { class: `slot ${seq[i] ? 'filled' : ''}`, 'aria-label': seq[i] ? `Chime ${i + 1}: ${seq[i]} o'clock` : `Chime ${i + 1}: empty` },
      h('span', { class: 'slot-n', 'aria-hidden': 'true', text: String(i + 1) }), h('span', { class: 'slot-v', text: seq[i] ? String(seq[i]) : '·' }))));
    strike.disabled = seq.length !== r.length || over;
  }

  function toggle(hour) {
    if (over) return;
    const r = round();
    if (!r.pool.includes(hour)) { rc.sfx('blocked'); feedback.textContent = `${hour} is not used in this round.`; return; }
    const idx = seq.indexOf(hour);
    if (idx >= 0) seq = seq.filter((x) => x !== hour);
    else if (seq.length < r.length) { seq = [...seq, hour]; rc.sfx('note', hour % 7); }
    else { feedback.textContent = 'All chime slots are full. Tap a chosen hour to remove it, or strike the clock.'; return; }
    feedback.textContent = '';
    render();
  }

  function onStrike() {
    const { game: next, result } = C.submit(game, seq);
    if (!result.roundComplete && !result.ok) {
      game = next;
      rc.sfx('error');
      dial.classList.remove('shake'); void dial.offsetWidth; dial.classList.add('shake');
      feedback.textContent = result.reason + (result.correctPlaces !== undefined && !result.reason.startsWith('Choose')
        ? ` ${result.correctPlaces} of ${round().length} chimes are in the right place. Adjust and try again.` : '');
      rc.save({ round: game.round, wrong: game.wrong }, C.progressPercent(game));
      return;
    }
    // correct
    rc.sfx('chime');
    dial.classList.add('running');
    game = next;
    if (result.won) {
      over = true;
      feedback.textContent = 'The clock chimes true. Its hands begin to move!';
      render();
      later(() => rc.complete({ stars: C.starsFor(game, rc.hintsTotal()), moves: game.attempts }), 1400);
    } else {
      feedback.textContent = 'Correct! The clock strikes the next round.';
      rc.save({ round: game.round, wrong: game.wrong }, C.progressPercent(game));
      later(() => { dial.classList.remove('running'); renderRound(); rc.resetAttempt(); rc.setHintProvider(provider); }, 1300);
    }
  }

  const provider = (level) => {
    const hint = C.getHint(game, level);
    if (hint.reveal > 0) {
      const r = round();
      seq = r.solution.slice(0, hint.reveal);
      render();
    }
    return hint.text;
  };
  rc.setHintProvider(provider);

  container.append(
    roundTitle,
    h('div', { class: 'clock-layout' },
      h('div', {}, h('h3', { text: 'Clues' }), clueList),
      h('div', { class: 'dial-wrap' }, dial)),
    h('h3', { class: 'sr-only', text: 'Your sequence' }), slots,
    h('div', { class: 'row center' },
      h('button', { class: 'btn', type: 'button', text: 'Clear', onClick: () => { seq = []; feedback.textContent = ''; rc.sfx('click'); render(); } }),
      strike),
    feedback);
  renderRound();
  return { destroy() { timers.forEach(clearTimeout); } };
}
