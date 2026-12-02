/**
 * Hand-authored inline SVG art. All strings here are static, developer-authored markup.
 * Room scenes pair `.broken` / `.fixed` parts and `.dust` / `.sparkle` layers; a `.restored` ancestor swaps them (see css).
 */

const S = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';

export const SYMBOL_PATHS = {
  moon: `<path d="M30 7a17 17 0 1 0 11 30A14 14 0 0 1 30 7z" ${S} fill="currentColor" fill-opacity=".22"/>`,
  key: `<circle cx="16" cy="16" r="8" ${S}/><path d="M22 22l17 17M32 32l5-5M37 37l4-4" ${S}/>`,
  star: `<path d="M24 5l5.2 12.6 13.6 1.2-10.3 9 3.2 13.4L24 34l-11.7 7.2 3.2-13.4-10.3-9 13.6-1.2z" ${S} fill="currentColor" fill-opacity=".22"/>`,
  eye: `<path d="M4 24c8-13 32-13 40 0-8 13-32 13-40 0z" ${S}/><circle cx="24" cy="24" r="6" ${S} fill="currentColor" fill-opacity=".3"/>`,
  flame: `<path d="M24 5c6 9 14 15 12 26a12 12 0 0 1-24 0c-1-7 5-11 7-17 2 4 4 4 5-9z" ${S} fill="currentColor" fill-opacity=".22"/>`,
  leaf: `<path d="M9 39C6 19 21 8 41 8c0 19-11 31-27 31M9 39l19-19" ${S} fill="currentColor" fill-opacity=".18"/>`,
  tide: `<path d="M5 18c5-6 9-6 14 0s9 6 14 0 7-4 10-2M5 31c5-6 9-6 14 0s9 6 14 0 7-4 10-2" ${S}/>`,
};

const wrap = (inner, cls = '') => `<svg class="glyph ${cls}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${inner}</svg>`;

export const symbolSvg = (id) => wrap(SYMBOL_PATHS[id] || '');

const BOOK_EMBLEM = { ember: 'flame', tide: 'tide', leaf: 'leaf', star: 'star', dusk: 'moon' };
export const bookSvg = (id) => wrap(
  `<rect x="8" y="5" width="32" height="38" rx="4" ${S} fill="currentColor" fill-opacity=".14"/><path d="M14 5v38" ${S}/>` +
  `<g transform="translate(16 13) scale(.56)">${SYMBOL_PATHS[BOOK_EMBLEM[id]] || ''}</g>`, `book-${id}`);

const ING = {
  moonflower: `<circle cx="24" cy="24" r="5" ${S} fill="currentColor" fill-opacity=".4"/><path d="M24 19c-6-8-1-14 0-14s6 6 0 14zM29 24c8-6 14-1 14 0s-6 6-14 0zM24 29c6 8 1 14 0 14s-6-6 0-14zM19 24c-8 6-14 1-14 0s6-6 14 0z" ${S}/>`,
  crystal_dust: `<path d="M24 6l9 12-9 24-9-24z" ${S} fill="currentColor" fill-opacity=".2"/><path d="M15 18h18" ${S}/><circle cx="10" cy="38" r="1.6" fill="currentColor"/><circle cx="38" cy="36" r="1.6" fill="currentColor"/><circle cx="40" cy="12" r="1.6" fill="currentColor"/>`,
  star_petals: `<path d="M24 6c3 8 5 10 13 13-8 3-10 5-13 13-3-8-5-10-13-13 8-3 10-5 13-13z" ${S} fill="currentColor" fill-opacity=".2"/><circle cx="38" cy="36" r="3" ${S}/><circle cx="10" cy="38" r="2" ${S}/>`,
  shadow_berries: `<circle cx="17" cy="30" r="8" ${S} fill="currentColor" fill-opacity=".35"/><circle cx="32" cy="32" r="7" ${S} fill="currentColor" fill-opacity=".35"/><circle cx="25" cy="18" r="7" ${S} fill="currentColor" fill-opacity=".35"/><path d="M25 11c1-4 4-5 7-5" ${S}/>`,
  embers: `<path d="M24 5c5 8 11 12 9 21a9 9 0 0 1-18 0c-1-6 4-8 5-14 2 3 3 2 4-7z" ${S} fill="currentColor" fill-opacity=".25"/><circle cx="10" cy="14" r="1.6" fill="currentColor"/><circle cx="39" cy="20" r="1.6" fill="currentColor"/><circle cx="35" cy="42" r="1.6" fill="currentColor"/>`,
  moonwater: `<path d="M24 5c8 11 13 17 13 25a13 13 0 0 1-26 0c0-8 5-14 13-25z" ${S} fill="currentColor" fill-opacity=".2"/><path d="M30 31a6 6 0 0 1-6 6" ${S}/>`,
  lavender_mist: `<path d="M12 33a8 8 0 0 1 2-15 10 10 0 0 1 19-1 8 8 0 0 1 3 16z" ${S} fill="currentColor" fill-opacity=".2"/><path d="M12 40h22M18 44h20" ${S}/>`,
};
export const ingredientSvg = (id) => wrap(ING[id] || '');

