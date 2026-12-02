/** Drifting dust (dim rooms) and sparkles (restored house). Density tracks real restoration progress. */
export function createParticles(canvas, getOpts) {
  const g = canvas.getContext('2d');
  let w = 0; let h = 0; let raf = 0; let parts = [];
  let dpr = 1;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  };

  const make = (kind) => ({
    kind, x: Math.random() * w, y: Math.random() * h,
    r: kind === 'spark' ? 0.8 + Math.random() * 1.8 : 0.5 + Math.random() * 1.4,
    vx: (Math.random() - 0.5) * 0.15, vy: kind === 'spark' ? -0.1 - Math.random() * 0.25 : 0.04 + Math.random() * 0.1,
    ph: Math.random() * Math.PI * 2,
  });

  function seed() {
    const o = getOpts();
    const area = Math.min(1, (w * h) / 900000);
    const sparkles = Math.round((6 + 40 * o.intensity) * (0.5 + area));
    const motes = Math.round((30 - 22 * o.intensity) * (0.5 + area));
    parts = [...Array(sparkles)].map(() => make('spark')).concat([...Array(motes)].map(() => make('dust')));
  }

  function frame(t) {
    const o = getOpts();
    g.clearRect(0, 0, w, h);
    if (!o.enabled) { raf = requestAnimationFrame(frame); return; }
    for (const p of parts) {
      if (!o.reduced) { p.x += p.vx + Math.sin(t / 2000 + p.ph) * 0.12; p.y += p.vy; }
      if (p.y < -5) p.y = h + 5; if (p.y > h + 5) p.y = -5;
      if (p.x < -5) p.x = w + 5; if (p.x > w + 5) p.x = -5;
      const tw = o.reduced ? 0.6 : 0.45 + 0.4 * Math.sin(t / 700 + p.ph);
      g.globalAlpha = p.kind === 'spark' ? tw : 0.28;
      g.fillStyle = p.kind === 'spark' ? o.color : '#9B88C7';
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    if (!o.reduced) raf = requestAnimationFrame(frame);
  }

  const restart = () => { cancelAnimationFrame(raf); seed(); raf = requestAnimationFrame(frame); };
  const onVis = () => { if (document.hidden) cancelAnimationFrame(raf); else restart(); };
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVis);
  resize();
  raf = requestAnimationFrame(frame);
  return { refresh: restart };
}
