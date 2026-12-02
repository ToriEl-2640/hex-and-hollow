/**
 * Tiny DOM builder. Children that are strings become text nodes, so untrusted text is never parsed as HTML.
 * Props: class, text, on<Event> handlers, boolean attrs, everything else via setAttribute. `style` accepts an object of CSS custom props/values.
 */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'style' && typeof v === 'object') for (const [p, val] of Object.entries(v)) el.style.setProperty(p, val);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

/** Static, developer-authored SVG markup only. Never pass user data here. */
export function svg(markup, className = '') {
  const span = document.createElement('span');
  span.className = className;
  span.innerHTML = markup;
  return span;
}

export const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };

export function icon(name, className = 'icon') {
  return h('span', { class: className, 'aria-hidden': 'true', text: name });
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