export const starSvg = (filled) => `<svg class="star ${filled ? 'on' : 'off'}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 4l6 13.5 14.5 1.3-11 9.6 3.3 14.4L24 35 11.2 42.8l3.3-14.4-11-9.6L18 17.5z" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`;

export const padlockSvg = () => wrap(`<rect x="10" y="21" width="28" height="21" rx="4" ${S} fill="currentColor" fill-opacity=".2"/><path d="M16 21v-6a8 8 0 0 1 16 0v6" ${S}/><circle cx="24" cy="31" r="3" fill="currentColor"/>`, 'padlock');
export const brambleSvg = () => wrap(`<path d="M6 40c8-12 4-20 12-26M16 42c6-8 14-8 18-18M30 44c2-8 8-10 12-20M8 18l6 3M30 12l5 4M38 30l-6 2M14 34l-6 1" ${S}/>`, 'bramble');
export const flowerSvg = () => wrap(`<circle cx="24" cy="22" r="5" fill="currentColor"/><path d="M24 17c-5-9 0-12 0-12s5 3 0 12zM29 22c9-5 12 0 12 0s-3 5-12 0zM24 27c5 9 0 12 0 12s-5-3 0-12zM19 22c-9 5-12 0-12 0s3-5 12 0z" ${S} fill="currentColor" fill-opacity=".3"/><path d="M24 29v15" ${S}/>`, 'moonbloom');
export const gardenerSvg = () => wrap(`<circle cx="24" cy="14" r="7" ${S} fill="currentColor" fill-opacity=".3"/><path d="M12 42c0-12 5-17 12-17s12 5 12 17z" ${S} fill="currentColor" fill-opacity=".2"/><path d="M14 11l10-8 10 8" ${S}/>`, 'gardener');
export const crystalSvg = () => wrap(`<path d="M24 3l11 14-5 26H18L13 17z" ${S} fill="currentColor" fill-opacity=".3"/><path d="M13 17h22M24 3l-3 40M24 3l3 40" ${S} stroke-width="1.6"/>`, 'crystal');
export const lampSvg = () => wrap(`<circle cx="24" cy="24" r="9" ${S} fill="currentColor" fill-opacity=".45"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4" ${S}/>`, 'lamp');
export const wallSvg = () => wrap(`<rect x="7" y="7" width="34" height="34" rx="4" ${S} fill="currentColor" fill-opacity=".25"/><path d="M7 20h34M7 31h34M20 7v13M30 20v11M18 31v10" ${S} stroke-width="1.8"/>`, 'wall');

/* ---------- Room scenes ---------- */

