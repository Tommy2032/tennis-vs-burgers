// l2art/props.js - the set-piece props and effects of Level 2 as vector art (same sizes and anchors as the old pixel art, so
// the game code does not change): bridge posts with ropes and planks, the fallen-tree branch, tunnel roots, the thicket, the vine
// and swinging log, the rolling log, the hollow tree arch, the ambush bush, the leaping burger, particles and the flying racket.
const R = require('./raster');
const burger = require('./burger');
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = n => +n.toFixed(2);
const FOL = ['#6FB08A', '#4C8A62', '#33694A', '#224A36', '#163426', '#0F241B'];
const lin = (id, stops, x1 = 0, y1 = 0, x2 = 1, y2 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rad = (id, cx, cy, r, stops) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
const OPT = { outline: '#08110D', dither: 5, rim: { color: '#C3CCD8', amount: 0.38 } };
const WARM = { outline: '#1F150E', dither: 5, rim: { color: '#C3CCD8', amount: 0.34 } };
const S = (name, w, h, ax, ay, body, defs, opts = OPT) => ({ name, w, h, ax, ay, svg: R.svgDoc(w, h, body, defs || ''), opts });
const BARK = lin('bk', [[0, '#8A6249'], [0.3, '#6B5040'], [0.7, '#4A3529'], [1, '#22180F']], 0, 0, 0, 1);

function barkLines(r, x0, x1, y0, y1, n, col = '#22180F') {
  let s = '';
  for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); s += `<path d="M${f(x)} ${f(y)} h${f(3 + r() * 9)}" stroke="${col}" stroke-width="0.7" opacity="${f(0.5 + r() * 0.4)}" stroke-linecap="round"/>`; }
  return s;
}

// ---- the fallen tree across the path (slide under it): boulder under the left end, the torn-up root plate at the right
function branch(name, seed, W, H) {
  const r = rng(seed), cx = W / 2, bottom = H - 26, d = 12, top = bottom - d + 1;
  const defs = BARK + lin('rk', [[0, '#C3CCD8'], [0.4, '#76838F'], [1, '#2A313A']], 0, 0, 1, 1) + rad('pl', 0.35, 0.3, 0.9, [[0, '#4A3529'], [0.6, '#33241C'], [1, '#1F150E']]);
  let b = `<ellipse cx="${cx - 88}" cy="${H - 1}" rx="15" ry="27" fill="url(#rk)"/><path d="M${cx - 100} ${H - 22} Q${cx - 88} ${H - 30} ${cx - 76} ${H - 20}" fill="none" stroke="#4A7D3E" stroke-width="3" stroke-linecap="round"/>`;
  b += `<circle cx="${cx + 92}" cy="${top + d / 2}" r="24" fill="url(#pl)"/>`;
  for (let k = 0; k < 11; k++) { const a = r() * 6.28, len = 16 + r() * 16; b += `<path d="M${f(cx + 92 + Math.cos(a) * 8)} ${f(top + 6 + Math.sin(a) * 8)} q${f(Math.cos(a) * len * 0.6)} ${f(Math.sin(a) * len * 0.6 + 4)} ${f(Math.cos(a) * len)} ${f(Math.sin(a) * len + 8)}" fill="none" stroke="#4A3529" stroke-width="${f(1.6 + r() * 1.4)}" stroke-linecap="round"/>`; }
  b += `<rect x="${cx + 80}" y="${H - 9}" width="26" height="8" fill="#1F150E"/>`;
  b += `<path d="M${cx - 100} ${top + 2} Q${cx - 6} ${top - 3} ${cx + 88} ${top + 2} L${cx + 88} ${top + d + 2} Q${cx - 6} ${top + d - 3} ${cx - 100} ${top + d + 2} Z" fill="url(#bk)"/>`;
  b += barkLines(r, cx - 96, cx + 70, top + 1, top + d, 22);
  b += `<path d="M${cx - 100} ${top + 2.6} Q${cx - 6} ${top - 2.4} ${cx + 88} ${top + 2.6}" fill="none" stroke="#B88B6C" stroke-width="1.3" opacity="0.7"/>`;
  b += `<ellipse cx="${cx - 100}" cy="${top + d / 2 + 2}" rx="3" ry="${d / 2}" fill="#F6B85A"/>`;
  for (let x = cx - 96; x < cx + 70; x += 5 + r() * 6) { const len = 2 + r() * 5, y = Math.min(bottom + 3, H - 22 - 1); b += `<path d="M${f(x)} ${top + d} l${f((r() - 0.5) * 1.4)} ${f(Math.min(len, H - 22 - (top + d)))}" stroke="${r() < 0.5 ? FOL[1] : FOL[2]}" stroke-width="1.2" stroke-linecap="round"/>`; }
  for (let k = 0; k < 7; k++) { const x = cx - 90 + r() * 160; b += `<ellipse cx="${f(x)}" cy="${top - 1.5}" rx="${f(3 + r() * 3)}" ry="1.8" fill="${r() < 0.5 ? '#4A7D3E' : FOL[1]}" opacity="0.9"/>`; }
  return S(name, W, H, W / 2, 1, b, defs, { ...OPT, rim: { color: '#C3CCD8', amount: 0.3 } });
}

