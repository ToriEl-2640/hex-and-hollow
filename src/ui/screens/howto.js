import { h } from '../dom.js';
import { openDialog } from '../dialog.js';
import { HEART_FRAGMENT_REQUIREMENT } from '../../core/rooms.js';

export function openHowTo() {
  const dlg = openDialog({
    title: 'How to Play',
    wide: true,
    body: [
      h('p', { text: 'You are the new caretaker of Hollow House. Its magic has faded, but you can awaken it. Every room hides one puzzle. Solve it and the room remembers how to shine.' }),
      h('ul', { class: 'howto' },
        h('li', {}, h('strong', { text: 'Explore. ' }), 'Open any unlocked room on the mansion map. Locked rooms open when the room before them is restored.'),
        h('li', {}, h('strong', { text: 'Solve. ' }), 'Each room has its own puzzle and a short instruction. Failure is gentle: you can always retry.'),
        h('li', {}, h('strong', { text: 'Earn. ' }), 'Stars (1 to 3) depend on how well you play. Fragments are room base plus stars. Replays only pay for improvement.'),
        h('li', {}, h('strong', { text: 'Hints. ' }), 'Each attempt has 3 hints that grow stronger. The first is free. After that stars drop a little, never below one.'),
        h('li', {}, h('strong', { text: 'The Heart. ' }), `The final room needs ${HEART_FRAGMENT_REQUIREMENT} fragments earned and every other room restored.`),
        h('li', {}, h('strong', { text: 'Controls. ' }), 'Tap, click, or use Tab, Enter and Space. In the garden you can also use arrow keys or WASD, or swipe. Esc closes dialogs.'),
        h('li', {}, h('strong', { text: 'Saving. ' }), 'Progress saves automatically on this device, including puzzles in progress.')),
    ],
    actions: [h('button', { class: 'btn btn-primary', type: 'button', text: 'Got it', onClick: () => dlg.close() })],
  });
}