const dust = (n = 14) => {
  let out = '<g class="dust">';
  for (let i = 0; i < n; i++) {
    const x = (i * 53 + 17) % 230 + 5; const y = (i * 37 + 11) % 120 + 8; const r = 0.9 + (i % 3) * 0.5;
    out += `<circle cx="${x}" cy="${y}" r="${r}" style="--d:${(i * 0.7) % 6}s"/>`;
  }
  return `${out}</g>`;
};
const sparkle = (n = 10) => {
  let out = '<g class="sparkle">';
  for (let i = 0; i < n; i++) {
    const x = (i * 61 + 23) % 220 + 10; const y = (i * 41 + 9) % 110 + 8;
    out += `<path d="M${x} ${y - 4}l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" style="--d:${(i * 0.45) % 3}s"/>`;
  }
  return `${out}</g>`;
};

const windowArt = (x = 14, y = 14) => `<g class="win" transform="translate(${x} ${y})"><rect width="34" height="52" rx="17" class="g-mid"/><rect x="3" y="3" width="28" height="46" rx="14" class="g-moon win-glass"/><path d="M17 3v46M3 26h28" class="s-mid" stroke-width="2"/><path d="M3 52h28l46 62H-14z" fill="url(#moonBeam)" class="beam"/></g>`;

const frame = (id, label, inner) => `<svg class="scene scene-${id}" viewBox="0 0 240 150" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">
<rect class="wall" width="240" height="150"/><rect class="floor" y="110" width="240" height="40"/><path class="floor-line" d="M0 110h240"/>
${inner}
<rect class="warm" width="240" height="150" fill="url(#warmGlow)"/>${dust()}${sparkle()}</svg>`;

