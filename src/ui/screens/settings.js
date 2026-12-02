import { h } from '../dom.js';
import { openDialog } from '../dialog.js';

function slider(label, id, value, onInput) {
  const out = h('output', { for: id, text: `${Math.round(value * 100)}%` });
  const input = h('input', { type: 'range', id, min: 0, max: 100, step: 5, value: Math.round(value * 100), 'aria-valuetext': `${Math.round(value * 100)} percent` });
  input.addEventListener('input', () => {
    const v = Number(input.value) / 100;
    out.textContent = `${input.value}%`;
    input.setAttribute('aria-valuetext', `${input.value} percent`);
    onInput(v);
  });
  return h('div', { class: 'field' }, h('label', { for: id, text: label }), input, out);
}

function toggle(label, hint, on, onChange) {
  const btn = h('button', { class: 'btn toggle', type: 'button', role: 'switch', 'aria-checked': String(on) });
  const render = (v) => { btn.setAttribute('aria-checked', String(v)); btn.textContent = v ? 'On' : 'Off'; };
  render(on);
  btn.addEventListener('click', () => { on = !on; render(on); onChange(on); });
  return h('div', { class: 'field' }, h('span', { class: 'field-label' }, label, hint ? h('small', { text: hint }) : null), btn);
}

export function openSettings(ctx) {
  const { store, audio } = ctx;
  const s = store.getState().settings;
  const update = (patch) => { store.updateSettings(patch); ctx.applySettings(); };

  const motion = h('select', { id: 'motion', 'aria-label': 'Reduce motion' },
    h('option', { value: 'auto', text: 'Follow device setting' }),
    h('option', { value: 'on', text: 'Reduce motion' }),
    h('option', { value: 'off', text: 'Full motion' }));
  motion.value = s.reducedMotion === null ? 'auto' : s.reducedMotion ? 'on' : 'off';
  motion.addEventListener('change', () => update({ reducedMotion: motion.value === 'auto' ? null : motion.value === 'on' }));

  const saveNote = h('p', { class: 'muted', role: 'status', text: store.isPersisting() ? 'Progress saves automatically on this device.' : 'Saving is unavailable in this browser. Progress lasts until you close the page.' });

  const dlg = openDialog({
    title: 'Settings',
    body: [
      slider('Music volume', 'set-music', s.music, (v) => update({ music: v })),
      slider('Effects volume', 'set-sfx', s.sfx, (v) => { update({ sfx: v }); audio.sfx('chime'); }),
      toggle('Mute all sound', null, s.muted, (v) => update({ muted: v })),
      h('div', { class: 'field' }, h('label', { for: 'motion', text: 'Motion' }), motion),
      toggle('Floating particles', null, s.particles, (v) => update({ particles: v })),
      toggle('Show puzzle timer', 'Entrance Hall only', s.timer, (v) => update({ timer: v })),
      h('hr'),
      saveNote,
      h('div', { class: 'row' },
        h('button', { class: 'btn', type: 'button', text: 'Save now', onClick: () => {
          const ok = store.flush();
          saveNote.textContent = ok ? 'Saved.' : 'Could not save in this browser.';
          ctx.announce(saveNote.textContent);
        } }),
        h('button', { class: 'btn btn-danger', type: 'button', text: 'Reset game…', onClick: async () => {
          const yes = await ctx.confirm({
            title: 'Reset all progress?', danger: true, confirmText: 'Erase and start over', cancelText: 'Keep my progress',
            message: 'This erases restored rooms, stars, fragments, achievements and lore. Settings are kept. It cannot be undone.',
          });
          if (yes) { store.reset(); ctx.applySettings(); dlg.close(); ctx.toast('The house falls quiet again. Your journey can start anew.'); ctx.go('title'); }
        } })),
    ],
    actions: [h('button', { class: 'btn btn-primary', type: 'button', text: 'Done', onClick: () => dlg.close() })],
  });
}
