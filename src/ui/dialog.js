import { h, svg } from './dom.js';
import { closeSvg } from './art.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal dialog: focus trap, Esc to close, focus restored on close.
 * @param {{title:string, body:(Node|string)[], actions?:Node[], label?:string, wide?:boolean, onClose?:()=>void}} opts
 * @returns {{close:()=>void, el:HTMLElement}}
 */
export function openDialog({ title, body = [], actions = [], wide = false, onClose, dismissible = true, className = '' }) {
  const previous = document.activeElement;
  const titleId = `dlg-${Math.random().toString(36).slice(2, 8)}`;
  const closeBtn = dismissible ? h('button', { class: 'btn btn-quiet dialog-x', 'aria-label': 'Close dialog', type: 'button' }, svg(closeSvg(), 'ico')) : null;
  const panel = h('div', { class: `dialog panel ${wide ? 'wide' : ''} ${className}`, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId, tabindex: '-1' },
    closeBtn,
    h('h2', { id: titleId, class: 'dialog-title', text: title }),
    h('div', { class: 'dialog-body' }, body),
    actions.length ? h('div', { class: 'dialog-actions' }, actions) : null);
  const backdrop = h('div', { class: 'backdrop' }, panel);
  let closed = false;

  const close = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey, true);
    backdrop.remove();
    if (previous && previous.focus) previous.focus();
    if (onClose) onClose();
  };
  function onKey(e) {
    if (e.key === 'Escape' && dismissible) { e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    const items = [...panel.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0]; const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  if (closeBtn) closeBtn.addEventListener('click', close);
  if (dismissible) backdrop.addEventListener('pointerdown', (e) => { if (e.target === backdrop) close(); });
  document.addEventListener('keydown', onKey, true);
  document.body.append(backdrop);
  const firstAction = panel.querySelector('.dialog-actions .btn-primary') || panel.querySelector(FOCUSABLE);
  (firstAction || panel).focus();
  return { close, el: panel };
}

/** Promise-based confirmation. Resolves true only when the confirm button is used. */
export function confirmDialog({ title, message, confirmText = 'Confirm', cancelText = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    let answer = false;
    const dlg = openDialog({
      title, body: [h('p', { text: message })],
      onClose: () => resolve(answer),
      actions: [
        h('button', { class: 'btn', type: 'button', text: cancelText, onClick: () => dlg.close() }),
        h('button', { class: `btn btn-primary ${danger ? 'btn-danger' : ''}`, type: 'button', text: confirmText, onClick: () => { answer = true; dlg.close(); } }),
      ],
    });
  });
}
