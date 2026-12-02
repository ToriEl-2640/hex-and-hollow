/**
 * Hand-authored inline SVG art (colourful enchanted storybook). All strings are static, developer-authored markup.
 * Room scenes have three parallax layers (.lb back, .lm mid, .lf front) and paired `.broken` / `.fixed` parts plus
 * `.dust` / `.sparkle`; a `.restored` ancestor swaps them and returns colour (see css). Colour classes: p-* fill, k-* stroke.
 */

const S = 'fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"';

export const SYMBOL_PATHS = {
  moon: `<path d="M30 6a18 18 0 1 0 12 31A15 15 0 0 1 30 6z" ${S} fill="currentColor" fill-opacity=".38"/><circle cx="36" cy="30" r="1.6" fill="currentColor"/>`,
  key: `<circle cx="16" cy="16" r="8.5" ${S} fill="currentColor" fill-opacity=".38"/><path d="M22 22l17 17M32 32l5-5M37 37l4-4" ${S}/>`,
  star: `<path d="M24 4l5.4 13 14 1.2-10.7 9.3 3.3 13.8L24 34.2 12 41.3l3.3-13.8L4.6 18.2l14-1.2z" ${S} fill="currentColor" fill-opacity=".38"/>`,
  eye: `<path d="M3 24c8-14 34-14 42 0-8 14-34 14-42 0z" ${S} fill="currentColor" fill-opacity=".2"/><circle cx="24" cy="24" r="7" ${S} fill="currentColor" fill-opacity=".5"/><circle cx="26" cy="22" r="1.8" fill="#fff"/>`,
  flame: `<path d="M24 4c6 9 15 15 13 27a13 13 0 0 1-26 0c-1-7 5-11 7-17 2 4 4 4 6-10z" ${S} fill="currentColor" fill-opacity=".38"/><path d="M24 24c3 4 6 6 5 10a5 5 0 0 1-10 0c0-3 3-5 5-10z" ${S} stroke-width="2"/>`,
  leaf: `<path d="M8 40C5 19 21 7 42 7c0 20-12 33-28 33M8 40l20-21" ${S} fill="currentColor" fill-opacity=".34"/>`,
  tide: `<path d="M4 18c5-6 9-6 14 0s9 6 14 0 7-4 11-2M4 31c5-6 9-6 14 0s9 6 14 0 7-4 11-2" ${S}/>`,
};

const wrap = (inner, cls = '') => `<svg class="glyph ${cls}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${inner}</svg>`;
export const symbolSvg = (id) => wrap(SYMBOL_PATHS[id] || '', `sym-${id}`);

const BOOK_EMBLEM = { ember: 'flame', tide: 'tide', leaf: 'leaf', star: 'star', dusk: 'moon' };
export const bookSvg = (id) => wrap(
  `<rect x="7" y="4" width="34" height="40" rx="5" ${S} fill="currentColor" fill-opacity=".3"/><path d="M13 4v40" ${S}/><path d="M36 4v40" ${S} stroke-width="1.4" stroke-opacity=".5"/>` +
  `<g transform="translate(15 12) scale(.58)">${SYMBOL_PATHS[BOOK_EMBLEM[id]] || ''}</g>`, `book-${id}`);

const ING = {
  moonflower: `<circle cx="24" cy="24" r="5.5" ${S} fill="currentColor" fill-opacity=".6"/><path d="M24 18c-6-8-1-14 0-14s6 6 0 14zM30 24c8-6 14-1 14 0s-6 6-14 0zM24 30c6 8 1 14 0 14s-6-6 0-14zM18 24c-8 6-14 1-14 0s6-6 14 0z" ${S} fill="currentColor" fill-opacity=".25"/>`,
  crystal_dust: `<path d="M24 5l10 13-10 25-10-25z" ${S} fill="currentColor" fill-opacity=".34"/><path d="M14 18h20M24 5l-4 13 4 25 4-25z" ${S} stroke-width="1.6"/><circle cx="8" cy="38" r="2" fill="currentColor"/><circle cx="40" cy="36" r="2" fill="currentColor"/><circle cx="41" cy="11" r="2" fill="currentColor"/>`,
  star_petals: `<path d="M24 5c3 9 6 11 14 14-8 3-11 5-14 14-3-9-6-11-14-14 8-3 11-5 14-14z" ${S} fill="currentColor" fill-opacity=".34"/><circle cx="38" cy="37" r="3.4" ${S}/><circle cx="9" cy="39" r="2.4" ${S}/>`,
  shadow_berries: `<circle cx="16" cy="31" r="9" ${S} fill="currentColor" fill-opacity=".45"/><circle cx="32" cy="33" r="8" ${S} fill="currentColor" fill-opacity=".45"/><circle cx="24" cy="18" r="8" ${S} fill="currentColor" fill-opacity=".45"/><path d="M24 10c1-4 4-5 8-5" ${S}/>`,
  embers: `<path d="M24 4c6 9 12 13 10 23a10 10 0 0 1-20 0c-1-7 5-9 6-15 2 3 3 2 4-8z" ${S} fill="currentColor" fill-opacity=".38"/><circle cx="9" cy="14" r="2" fill="currentColor"/><circle cx="40" cy="20" r="2" fill="currentColor"/><circle cx="36" cy="42" r="2" fill="currentColor"/>`,
  moonwater: `<path d="M24 4c8 12 14 18 14 26a14 14 0 0 1-28 0c0-8 6-14 14-26z" ${S} fill="currentColor" fill-opacity=".34"/><path d="M31 31a7 7 0 0 1-7 7" ${S}/>`,
  lavender_mist: `<path d="M11 34a9 9 0 0 1 2-17 11 11 0 0 1 21-1 9 9 0 0 1 3 18z" ${S} fill="currentColor" fill-opacity=".34"/><path d="M11 41h24M17 46h22" ${S}/>`,
};
export const ingredientSvg = (id) => wrap(ING[id] || '', `ing-${id}`);

export const starSvg = (filled) => `<svg class="star ${filled ? 'on' : 'off'}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 3l6.4 14 15 1.4-11.3 10 3.4 14.8L24 35.4 10.5 43.2l3.4-14.8L2.6 18.4l15-1.4z" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>${filled ? '<path d="M17 15l3-7" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>' : ''}</svg>`;

export const padlockSvg = () => wrap(`<rect x="9" y="21" width="30" height="22" rx="5" ${S} fill="currentColor" fill-opacity=".35"/><path d="M15 21v-6a9 9 0 0 1 18 0v6" ${S}/><circle cx="24" cy="31" r="3.4" fill="currentColor"/><path d="M24 33v5" ${S} stroke-width="2.4"/>`, 'padlock');

export const brambleSvg = () => wrap(`<path d="M6 42c6-8 3-16 10-22 6-6 4-12 10-14M16 44c4-9 12-9 16-18 3-6 9-8 12-14" ${S} class="b-stem" stroke="#7a3fa0"/><circle cx="12" cy="24" r="4" fill="#A96BC7" stroke="#7a3fa0" stroke-width="2"/><circle cx="34" cy="20" r="4.4" fill="#FF9D91" stroke="#e8736a" stroke-width="2"/><circle cx="24" cy="36" r="3.6" fill="#A96BC7" stroke="#7a3fa0" stroke-width="2"/><path d="M10 16l-5-2M30 30l6 1M18 8l-2-5M40 38l-6-3" ${S} stroke="#7a3fa0" stroke-width="2"/><path d="M20 20c4 0 6-3 6-6-4 0-6 3-6 6zM30 40c4 0 6-3 6-6-4 0-6 3-6 6z" fill="#6cb88b" stroke="#3f8a64" stroke-width="1.6"/>`, 'bramble');

