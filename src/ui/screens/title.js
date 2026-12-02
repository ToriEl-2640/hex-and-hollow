import { h, svg } from '../dom.js';
import { openDialog } from '../dialog.js';
import { titleMansion } from '../art.js';
import { hasProgress } from '../../core/progress.js';
import { openHowTo } from './howto.js';
import { openSettings } from './settings.js';

const STORY = [
  'Long ago, Hollow House was alive. Its rooms held secrets, its objects hummed with wonder, and its heart kept the magic flowing.',
  'Then the magic faded. The rooms fell silent. The enchanted things stopped working, and the house was forgotten.',
  'Years later, you arrive with an unusual gift: you can awaken forgotten magic. Every room holds one puzzle. Every solved puzzle returns a fragment of the house\'s lost power.',
];

function showIntro(ctx) {
  const dlg = openDialog({
    title: 'A Forgotten House',
    dismissible: false,
    body: STORY.map((t) => h('p', { class: 'story', text: t })),
    actions: [h('button', { class: 'btn btn-primary', type: 'button', text: 'Step inside', onClick: () => { dlg.close(); ctx.audio.sfx('unlock'); ctx.go('map'); } })],
  });
}

export function mount(container, ctx) {
  const { store } = ctx;
  const state = store.getState();
  const can = hasProgress(state);

  const begin = async () => {
    ctx.audio.sfx('click');
    if (can) {
      const yes = await ctx.confirm({
        title: 'Begin a new journey?', danger: true, confirmText: 'Erase and begin', cancelText: 'Keep my save',
        message: 'You have saved progress. Beginning anew erases it. To keep playing, choose Continue instead.',
      });
      if (!yes) return;
      store.reset();
      ctx.applySettings();
    }
    store.begin();
    showIntro(ctx);
  };

  const notes = [];
  if (store.loadStatus === 'corrupt') notes.push('Your saved game could not be read, so a fresh one was started.');
  if (!store.isPersisting()) notes.push('This browser blocks saving. You can still play, but progress will not be kept after closing the page.');

  const installBtn = h('button', { class: 'btn btn-mint btn-lg', type: 'button', text: 'Install app', hidden: true,
    'aria-label': 'Install Hex and Hollow as an app on this device',
    onClick: async () => { ctx.audio.sfx('click'); const ok = await ctx.install.prompt(); if (ok) ctx.toast('Hex & Hollow is installed. Find it on your home screen.'); } });
  const syncInstall = () => { installBtn.hidden = !(ctx.install && ctx.install.available()); };
  const stopInstall = ctx.install ? ctx.install.onChange(syncInstall) : null;
  syncInstall();

  container.append(
    svg(titleMansion(), 'title-bg'),
    h('div', { class: 'title-content' },
      h('h1', { class: 'title-logo' }, h('span', { class: 't-hex', text: 'HEX' }), h('span', { class: 't-amp', 'aria-hidden': 'true', text: '&' }), h('span', { class: 't-hollow', text: 'HOLLOW' })),
      h('p', { class: 'tagline', text: 'A forgotten house. Lost magic. Puzzles waiting to be awakened.' }),
      h('nav', { class: 'title-menu', 'aria-label': 'Main menu' },
        h('button', { class: 'btn btn-primary btn-lg', type: 'button', onClick: begin, text: 'Begin Your Journey' }),
        h('button', {
          class: 'btn btn-teal btn-lg', type: 'button', disabled: !can, text: 'Continue',
          'aria-describedby': can ? null : 'continue-note',
          onClick: () => { ctx.audio.sfx('click'); ctx.go('map'); },
        }),
        h('button', { class: 'btn btn-sky btn-lg', type: 'button', text: 'How to Play', onClick: () => { ctx.audio.sfx('click'); openHowTo(); } }),
        h('button', { class: 'btn btn-lav btn-lg', type: 'button', text: 'Settings', onClick: () => { ctx.audio.sfx('click'); openSettings(ctx); } }),
        installBtn),
      can ? null : h('p', { id: 'continue-note', class: 'muted small', text: 'Continue unlocks once you have saved progress.' }),
      notes.map((n) => h('p', { class: 'notice', role: 'note', text: n }))));
  return { destroy() { if (stopInstall) stopInstall(); } };
}
