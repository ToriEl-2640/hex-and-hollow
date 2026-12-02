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

const store = createStore(safeStorage());
const audio = createAudio(() => store.getState().settings);
startApp({ store, audio, root: document.getElementById('app') });