export const flowerSvg = () => wrap(
  '<path d="M24 28v16" stroke="#3f8a64" stroke-width="3.2" stroke-linecap="round"/><path d="M24 40c-5-1-8-4-8-8 5 0 8 3 8 8zM24 38c5-1 8-4 8-8-5 0-8 3-8 8z" fill="#6cb88b" stroke="#3f8a64" stroke-width="1.6"/>' +
  '<g fill="#FF9EC4" stroke="#e0508a" stroke-width="1.8"><ellipse cx="24" cy="10" rx="6" ry="8"/><ellipse cx="36" cy="18" rx="8" ry="6"/><ellipse cx="12" cy="18" rx="8" ry="6"/><ellipse cx="32" cy="29" rx="7" ry="6" transform="rotate(30 32 29)"/><ellipse cx="16" cy="29" rx="7" ry="6" transform="rotate(-30 16 29)"/></g><circle cx="24" cy="21" r="7" fill="#FFD978" stroke="#e8b84a" stroke-width="2"/><circle cx="22" cy="19" r="1.8" fill="#fff"/>', 'moonbloom');

export const gardenerSvg = () => wrap(
  '<ellipse cx="24" cy="44" rx="12" ry="3" fill="#292746" opacity=".18"/><path d="M12 43c0-11 4-17 12-17s12 6 12 17z" fill="#65C9C0" stroke="#3a9a92" stroke-width="2"/><path d="M19 30l5 6 5-6" fill="#FFF4DF" stroke="#3a9a92" stroke-width="1.6"/>' +
  '<circle cx="24" cy="17" r="8" fill="#FFE2C8" stroke="#d99a72" stroke-width="2"/><path d="M13 14c0-6 5-10 11-10s11 4 11 10z" fill="#A96BC7" stroke="#7a3fa0" stroke-width="2"/><rect x="9" y="13" width="30" height="4" rx="2" fill="#FFD978" stroke="#e8b84a" stroke-width="1.6"/><circle cx="21" cy="18" r="1.3" fill="#292746"/><circle cx="27" cy="18" r="1.3" fill="#292746"/><path d="M22 21.5q2 1.6 4 0" stroke="#292746" stroke-width="1.4" fill="none" stroke-linecap="round"/>', 'gardener');

export const crystalSvg = () => wrap('<path d="M24 3l12 15-5 25H17L12 18z" fill="#B9A7F5" stroke="#8d79d9" stroke-width="2.6" stroke-linejoin="round"/><path d="M12 18h24M24 3l-4 15 4 25 4-25z" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linejoin="round"/><path d="M17 12l3-4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>', 'crystal');
export const lampSvg = () => wrap('<circle cx="24" cy="24" r="10" fill="#FFD978" stroke="#e8b84a" stroke-width="2.6"/><circle cx="21" cy="21" r="3" fill="#fff" opacity=".8"/><path d="M24 3v6M24 39v6M3 24h6M39 24h6M9 9l4 4M35 35l4 4M39 9l-4 4M13 35l-4 4" stroke="#e8b84a" stroke-width="3" stroke-linecap="round"/>', 'lamp');
export const wallSvg = () => wrap('<rect x="6" y="8" width="36" height="32" rx="5" fill="#C9B8F9" stroke="#8d79d9" stroke-width="2.6"/><path d="M6 19h36M6 30h36M20 8v11M32 19v11M18 30v10" stroke="#8d79d9" stroke-width="2" fill="none"/>', 'wall');

/** Small colourful emblem for each room (map cards). */
export function roomIconSvg(id) {
  const I = {
    entrance: '<path d="M8 40V20a16 16 0 0 1 32 0v20z" fill="#65C9C0" stroke="#3a9a92" stroke-width="2.6"/><path d="M24 4v36" stroke="#3a9a92" stroke-width="2"/><circle cx="20" cy="26" r="2.2" fill="#FFD978"/><circle cx="28" cy="26" r="2.2" fill="#FFD978"/>',
    clock: '<circle cx="24" cy="24" r="18" fill="#FFF4DF" stroke="#e8b84a" stroke-width="4"/><path d="M24 12v13l8 5" stroke="#8d79d9" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="24" cy="24" r="2.6" fill="#91CFF5"/>',
    library: '<rect x="6" y="10" width="9" height="30" rx="2" fill="#A96BC7"/><rect x="16" y="6" width="9" height="34" rx="2" fill="#65C9C0"/><rect x="26" y="12" width="9" height="28" rx="2" fill="#FFD978"/><rect x="36" y="9" width="7" height="31" rx="2" fill="#FF9D91" transform="rotate(8 39 24)"/>',
    potion: '<path d="M19 6h10v10l9 18a6 6 0 0 1-5 9H15a6 6 0 0 1-5-9l9-18z" fill="#A8DDBB" stroke="#6cb88b" stroke-width="2.6" stroke-linejoin="round"/><path d="M12 31h24l3 6a4 4 0 0 1-3 6H15a4 4 0 0 1-3-6z" fill="#B9A7F5"/><circle cx="21" cy="28" r="2" fill="#fff"/><circle cx="29" cy="35" r="2.4" fill="#FF9D91"/>',
    mirror: '<ellipse cx="24" cy="22" rx="14" ry="18" fill="#C9F1EE" stroke="#c9d3e6" stroke-width="4"/><path d="M16 14q5-5 11-2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M18 42h12" stroke="#B9A7F5" stroke-width="4" stroke-linecap="round"/>',
    garden: '<circle cx="24" cy="16" r="6" fill="#FFD978"/><g fill="#FF9EC4"><circle cx="24" cy="6" r="5"/><circle cx="33" cy="12" r="5"/><circle cx="15" cy="12" r="5"/><circle cx="31" cy="22" r="5"/><circle cx="17" cy="22" r="5"/></g><circle cx="24" cy="16" r="5" fill="#FFD978"/><path d="M24 24v18M24 36c-6 0-9-3-9-7 6 0 9 3 9 7zM24 34c6 0 9-3 9-7-6 0-9 3-9 7z" stroke="#3f8a64" stroke-width="2.4" fill="#A8DDBB"/>',
    heart: '<path d="M24 42C6 30 6 12 18 10c4 0 6 3 6 5 0-2 2-5 6-5 12 2 12 20-6 32z" fill="url(#heartGrad)" stroke="#7a3fa0" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 17q3-4 7-3" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
  };
  return `<svg class="room-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${I[id] || ''}</svg>`;
}

/* ---------- Room scenes ---------- */

