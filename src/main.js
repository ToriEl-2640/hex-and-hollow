import { createStore } from './core/store.js';
import { createAudio } from './ui/audio.js';
import { startApp } from './ui/app.js';

function safeStorage() {
  try {
    const s = window.localStorage;
    const k = '__hh_probe__';
    s.setItem(k, '1');
    s.removeItem(k);
    return s;
  } catch {
    return null;
  }
}

/** Install prompt handling (Chrome/Edge/Android). The title screen shows an Install button when available. */
const install = {
  event: null,
  listeners: new Set(),
  available() { return !!this.event && !window.matchMedia('(display-mode: standalone)').matches; },
  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); },
  async prompt() {
    if (!this.event) return false;
    const e = this.event;
    this.event = null;
    e.prompt();
    const choice = await e.userChoice;
    this.listeners.forEach((fn) => fn());
    return choice.outcome === 'accepted';
  },
};
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); install.event = e; install.listeners.forEach((fn) => fn()); });
window.addEventListener('appinstalled', () => { install.event = null; install.listeners.forEach((fn) => fn()); });

const store = createStore(safeStorage());
const audio = createAudio(() => store.getState().settings);
startApp({ store, audio, install, root: document.getElementById('app') });

// Offline support. Skipped inside the native Android shell, which already bundles the files.
const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
if ('serviceWorker' in navigator && !native && /^https?:$/.test(window.location.protocol)) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}
