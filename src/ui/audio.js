/**
 * Synthesized audio (WebAudio). No samples or recordings. Starts after the first user gesture.
 * Every call is wrapped so audio problems can never break gameplay.
 */
const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

export function createAudio(getSettings) {
  let ctx = null;
  let master = null; let musicBus = null; let sfxBus = null;
  let musicTimer = null; let started = false;

  const safe = (fn) => (...args) => { try { return fn(...args); } catch { return undefined; } };

  const applyVolumes = safe(() => {
    if (!ctx) return;
    const s = getSettings();
    const t = ctx.currentTime;
    master.gain.setTargetAtTime(s.muted ? 0 : 1, t, 0.03);
    musicBus.gain.setTargetAtTime(s.music * 0.35, t, 0.05);
    sfxBus.gain.setTargetAtTime(s.sfx * 0.6, t, 0.05);
  });

  const ensure = safe(() => {
    if (ctx) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); musicBus = ctx.createGain(); sfxBus = ctx.createGain();
    musicBus.connect(master); sfxBus.connect(master); master.connect(ctx.destination);
    applyVolumes();
    return ctx;
  });

  const tone = (freq, dur = 0.25, { type = 'sine', vol = 0.3, when = 0, bus = null, slideTo = null, attack = 0.01 } = {}) => {
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(bus || sfxBus);
    o.start(t0); o.stop(t0 + dur + 0.05);
  };

  const noise = (dur, { vol = 0.2, from = 800, to = 200, when = 0 } = {}) => {
    if (!ctx) return;
    const n = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass';
    const t0 = ctx.currentTime + when;
    f.frequency.setValueAtTime(from, t0); f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(sfxBus); src.start(t0);
  };

  const SFX = {
    click: () => tone(520, 0.08, { type: 'triangle', vol: 0.18 }),
    flip: () => { tone(380, 0.09, { type: 'triangle', vol: 0.2 }); tone(560, 0.07, { type: 'sine', vol: 0.12, when: 0.04 }); },
    match: () => { tone(PENTA[2], 0.3, { vol: 0.25 }); tone(PENTA[4], 0.4, { vol: 0.22, when: 0.09 }); },
    mismatch: () => tone(240, 0.22, { type: 'sine', vol: 0.16, slideTo: 170 }),
    blocked: () => tone(120, 0.12, { type: 'triangle', vol: 0.2, slideTo: 90 }),
    step: () => tone(300 + Math.random() * 40, 0.06, { type: 'triangle', vol: 0.1 }),
    rotate: () => { tone(700, 0.07, { type: 'square', vol: 0.05 }); tone(940, 0.14, { vol: 0.12, when: 0.03 }); },
    beam: () => PENTA.slice(0, 5).forEach((f, i) => tone(f * 2, 0.5, { vol: 0.12, when: i * 0.06 })),
    chime: () => { tone(880, 0.9, { vol: 0.22 }); tone(1320, 0.9, { vol: 0.1, when: 0.01 }); },
    bubble: () => tone(400 + Math.random() * 300, 0.12, { vol: 0.12, slideTo: 800 }),
    error: () => { tone(200, 0.25, { type: 'sawtooth', vol: 0.07, slideTo: 140 }); },
    star: () => tone(660 + Math.random() * 80, 0.35, { vol: 0.2 }),
    success: () => PENTA.forEach((f, i) => tone(f, 0.6, { vol: 0.2, when: i * 0.09 })),
    unlock: () => {
      noise(0.5, { vol: 0.25, from: 500, to: 90 });
      tone(110, 0.35, { type: 'triangle', vol: 0.3, when: 0.35, slideTo: 80 });
      [523.25, 659.25, 783.99].forEach((f, i) => tone(f, 0.7, { vol: 0.2, when: 0.55 + i * 0.1 }));
    },
    restore: () => {
      noise(1.2, { vol: 0.1, from: 300, to: 4000 });
      PENTA.forEach((f, i) => tone(f * 2, 0.9, { vol: 0.14, when: 0.1 + i * 0.12 }));
      [261.63, 329.63, 392].forEach((f) => tone(f, 2.2, { vol: 0.14, when: 0.8, attack: 0.4 }));
    },
  };

  const playNote = (i) => tone(PENTA[((i % PENTA.length) + PENTA.length) % PENTA.length] * 1.0, 0.55, { vol: 0.28 });

  // Random soft bell notes over the pad. Stops while the app is hidden.
  function scheduleBell(delay) {
    clearTimeout(musicTimer);
    musicTimer = setTimeout(() => {
      if (!ctx || document.hidden) { musicTimer = null; return; }
      const f = PENTA[Math.floor(Math.random() * PENTA.length)] * (Math.random() < 0.3 ? 2 : 1);
      tone(f, 2.6, { vol: 0.09, bus: musicBus, attack: 0.05 });
      scheduleBell(2800 + Math.random() * 5200);
    }, delay);
  }

  // Silence everything when the page or app leaves the foreground; resume on return.
  const pauseAll = () => {
    clearTimeout(musicTimer); musicTimer = null;
    if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
  };
  const resumeAll = () => {
    if (!ctx || document.hidden) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (started && !musicTimer) scheduleBell(1500);
  };
  document.addEventListener('visibilitychange', () => (document.hidden ? pauseAll() : resumeAll()));
  window.addEventListener('pagehide', pauseAll);
  window.addEventListener('pageshow', resumeAll);

  function startMusic() {
    if (!ensure() || started) return;
    started = true;
    // Drone pad: two detuned sines through a slow low-pass sweep.
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; lp.connect(musicBus);
    for (const [f, v] of [[146.83, 0.22], [196, 0.26], [293.66, 0.16], [392, 0.08]]) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(lp); o.start();
    }
    const lfo = ctx.createOscillator(); const lg = ctx.createGain();
    lfo.frequency.value = 0.07; lg.gain.value = 220; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    scheduleBell(1500);
  }

  return {
    unlockOnGesture() {
      const go = () => { ensure(); startMusic(); window.removeEventListener('pointerdown', go); window.removeEventListener('keydown', go); };
      window.addEventListener('pointerdown', go); window.addEventListener('keydown', go);
    },
    refresh: applyVolumes,
    sfx: safe((name, arg) => {
      if (document.hidden || getSettings().muted) return;
      if (!ensure()) return;
      if (name === 'note') playNote(arg || 0); else if (SFX[name]) SFX[name]();
    }),
    stop() { clearTimeout(musicTimer); },
    state: () => (ctx ? ctx.state : 'none'),
  };
}
