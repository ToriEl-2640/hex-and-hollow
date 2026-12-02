const COLORS = ['#FF9D91', '#FFD978', '#A8DDBB', '#91CFF5', '#B9A7F5', '#FF9EC4', '#65C9C0'];

/** Falling coloured confetti inside `host` (position: relative or fixed context). No-op when motion is reduced. */
export function confetti(host, reduced, count = 46) {
  if (reduced) return null;
  const layer = document.createElement('div');
  layer.className = 'confetti-layer';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < count; i++) {
    const c = document.createElement('span');
    c.className = 'confetti';
    c.style.setProperty('--x', `${Math.round(Math.random() * 100)}%`);
    c.style.setProperty('--c', COLORS[i % COLORS.length]);
    c.style.setProperty('--d', `${(Math.random() * 0.9).toFixed(2)}s`);
    c.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 160)}px`);
    c.style.setProperty('--r', `${Math.round(360 + Math.random() * 540)}deg`);
    layer.append(c);
  }
  host.append(layer);
  setTimeout(() => layer.remove(), 4200);
  return layer;
}
