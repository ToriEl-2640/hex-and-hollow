import { h, svg, clear } from '../dom.js';
import { ROOMS, LORE, COSMETICS } from '../../core/rooms.js';
import { ACHIEVEMENTS, balance, totalStars, roomsRestored, mansionRestoration } from '../../core/progress.js';
import { starSvg } from '../art.js';

export function mount(container, ctx) {
  const { store } = ctx;
  const body = h('div', { class: 'journal-body' });

  function render() {
    const s = store.getState();
    clear(body);
    body.append(
      h('section', { class: 'panel', 'aria-labelledby': 'j-stats' },
        h('h2', { id: 'j-stats', text: 'Caretaker\'s Ledger' }),
        h('dl', { class: 'ledger' },
          ...[
            ['Fragments to spend', balance(s)], ['Fragments earned', s.fragments.earned], ['Stars', `${totalStars(s)} of ${ROOMS.length * 3}`],
            ['Rooms restored', `${roomsRestored(s)} of ${ROOMS.length}`], ['Mansion restored', `${mansionRestoration(s)}%`], ['Hints used', s.stats.hints],
          ].flatMap(([k, v]) => [h('dt', { text: k }), h('dd', { text: String(v) })]))),

      h('section', { class: 'panel', 'aria-labelledby': 'j-ach' },
        h('h2', { id: 'j-ach', text: 'Achievements' }),
        h('ul', { class: 'ach-list' }, ACHIEVEMENTS.map((a) => {
          const got = !!s.achievements[a.id];
          return h('li', { class: `ach-item ${got ? 'got' : ''}` },
            h('span', { class: `gem ${got ? '' : 'dim'}`, 'aria-hidden': 'true' }),
            h('span', {}, h('strong', { text: a.name }), h('small', { text: ` ${a.desc}` })),
            h('span', { class: 'badge', text: got ? 'Unlocked' : 'Locked' }));
        }))),

      h('section', { class: 'panel', 'aria-labelledby': 'j-story' },
        h('h2', { id: 'j-story', text: 'Story Fragments' }),
        h('p', { class: 'muted', text: 'Each restored room leaves a memory behind.' }),
        h('ul', { class: 'story-list' }, ROOMS.map((r) => s.rooms[r.id].completed
          ? h('li', {}, h('strong', { text: `${r.name}. ` }), r.story, ' ', h('span', { class: 'stars-inline', 'aria-label': `${s.rooms[r.id].stars} of 3 stars` }, [1, 2, 3].map((n) => svg(starSvg(n <= s.rooms[r.id].stars), 'star-wrap'))))
          : h('li', { class: 'muted' }, h('strong', { text: `${r.name}. ` }), 'Not yet restored.')))),

      h('section', { class: 'panel', 'aria-labelledby': 'j-lore' },
        h('h2', { id: 'j-lore', text: 'Optional Lore' }),
        h('p', { class: 'muted', text: `Spend fragments to read more about the house. You have ${balance(s)} to spend. Spending never blocks progress.` }),
        h('ul', { class: 'lore-list' }, LORE.map((l) => {
          const owned = s.lore.includes(l.id);
          return h('li', { class: 'lore-item' },
            h('strong', { text: l.title }),
            owned ? h('p', { text: l.text }) : h('p', { class: 'muted', text: 'Sealed.' }),
            owned ? null : h('button', { class: 'btn btn-small', type: 'button', disabled: balance(s) < l.cost, text: `Unseal for ${l.cost} fragments`,
              'aria-label': `Unseal ${l.title} for ${l.cost} fragments${balance(s) < l.cost ? '. Not enough fragments.' : ''}`,
              onClick: () => {
                const r = store.buyLore(l.id);
                if (r.ok) { ctx.audio.sfx('unlock'); ctx.announce(`${l.title} unsealed.`); r.unlocked.forEach((id) => ctx.toast(`Achievement: ${ACHIEVEMENTS.find((a) => a.id === id).name}`)); render(); }
              } }));
        }))),

      h('section', { class: 'panel', 'aria-labelledby': 'j-cos' },
        h('h2', { id: 'j-cos', text: 'Particle Themes' }),
        h('p', { class: 'muted', text: 'Change the color of the drifting magic.' }),
        h('ul', { class: 'cos-list' }, COSMETICS.map((c) => {
          const owned = s.cosmetics.owned.includes(c.id); const active = s.cosmetics.active === c.id;
          return h('li', { class: 'cos-item' },
            h('span', { class: 'swatch', style: { background: c.color === 'multi' ? 'linear-gradient(135deg, #FF9D91, #FFD978, #A8DDBB, #91CFF5, #B9A7F5)' : c.color }, 'aria-hidden': 'true' }),
            h('span', { class: 'cos-name', text: c.name }),
            owned
              ? h('button', { class: 'btn btn-small', type: 'button', disabled: active, 'aria-pressed': String(active), text: active ? 'Active' : 'Use', onClick: () => { store.setCosmetic(c.id); ctx.applySettings(); render(); } })
              : h('button', { class: 'btn btn-small', type: 'button', disabled: balance(s) < c.cost, text: `Buy for ${c.cost}`, 'aria-label': `Buy ${c.name} for ${c.cost} fragments`,
                onClick: () => { const r = store.buyCosmetic(c.id); if (r.ok) { ctx.audio.sfx('star'); ctx.applySettings(); render(); } } }));
        }))));
  }

  container.append(
    h('header', { class: 'room-head' },
      h('button', { class: 'btn', type: 'button', text: 'Mansion', onClick: () => { ctx.audio.sfx('click'); ctx.go('map'); } }),
      h('div', { class: 'room-titles' }, h('h1', { text: 'Journal' }), h('p', { class: 'muted', text: 'Your restoration so far' }))),
    body);
  render();
  return { destroy() {} };
}