const dust = (n = 16) => {
  let out = '<g class="dust">';
  for (let i = 0; i < n; i++) {
    const x = (i * 53 + 17) % 230 + 5; const y = (i * 37 + 11) % 120 + 8; const r = 0.9 + (i % 3) * 0.6;
    out += `<circle cx="${x}" cy="${y}" r="${r}" style="--d:${(i * 0.7) % 6}s"/>`;
  }
  return `${out}</g>`;
};
const SPARK_CLS = ['p-butter', 'p-coral', 'p-sky', 'p-mint', 'p-lav', 'p-cream'];
const sparkle = (n = 14) => {
  let out = '<g class="sparkle">';
  for (let i = 0; i < n; i++) {
    const x = (i * 61 + 23) % 224 + 8; const y = (i * 41 + 9) % 112 + 6; const s = 1 + (i % 3) * 0.35;
    out += `<g transform="translate(${x} ${y}) scale(${s})"><path class="spk ${SPARK_CLS[i % 6]}" d="M0-4.6l1.3 3.2 3.3 1.3-3.3 1.3L0 4.6l-1.3-3.2-3.3-1.3 3.3-1.3z" style="--d:${(i * 0.45) % 3}s"/></g>`;
  }
  return `${out}</g>`;
};

const frame = (id, label, { back = '', mid = '', front = '' }) => `<svg class="scene scene-${id}" viewBox="0 0 240 150" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">
<g class="layer lb">${back}</g><g class="layer lm">${mid}</g><g class="layer lf">${front}</g>
<rect class="haze" x="-10" y="-10" width="260" height="170"/><rect class="warm" x="-10" y="-10" width="260" height="170" fill="url(#warmGlow)"/>${dust()}${sparkle()}</svg>`;

const base = (wallPat, floorPat = 'pat-checker') => `<rect class="wall" x="-14" y="-14" width="268" height="124"/><rect x="-14" y="-14" width="268" height="124" fill="url(#${wallPat})"/><rect x="-14" y="-14" width="268" height="124" fill="url(#wallLight)"/>
<rect class="floor" x="-14" y="106" width="268" height="64"/><rect x="-14" y="106" width="268" height="64" fill="url(#${floorPat})"/><rect class="p-indigo" x="-14" y="105" width="268" height="3" opacity=".22"/><rect class="p-cream" x="-14" y="101" width="268" height="5" opacity=".85"/>`;