const SCENES = {
  entrance: () => frame('entrance', 'Entrance Hall', `${windowArt(16, 16)}${windowArt(190, 16)}
    <ellipse class="rug broken" cx="120" cy="128" rx="58" ry="9"/><ellipse class="rug fixed" cx="120" cy="128" rx="58" ry="9"/><ellipse cx="120" cy="128" rx="40" ry="5" class="rug-trim fixed"/>
    <path class="g-plum door" d="M92 112V68a28 28 0 0 1 56 0v44z"/>
    <g class="broken"><path class="s-lav" d="M95 74l50 22M95 98l50-22" stroke-width="5" stroke-linecap="round"/><path class="s-mid" d="M120 40v70" stroke-width="2"/><path d="M176 0l-6 26" class="s-lav" stroke-width="2"/><ellipse cx="168" cy="30" rx="16" ry="4" class="g-lav" transform="rotate(-14 168 30)"/></g>
    <g class="fixed"><ellipse cx="120" cy="86" rx="46" ry="46" fill="url(#violetGlow)" opacity=".55"/><path class="s-gold" d="M92 112V68a28 28 0 0 1 56 0v44zM120 40v72" stroke-width="3" fill="none"/><circle cx="111" cy="88" r="3" class="g-gold"/><circle cx="129" cy="88" r="3" class="g-gold"/>
      <path d="M120 0v14" class="s-gold" stroke-width="2"/><ellipse cx="120" cy="24" rx="22" ry="5" class="g-gold"/><g class="flames"><path d="M104 18q-3-8 0-12 3 4 0 12zM120 18q-3-8 0-12 3 4 0 12zM136 18q-3-8 0-12 3 4 0 12z" class="g-flame"/></g></g>`),

  clock: () => frame('clock', 'Clock Room', `${windowArt(14, 14)}
    <circle cx="120" cy="64" r="42" class="g-plum s-gold" stroke-width="4"/><circle cx="120" cy="64" r="34" class="g-cream face"/>
    <g class="s-mid" stroke-width="2">${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return `<path d="M${120 + Math.sin(a) * 28} ${64 - Math.cos(a) * 28}L${120 + Math.sin(a) * 32} ${64 - Math.cos(a) * 32}"/>`; }).join('')}</g>
    <g class="broken"><path d="M120 64V40M120 64l4-3" class="s-mid" stroke-width="3" stroke-linecap="round"/><path d="M104 40l12 18 -6 14 14 10" class="s-crack" fill="none" stroke-width="1.6"/><path d="M60 100l20 10-12 8" class="g-lav"/></g>
    <g class="fixed"><g class="hand hand-min"><path d="M120 64V36" class="s-gold" stroke-width="3" stroke-linecap="round"/></g><g class="hand hand-hour"><path d="M120 64V47" class="s-mid" stroke-width="4" stroke-linecap="round"/></g><circle cx="120" cy="64" r="4" class="g-gold"/></g>
    <rect x="114" y="108" width="12" height="3" class="g-gold"/><g class="fixed"><g class="pendulum"><path d="M120 108v24" class="s-gold" stroke-width="2"/><circle cx="120" cy="136" r="7" class="g-gold"/></g></g>
    <g class="broken"><path d="M120 108v24" class="s-lav" stroke-width="2"/><circle cx="120" cy="136" r="7" class="g-lav"/></g>
    <circle cx="190" cy="100" r="16" class="g-plum s-lav broken" stroke-width="3"/><circle cx="190" cy="100" r="16" class="g-plum s-gold fixed gear" stroke-width="3" stroke-dasharray="5 4"/>`),

  library: () => frame('library', 'Forgotten Library', `${windowArt(100, 10)}
    <rect x="8" y="30" width="78" height="82" class="g-shelf"/><rect x="154" y="30" width="78" height="82" class="g-shelf"/>
    <path d="M8 58h78M8 86h78M154 58h78M154 86h78" class="s-mid" stroke-width="3"/>
    <g class="fixed">${[0, 1, 2].map((r) => [...Array(8)].map((_, i) => `<rect x="${12 + i * 9.4}" y="${36 + r * 28 - (i % 3) * 2}" width="7" height="${22 + (i % 3) * 2}" class="bk bk${(i + r) % 4}"/><rect x="${158 + i * 9.4}" y="${36 + r * 28 - ((i + 1) % 3) * 2}" width="7" height="${22 + ((i + 1) % 3) * 2}" class="bk bk${(i + r + 1) % 4}"/>`).join('')).join('')}
      <g class="floatbook"><path d="M104 62q16-8 32 0v26q-16-8-32 0z" class="g-violet"/><path d="M120 66v26" class="s-mid" stroke-width="1.5"/></g></g>
    <g class="broken">${[0, 1].map((r) => [...Array(5)].map((_, i) => `<rect x="${12 + i * 9.4}" y="${40 + r * 28}" width="7" height="22" class="bk bk${i % 4}" transform="rotate(${(i % 2 ? 12 : -9)} ${15 + i * 9.4} ${62 + r * 28})"/>`).join('')).join('')}
      <rect x="156" y="95" width="30" height="14" class="bk bk1" transform="rotate(-8 170 100)"/><rect x="98" y="116" width="22" height="9" class="bk bk2" transform="rotate(12 110 120)"/><rect x="138" y="120" width="24" height="9" class="bk bk0" transform="rotate(-6 150 124)"/></g>`),

  potion: () => frame('potion', 'Potion Room', `${windowArt(14, 14)}
    <rect x="150" y="38" width="80" height="6" class="g-shelf"/><rect x="150" y="76" width="80" height="6" class="g-shelf"/>
        <g class="fixed">${[0, 1, 2].map((i) => `<rect x="${156 + i * 24}" y="22" width="12" height="16" rx="4" class="liq liq${i}"/><rect x="${156 + i * 24}" y="60" width="12" height="16" rx="4" class="liq liq${(i + 1) % 3}"/>`).join('')}</g>
    <g class="broken">${[0, 1, 2].map((i) => `<rect x="${156 + i * 24}" y="22" width="12" height="16" rx="4" class="g-glass"/><rect x="${156 + i * 24}" y="60" width="12" height="16" rx="4" class="g-glass"/>`).join('')}<path d="M170 24l6 10M194 62l-5 12" class="s-crack" stroke-width="1.5"/></g>
    <path d="M70 112q-18-8-14-34h72q4 26-14 34z" class="g-cauldron"/><ellipse cx="92" cy="78" rx="36" ry="7" class="g-mid"/>
    <ellipse class="brew fixed" cx="92" cy="78" rx="31" ry="5"/><g class="fixed bubbles"><circle cx="82" cy="70" r="4"/><circle cx="98" cy="64" r="3"/><circle cx="106" cy="72" r="2.4"/></g>
    <path d="M62 112l-8 10M122 112l8 10" class="s-mid" stroke-width="4"/><path d="M78 96l22 8" class="s-crack broken" stroke-width="1.6"/>`),

  mirror: () => frame('mirror', 'Mirror Chamber', `
    <ellipse cx="120" cy="62" rx="46" ry="58" class="g-gold"/><ellipse cx="120" cy="62" rx="39" ry="51" class="mirror-glass"/>
    <g class="broken"><path d="M104 20l10 26-14 18 20 24M140 30l-14 24 18 20" class="s-crack" fill="none" stroke-width="1.8"/></g>
    <g class="fixed"><path d="M96 40q24-14 48 6M100 86q20 12 40-2" class="s-moon" stroke-width="3" fill="none" opacity=".7"/><path d="M0 130L120 64 240 20" stroke="#9ED9ED" stroke-width="3" opacity=".6" fill="none" class="ray"/></g>
    <path d="M40 112l-12-16 12-16 12 16z" class="crystal-shape"/><path d="M200 112l-10-14 10-14 10 14z" class="crystal-shape"/><rect x="104" y="112" width="32" height="8" class="g-lav"/>`),

  garden: () => frame('garden', 'Forgotten Garden', `${windowArt(190, 14)}
    <path d="M30 112V54a34 34 0 0 1 68 0v58" class="s-gold-dim" fill="none" stroke-width="5"/>
    <g class="broken"><path d="M30 112c10-20-6-30 4-48M98 112c-10-20 6-30-4-48M20 112c20-6 40-2 60-14M120 112c20-12 40-4 70-18M40 70l10-6M90 80l-10-4M150 100l10-8M180 96l-8-4" class="s-bramble" stroke-width="3" fill="none"/>${[40, 130, 170].map((x) => `<path d="M${x} 112v-10M${x} 102l-5 4" class="s-bramble" stroke-width="2"/>`).join('')}</g>
    <g class="fixed"><path d="M0 112h240v38H0z" class="grass"/>${[22, 56, 88, 124, 150, 176, 204, 226].map((x, i) => `<g transform="translate(${x} ${108 + (i % 2) * 6})"><g class="bloom" style="--d:${i * 0.18}s"><path d="M0 8v-12" class="s-moss" stroke-width="2"/><circle cy="-8" r="${5 + (i % 3)}" class="fl fl${i % 3}"/><circle cy="-8" r="2" class="g-gold"/></g></g>`).join('')}
      <circle cx="120" cy="96" r="10" class="g-moon" opacity=".85"/><rect x="112" y="100" width="16" height="12" class="g-lav"/></g>
    <rect x="112" y="100" width="16" height="12" class="g-lav broken"/>`),

  heart: () => frame('heart', 'Heart of Hollow House', `
    <ellipse cx="120" cy="120" rx="86" ry="14" class="rune-ring" fill="none" stroke-width="2.5"/><ellipse cx="120" cy="120" rx="60" ry="9" class="rune-ring" fill="none" stroke-width="2" stroke-dasharray="3 6"/>
    <rect x="96" y="96" width="48" height="16" rx="3" class="g-lav"/><rect x="104" y="86" width="32" height="12" class="g-plum"/>
    <g class="broken"><path d="M120 84C84 62 88 28 108 30c8 0 12 6 12 12 0-6 4-12 12-12 20-2 24 32-12 54z" class="g-grey"/><path d="M118 36l-6 20 10 12-8 14" class="s-crack" fill="none" stroke-width="2"/></g>
    <g class="fixed"><circle cx="120" cy="58" r="56" fill="url(#violetGlow)" class="pulse"/><path d="M120 84C84 62 88 28 108 30c8 0 12 6 12 12 0-6 4-12 12-12 20-2 24 32-12 54z" class="g-heart heartbeat"/><path d="M104 40q4-6 10-4" class="s-cream" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    ${windowArt(14, 14)}${windowArt(192, 14)}`),
};

