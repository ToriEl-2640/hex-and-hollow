import { h, clear } from './dom.js';
import { confirmDialog } from './dialog.js';
import { mansionRestoration } from '../core/progress.js';
import { COSMETICS } from '../core/rooms.js';
import { createParticles } from './particles.js';
import { startTilt } from './tilt.js';

import * as title from './screens/title.js';
import * as map from './screens/map.js';
import * as room from './screens/room.js';
import * as journal from './screens/journal.js';
import * as ending from './screens/ending.js';

const SCREENS = { title, map, room, journal, ending };

/** Boots the game shell: router, shared services, particles, motion preference. */
export function startApp({ store, audio, root, install }) {
  let current = null;
  let toastTimer = null;
  const live = document.getElementById('live');
  const toasts = document.getElementById('toasts');
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener() {} };

  const motionReduced = () => {
    const pref = store.getState().settings.reducedMotion;
    return pref === null ? mq.matches : pref;
  };

  const ctx = {
    store, audio, install,
    motionReduced,
    announce(msg) { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30); },
    toast(msg) {
      const t = h('div', { class: 'toast', text: msg });
      toasts.append(t);
      clearTimeout(toastTimer);
      setTimeout(() => t.remove(), 3600);
    },
    confirm: confirmDialog,
    go(name, params = {}) { show(name, params); },
    applySettings,
  };

  const particleOpts = () => {
    const s = store.getState();
    const cos = COSMETICS.find((c) => c.id === s.cosmetics.active) || COSMETICS[0];
    return { enabled: s.settings.particles, reduced: motionReduced(), color: cos.color, intensity: mansionRestoration(s) / 100 };
  };
  const particles = createParticles(document.getElementById('particles'), particleOpts);
  const tilt = startTilt(motionReduced);

  function applySettings() {
    document.documentElement.dataset.motion = motionReduced() ? 'reduced' : 'full';
    const s = store.getState();
    const cos = COSMETICS.find((c) => c.id === s.cosmetics.active) || COSMETICS[0];
    document.documentElement.style.setProperty('--mote', cos.color === 'multi' ? '#B9A7F5' : cos.color);
    document.documentElement.style.setProperty('--glow-level', String(mansionRestoration(s) / 100));
    audio.refresh();
    particles.refresh();
    tilt.refresh();
  }

  function show(name, params) {
    if (current && current.destroy) current.destroy();
    document.querySelectorAll('.confetti-layer').forEach((n) => n.remove());
    const container = h('main', { class: `screen screen-${name}`, id: 'screen' });
    clear(root).append(container);
    const mod = SCREENS[name];
    current = mod.mount(container, ctx, params) || null;
    window.scrollTo(0, 0);
    const heading = container.querySelector('h1, h2');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
    applySettings();
  }

  mq.addEventListener && mq.addEventListener('change', applySettings);
  audio.unlockOnGesture();
  applySettings();
  show('title', {});
  return ctx;
}