const arch = (x, y, w = 30, h = 46, beam = true) => `<g transform="translate(${x} ${y})"><path class="p-cream" d="M-3 ${h}V${w / 2}a${w / 2 + 3} ${w / 2 + 3} 0 0 1 ${w + 6} 0V${h}z"/><path fill="url(#skyWin)" d="M0 ${h}V${w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${h}z"/><circle class="p-cream" cx="${w * 0.7}" cy="${h * 0.3}" r="3.4" opacity=".9"/><path class="ln k-cream" d="M${w / 2} 2V${h}M0 ${h * 0.55}H${w}" stroke-width="2"/>${beam ? `<path fill="url(#moonBeam)" class="beam" d="M0 ${h}h${w}l${w * 0.9} ${62}H${-w * 0.5}z"/>` : ''}<rect class="p-cream" x="-5" y="${h}" width="${w + 10}" height="4" rx="2"/></g>`;
const curtain = (x, y, h, cls, flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip} 1)"><path class="${cls}" d="M0 0h11c2 14 1 ${h - 14}-3 ${h - 2}H-2z"/><path class="ln k-indigo" opacity=".18" d="M4 2c1 14 0 ${h - 18} -1 ${h - 4}M8 2c1 14 0 ${h - 18} -1 ${h - 4}"/></g>`;
const flame = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="flame p-butter k-coral" stroke-width="1" d="M0 0q-4-6 0-12 4 6 0 12z"/></g>`;
const plant = (x, y, s = 1, pot = 'p-coral') => `<g transform="translate(${x} ${y}) scale(${s})"><path class="${pot}" d="M-8 0h16l-2 14h-12z"/><rect class="p-cream" x="-9" y="-2" width="18" height="4" rx="2"/>
<g class="fixed"><path class="p-mint-d" d="M0-2c-10-6-12-16-8-24 6 6 8 14 8 24zM0-2c10-6 12-16 8-24-6 6-8 14-8 24zM0-2C-3-14-2-24 0-32c3 8 3 18 0 30z"/><path class="p-mint" d="M0-2c-6-8-6-14-3-20 3 6 4 12 3 20z"/><circle class="p-pink" cx="0" cy="-33" r="4"/><circle class="p-butter" cx="0" cy="-33" r="1.6"/></g>
<g class="broken"><path class="p-butter-d" d="M0-2c-10-2-16 2-18 10 8-2 14-4 18-10zM0-2c10-2 16 2 18 10-8-2-14-4-18-10zM0-2c-2-8-1-14 3-16 0 6-1 12-3 16z"/></g></g>`;

const bookColors = ['p-coral', 'p-teal', 'p-butter', 'p-lav', 'p-mint', 'p-sky', 'p-berry', 'p-pink'];
const bookRow = (x, y, n, tilt = false) => {
  let out = ''; let cx = x;
  for (let i = 0; i < n; i++) {
    const w = 5 + (i * 7) % 4; const h = 17 + (i * 5) % 7;
    const rot = tilt ? (i % 3 === 0 ? -14 : i % 3 === 1 ? 9 : 0) : 0;
    out += `<g transform="translate(${cx} ${y}) rotate(${rot})"><rect class="${bookColors[(i * 3 + n) % 8]}" x="0" y="${-h}" width="${w}" height="${h}" rx="1"/><rect class="p-cream" x="0.8" y="${-h + 3}" width="${w - 1.6}" height="1.4" opacity=".8"/></g>`;
    cx += w + (tilt ? 2.2 : 0.6);
  }
  return out;
};
const bottle = (x, y, cls, broken = false) => `<g transform="translate(${x} ${y})${broken ? ' rotate(-8)' : ''}"><rect class="p-cream" x="-2" y="-16" width="4" height="5" rx="1"/><path class="${broken ? 'p-silver' : 'p-cream'}" opacity="${broken ? '.8' : '.55'}" d="M-2-11h4l5 11v7a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3v-7z"/>${broken ? '' : `<path class="${cls}" d="M-7 1h14v6a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3z"/><circle cx="-2" cy="3" r="1" fill="#fff" opacity=".8"/>`}</g>`;

const SCENES = {
  entrance: () => frame('entrance', 'Entrance Hall', {
    back: `${base('pat-stripes')}<rect class="p-teal" x="-14" y="82" width="268" height="20"/><rect fill="url(#pat-diamond)" x="-14" y="82" width="268" height="20"/><rect class="p-butter" x="-14" y="79" width="268" height="4"/>
      ${arch(16, 22)}${arch(194, 22)}${curtain(8, 18, 62, 'p-teal-d')}${curtain(54, 18, 62, 'p-teal-d', -1)}${curtain(186, 18, 62, 'p-teal-d')}${curtain(232, 18, 62, 'p-teal-d', -1)}`,
    mid: `<path class="p-butter-d" d="M82 106V66a38 38 0 0 1 76 0v40z"/><path class="p-teal" d="M88 106V67a32 32 0 0 1 64 0v39z"/><path class="ln k-butter" d="M88 67a32 32 0 0 1 64 0" stroke-width="2.4"/>
      <path class="ln k-teal-d" d="M120 36v70" stroke-width="2"/>${[[94, 70], [127, 70], [94, 90], [127, 90]].map(([a, b]) => `<rect class="p-teal-d" x="${a}" y="${b}" width="19" height="14" rx="3"/>`).join('')}
      <circle class="p-butter" cx="114" cy="88" r="2.6"/><circle class="p-butter" cx="126" cy="88" r="2.6"/><rect class="p-cream" x="76" y="104" width="88" height="5" rx="2"/>
      <g class="fixed"><ellipse cx="120" cy="82" rx="52" ry="50" fill="url(#violetGlow)" opacity=".5"/><circle class="p-butter" cx="120" cy="34" r="4"/><path class="p-butter" d="M120 34l-10-12M120 34l10-12M120 34V18M120 34l-18-4M120 34l18-4" stroke="#FFD978" stroke-width="2.4" stroke-linecap="round"/>
        <circle class="ln k-mint" cx="120" cy="56" r="9" stroke-width="4"/><circle class="p-coral" cx="113" cy="50" r="2.4"/><circle class="p-pink" cx="127" cy="52" r="2.4"/><circle class="p-butter" cx="120" cy="64" r="2.4"/>
        <path class="ln k-butter" d="M120-8V8" stroke-width="2"/><ellipse class="p-butter" cx="120" cy="12" rx="24" ry="5"/><path class="ln k-butter-d" d="M100 12q-6 8-2 14M140 12q6 8 2 14M120 17v8" stroke-width="2"/>${flame(100, 26, 1)}${flame(120, 28, 1.1)}${flame(140, 26, 1)}
        <ellipse class="p-coral" cx="120" cy="124" rx="52" ry="8"/><ellipse class="ln k-butter" cx="120" cy="124" rx="40" ry="5" stroke-width="2"/></g>
      <g class="broken"><g transform="rotate(-12 120 -4)"><path class="ln k-lav-d" d="M120-8V8" stroke-width="2"/><ellipse class="p-lav" cx="120" cy="12" rx="24" ry="5"/><path class="ln k-lav-d" d="M100 12q-6 8-2 14M140 12q6 8 2 14" stroke-width="2"/></g>
        <path class="ln k-cream" d="M84 66q10 10 14 0M92 60q8 12 14 2" stroke-width="1.4" opacity=".7"/><ellipse class="p-lav" cx="124" cy="126" rx="30" ry="5"/></g>`,
    front: `${plant(14, 112, 1.25)}${plant(226, 112, 1.25, 'p-teal')}<g class="fixed"><ellipse class="p-butter" cx="52" cy="122" rx="9" ry="3" opacity=".6"/><ellipse class="p-butter" cx="190" cy="122" rx="9" ry="3" opacity=".6"/></g>`,
  }),

  clock: () => frame('clock', 'Clock Room', {
    back: `${base('pat-stars', 'pat-diamond')}<rect class="p-lav" x="-14" y="82" width="268" height="20"/><rect class="p-butter" x="-14" y="79" width="268" height="4"/>
      <g transform="translate(34 50)"><circle class="p-butter" r="23"/><circle fill="url(#skyWin)" r="19"/><path class="ln k-butter" d="M0-19V19M-19 0H19" stroke-width="2"/><circle class="p-cream" cx="7" cy="-6" r="3"/></g>
      <g transform="translate(206 50)"><circle class="p-butter" r="23"/><circle fill="url(#skyWin)" r="19"/><path class="ln k-butter" d="M0-19V19M-19 0H19" stroke-width="2"/><circle class="p-cream" cx="-7" cy="-8" r="3"/></g>`,
    mid: `<g transform="translate(120 56)"><circle class="p-butter-d" r="39"/><circle class="p-butter" r="35"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle class="${['p-coral', 'p-sky', 'p-mint', 'p-lav'][i % 4]}" cx="${Math.sin(i * Math.PI / 4) * 37}" cy="${-Math.cos(i * Math.PI / 4) * 37}" r="3"/>`).join('')}<circle class="p-cream" r="29"/>
      ${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return `<circle class="${i % 3 === 0 ? 'p-berry' : 'p-lav-d'}" cx="${Math.sin(a) * 23}" cy="${-Math.cos(a) * 23}" r="${i % 3 === 0 ? 2.6 : 1.6}"/>`; }).join('')}
      <g class="broken"><path class="ln k-indigo" d="M0 0V-17M0 0l4-3" stroke-width="3" stroke-linecap="round" opacity=".7"/><path class="ln k-indigo" d="M-14-16l10 14-6 8 12 10" stroke-width="1.4" opacity=".55"/></g>
      <g class="fixed"><g class="hand hand-min"><path class="ln k-berry" d="M0 0V-22" stroke-width="3" stroke-linecap="round"/></g><g class="hand hand-hour"><path class="ln k-indigo" d="M0 0V-14" stroke-width="4" stroke-linecap="round"/></g></g><circle class="p-coral" r="3.6"/></g>
      <rect class="p-lav-d" x="108" y="94" width="24" height="14" rx="3"/>
      <g class="fixed"><g class="pendulum"><path class="ln k-butter" d="M120 94v10" stroke-width="2"/><circle class="p-butter" cx="120" cy="106" r="4.4"/></g></g><g class="broken"><path class="ln k-lav" d="M120 94v10" stroke-width="2"/><circle class="p-lav" cx="120" cy="106" r="4.4"/></g>
      <g transform="translate(60 78)"><g class="gearspin"><circle class="p-teal" r="11"/><circle class="ln k-teal-d" r="15" stroke-width="5" stroke-dasharray="4.4 4.4"/><circle class="p-cream" r="4"/></g></g>
      <g transform="translate(176 82)"><g class="gearspin rev"><circle class="p-coral" r="9"/><circle class="ln k-coral-d" r="12.5" stroke-width="4.4" stroke-dasharray="3.6 3.6"/><circle class="p-cream" r="3"/></g></g>`,
    front: `<g class="fixed"><path class="ln k-butter" d="M30 0v26M210 0v22" stroke-width="1.4"/><circle class="p-butter" cx="30" cy="30" r="5"/><circle class="p-cream" cx="30" cy="30" r="3.2"/><circle class="p-butter" cx="210" cy="26" r="5"/><circle class="p-cream" cx="210" cy="26" r="3.2"/></g>
      <rect class="p-wood" x="14" y="86" width="46" height="5" rx="2"/><rect class="p-wood" x="182" y="92" width="46" height="5" rx="2"/><g transform="translate(36 80)"><path class="p-sky" d="M-5-12h10l-3 8 3 8h-10l3-8z" opacity=".85"/><rect class="p-butter-d" x="-7" y="-14" width="14" height="3" rx="1"/><rect class="p-butter-d" x="-7" y="4" width="14" height="3" rx="1"/></g>`,
  }),

  library: () => frame('library', 'Forgotten Library', {
    back: `${base('pat-diamond', 'pat-planks')}<rect class="floor-wood" x="-14" y="106" width="268" height="64" opacity=".0"/><rect class="p-berry-d" x="-14" y="80" width="268" height="22"/><rect class="p-cream" x="-14" y="78" width="268" height="3"/>
      <g transform="translate(120 28)"><circle class="p-cream" r="19"/><circle class="p-teal" r="16"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path class="${['p-butter', 'p-coral', 'p-sky', 'p-lav', 'p-mint', 'p-pink'][i]}" d="M0 0L${Math.sin(i * Math.PI / 3) * 16} ${-Math.cos(i * Math.PI / 3) * 16}A16 16 0 0 1 ${Math.sin((i + 1) * Math.PI / 3) * 16} ${-Math.cos((i + 1) * Math.PI / 3) * 16}z"/>`).join('')}<circle class="p-cream" r="3.6"/><path class="beam" fill="url(#moonBeam)" d="M-14 16h28l30 80h-88z"/></g>
      <rect class="p-wood-d" x="4" y="20" width="84" height="86" rx="3"/><rect class="p-wood-d" x="152" y="20" width="84" height="86" rx="3"/>${[[8, 24], [156, 24]].map(([a, b]) => `<rect class="p-berry-d" x="${a}" y="${b}" width="76" height="78" rx="2"/>`).join('')}
      <path class="p-wood" d="M4 50h84v4H4zM4 78h84v4H4zM152 50h84v4h-84zM152 78h84v4h-84z"/>`,
    mid: `<g class="fixed">${[[10, 48], [10, 76], [10, 104 - 24 * 0], [158, 48], [158, 76]].slice(0, 4).map(([x, y], k) => bookRow(x, y, 8 - (k % 2))).join('')}${bookRow(10, 102, 7)}${bookRow(158, 102, 7)}
        <path class="p-teal" d="M96 60q-6 0-6 8l-1 22h5z" opacity="0"/></g>
      <g class="broken">${bookRow(10, 48, 4, true)}${bookRow(54, 48, 2, true)}${bookRow(10, 76, 5, true)}${bookRow(158, 48, 3, true)}${bookRow(158, 76, 5, true)}${bookRow(10, 102, 3, true)}
        <g transform="translate(104 118) rotate(-10)"><rect class="p-coral" width="20" height="5" rx="1"/></g><g transform="translate(138 120) rotate(8)"><rect class="p-teal" width="22" height="5" rx="1"/></g><g transform="translate(176 118) rotate(-6)"><rect class="p-butter" width="18" height="5" rx="1"/></g>
        <path class="p-wood" d="M210 110l12-60 4 1-12 60z"/></g>
      <g class="fixed"><path class="p-wood" d="M206 106l8-80 5 1-8 80z"/><path class="ln k-wood-d" d="M208 90h12M210 70h12M212 50h12M213 34h12" stroke-width="2"/></g>
      <path class="p-teal" d="M92 112q-4-22 6-30h44q10 8 6 30z"/><rect class="p-teal-d" x="88" y="104" width="64" height="12" rx="6"/><rect class="p-coral" x="98" y="95" width="44" height="12" rx="6"/><path class="p-teal-d" d="M92 112h8v8h-8zM140 112h8v8h-8z"/>
      <g class="fixed"><ellipse class="p-cream" cx="120" cy="126" rx="42" ry="7" opacity=".75"/><rect class="p-butter" x="171" y="70" width="3" height="40"/><path class="p-coral" d="M163 70h19l-4-12h-11z"/><circle cx="172" cy="66" r="14" fill="url(#warmGlow)"/></g>`,
    front: `<g class="fixed"><g class="floatbook"><path class="p-lav" d="M44 58q10-6 20 0v20q-10-6-20 0z"/><path class="ln k-berry-d" d="M54 60v20" stroke-width="1.4"/></g><g class="floatbook slow"><path class="p-butter" d="M178 40q10-6 20 0v18q-10-6-20 0z"/><path class="ln k-coral-d" d="M188 42v18" stroke-width="1.4"/></g><g class="floatbook fast"><path class="p-mint" d="M118 54q8-5 16 0v14q-8-5-16 0z"/></g></g>`,
  }),

  potion: () => frame('potion', 'Potion Room', {
    back: `${base('pat-dots')}<rect class="p-coral" x="-14" y="84" width="268" height="18"/><rect fill="url(#pat-stripes)" x="-14" y="84" width="268" height="18"/><rect class="p-cream" x="-14" y="81" width="268" height="3"/>
      <g transform="translate(206 30)"><circle class="p-cream" r="20"/><circle class="p-lav" r="17"/><path class="p-butter" d="M5-8a9 9 0 1 0 5 12 7 7 0 0 1-5-12z"/><circle class="p-cream" cx="-8" cy="-6" r="1.3"/><circle class="p-cream" cx="-4" cy="8" r="1.1"/></g>
      <g class="ln k-moss"><path d="M20 0v18M44 0v14" stroke="#6cb88b" stroke-width="1.6"/></g><path class="p-mint-d" d="M14 18h12l-2 16h-8zM38 14h12l-2 14h-8z"/><path class="p-coral" d="M18 34q2 6 4 0zM42 28q2 6 4 0z"/>
      <rect class="p-wood" x="4" y="46" width="76" height="5" rx="2"/><rect class="p-wood" x="4" y="74" width="76" height="5" rx="2"/><rect class="p-wood" x="160" y="46" width="76" height="5" rx="2"/><rect class="p-wood" x="160" y="74" width="76" height="5" rx="2"/>`,
    mid: `<g class="fixed">${bottle(14, 45, 'p-coral')}${bottle(30, 45, 'p-butter')}${bottle(46, 45, 'p-lav')}${bottle(62, 45, 'p-teal')}${bottle(14, 73, 'p-lav')}${bottle(30, 73, 'p-mint')}${bottle(46, 73, 'p-coral')}${bottle(62, 73, 'p-sky')}
        ${bottle(170, 45, 'p-mint')}${bottle(186, 45, 'p-pink')}${bottle(202, 45, 'p-sky')}${bottle(218, 45, 'p-butter')}${bottle(170, 73, 'p-teal')}${bottle(186, 73, 'p-lav')}${bottle(202, 73, 'p-coral')}${bottle(218, 73, 'p-mint')}</g>
      <g class="broken">${bottle(14, 45, '', true)}${bottle(30, 45, '', false).replace('p-cream" opacity=".55"', 'p-silver" opacity=".7"')}${bottle(46, 45, '', true)}${bottle(62, 73, '', true)}${bottle(170, 45, '', true)}${bottle(202, 45, '', true)}${bottle(186, 73, '', true)}${bottle(218, 73, '', true)}</g>
      <g transform="translate(120 0)"><path class="p-wood-d" d="M-30 112l8-18h44l8 18z"/><path class="p-berry-d" d="M-30 66q-6 24 10 38 10 6 20 6t20-6q16-14 10-38z"/><ellipse class="p-berry" cy="66" rx="30" ry="8"/>
        <ellipse class="ln k-berry-d" cy="66" rx="30" ry="8" stroke-width="3"/><g class="fixed"><ellipse class="brew" cy="66" rx="25" ry="5.4"/><g class="bubbles"><circle cx="-10" cy="60" r="4"/><circle cx="6" cy="54" r="3"/><circle cx="14" cy="62" r="2.4"/></g><g transform="translate(-12 112)">${flame(0, 0, 1.3)}${flame(12, 2, 1.5)}${flame(24, 0, 1.2)}</g></g>
        <g class="broken"><ellipse class="p-indigo" cy="66" rx="25" ry="5" opacity=".55"/><path class="ln k-indigo" d="M-14 80l8 10-6 8M16 74l-4 12 8 6" stroke-width="1.6" opacity=".6"/><path class="p-silver" d="M-18 116l12-4 4 6-12 4zM6 118l14-2 2 5-14 3z"/></g></g>
      <g transform="translate(112 104)" opacity="0"></g>`,
    front: `<g class="fixed bubbles big"><circle cx="100" cy="46" r="3.6"/><circle cx="140" cy="40" r="2.8"/><circle cx="150" cy="56" r="3.2"/><circle cx="92" cy="60" r="2.2"/></g>
      <g transform="translate(26 112)"><rect class="p-wood" x="-20" y="-4" width="40" height="5" rx="2"/><path class="p-cream" d="M-14-14l14 3 14-3v12l-14 3-14-3z"/><path class="ln k-coral" d="M-10-10l8 2M-10-6l8 2M4-8l8-2M4-4l8-2" stroke-width="1.4"/></g>`,
  }),

  mirror: () => frame('mirror', 'Mirror Chamber', {
    back: `${base('pat-diamond', 'pat-checker')}<rect class="p-lav" x="-14" y="86" width="268" height="16"/><rect class="p-silver" x="-14" y="83" width="268" height="3"/>
      ${curtain(4, -4, 90, 'p-lav-d')}${curtain(48, -4, 90, 'p-lav-d', -1)}${curtain(190, -4, 90, 'p-lav-d')}${curtain(236, -4, 90, 'p-lav-d', -1)}
      <g class="fixed">${[40, 90, 150, 200].map((x, i) => `<g transform="translate(${x} 0)"><path class="ln k-silver" d="M0 -4v14" stroke-width="1.2"/><path class="${['p-pink', 'p-sky', 'p-lav', 'p-mint'][i]}" d="M0 10l5 6-5 8-5-8z"/></g>`).join('')}</g>`,
    mid: `<g transform="translate(120 58)"><ellipse class="p-silver" rx="39" ry="52"/><ellipse class="ln k-lav" rx="39" ry="52" stroke-width="3"/>${[-30, -15, 0, 15, 30].map((a, i) => `<circle class="${['p-coral', 'p-butter', 'p-sky', 'p-butter', 'p-coral'][i]}" cx="${Math.sin(a * Math.PI / 180) * 39}" cy="${-Math.cos(a * Math.PI / 180) * 52}" r="3.2"/>`).join('')}
        <ellipse class="mirror-glass" rx="32" ry="45"/><g class="fixed"><ellipse fill="url(#glassShine)" rx="32" ry="45"/><path class="ln k-cream" d="M-18-24q6-10 18-12M-22-10q2-6 6-10" stroke-width="3.4" stroke-linecap="round" opacity=".9"/><path d="M-30 20L0-10 30 -40" stroke="url(#rainbow)" stroke-width="5" opacity=".6" fill="none"/></g>
        <g class="broken"><ellipse class="p-cream" rx="32" ry="45" opacity=".35"/><path class="ln k-indigo" d="M-4-40l8 22-12 14 14 18-6 20M16-30l-8 18 14 10" stroke-width="1.6" opacity=".5"/></g></g>
      <path class="p-silver" d="M110 108l-8 12h36l-8-12z"/>
      ${[[40, 'p-sky'], [200, 'p-lav']].map(([x, c]) => `<rect class="p-silver" x="${x - 12}" y="92" width="24" height="16" rx="3"/><rect class="p-lav" x="${x - 15}" y="106" width="30" height="5" rx="2"/><g class="crystal-bob" ><path class="${c}" d="M${x} 56l11 14-5 22H${x - 6}l-5-22z" opacity=".95"/><path class="ln k-cream" d="M${x - 11} 70h22M${x} 56l-4 14 4 22 4-22z" stroke-width="1.2" opacity=".7"/></g>`).join('')}`,
    front: `<g class="fixed"><g class="floatbook"><path class="p-pink" d="M70 30l6 8-6 12-6-12z"/></g><g class="floatbook slow"><path class="p-mint" d="M172 24l6 8-6 12-6-12z"/></g><g class="floatbook fast"><path class="p-butter" d="M150 82l4 6-4 8-4-8z"/></g></g>
      <g class="broken"><ellipse class="p-cream" cx="120" cy="96" rx="60" ry="8" opacity=".35"/></g>`,
  }),

  garden: () => frame('garden', 'Forgotten Garden', {
    back: `<rect x="-14" y="-14" width="268" height="124" fill="url(#skyWin)"/><g class="fixed"><circle class="p-butter" cx="196" cy="26" r="13"/><circle cx="196" cy="26" r="26" fill="url(#warmGlow)"/></g>
      <g class="p-cream" opacity=".95"><ellipse cx="50" cy="26" rx="22" ry="7"/><ellipse cx="62" cy="21" rx="14" ry="7"/><ellipse cx="150" cy="38" rx="20" ry="6"/><ellipse cx="160" cy="33" rx="12" ry="6"/></g>
      <path class="p-mint" d="M-14 86q40-24 80-4t90-8q40-16 90 8v32H-14z" opacity=".9"/><path class="p-mint-d" d="M-14 96q50-16 90 0t100-2q30-6 64 4v20H-14z"/>
      <path class="ln k-cream" d="M-4 106V30q0-22 24-22M244 106V30q0-22-24-22M20 8h200M60 8v22M120 8v22M180 8v22" stroke-width="3.4"/>
      <rect class="grass" x="-14" y="104" width="268" height="64"/><path class="p-cream" d="M110 150q8-22 10-46h0q2 24 10 46z" opacity=".8"/>`,
    mid: `<path class="ln k-lav-d" d="M92 106V60a28 28 0 0 1 56 0v46" stroke-width="5"/><path class="ln k-cream" d="M92 106V60a28 28 0 0 1 56 0v46" stroke-width="2"/>
      <g class="fixed">${[[96, 82, 'p-pink'], [100, 62, 'p-butter'], [112, 42, 'p-coral'], [128, 40, 'p-pink'], [142, 60, 'p-butter'], [144, 84, 'p-lav'], [120, 33, 'p-sky']].map(([x, y, c]) => `<circle class="p-mint-d" cx="${x}" cy="${y}" r="6"/><circle class="${c}" cx="${x}" cy="${y}" r="3.6"/>`).join('')}</g>
      <g class="broken"><path class="ln k-butter-d" d="M94 100c-4-14 6-18 2-30M146 100c4-14-6-18-2-30M100 50q10-12 22-6" stroke-width="2.4"/><circle class="p-butter-d" cx="96" cy="74" r="2.4"/><circle class="p-butter-d" cx="146" cy="78" r="2.4"/></g>
      <g class="hedge"><path class="p-mint-d" d="M-14 108v-14q10-10 22-4t24-4 24 4 16-6v24z"/><path class="p-mint-d" d="M154 108v-14q10-10 22-4t24-4 24 4 20-6v24z"/>
        <g class="fixed">${[10, 36, 56, 178, 206, 226].map((x, i) => `<circle class="${['p-pink', 'p-butter', 'p-coral', 'p-sky', 'p-pink', 'p-lav'][i]}" cx="${x}" cy="${94 + (i % 2) * 3}" r="3.8"/>`).join('')}</g></g>
      <g transform="translate(120 106)"><ellipse class="p-sky-d" cy="14" rx="30" ry="7"/><path class="p-cream" d="M-26 14q0 -14 4 -18h44q4 4 4 18z"/><ellipse class="fountain-water p-sky" cy="-3" rx="22" ry="4.4"/><rect class="p-cream" x="-4" y="-22" width="8" height="20" rx="2"/><ellipse class="p-cream" cy="-22" rx="12" ry="3.4"/>
        <g class="fixed"><path class="ln k-sky" d="M0-24q-14-10-22 4M0-24q14-10 22 4M0-24v-8" stroke-width="2.6" fill="none"/><path d="M-34 8q34-48 68 0" stroke="url(#rainbow)" stroke-width="4" fill="none" opacity=".7"/></g><g class="broken"><path class="p-indigo" d="M-18-2h36v3h-36z" opacity=".25"/></g></g>`,
    front: `<g class="fixed">${[16, 40, 66, 168, 196, 224].map((x, i) => `<g transform="translate(${x} ${124 + (i % 2) * 4})"><g class="bloom" style="--d:${i * 0.2}s"><path class="ln k-mint-d" d="M0 8V-4" stroke-width="2.4"/><circle class="fl fl${i % 4}" cy="-8" r="${6 + (i % 3)}"/><circle class="p-butter" cy="-8" r="2.4"/></g></g>`).join('')}
        <g class="flutter"><path class="p-coral" d="M70 40q-8-8-10 0t10 6zM70 40q8-8 10 0t-10 6z"/></g><g class="flutter slow"><path class="p-lav" d="M170 60q-8-8-10 0t10 6zM170 60q8-8 10 0t-10 6z"/></g></g>
      <g class="broken"><path class="ln k-butter-d" d="M14 130q4-10 0-18M40 134q-2-10 4-16M200 132q6-8 2-18M226 130q-4-10 0-16" stroke-width="2.2"/><circle class="p-butter-d" cx="14" cy="112" r="2.6"/><circle class="p-butter-d" cx="44" cy="118" r="2.6"/></g>`,
  }),

  heart: () => frame('heart', 'Heart of Hollow House', {
    back: `<rect class="wall" x="-14" y="-14" width="268" height="124"/><rect x="-14" y="-14" width="268" height="124" fill="url(#pat-stars)"/><rect x="-14" y="-14" width="268" height="124" fill="url(#wallLight)"/><rect class="floor" x="-14" y="106" width="268" height="64"/><rect x="-14" y="106" width="268" height="64" fill="url(#pat-diamond)"/>
      <g class="fixed"><g class="rays" opacity=".5">${[...Array(10)].map((_, i) => `<path fill="${['#FF9D91', '#FFD978', '#A8DDBB', '#91CFF5', '#B9A7F5'][i % 5]}" d="M120 64L${120 + Math.sin(i * 0.628 - 0.1) * 160} ${64 - Math.cos(i * 0.628 - 0.1) * 160}L${120 + Math.sin(i * 0.628 + 0.1) * 160} ${64 - Math.cos(i * 0.628 + 0.1) * 160}z" opacity=".5"/>`).join('')}</g></g>
      ${[[22, 'a'], [196, 'b']].map(([x]) => `<g transform="translate(${x} 14)"><path class="p-cream" d="M-3 90V26a22 22 0 0 1 48 0v64z"/>${['p-coral', 'p-butter', 'p-mint', 'p-sky', 'p-lav', 'p-pink'].map((c, i) => `<rect class="${c}" x="${(i % 2) * 20 + 1}" y="${14 + Math.floor(i / 2) * 25}" width="19" height="23" rx="3" opacity=".95"/>`).join('')}<path class="p-cream" d="M-3 90h48v4H-3z"/></g>`).join('')}`,
    mid: `<g transform="translate(120 112)"><ellipse class="p-lav-d" rx="64" ry="9"/><ellipse class="ln k-butter" rx="64" ry="9" stroke-width="2"/><ellipse class="rune-ring" rx="46" ry="6.4" fill="none" stroke-width="2.6" stroke-dasharray="4 5"/></g>
      <path class="p-cream" d="M100 112l4-14h32l4 14z"/><rect class="p-butter" x="96" y="108" width="48" height="6" rx="2"/><path class="p-lav" d="M106 98h28l-3-10h-22z"/>
      <g class="broken"><path class="p-lav" opacity=".9" d="M120 88C80 62 86 24 108 26c8 0 12 6 12 12 0-6 4-12 12-12 22-2 28 36-12 62z"/><path class="ln k-indigo" d="M118 32l-6 20 10 12-8 16" stroke-width="2" opacity=".55"/></g>
      <g class="fixed"><circle cx="120" cy="58" r="64" fill="url(#violetGlow)" class="pulse"/><g class="heartbeat"><path fill="url(#heartGrad)" stroke="#7a3fa0" stroke-width="2.4" stroke-linejoin="round" d="M120 88C80 62 86 24 108 26c8 0 12 6 12 12 0-6 4-12 12-12 22-2 28 36-12 62z"/><path class="ln k-cream" d="M102 38q4-8 12-6" stroke-width="4" stroke-linecap="round"/><path class="ln k-cream" d="M120 40v44M104 52l16 14 16-14" stroke-width="1.4" opacity=".35"/></g>
        <g class="orbit"><path class="p-sky" d="M60 50l7 9-7 13-7-13z"/><path class="p-butter" d="M188 44l6 8-6 12-6-12z"/><path class="p-pink" d="M170 88l5 7-5 10-5-10z"/><path class="p-mint" d="M72 92l5 7-5 10-5-10z"/></g></g>`,
    front: `<g class="fixed">${[28, 74, 168, 214].map((x, i) => `<g transform="translate(${x} ${110 + (i % 2) * 8})"><path class="spk ${SPARK_CLS[i]}" d="M0-6l1.8 4.2 4.2 1.8-4.2 1.8L0 6l-1.8-4.2L-6 0l4.2-1.8z" style="--d:${i * 0.5}s"/></g>`).join('')}</g>`,
  }),
};

export function roomScene(id) {
  return (SCENES[id] || SCENES.entrance)();
}

/* ---------- Title and map art ---------- */

export function titleMansion() {
  const win = (x, y, w, h, d) => `<g><rect class="mframe" x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${h + 4}" rx="${(w + 4) / 2}"/><rect class="mwin" x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" style="--d:${d}s"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#FFF4DF" stroke-width="1.2" opacity=".8"/></g>`;
  const lantern = (x, y, c, d) => `<g class="lantern" style="--d:${d}s"><path d="M${x} ${y - 14}v14" stroke="#292746" stroke-opacity=".4" stroke-width="1"/><ellipse class="${c}" cx="${x}" cy="${y + 6}" rx="6" ry="8"/><ellipse cx="${x}" cy="${y + 6}" rx="12" ry="14" fill="url(#warmGlow)"/></g>`;
  return `<svg class="title-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A colourful magical mansion at twilight with glowing windows, floating lanterns and a crescent moon" style="overflow:visible">
  <g class="tl tl0"><g class="stars-far">${[...Array(30)].map((_, i) => `<path class="${SPARK_CLS[i % 6]}" transform="translate(${(i * 97 + 31) % 560 - 80} ${(i * 53 + 13) % 150 + 4}) scale(${0.5 + (i % 3) * 0.3})" d="M0-4l1.2 2.8 2.8 1.2-2.8 1.2L0 4l-1.2-2.8L-4 0l2.8-1.2z" style="--d:${(i * 0.37) % 4}s"/>`).join('')}</g>
    <g class="moon"><circle cx="310" cy="70" r="46" fill="url(#violetGlow)" opacity=".8"/><path d="M322 40a30 30 0 1 0 0 60 23 23 0 1 1 0-60z" fill="#FFF4DF"/><path d="M322 40a30 30 0 1 0 0 60 23 23 0 1 1 0-60z" fill="#FFD978" opacity=".35"/></g>
    <g class="cloud c1"><ellipse cx="70" cy="64" rx="34" ry="11" fill="#FFF4DF" opacity=".85"/><ellipse cx="92" cy="56" rx="22" ry="10" fill="#FFF4DF" opacity=".85"/></g><g class="cloud c2"><ellipse cx="200" cy="38" rx="28" ry="9" fill="#FFC9D6" opacity=".8"/><ellipse cx="216" cy="32" rx="16" ry="8" fill="#FFC9D6" opacity=".8"/></g></g>
  <g class="tl tl1"><path d="M-300 262Q-150 150 20 232T220 212Q330 160 500 244L700 262v60H-300z" fill="#A8DDBB"/><path d="M-300 270Q-120 200 60 252T260 236Q380 206 700 270v60H-300z" fill="#65C9C0"/>${lantern(48, 126, 'p-coral', 0)}${lantern(352, 150, 'p-teal', 1.4)}${lantern(30, 176, 'p-butter', 2.2)}${lantern(378, 108, 'p-lav', 0.7)}</g>
  <g class="tl tl2"><rect x="84" y="176" width="46" height="88" fill="#E3D3FF"/><path d="M76 178l31-36 31 36z" fill="#A96BC7"/><rect x="270" y="170" width="50" height="94" fill="#E3D3FF"/><path d="M262 172l33-38 33 38z" fill="#A96BC7"/>
    <rect x="116" y="150" width="168" height="114" fill="#FFF4DF"/><path d="M104 152L200 84l96 68z" fill="#65C9C0"/><path d="M104 152L200 84l96 68" fill="none" stroke="#3a9a92" stroke-width="3"/><path d="M130 152l70-50 70 50" fill="none" stroke="#FFD978" stroke-width="2.4" opacity=".8"/>
    <rect x="182" y="58" width="36" height="96" fill="#FFE9C7"/><path d="M174 62l26-44 26 44z" fill="#FF9D91"/><path d="M200 18v-14" stroke="#292746" stroke-width="2"/><path d="M200 4l16 5-16 5z" fill="#FFD978"/><rect x="262" y="104" width="14" height="34" fill="#A96BC7"/>
    <path d="M116 190h168" stroke="#FF9D91" stroke-width="5"/><path d="M84 200h46M270 196h50" stroke="#65C9C0" stroke-width="4"/>
    ${win(192, 74, 16, 28, 0)}${win(138, 176, 18, 30, 1.3)}${win(170, 176, 18, 30, 2.1)}${win(212, 176, 18, 30, 0.6)}${win(244, 176, 18, 30, 3.2)}${win(94, 204, 16, 26, 2.7)}${win(290, 200, 16, 26, 1.8)}${win(192, 118, 16, 24, 4)}
    <path d="M178 264v-40a22 22 0 0 1 44 0v40z" fill="#FF9D91" stroke="#e8736a" stroke-width="3"/><path d="M200 202v62" stroke="#e8736a" stroke-width="2"/><circle cx="194" cy="236" r="2.4" fill="#FFD978"/><circle cx="206" cy="236" r="2.4" fill="#FFD978"/></g>
  <g class="tl tl3"><path d="M-300 270Q-100 236 100 262T400 258Q560 246 700 270v60H-300z" fill="#7FCB8F"/><path d="M-300 284Q-60 262 120 280T420 278Q560 270 700 288v50H-300z" fill="#5DB87A"/><path d="M178 300Q200 276 190 264h20Q200 276 222 300z" fill="#FFD978" opacity=".95"/>
    ${[[40, 276, '#FF9EC4'], [70, 284, '#FFD978'], [110, 278, '#B9A7F5'], [296, 280, '#FF9D91'], [330, 286, '#91CFF5'], [360, 276, '#FF9EC4'], [8, 288, '#FFD978']].map(([x, y, c], i) => `<g transform="translate(${x} ${y})"><path d="M0 0v10" stroke="#3f8a64" stroke-width="2.2"/><circle cy="-2" r="6" fill="${c}"/><circle cy="-2" r="2.4" fill="#FFF4DF"/></g>`).join('')}
    ${[[150, 270], [260, 272], [320, 268]].map(([x, y], i) => `<circle class="firefly" cx="${x}" cy="${y}" r="2.2" fill="#FFD978" style="--d:${i * 0.8}s"/>`).join('')}</g>
  </svg>`;
}

