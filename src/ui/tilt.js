/**
 * Parallax depth. Publishes --px and --py (-1..1, smoothed) on <html> from the pointer or device tilt.
 * CSS uses them to shift scene layers and tilt cards, so all 3D motion lives in the stylesheet.
 * Does nothing when motion is reduced.
 */
export function startTilt(isReduced) {
  const root = document.documentElement;
  let tx = 0; let ty = 0; let cx = 0; let cy = 0; let raf = 0; let gyro = false;

  const set = (x, y) => { root.style.setProperty('--px', x.toFixed(3)); root.style.setProperty('--py', y.toFixed(3)); };
  const loop = () => {
    cx += (tx - cx) * 0.09; cy += (ty - cy) * 0.09;
    set(cx, cy);
    raf = Math.abs(tx - cx) > 0.003 || Math.abs(ty - cy) > 0.003 ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const clamp = (v) => Math.max(-1, Math.min(1, v));

  window.addEventListener('pointermove', (e) => {
    if (isReduced() || gyro) return;
    tx = clamp((e.clientX / window.innerWidth - 0.5) * 2);
    ty = clamp((e.clientY / window.innerHeight - 0.5) * 2);
    kick();
  }, { passive: true });

  window.addEventListener('deviceorientation', (e) => {
    if (isReduced() || e.gamma === null || e.gamma === undefined) return;
    gyro = true;
    tx = clamp(e.gamma / 25);
    ty = clamp(((e.beta || 45) - 45) / 25);
    kick();
  }, { passive: true });

  return {
    refresh() {
      if (isReduced()) { tx = 0; ty = 0; cx = 0; cy = 0; set(0, 0); }
    },
  };
}