// ---- tunnel roots: two root legs beyond the path and a bar across at 1 m (slide under), rootlets hanging from it
function roots(name, seed, W, H) {
  const r = rng(seed), cx = W / 2, bottom = H - 26, d = 12, top = bottom - d + 1;
  const defs = BARK + lin('bkh', [[0, '#8A6249'], [0.45, '#6B5040'], [1, '#22180F']]);
  let b = '';
  for (const side of [-1, 1]) {
    const px = cx + side * 92;
    b += `<path d="M${px - 7} ${top - 2} Q${px - 8} ${H * 0.6} ${px - 14} ${H - 1} L${px + 14} ${H - 1} Q${px + 8} ${H * 0.6} ${px + 7} ${top - 2} Z" fill="url(#bkh)"/>`;
    b += barkLines(r, px - 6, px + 6, top, H - 4, 10);
    for (const k of [-1, 1]) b += `<path d="M${px + k * 8} ${H - 8} q${k * 8} 1 ${k * 14} 7" fill="none" stroke="#4A3529" stroke-width="2.2" stroke-linecap="round"/>`;
  }
  b += `<path d="M${cx - 98} ${top} Q${cx} ${top - 4} ${cx + 98} ${top} L${cx + 98} ${top + d} Q${cx} ${top + d - 4} ${cx - 98} ${top + d} Z" fill="url(#bk)"/>`;
  b += barkLines(r, cx - 94, cx + 94, top + 1, top + d, 26);
  b += `<path d="M${cx - 98} ${top + 0.8} Q${cx} ${top - 3.2} ${cx + 98} ${top + 0.8}" fill="none" stroke="#B88B6C" stroke-width="1.2" opacity="0.7"/>`;
  for (let x = cx - 90; x < cx + 90; x += 4 + r() * 5) b += `<path d="M${f(x)} ${top + d - 1} q${f((r() - 0.5) * 2)} ${f(2 + r() * 4)} ${f((r() - 0.5) * 2)} ${f(Math.min(7, H - 22 - (top + d)))}" fill="none" stroke="#4A3529" stroke-width="1.1" stroke-linecap="round"/>`;
  return S(name, W, H, W / 2, 1, b, defs, WARM);
}

