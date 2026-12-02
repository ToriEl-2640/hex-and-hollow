import { h, svg } from '../dom.js';
import { titleMansion } from '../art.js';
import { confetti } from '../confetti.js';
import { ACHIEVEMENTS, totalStars } from '../../core/progress.js';
import { ROOMS } from '../../core/rooms.js';

export function mount(container, ctx) {
  const s = ctx.store.getState();
  if (!s.rooms.heart.completed) { ctx.go('map'); return { destroy() {} }; }
  const bg = svg(titleMansion(), 'title-bg all-lit');
  container.append(
    bg,
    h('div', { class: 'title-content ending' },
      h('p', { class: 'eyebrow', text: 'The heart beats again' }),
      h('h1', { class: 'title-logo small', text: 'Keeper of Hollow House' }),
      h('p', { class: 'tagline', text: 'Every window glows. Every room remembers. You brought a forgotten house back to life.' }),
      h('dl', { class: 'ledger center' },
        h('dt', { text: 'Rooms restored' }), h('dd', { text: `${ROOMS.length} of ${ROOMS.length}` }),
        h('dt', { text: 'Stars' }), h('dd', { text: `${totalStars(s)} of ${ROOMS.length * 3}` }),
        h('dt', { text: 'Fragments' }), h('dd', { text: String(s.fragments.earned) }),
        h('dt', { text: 'Achievements' }), h('dd', { text: `${Object.keys(s.achievements).length} of ${ACHIEVEMENTS.length}` })),
      h('nav', { class: 'title-menu', 'aria-label': 'After the ending' },
        h('button', { class: 'btn btn-primary btn-lg', type: 'button', text: 'Walk the restored halls', onClick: () => ctx.go('map') }),
        h('button', { class: 'btn btn-lg', type: 'button', text: 'Journal', onClick: () => ctx.go('journal') }),
        h('button', { class: 'btn btn-lg', type: 'button', text: 'Title screen', onClick: () => ctx.go('title') }))));
  ctx.audio.sfx('restore');
  confetti(document.body, ctx.motionReduced(), 80);
  ctx.announce('Hollow House is fully restored. You are the Keeper of Hollow House.');
  return { destroy() {} };
}