/** Roof/tower banner for the map. `glow` 0..1 is derived from real restoration. */
export function mapRoof(glow) {
  const g = Math.max(0, Math.min(1, glow));
  return `<svg class="map-roof" viewBox="0 0 360 96" role="img" aria-label="Hollow House roof. ${Math.round(g * 100)} percent restored." style="--glow:${g.toFixed(2)}">
  <path d="M6 94L180 10l174 84z" fill="#65C9C0" stroke="#3a9a92" stroke-width="3" stroke-linejoin="round"/>
  <g fill="#3a9a92" opacity=".5">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${30 + i * 44} 92q22-14 44 0z" opacity=".6"/>`).join('')}</g>
  <path d="M60 92l120-56 120 56" fill="none" stroke="#FFD978" stroke-width="3" opacity=".9"/>
  <rect x="266" y="20" width="18" height="40" fill="#A96BC7" stroke="#7a3fa0" stroke-width="2"/><rect x="262" y="16" width="26" height="7" rx="2" fill="#FF9D91"/>
  <circle class="smoke" cx="276" cy="8" r="6"/><circle class="smoke s2" cx="284" cy="0" r="4"/>
  <path d="M180 10V-2" stroke="#292746" stroke-width="2"/><path d="M180-2l14 4-14 4z" fill="#FF9D91"/>
  <circle class="roof-window" cx="180" cy="56" r="15"/><path class="roof-mullion" d="M180 41v30M165 56h30"/><circle class="roof-window" cx="116" cy="72" r="8"/><circle class="roof-window" cx="244" cy="72" r="8"/>
  </svg>`;
}

const ROT = { up: 0, right: 90, down: 180, left: 270 };
/** Chevron arrow icon pointing in `dir`. */
export const chevronSvg = (dir) => `<svg class="chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path transform="rotate(${ROT[dir] || 0} 12 12)" d="M5 15l7-7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const closeSvg = () => '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';
export const checkSvg = () => '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 13l5 5 9-11" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