export function roomScene(id) {
  return (SCENES[id] || SCENES.entrance)();
}

/* ---------- Title and map art ---------- */

export function titleMansion() {
  const win = (x, y, w, h, d) => `<rect class="mwin" x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" style="--d:${d}s"/>`;
  return `<svg class="title-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A mansion at night under a crescent moon, with a few glowing windows">
  <g class="stars-far">${[...Array(28)].map((_, i) => `<circle cx="${(i * 97 + 31) % 390 + 5}" cy="${(i * 53 + 13) % 130 + 6}" r="${0.6 + (i % 3) * 0.4}" style="--d:${(i * 0.37) % 4}s"/>`).join('')}</g>
  <g class="moon"><circle cx="318" cy="64" r="34" fill="url(#violetGlow)" opacity=".45"/><path d="M326 36a28 28 0 1 0 0 56 22 22 0 1 1 0-56z" fill="#F1E7D3"/></g>
  <path d="M0 262c80-14 150-10 200-14s140 4 200 12v40H0z" fill="#10111f"/>
  <g class="mansion" fill="#1d1a33">
    <rect x="110" y="150" width="180" height="110"/><rect x="82" y="176" width="40" height="84"/><rect x="278" y="170" width="44" height="90"/>
    <path d="M100 150l100-62 100 62z"/><path d="M80 176l22-32 22 32zM276 170l24-34 24 34z"/>
    <rect x="186" y="60" width="28" height="92"/><path d="M180 62l20-38 20 38z"/><rect x="262" y="104" width="12" height="30"/>
    <path d="M0 260c20-30 24-60 18-100M400 262c-14-34-20-64-14-104" stroke="#14152a" stroke-width="14" fill="none"/>
  </g>
  <g class="mwins">${win(194, 80, 12, 24, 0)}${win(132, 176, 14, 28, 1.3)}${win(164, 176, 14, 28, 2.1)}${win(222, 176, 14, 28, 0.6)}${win(254, 176, 14, 28, 3.2)}${win(92, 196, 12, 24, 2.7)}${win(292, 192, 12, 24, 1.8)}${win(192, 118, 16, 22, 4)}</g>
  <path d="M188 260v-34a12 12 0 0 1 24 0v34z" fill="#0d0e1c" stroke="#D6B66D" stroke-opacity=".5"/>
  <path d="M0 266h400v34H0z" fill="#0b0c18"/>
  </svg>`;
}