function thicket(name, seed, W, H) {
  const r = rng(seed);
  const defs = rad('blob', 0.3, 0.28, 0.9, [[0, FOL[1]], [0.5, FOL[2]], [1, FOL[4]]]) + BARK;
  let b = '';
  for (let i = 0; i < 18; i++) { const x = 8 + r() * (W - 16), y = H * 0.35 + r() * H * 0.5, rr = 7 + r() * 8; b += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="url(#blob)"/>`; }
  b += `<rect x="2" y="${H - 8}" width="${W - 4}" height="7" rx="3" fill="${FOL[4]}"/>`;
  for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * (H - 8); b += `<path d="M${f(x)} ${f(y)} l${f((r() - 0.5) * 6)} ${f((r() - 0.5) * 6)}" stroke="${r() < 0.5 ? '#4A3529' : '#8A6249'}" stroke-width="0.7"/>`; }
  for (let i = 0; i < 26; i++) b += `<ellipse cx="${f(r() * W)}" cy="${f(r() * (H - 10))}" rx="1.8" ry="1" fill="${r() < 0.5 ? '#8CCF5C' : FOL[0]}" opacity="0.55"/>`;
  b += `<path d="M2 ${H - 4} L${W - 6} 4" stroke="url(#bk)" stroke-width="3.4" stroke-linecap="round"/><path d="M${W - 2} ${H - 6} L6 6" stroke="url(#bk)" stroke-width="3.4" stroke-linecap="round"/>`;
  b += `<path d="M2 ${H - 5.4} L${W - 6} 2.6 M${W - 2} ${H - 7.4} L6 4.6" stroke="#B88B6C" stroke-width="0.7" opacity="0.7"/>`;
  return S(name, W, H, W / 2, 1, b, defs);
}

// ---- a hanging vine with a thorny leaf bundle (pivot at the top)
function vine(name) {
  const W = 26, H = 78, cx = 13, r = rng(91);
  const defs = rad('bl', 0.32, 0.28, 0.85, [[0, FOL[0]], [0.4, FOL[1]], [0.75, FOL[2]], [1, FOL[3]]]);
  let b = `<path d="M${cx} 0 Q${cx + 2} 20 ${cx - 1} 44 T${cx} ${H - 14}" fill="none" stroke="#8A6249" stroke-width="2.6" stroke-linecap="round"/><path d="M${cx - 0.8} 0 Q${cx + 1.2} 20 ${cx - 1.8} 44 T${cx - 0.8} ${H - 14}" fill="none" stroke="#C9C3B8" stroke-width="0.8" opacity="0.8"/>`;
  for (let y = 6; y < H - 20; y += 7) b += `<ellipse cx="${cx + (y % 14 ? 3 : -3)}" cy="${y}" rx="2.4" ry="1.2" fill="${FOL[1]}" transform="rotate(${y % 14 ? 25 : -25} ${cx} ${y})"/>`;
  b += `<circle cx="${cx}" cy="${H - 12}" r="10.5" fill="url(#bl)"/>`;
  for (let k = 0; k < 14; k++) { const a = r() * 6.28, d = r() * 8; b += `<ellipse cx="${f(cx + Math.cos(a) * d)}" cy="${f(H - 12 + Math.sin(a) * d)}" rx="2" ry="1" fill="${Math.cos(a) < 0 ? '#8CCF5C' : FOL[4]}" opacity="0.6"/>`; }
  for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; b += `<path d="M${f(cx + Math.cos(a) * 9)} ${f(H - 12 + Math.sin(a) * 9)} l${f(Math.cos(a) * 3)} ${f(Math.sin(a) * 3)}" stroke="#F06A62" stroke-width="1.3" stroke-linecap="round"/>`; }
  return S(name, W, H, cx, 0, b, defs);
}

function swinger(name) {
  const W = 52, H = 78, cx = 26, ly = H - 14, r = rng(12);
  const defs = BARK + rad('end', 0.4, 0.4, 0.85, [[0, '#FFE3A6'], [0.6, '#F6B85A'], [1, '#DC8D2C']]);
  let b = '';
  for (const s of [-1, 1]) b += `<path d="M${cx} 0 L${cx + s * 20} ${ly}" stroke="#8A6249" stroke-width="2.2"/><path d="M${cx - 0.6} 0 L${cx + s * 20 - 0.6} ${ly}" stroke="#C9C3B8" stroke-width="0.7" opacity="0.8"/>`;
  b += `<rect x="3" y="${ly}" width="${W - 6}" height="12" rx="4" fill="url(#bk)"/>`;
  b += barkLines(r, 6, W - 6, ly + 1, ly + 11, 9);
  b += `<path d="M5 ${ly + 1.4} L${W - 5} ${ly + 1.4}" stroke="#B88B6C" stroke-width="1" opacity="0.7"/>`;
  for (const x of [cx - 14, cx - 2, cx + 10]) b += `<rect x="${x}" y="${ly - 0.5}" width="3" height="13" fill="#76838F"/><rect x="${x}" y="${ly - 0.5}" width="1.2" height="13" fill="#C3CCD8"/>`;
  for (const x of [3, W - 3]) b += `<ellipse cx="${x}" cy="${ly + 6}" rx="2.6" ry="6" fill="url(#end)"/>`;
  return S(name, W, H, cx, 0, b, defs, WARM);
}

// ---- the rolling log: bark bands crawl round it (phase), cut ends with rings
function rollLog(name, phase, W, H) {
  const d = 28, top = H - d - 1, capW = 6, r = rng(77);
  const defs = lin('bk', [[0, '#8A6249'], [0.25, '#6B5040'], [0.7, '#4A3529'], [1, '#22180F']], 0, 0, 0, 1) + rad('end', 0.45, 0.4, 0.85, [[0, '#FFE3A6'], [0.6, '#F6B85A'], [1, '#DC8D2C']]);
  let b = `<rect x="${capW}" y="${top}" width="${W - 2 * capW}" height="${d}" rx="3" fill="url(#bk)"/>`;
  const off = (phase * 7) % d;
  for (let i = 0; i < 24; i++) { const x = capW + 4 + r() * (W - 2 * capW - 14), y = top + ((r() * d + off) % d); b += `<path d="M${f(x)} ${f(y)} h${f(4 + r() * 12)}" stroke="#22180F" stroke-width="0.9" opacity="${f(0.5 + r() * 0.4)}" stroke-linecap="round"/>`; }
  for (let i = 0; i < 6; i++) { const x = capW + 8 + r() * (W - 2 * capW - 24), y = top + ((r() * d + off) % d); b += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="4" ry="1.4" fill="#4A7D3E" opacity="0.85"/>`; }
  b += `<path d="M${capW} ${top + 1.8} L${W - capW} ${top + 1.8}" stroke="#B88B6C" stroke-width="1.4" opacity="0.7"/>`;
  for (const [x, k] of [[capW, 1], [W - capW, -1]]) {
    b += `<ellipse cx="${x}" cy="${top + d / 2}" rx="${capW + 0.5}" ry="${d / 2}" fill="url(#end)"/>`;
    for (const q of [0.75, 0.5, 0.25]) b += `<ellipse cx="${x}" cy="${top + d / 2}" rx="${f((capW + 0.5) * q)}" ry="${f(d / 2 * q)}" fill="none" stroke="#A85D1B" stroke-width="0.6" opacity="0.85"/>`;
  }
  return S(name, W, H, W / 2, 1, b, defs, WARM);
}

