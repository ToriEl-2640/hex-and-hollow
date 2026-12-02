import { h, svg } from '../dom.js';
import { roomScene, mapRoof, padlockSvg, starSvg, roomIconSvg } from '../art.js';
import { ROOMS, HEART_FRAGMENT_REQUIREMENT } from '../../core/rooms.js';
import { ACHIEVEMENTS, roomLockStatus, roomRestoration, mansionRestoration, totalStars, roomsRestored } from '../../core/progress.js';
import { openSettings } from './settings.js';
import { openHowTo } from './howto.js';

const stat = (label, value, extra) => h('div', { class: 'stat' }, h('span', { class: 'stat-value', text: String(value) }), h('span', { class: 'stat-label', text: label }), extra);

export function mount(container, ctx, params = {}) {
  const { store } = ctx;
  let s = store.getState();
  const pct = mansionRestoration(s);
  const nextId = ROOMS.find((r) => roomLockStatus(s, r.id).unlocked && !s.rooms[r.id].completed)?.id || null;
  const allDone = roomsRestored(s) === ROOMS.length;

  const cards = ROOMS.map((room, i) => {
    const lock = roomLockStatus(s, room.id);
    const rs = s.rooms[room.id];
    const rest = roomRestoration(s, room.id);
    const restored = rs.completed;
    const status = !lock.unlocked ? 'locked' : restored ? 'restored' : rest > 0 ? 'progress' : 'ready';
    const label = {
      locked: `Locked. ${lock.reason}`,
      restored: `Restored, ${rs.stars} of 3 stars`,
      progress: `In progress, ${rest} percent restored`,
      ready: nextId === room.id ? 'Ready. Next to restore' : 'Ready to enter',
    }[status];
    const text = {
      locked: lock.reason,
      restored: 'Restored',
      progress: `In progress · ${rest}%`,
      ready: nextId === room.id ? 'Next: enter the room' : 'Unrestored',
    }[status];

    const btn = h('button', {
      class: `room-card room-${room.id} ${status} ${nextId === room.id ? 'next' : ''} ${params.unlocked === room.id ? 'just-unlocked' : ''}`,
      type: 'button',
      'aria-disabled': status === 'locked' ? 'true' : null,
      'aria-label': `${i + 1}. ${room.name}. ${room.puzzle}. ${label}`,
      onClick: () => {
        if (status === 'locked') { ctx.audio.sfx('error'); ctx.toast(`${room.name}: ${lock.reason}.`); ctx.announce(`${room.name} is locked. ${lock.reason}.`); return; }
        ctx.audio.sfx('click');
        ctx.go('room', { roomId: room.id });
      },
    },
    h('span', { class: 'room-num', 'aria-hidden': 'true', text: String(i + 1) }),
    h('div', { class: `scene-wrap ${restored ? 'restored' : ''}` }, svg(roomScene(room.id), 'scene-holder')),
    status === 'locked' ? h('div', { class: 'lock-veil', 'aria-hidden': 'true' }, svg(padlockSvg(), 'lock-ico')) : null,
    h('div', { class: 'room-info' },
      h('span', { class: 'room-title-row' }, svg(roomIconSvg(room.id), 'room-ico'), h('span', { class: 'room-name', text: room.name })),
      h('span', { class: 'room-status', text }),
      h('span', { class: 'bar', 'aria-hidden': 'true' }, h('span', { class: 'bar-fill', style: { width: `${rest}%` } })),
      restored ? h('span', { class: 'room-stars', 'aria-hidden': 'true' }, [1, 2, 3].map((n) => svg(starSvg(n <= rs.stars), 'star-wrap'))) : h('span', { class: 'room-pct', 'aria-hidden': 'true', text: `${rest}%` })));
    return btn;
  });

  const heartHint = !s.rooms.garden.completed ? null : s.fragments.earned < HEART_FRAGMENT_REQUIREMENT
    ? h('p', { class: 'notice', text: `The Heart needs ${HEART_FRAGMENT_REQUIREMENT} fragments. You have ${s.fragments.earned}. Replay rooms for better stars to earn more.` }) : null;

  container.style.setProperty('--glow', String(pct / 100));
  container.append(
    h('header', { class: 'map-head' },
      h('h1', { class: 'map-title', text: 'Hollow House' }),
      h('div', { class: 'meter-wrap' },
        h('div', { class: 'meter-label' }, h('span', { text: 'Mansion magic' }), h('strong', { text: `${pct}%` })),
        h('div', { class: 'meter', role: 'meter', 'aria-label': 'Mansion restoration', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct, 'aria-valuetext': `${pct} percent restored` },
          h('div', { class: 'meter-fill', style: { width: `${pct}%` } })))),
    h('section', { class: 'stats', 'aria-label': 'Progress summary' },
      stat('Fragments', s.fragments.earned),
      stat('Stars', `${totalStars(s)}/${ROOMS.length * 3}`),
      stat('Rooms restored', `${roomsRestored(s)}/${ROOMS.length}`),
      stat('Achievements', `${Object.keys(s.achievements).length}/${ACHIEVEMENTS.length}`)),
    svg(mapRoof(pct / 100), 'roof-wrap'),
    h('div', { class: 'facade-stage' }, h('section', { class: 'mansion-grid', 'aria-label': 'Rooms of Hollow House' }, cards)),
    heartHint || '',
    allDone ? h('div', { class: 'row center' }, h('button', { class: 'btn btn-primary', type: 'button', text: 'Revisit the restoration', onClick: () => ctx.go('ending') })) : '',
    h('nav', { class: 'map-nav', 'aria-label': 'Game menu' },
      h('button', { class: 'btn', type: 'button', text: 'Journal', onClick: () => { ctx.audio.sfx('click'); ctx.go('journal'); } }),
      h('button', { class: 'btn', type: 'button', text: 'How to Play', onClick: () => { ctx.audio.sfx('click'); openHowTo(); } }),
      h('button', { class: 'btn', type: 'button', text: 'Settings', onClick: () => { ctx.audio.sfx('click'); openSettings(ctx); } }),
      h('button', { class: 'btn', type: 'button', text: 'Title', onClick: () => { ctx.audio.sfx('click'); ctx.go('title'); } })));

  if (params.unlocked) {
    const r = ROOMS.find((x) => x.id === params.unlocked);
    ctx.announce(`${r.name} unlocked.`);
  }
  return { destroy() {} };
}