/** Roof/tower banner for the map. `glow` 0..1 is derived from real restoration. */
export function mapRoof(glow) {
  const g = Math.max(0, Math.min(1, glow));
  return `<svg class="map-roof" viewBox="0 0 360 90" role="img" aria-label="Hollow House roof. ${Math.round(g * 100)} percent restored." style="--glow:${g.toFixed(2)}">
  <path d="M10 88L180 8l170 80z" class="roof-shape"/><path d="M60 88l120-56 120 56" class="roof-line" fill="none"/>
  <rect x="268" y="18" width="16" height="36" class="roof-shape"/><circle cx="276" cy="10" r="6" class="smoke"/>
  <circle cx="180" cy="52" r="14" class="roof-window"/><path d="M180 38v28M166 52h28" class="roof-mullion"/>
  <circle cx="120" cy="66" r="7" class="roof-window"/><circle cx="240" cy="66" r="7" class="roof-window"/>
  </svg>`;
}

const ROT = { up: 0, right: 90, down: 180, left: 270 };
/** Chevron arrow icon pointing in `dir`. */
export const chevronSvg = (dir) => `<svg class="chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path transform="rotate(${ROT[dir] || 0} 12 12)" d="M5 15l7-7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const closeSvg = () => '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
export const checkSvg = () => '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 13l5 5 9-11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