// ---- the hollow giant tree: an arched opening at the foot, glowing fungi, a leaf crown, hanging vines
function hollowArch(name) {
  const W = 300, H = 176, cx = W / 2, r = rng(404), openHW = 74, openH = 74;
  const defs = lin('tr', [[0, '#8A6249'], [0.28, '#6B5040'], [0.65, '#4A3529'], [1, '#22180F']]) + rad('bl', 0.3, 0.28, 0.9, [[0, FOL[0]], [0.4, FOL[1]], [0.75, FOL[2]], [1, FOL[3]]]) +
    `<clipPath id="trunk"><path d="M${cx - 150 + 30} ${H} Q${cx - 112} ${H * 0.55} ${cx - 104} 30 Q${cx - 100} 8 ${cx} 6 Q${cx + 100} 8 ${cx + 104} 30 Q${cx + 112} ${H * 0.55} ${cx + 120} ${H} Z"/></clipPath>`;
  let b = `<path d="M${cx - 150} ${H} Q${cx - 116} ${H * 0.6} ${cx - 106} 34 Q${cx - 100} 8 ${cx} 6 Q${cx + 100} 8 ${cx + 106} 34 Q${cx + 116} ${H * 0.6} ${cx + 150} ${H} Z" fill="url(#tr)"/>`;
  for (let i = 0; i < 40; i++) { const x = cx - 100 + r() * 200, y = 20 + r() * (H - 30); b += `<path d="M${f(x)} ${f(y)} q${f((r() - 0.5) * 6)} ${f(8 + r() * 16)} ${f((r() - 0.5) * 4)} ${f(20 + r() * 20)}" fill="none" stroke="#22180F" stroke-width="1.1" opacity="${f(0.4 + r() * 0.4)}" stroke-linecap="round"/>`; }
  b += `<path d="M${cx - 150} ${H} Q${cx - 116} ${H * 0.6} ${cx - 106} 34 Q${cx - 100} 8 ${cx - 40} 6" fill="none" stroke="#C3CCD8" stroke-width="1.4" opacity="0.5"/>`;
  // the arched opening
  b += `<path d="M${cx - openHW} ${H} L${cx - openHW} ${H - openH * 0.5} Q${cx - openHW} ${H - openH} ${cx} ${H - openH} Q${cx + openHW} ${H - openH} ${cx + openHW} ${H - openH * 0.5} L${cx + openHW} ${H} Z" fill="#0B0C0E"/>`;
  b += `<path d="M${cx - openHW - 2} ${H} L${cx - openHW - 2} ${H - openH * 0.5} Q${cx - openHW - 2} ${H - openH - 2} ${cx} ${H - openH - 2} Q${cx + openHW + 2} ${H - openH - 2} ${cx + openHW + 2} ${H - openH * 0.5} L${cx + openHW + 2} ${H}" fill="none" stroke="#33241C" stroke-width="3.4"/>`;
  for (let k = 0; k < 16; k++) { const a = Math.PI * (0.05 + 0.9 * r()), rr = openHW + 3 + r() * 5; b += `<circle cx="${f(cx + Math.cos(a) * rr * 0.97)}" cy="${f(H - 38 - Math.sin(a) * (openH - 38))}" r="${f(1 + r() * 1.2)}" fill="#A6E22E"/><circle cx="${f(cx + Math.cos(a) * rr * 0.97)}" cy="${f(H - 38 - Math.sin(a) * (openH - 38))}" r="2.6" fill="#A6E22E" opacity="0.25"/>`; }
  for (let i = 0; i < 12; i++) { const x = 24 + r() * (W - 48), y = 14 + r() * 22, rr = 12 + r() * 12; b += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${FOL[4]}" transform="translate(1.5 2.5)"/>`; }
  for (let i = 0; i < 12; i++) { const x = 24 + r() * (W - 48), y = 14 + r() * 22, rr = 12 + r() * 12; b += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="url(#bl)"/>`; }
  for (let i = 0; i < 34; i++) b += `<ellipse cx="${f(30 + r() * (W - 60))}" cy="${f(10 + r() * 30)}" rx="2.2" ry="1.2" fill="${r() < 0.5 ? '#8CCF5C' : FOL[4]}" opacity="0.5"/>`;
  for (let x = cx - openHW + 6; x < cx + openHW - 6; x += 5 + r() * 5) { const nx = (x - cx) / openHW, yt = H - (openH * 0.5 + openH * 0.5 * Math.sqrt(Math.max(0, 1 - nx * nx))); b += `<path d="M${f(x)} ${f(yt)} l${f((r() - 0.5) * 1.6)} ${f(4 + r() * 12)}" stroke="${r() < 0.5 ? FOL[2] : FOL[1]}" stroke-width="1.2" stroke-linecap="round"/>`; }
  return S(name, W, H, cx, 1, b, defs, WARM);
}

function ambushBush(name, eyes) {
  const W = 46, H = 40, r = rng(55);
  const defs = rad('bl', 0.3, 0.28, 0.9, [[0, FOL[1]], [0.5, FOL[2]], [1, FOL[4]]]);
  let b = '';
  for (let i = 0; i < 10; i++) b += `<circle cx="${f(6 + r() * (W - 12))}" cy="${f(H - 6 - r() * H * 0.5)}" r="${f(5 + r() * 9)}" fill="url(#bl)"/>`;
  for (let i = 0; i < 18; i++) b += `<ellipse cx="${f(r() * W)}" cy="${f(r() * H * 0.8)}" rx="1.8" ry="1" fill="${r() < 0.5 ? '#8CCF5C' : FOL[4]}" opacity="0.5"/>`;
  if (eyes) for (const ex of [W / 2 - 5, W / 2 + 5]) b += `<ellipse cx="${ex}" cy="21" rx="2.6" ry="1.8" fill="#0B0C0E"/><ellipse cx="${ex}" cy="21" rx="1.7" ry="1.1" fill="#FFB02E"/><circle cx="${ex - 0.4}" cy="20.6" r="0.5" fill="#FFF08A"/><path d="M${ex - 3.4} ${ex < W / 2 ? 17.6 : 18.6} L${ex + 3.4} ${ex < W / 2 ? 19 : 17.6}" stroke="#0B0C0E" stroke-width="1"/>`;
  return S(name, W, H, W / 2, 1, b, defs);
}

// ---- the bridge: a post with sagging ropes to both sides (44 wide), loose planks
function post(name) {
  const W = 44, H = 30, cx = 22;
  const defs = lin('wd', [[0, '#8A6249'], [0.5, '#6B5040'], [1, '#33241C']]);
  let b = '';
  for (const s of [-1, 1]) { b += `<path d="M${cx + s * 1.6} 6 Q${cx + s * 11} 16 ${cx + s * 21} 8" fill="none" stroke="#C9C3B8" stroke-width="1.5"/><path d="M${cx + s * 1.6} 7 Q${cx + s * 11} 17 ${cx + s * 21} 9" fill="none" stroke="#8A6249" stroke-width="0.8"/>`; for (const t of [0.35, 0.7]) b += `<path d="M${f(cx + s * (1.6 + 19.4 * t))} ${f(10 + Math.sin(t * 3.14) * 5)} v2" stroke="#8A6249" stroke-width="0.6"/>`; }
  b += `<rect x="${cx - 2.6}" y="5" width="5.2" height="${H - 5}" fill="url(#wd)"/><ellipse cx="${cx}" cy="5" rx="2.6" ry="1.4" fill="#F6B85A"/>`;
  b += `<path d="M${cx - 0.8} 8 v18 M${cx + 1} 12 v10" stroke="#22180F" stroke-width="0.5" opacity="0.8"/><rect x="${cx - 3.2}" y="9" width="6.4" height="1.4" fill="#C9C3B8"/>`;
  return S(name, W, H, cx, 1, b, defs, WARM);
}
function plank(name, W, H) {
  const defs = lin('wd', [[0, '#F6B85A'], [0.15, '#DC8D2C'], [0.8, '#A85D1B'], [1, '#6C3711']], 0, 0, 0, 1);
  let b = `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="0.8" fill="url(#wd)" transform="rotate(-6 ${W / 2} ${H / 2})"/><path d="M2 ${H / 2} h${W - 4}" stroke="#6C3711" stroke-width="0.5" opacity="0.7"/><circle cx="2.6" cy="${H / 2}" r="0.6" fill="#2A313A"/><circle cx="${W - 2.6}" cy="${H / 2}" r="0.6" fill="#2A313A"/>`;
  return S(name, W, H, W / 2, H / 2, b, defs, WARM);
}

// ---- effects
function fx() {
  const out = [];
  const soft = (name, W, H, ax, ay, body, defs) => out.push({ name, w: W, h: H, ax, ay, svg: R.svgDoc(W, H, body, defs || ''), opts: { soft: true } });
  const hard = (name, W, H, ax, ay, body, defs, opts = OPT) => out.push(S(name, W, H, ax, ay, body, defs, opts));
  soft('fx_dust', 6, 6, 3, 0, '<circle cx="3" cy="3.4" r="2.3" fill="#C9B88A" fill-opacity="0.85"/><circle cx="2" cy="2.6" r="1.4" fill="#E2D6B2" fill-opacity="0.7"/>');
  hard('fx_chip', 3, 2, 1.5, 1, '<rect x="0.2" y="0.2" width="2.6" height="1.6" rx="0.5" fill="#8A6249"/>', '', { outline: null, dither: 0 });
  soft('fx_spark', 5, 5, 2.5, 2.5, '<path d="M2.5 0 L3.1 1.9 L5 2.5 L3.1 3.1 L2.5 5 L1.9 3.1 L0 2.5 L1.9 1.9 Z" fill="#FFF08A"/>');
  soft('fx_puff', 18, 13, 3, 0, '<g fill="#F3F1EC"><circle cx="9" cy="7" r="5"/><circle cx="5" cy="8" r="3.6"/><circle cx="13" cy="8" r="3.6"/><circle cx="8" cy="4.2" r="3.3"/><circle cx="12" cy="5" r="3"/></g><circle cx="11" cy="9" r="3" fill="#C3CCD8" fill-opacity="0.5"/>');
  hard('fx_crumb', 3, 3, 1.5, 1.5, '<path d="M0.4 1.4 L1.4 0.3 L2.7 1 L2.3 2.5 L0.9 2.7 Z" fill="#F6B85A"/>', '', { outline: null, dither: 0 });
  hard('fx_sesame', 2, 1, 1, 0.5, '<ellipse cx="1" cy="0.5" rx="0.95" ry="0.48" fill="#FFF6D6"/>', '', { outline: null, dither: 0 });
  soft('star', 7, 7, 3.5, 3.5, '<path d="M3.5 0.2 L4.4 2.5 L6.8 2.7 L4.9 4.3 L5.5 6.8 L3.5 5.4 L1.5 6.8 L2.1 4.3 L0.2 2.7 L2.6 2.5 Z" fill="#FFC72E"/><path d="M3.5 1.4 L4 2.8 L5.4 2.9 L4.3 3.8 L4.7 5.2 L3.5 4.4 L2.3 5.2 L2.7 3.8 L1.6 2.9 L3 2.8 Z" fill="#FFF08A"/>');
  out.push({ name: 'fx_speed', w: 1, h: 16, ax: 0.5, ay: 8, svg: R.svgDoc(1, 16, '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="1" height="16" fill="url(#g)"/>'), opts: { soft: true } });
  out.push({ name: 'exit_glow', w: 120, h: 56, ax: 60, ay: 2, svg: R.svgDoc(120, 56, '<defs><radialGradient id="g" cx="0.5" cy="1" r="1"><stop offset="0" stop-color="#FFF0B0" stop-opacity="0.8"/><stop offset="0.35" stop-color="#FFC24A" stop-opacity="0.45"/><stop offset="1" stop-color="#FFC24A" stop-opacity="0"/></radialGradient></defs><ellipse cx="60" cy="56" rx="60" ry="56" fill="url(#g)"/>'), opts: { soft: true } });
  // the flying racket: 4 spin frames (landed = racket_2)
  const rk = a => `<g transform="rotate(${a} 9 9)"><path d="M9 9.6 L9 16.6" stroke="#2A313A" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="9" cy="5.2" rx="3.6" ry="4.6" fill="#3C4550"/>` +
    [-1, 0, 1].map(k => `<path d="M${9 + k * 1.5} 1 v8.4" stroke="#E9EEF5" stroke-width="0.4"/>`).join('') + [-2, -1, 0, 1, 2].map(k => `<path d="M5.4 ${5.2 + k * 1.5} h7.2" stroke="#C3CCD8" stroke-width="0.4"/>`).join('') +
    `<ellipse cx="9" cy="5.2" rx="3.6" ry="4.6" fill="none" stroke="#D8413A" stroke-width="1.3"/><path d="M6 3.6 A3.6 4.6 0 0 1 8 0.9" fill="none" stroke="#FFC9C2" stroke-width="0.5"/></g>`;
  [0, 90, 180, 270].forEach((a, i) => hard('racket_' + i, 18, 18, 9, 9, rk(a), '', { outline: '#0B0C0E', dither: 3, rim: null }));
  return out;
}

function leaper() {   // the leaping burger: the front frames shrunk to a third (38 x 43)
  const out = [];
  const mk = (name, p) => out.push({ name, w: 38, h: 43, ax: burger.BCX / 3, ay: (burger.BH - 1 - burger.BF) / 3, svg: burger.burgerSvg(p), opts: { ...burger.OPTS, dither: 3 }, scaleTo: true });
  for (let i = 0; i < 4; i++) { const s = [0, 1, 0, -1][i]; mk('leaper_run_' + i, { view: 'front', face: 'angry', bob: i % 2 ? 3 : 0, sq: i % 2 ? -1 : 2, legs: [s > 0 ? 7 : 0, s < 0 ? 7 : 0], arms: [s, -s], frill: i * 1.4, seed: 30 + i }); }
  mk('leaper_air', { view: 'front', face: 'angry', lift: 30, armPts: [[-13, -18], [13, -18]], seed: 42 });
  return out;
}

function sprites() {
  return [
    branch('branch_a', 17, 228, 56), roots('roots_a', 61, 228, 56), thicket('thicket_a', 29, 72, 50),
    vine('vine_a'), swinger('swinger_a'),
    ...[0, 1, 2, 3].map(i => rollLog('roll_' + i, i, 140, 34)),
    hollowArch('hollow_arch'), ambushBush('ambush_bush_0', false), ambushBush('ambush_bush_1', true),
    post('post_a'), plank('plank_a', 16, 6), plank('plank_b', 10, 5),
    ...fx(), ...leaper(),
  ];
}
module.exports = { sprites };
