import { h, svg } from '../dom.js';
import { ingredientSvg, chevronSvg, closeSvg } from '../art.js';
import * as P from '../../puzzles/potion.js';

const FB = { exact: { icon: 'Right', text: 'right place' }, present: { icon: 'Move', text: 'in the recipe, wrong place' }, absent: { icon: 'Out', text: 'not in the recipe' } };

export function mount(container, rc) {
  const recipes = (rc.config && rc.config.recipes) || P.RECIPES;
  let game = P.createGame(recipes);
  let queue = []; let fb = []; let over = false; let hintId = null;
  const timers = [];

  const title = h('h2', { class: 'puzzle-title' });
  const clues = h('ol', { class: 'clues' });
  const shelf = h('div', { class: 'ingredients', role: 'group', 'aria-label': 'Ingredients' });
  const cauldron = h('ol', { class: 'cauldron', 'aria-label': 'Cauldron order' });
  const status = h('p', { class: 'status', role: 'status', 'aria-live': 'polite' });
  const brewBtn = h('button', { class: 'btn btn-primary', type: 'button', text: 'Brew', onClick: brew });
  const recipe = () => game.recipes[game.round];

  const shelfBtns = P.INGREDIENTS.map((ing) => {
    const b = h('button', { class: 'ingredient', type: 'button', onClick: () => add(ing.id) }, svg(ingredientSvg(ing.id), 'ing-art'), h('span', { class: 'ing-name', text: ing.name }));
    shelf.append(b);
    return b;
  });

  function renderAll() {
    const r = recipe();
    title.textContent = `${r.name} · Recipe ${game.round + 1} of ${game.recipes.length}`;
    clues.replaceChildren(...r.clues.map((c) => h('li', { text: c.text })));
    render();
  }

  function render() {
    const r = recipe();
    shelfBtns.forEach((b, i) => {
      const id = P.INGREDIENTS[i].id; const inQ = queue.includes(id);
      b.classList.toggle('used', inQ); b.classList.toggle('hinted', hintId === id);
      const full = queue.length >= r.length && !inQ;
      b.setAttribute('aria-disabled', inQ || full ? 'true' : 'false');
      b.setAttribute('aria-label', `${P.INGREDIENTS[i].name}${inQ ? ', in the cauldron' : full ? ', cauldron full' : ', add to cauldron'}`);
    });
    cauldron.replaceChildren(...[...Array(r.length)].map((_, i) => {
      const id = queue[i];
      if (!id) return h('li', { class: 'cslot empty', 'aria-label': `Step ${i + 1}: empty` }, h('span', { class: 'cnum', text: String(i + 1) }), h('span', { class: 'cname muted', text: 'empty' }));
      const f = fb[i];
      return h('li', { class: `cslot filled ${f || ''}`, 'aria-label': `Step ${i + 1}: ${P.ingredientName(id)}${f ? `, ${FB[f].text}` : ''}` },
        h('span', { class: 'cnum', text: String(i + 1) }), svg(ingredientSvg(id), 'ing-art sm'), h('span', { class: 'cname', text: P.ingredientName(id) }),
        f ? h('span', { class: 'fb' }, h('b', { class: `fbtag ${f}`, text: FB[f].icon }), ' ', h('small', { text: FB[f].text })) : null,
        h('span', { class: 'cbtns' },
          h('button', { class: 'btn btn-icon', type: 'button', 'aria-label': `Move ${P.ingredientName(id)} earlier`, disabled: i === 0, onClick: () => shift(i, -1) }, svg(chevronSvg('up'), 'ico')),
          h('button', { class: 'btn btn-icon', type: 'button', 'aria-label': `Move ${P.ingredientName(id)} later`, disabled: i === queue.length - 1, onClick: () => shift(i, 1) }, svg(chevronSvg('down'), 'ico')),
          h('button', { class: 'btn btn-icon', type: 'button', 'aria-label': `Remove ${P.ingredientName(id)}`, onClick: () => drop(i) }, svg(closeSvg(), 'ico'))));
    }));
    brewBtn.disabled = queue.length !== r.length || over;
  }

  function add(id) {
    if (over) return;
    const next = P.addIngredient(queue, id, recipe().length);
    if (next === queue) { rc.sfx('blocked'); status.textContent = queue.includes(id) ? 'That ingredient is already in the cauldron.' : 'The cauldron is full. Remove one first.'; return; }
    queue = next; fb = []; hintId = null; rc.sfx('bubble'); status.textContent = `Added ${P.ingredientName(id)}.`; render();
  }
  function drop(i) { queue = P.removeAt(queue, i); fb = []; rc.sfx('click'); status.textContent = 'Removed.'; render(); }
  function shift(i, d) { queue = P.move(queue, i, d); fb = []; rc.sfx('click'); status.textContent = `Moved to step ${i + d + 1}.`; render(); }

  function brew() {
    const { game: next, result } = P.brew(game, queue);
    if (!result.ok) {
      game = next; fb = result.feedback; rc.sfx('error');
      const exact = fb.filter((x) => x === 'exact').length;
      status.textContent = `${result.reason} ${exact} of ${queue.length} are in the right place.`;
      render(); return;
    }
    rc.sfx('success');
    game = next; fb = result.feedback; render();
    cauldron.classList.add('glow');
    if (result.won) {
      over = true; status.textContent = 'The potion glows with a steady light!'; render();
      timers.push(setTimeout(() => rc.complete({ stars: P.starsFor(game, rc.hintsTotal()), moves: game.wrong }), 1300));
    } else {
      status.textContent = 'Perfect! The next recipe page turns.';
      timers.push(setTimeout(() => { cauldron.classList.remove('glow'); queue = []; fb = []; rc.resetAttempt(); rc.clearHint(); renderAll(); }, 1400));
    }
  }

  rc.setHintProvider((level) => {
    const hint = P.getHint(game, level);
    if (level >= 2) { hintId = recipe().solution[0]; render(); }
    return hint.text;
  });

  container.append(title,
    h('div', { class: 'potion-layout' },
      h('div', {}, h('h3', { text: 'Recipe clues' }), clues),
      h('div', {}, h('h3', { text: 'Ingredients' }), shelf)),
    h('h3', { text: 'Cauldron (in order)' }), cauldron,
    h('div', { class: 'row center' }, h('button', { class: 'btn', type: 'button', text: 'Empty cauldron', onClick: () => { queue = []; fb = []; rc.sfx('click'); render(); } }), brewBtn),
    status);
  renderAll();
  return { destroy() { timers.forEach(clearTimeout); } };
}
