// l2gfx/tunnel.js - the hollow-tree tunnel of Level 2 as vector art in the Level 1 style (docs/art_style.md).
// The tunnel is built in depth by the director (main/level2/l2_tunnel.lua): an entrance (tn_gate), a row of arch rings
// (tn_ring_a/b/c, tn_exit) every ~1.75 m along the path, each projected and scaled by its depth, plus the hanging roots
// (roots_a, the slide obstacle), glowing mushrooms, a moonlight shaft and the root shadow.
// Every sprite is drawn in DESIGN units (25 px = 1 m at the hero's depth). sprites() -> [{ name, S, svg, anchor, noCrop? }]
//
// The ring is the cross-section of a hollow trunk seen from the front: a transparent arch-shaped hole (3.0 m half width,
// 3.4 m high), a band of pale wood lit from inside (concentric growth rings, radial fibres, a teal glow at the bottom
// corners from the mushrooms), then a bark band; below the ground line the walls go on (the "skirt") and fade out, so the
// side wall between two rings is covered. Rings behind rings show through each other's holes.
'use strict';
const L = require('./lib');
const F = require('./forest').H;
const { INK, mix, rng, f2 } = L;
const { doc, ink, hgrad, rgrad, vgrad, clumps, BARK, WOOD, MOSS, OAK } = F;

const WOODL = { hi: '#fff3cf', base: '#ecc98a', sh: '#c4925a', ring: '#a5733d' };       // pale wood lit from inside
const GLOW = '#6ff7d8';
let UID = 0;
const uid = p => p + (UID++);

// smooth low-frequency wobble of an outline (organic, not random per point), t = angle 0..pi
function wob(seed, amp) {
  const r = rng(seed), a = [r() * 6.28, r() * 6.28, r() * 6.28];
  return t => amp * (0.55 * Math.sin(2 * t + a[0]) + 0.3 * Math.sin(3.3 * t + a[1]) + 0.15 * Math.sin(6 * t + a[2]));
}
// a point of an arch outline at angle th (pi = left side, 0 = right side); the sides are vertical below ySide
function archAt(cx, ySide, hw, topY, nf, th) {
  const s = Math.sin(th), c = Math.cos(th), w = nf ? nf(th) : 0, ry = ySide - topY;
  return [cx + hw * c * (1 + w * s * 0.6), ySide - ry * s * (1 + w)];
}
// the whole outline from the bottom-left corner over the top to the bottom-right corner
function arch(cx, yBot, ySide, hw, topY, nf, n = 44) {
  const pts = [[cx - hw, yBot]];
  for (let i = 0; i <= n; i++) pts.push(archAt(cx, ySide, hw, topY, nf, Math.PI * (1 - i / n)));
  pts.push([cx + hw, yBot]);
  return pts;
}
const poly = (pts, close) => 'M' + pts.map(p => `${f2(p[0])} ${f2(p[1])}`).join(' L') + (close ? ' Z' : '');
const lerp = (a, b, t) => a + (b - a) * t;

// a tapered root / branch along a quadratic bezier, as a filled outline
function taper(p0, p1, p2, w0, w1, n = 18, ex = 0.8) {
  const L1 = [], R1 = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    const l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = lerp(w0, w1, Math.pow(t, ex)) / 2;
    L1.push([x + nx * w, y + ny * w]); R1.push([x - nx * w, y - ny * w]);
  }
  return { pts: L1.concat(R1.reverse()), at: t => { const u = 1 - t; return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; } };
}

// a bracket fungus / glowing cap on a wall: a half ellipse with a lit top and a teal glow around it
function fungus(x, y, w, defs, glow = true, flip = 1) {
  const capT = { hi: '#d9fff4', base: '#5fe0c8', sh: '#2a8f8e' };
  let s = '';
  if (glow) s += `<circle cx="${f2(x)}" cy="${f2(y - w * 0.2)}" r="${f2(w * 1.9)}" fill="${radial(GLOW, 0.55, defs)}"/>`;
  s += `<path d="M${f2(x - w)} ${f2(y)} Q${f2(x - w)} ${f2(y - w * 0.95)} ${f2(x)} ${f2(y - w * 0.95)} Q${f2(x + w)} ${f2(y - w * 0.95)} ${f2(x + w)} ${f2(y)} Q${f2(x)} ${f2(y + w * 0.3)} ${f2(x - w)} ${f2(y)} Z" fill="${rgrad(capT, x, y - w * 0.4, w, defs)}" ${ink(0.6)}/>`;
  s += `<ellipse cx="${f2(x - w * 0.35 * flip)}" cy="${f2(y - w * 0.6)}" rx="${f2(w * 0.28)}" ry="${f2(w * 0.14)}" fill="#fff" opacity="0.85"/>`;
  return s;
}
function radial(color, a, defs) {
  const id = uid('rg');
  defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${a}"/><stop offset="0.5" stop-color="${color}" stop-opacity="${a * 0.35}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`);
  return `url(#${id})`;
}
function mossPatch(x, y, w, defs, r) {
  let s = '';
  for (let i = 0; i < 3; i++) {
    const px = x + (i - 1) * w * 0.55, rw = w * (0.45 + r() * 0.2), rh = w * (0.22 + r() * 0.1);
    s += `<ellipse cx="${f2(px)}" cy="${f2(y - (i === 1 ? rh * 0.5 : 0))}" rx="${f2(rw)}" ry="${f2(rh)}" fill="${rgrad(MOSS, px, y, rw, defs)}" ${ink(0.5)}/>`;
  }
  s += `<path d="M${f2(x - w * 0.6)} ${f2(y - w * 0.12)} Q${f2(x)} ${f2(y - w * 0.4)} ${f2(x + w * 0.3)} ${f2(y - w * 0.2)}" fill="none" stroke="${MOSS.hi}" stroke-width="0.6" stroke-linecap="round" opacity="0.9"/>`;
  return s;
}
// ivy: a strand hanging from (x, y) down len px, leaves along it
function ivy(x, y, len, r, defs, sway = 3) {
  const ex = x + (r() - 0.5) * sway * 2;
  const d = `M${f2(x)} ${f2(y)} Q${f2(x + (r() - 0.5) * sway * 3)} ${f2(y + len * 0.5)} ${f2(ex)} ${f2(y + len)}`;
  let s = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2f6f43" stroke-width="0.9" stroke-linecap="round"/>`;
  const n = Math.max(2, Math.round(len / 6.5));
  for (let i = 1; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const lx = u * u * x + 2 * u * t * (x + (r() - 0.5) * sway * 3) + t * t * ex, ly = y + len * t;
    const side = i % 2 ? -1 : 1, lr = 2.6 + r() * 1.4;
    s += `<ellipse cx="${f2(lx + side * lr * 0.7)}" cy="${f2(ly)}" rx="${f2(lr)}" ry="${f2(lr * 0.62)}" transform="rotate(${f2(side * 35 + (r() - 0.5) * 30)} ${f2(lx + side * lr * 0.7)} ${f2(ly)})" fill="${rgrad({ hi: '#9fd66c', base: '#4a9a4e', sh: '#2a6045' }, lx, ly, lr, defs)}" ${ink(0.45)}/>`;
  }
  return s;
}


// a leafy cluster: a dark underlay, then rings of almond leaves pointing outward (lit on the upper left), so the crown has a
// leafy silhouette and texture instead of a flat blob (Level 1 tree style: outline, two-tone shading)
function leafy(x, y, r, dark, rnd, defs, inkW = 0.7) {
  const C = OAK, t = dark ? { hi: C.base, base: C.sh, sh: C.deep } : C;
  let s = `<ellipse cx="${f2(x)}" cy="${f2(y + r * 0.04)}" rx="${f2(r * 0.9)}" ry="${f2(r * 0.8)}" fill="${rgrad({ hi: t.base, base: t.sh, sh: t.deep }, x, y, r, defs)}"/>`;
  for (let k = 0; k < 3; k++) {
    const rr = r * (0.22 + 0.27 * k), n = 8 + 5 * k, l = r * (0.4 - 0.05 * k), w = l * 0.95;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + k * 0.45 + rnd() * 0.35;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.88;
      const lit = -Math.cos(a) * 0.55 - Math.sin(a) * 0.75;
      const col = lit > 0.35 ? t.hi : lit < -0.25 ? t.sh : t.base;
      const deg = a * 180 / Math.PI + 90;
      s += `<g transform="translate(${f2(px)} ${f2(py)}) rotate(${f2(deg)})"><path d="M0 ${f2(l * 0.12)} Q${f2(w * 0.75)} ${f2(-l * 0.25)} 0 ${f2(-l * 0.95)} Q${f2(-w * 0.75)} ${f2(-l * 0.25)} 0 ${f2(l * 0.12)} Z" fill="${col}" stroke="${INK}" stroke-width="${inkW}" stroke-linejoin="round"/>` +
        `<path d="M0 ${f2(-l * 0.05)} L0 ${f2(-l * 0.7)}" stroke="${lit > 0 ? t.hi : t.deep}" stroke-width="0.45" opacity="0.8" stroke-linecap="round"/></g>`;
    }
  }
  return s;
}
// a rounded rope of a root: ink, bark, a lit side, a shaded side, and twist marks
function tube(d, w, pts) {
  let s = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f2(w + 2.2)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${BARK.base}" stroke-width="${f2(w)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${BARK.sh}" stroke-width="${f2(w * 0.4)}" stroke-linecap="round" transform="translate(${f2(w * 0.2)} ${f2(w * 0.2)})" opacity="0.7"/>` +
    `<path d="${d}" fill="none" stroke="${BARK.hi}" stroke-width="${f2(w * 0.3)}" stroke-linecap="round" transform="translate(${f2(-w * 0.2)} ${f2(-w * 0.22)})" opacity="0.8"/>`;
  for (const [x, y, ang] of pts || []) s += `<path d="M${f2(x - w * 0.4)} ${f2(y - w * 0.15)} l${f2(w * 0.8)} ${f2(w * 0.3)}" stroke="${BARK.deep}" stroke-width="0.7" stroke-linecap="round" opacity="0.8" transform="rotate(${f2(ang)} ${f2(x)} ${f2(y)})"/>`;
  return s;
}
function cubicAt(p, t) {
  const u = 1 - t;
  return [u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0], u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]];
}

// ---------------------------------------------------------------- the ring
function ring(name, seed, o = {}) {
  const W = 262, H = 250, cx = 131, yg = 190, S = 2.1, ySide = yg - 70;
  const HT = 140, BT = 166, KT = 186;                                   // heights of the hole, the pale wood band and the bark above the ground (px; 25 px = 1 m)
  const r = rng(seed), nf = wob(seed * 7 + 1, 0.05), nfo = wob(seed * 5 + 2, 0.035);
  const defs = [];
  const hole = arch(cx, H, ySide, 75, yg - HT, nf), bev = arch(cx, H, ySide, 101, yg - BT, nf), bark = arch(cx, H, ySide, 124, yg - KT, nfo);
  const holeD = poly(hole, true), bevD = poly(bev, true), barkD = poly(bark, true);
  const cool = !!o.exit;
  const wood = cool ? { hi: '#ffffff', base: '#f3e2b8', sh: '#cfc6a2', ring: '#9aa07e' } : WOODL;
  const bclip = uid('cb');
  defs.push(`<clipPath id="${bclip}"><path d="${bevD} ${holeD}" clip-rule="evenodd"/></clipPath>`);
  const mk = uid('mk'), fv = uid('fv'), blur = uid('bl');
  defs.push(`<linearGradient id="${fv}" gradientUnits="userSpaceOnUse" x1="0" y1="${yg + 8}" x2="0" y2="${H}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`);
  defs.push(`<mask id="${mk}"><rect width="${W}" height="${H}" fill="url(#${fv})"/></mask>`);
  defs.push(`<filter id="${blur}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>`);
  let b = '';
  // bark: lit on the left (the moon), a darker band toward the outside
  b += `<path d="${barkD} ${holeD}" fill-rule="evenodd" fill="${hgrad(BARK, 0, W, defs)}"/>`;
  for (let i = 0; i < 40; i++) {                                    // radial grooves
    const th = Math.PI * (i + 0.5) / 40 + (r() - 0.5) * 0.05;
    const a = archAt(cx, ySide, 101, yg - BT, nf, th), c = archAt(cx, ySide, 124, yg - KT, nfo, th);
    const mx = lerp(a[0], c[0], 0.5) + (r() - 0.5) * 2.4, my = lerp(a[1], c[1], 0.5) + (r() - 0.5) * 2.4;
    const t0 = 0.1 + r() * 0.2, t1 = 0.7 + r() * 0.3;
    b += `<path d="M${f2(lerp(a[0], c[0], t0))} ${f2(lerp(a[1], c[1], t0))} Q${f2(mx)} ${f2(my)} ${f2(lerp(a[0], c[0], t1))} ${f2(lerp(a[1], c[1], t1))}" fill="none" stroke="${BARK.deep}" stroke-width="${f2(0.6 + r() * 0.7)}" stroke-linecap="round" opacity="0.8"/>`;
    if (r() < 0.45) b += `<path d="M${f2(lerp(a[0], c[0], t0) + 1.3)} ${f2(lerp(a[1], c[1], t0) + 1)} L${f2(lerp(a[0], c[0], t1) + 1.3)} ${f2(lerp(a[1], c[1], t1) + 1)}" stroke="${BARK.hi}" stroke-width="0.5" opacity="0.5" stroke-linecap="round"/>`;
  }
  for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) {            // vertical grooves of the side walls (and the skirt)
    const x = cx + sd * (104 + i * 3.1), y0 = ySide + r() * 20;
    b += `<path d="M${f2(x)} ${f2(y0)} q${f2((r() - 0.5) * 3)} ${f2((H - y0) / 2)} ${f2((r() - 0.5) * 2)} ${f2(H - y0)}" fill="none" stroke="${BARK.deep}" stroke-width="${f2(0.6 + r() * 0.6)}" opacity="0.75"/>`;
  }
  for (const [kx, ky] of [[cx - 110, ySide - 4], [cx + 108, ySide - 22], [cx - 40, yg - 176], [cx + 62, yg - 174]]) {   // knots
    if (r() < 0.35) continue;
    b += `<ellipse cx="${kx}" cy="${ky}" rx="5.5" ry="3.6" fill="${BARK.sh}" ${ink(0.5)}/><ellipse cx="${kx}" cy="${ky}" rx="2.8" ry="1.7" fill="none" stroke="${BARK.deep}" stroke-width="0.5"/>`;
  }
  // the pale wood band: growth rings, radial fibres, an outer shadow, the teal mushroom glow
  b += `<path d="${bevD} ${holeD}" fill-rule="evenodd" fill="url(#${(() => { const id = uid('wg'); defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${yg - 70}" r="116"><stop offset="0.6" stop-color="${wood.hi}"/><stop offset="0.76" stop-color="${wood.base}"/><stop offset="1" stop-color="${wood.sh}"/></radialGradient>`); return id; })()})"/>`;
  b += `<g clip-path="url(#${bclip})">`;
  b += `<path d="${poly(bev, false)}" fill="none" stroke="#5a3520" stroke-width="15" opacity="0.5" filter="url(#${blur})"/>`;
  for (const f of [0.5]) {
    const pts = arch(cx, H, ySide, lerp(75, 101, f), yg - lerp(HT, BT, f), nf);
    b += `<path d="${poly(pts, false)}" fill="none" stroke="${wood.ring}" stroke-width="0.7" opacity="0.32"/>`;
  }
  for (let i = 0; i < 20; i++) {
    const th = Math.PI * (i + 0.5) / 44 + (r() - 0.5) * 0.04;
    const a = archAt(cx, ySide, 75, yg - HT, nf, th), c = archAt(cx, ySide, 101, yg - BT, nf, th);
    const t0 = r() * 0.3, t1 = 0.5 + r() * 0.5;
    b += `<path d="M${f2(lerp(a[0], c[0], t0))} ${f2(lerp(a[1], c[1], t0))} L${f2(lerp(a[0], c[0], t1))} ${f2(lerp(a[1], c[1], t1))}" stroke="${wood.ring}" stroke-width="${f2(0.35 + r() * 0.5)}" opacity="${f2(0.12 + r() * 0.14)}" stroke-linecap="round"/>`;
  }
  for (const sd of [-1, 1]) b += `<ellipse cx="${cx + sd * 82}" cy="${yg + 8}" rx="34" ry="52" fill="${radial(GLOW, cool ? 0.2 : 0.5, defs)}"/>`;
  if (cool) b += `<ellipse cx="${cx}" cy="${yg - 120}" rx="96" ry="70" fill="${radial('#e8fbff', 0.5, defs)}"/>`;
  b += `</g>`;
  // ink: the silhouette, the band edge, the hole edge and a rim light inside the hole
  b += `<path d="${poly(bev, false)}" fill="none" stroke="${INK}" stroke-width="0.9" opacity="0.75" stroke-linejoin="round"/>`;
  b += `<path d="${poly(bark, false)}" fill="none" ${ink(1.7)}/>`;
  b += `<path d="${poly(hole, false)}" fill="none" ${ink(1.5)}/>`;
  b += `<path d="${poly(arch(cx, H, ySide, 73.8, yg - HT + 1.5, nf), false)}" fill="none" stroke="${cool ? '#ffffff' : '#fff3cf'}" stroke-width="0.9" opacity="0.85" stroke-linecap="round"/>`;
  // details: moss on the crown, a crack with moonlight, bracket fungi, ivy
  for (let i = 0; i < (o.exit ? 3 : 4); i++) {
    const th = Math.PI * (0.22 + 0.56 * r()), p = archAt(cx, ySide, 124, yg - KT, nfo, th);
    b += mossPatch(p[0], p[1] + 4, 9 + r() * 6, defs, r);
  }
  if (o.crack) {
    const th = Math.PI * (0.3 + 0.4 * r()), p = archAt(cx, ySide, 112, yg - (BT + KT) / 2, nf, th);
    b += `<circle cx="${f2(p[0])}" cy="${f2(p[1])}" r="17" fill="${radial('#d5f1ff', 0.8, defs)}"/>`;
    b += `<path d="M${f2(p[0] - 1)} ${f2(p[1] - 8)} l3 5 l-2 4 l3 6 l-4 -3 l-2 -5 l-2 -3 Z" fill="#ffffff" ${ink(0.6)}/>`;
  }
  for (const sd of [-1, 1]) if (r() < 0.8) b += fungus(cx + sd * lerp(106, 116, r()), yg - 24 + r() * 26, 4 + r() * 2.2, defs, true, sd);
  if (o.ivy || o.exit) for (let i = 0; i < (o.exit ? 7 : 4); i++) {
    const th = Math.PI * (0.12 + 0.76 * r()), p = archAt(cx, ySide, 101, yg - BT, nf, th);
    b += ivy(p[0], p[1] - 2, 16 + r() * 22, r, defs);
  }
  if (o.exit) for (const sd of [-1, 1]) {                           // roots curling over the edge of the exit
    const t = taper([cx + sd * 112, yg - 70], [cx + sd * 116, yg - 20], [cx + sd * 90, yg + 4], 9, 2.5);
    b += `<path d="${poly(t.pts, true)}" fill="${hgrad(BARK, cx - 124, cx + 124, defs)}" ${ink(0.9)}/>`;
  }
  const svg = doc(W, H, S, `<g mask="url(#${mk})">${b}</g>`, defs.join(''));
  return { name, S, svg, anchor: [cx * S, yg * S] };
}

// ---------------------------------------------------------------- the entrance: the giant tree's hollow
function gate(name) {
  const W = 700, H = 480, cx = 350, yg = 460, S = 2.0;
  const r = rng(77), nf = wob(91, 0.045);
  const defs = [];
  const ySide = yg - 70;
  const hole = arch(cx, H, ySide, 84, yg - 150, nf), bev = arch(cx, H, ySide, 104, yg - 170, nf);
  const holeD = poly(hole, true), bevD = poly(bev, true);
  // the trunk: wide, irregular, flaring into roots; it goes on beyond the sprite's top under the canopy
  const nl = wob(5, 7), nr = wob(9, 7);
  const ys = [H, yg, yg - 50, yg - 110, yg - 180, yg - 250, yg - 320, yg - 372];
  const hw = [272, 266, 240, 222, 212, 206, 202, 200];
  const L1 = ys.map((y, i) => [cx - hw[i] - nl(i * 0.6), y]), R1 = ys.map((y, i) => [cx + hw[i] + nr(i * 0.6 + 2), y]);
  const trunkPts = L1.concat(R1.reverse());
  const trunkD = poly(trunkPts, true);
  const tclip = uid('tc'), mk = uid('mk'), fv = uid('fv'), blur = uid('bl');
  defs.push(`<clipPath id="${tclip}"><path d="${trunkD} ${holeD}" clip-rule="evenodd"/></clipPath>`);
  defs.push(`<linearGradient id="${fv}" gradientUnits="userSpaceOnUse" x1="0" y1="${H - 22}" x2="0" y2="${H}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`);
  defs.push(`<mask id="${mk}"><rect width="${W}" height="${H}" fill="url(#${fv})"/></mask>`);
  defs.push(`<filter id="${blur}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>`);
  let b = '';
  // contact shadows (cool dark blue), drawn first
  for (const sd of [-1, 1]) b += `<ellipse cx="${cx + sd * 196}" cy="${yg + 5}" rx="112" ry="14" fill="#0b1020" opacity="0.45"/>`;
  // big roots spreading over the ground on both sides: fat buttresses that grow out of the trunk (drawn behind it), with contact shadows
  const rootList = [
    [-1, 132, yg - 150, 262, yg + 10, 70], [-1, 150, yg - 230, 330, yg - 4, 64], [-1, 126, yg - 80, 214, yg + 18, 50], [-1, 170, yg - 290, 340, yg - 50, 46],
    [1, 132, yg - 150, 258, yg + 12, 68], [1, 150, yg - 220, 326, yg - 2, 62], [1, 126, yg - 80, 208, yg + 18, 48], [1, 170, yg - 280, 338, yg - 46, 44],
  ];
  for (const [sd, x0, y0, x1, y1, w] of rootList) b += `<ellipse cx="${cx + sd * (x1 - 14)}" cy="${y1 + 5}" rx="${f2(w * 0.9 + 18)}" ry="6" fill="#0b1020" opacity="0.42"/>`;
  const rootTop = [];
  for (const [sd, x0, y0, x1, y1, w] of rootList) {
    const t = taper([cx + sd * x0, y0], [cx + sd * (x0 + (x1 - x0) * 0.45), y1 - 34], [cx + sd * x1, y1], w, 7, 22, 1.7);
    b += `<path d="${poly(t.pts, true)}" fill="${hgrad(BARK, cx - 340, cx + 340, defs)}" ${ink(1.6)}/>`;
    rootTop.push([sd, t, w]);
  }
  // a thick bough on each shoulder (mostly hidden by the leaves)
  for (const sd of [-1, 1]) {
    const t = taper([cx + sd * 150, yg - 300], [cx + sd * 250, yg - 340], [cx + sd * 330, yg - 372], 46, 12);
    b += `<path d="${poly(t.pts, true)}" fill="${hgrad(BARK, cx - 340, cx + 340, defs)}" ${ink(1.2)}/>`;
  }
  // the bark: lit on the left, ridges with wavy grooves
  b += `<path d="${trunkD} ${holeD}" fill-rule="evenodd" fill="${hgrad(BARK, cx - 270, cx + 270, defs)}"/>`;
  b += `<g clip-path="url(#${tclip})">`;
  const xs = []; for (let x = -270; x <= 270; x += 24 + r() * 8) xs.push(cx + x);
  for (let i = 0; i + 1 < xs.length; i++) {                         // ridge bands
    const tone = r() < 0.5 ? '#ffffff' : '#2e2256', k = 0.04 + r() * 0.07;
    let l = '', rr = '';
    for (let y = yg + 10; y > yg - 380; y -= 38) { l += `${f2(xs[i] + (r() - 0.5) * 6)} ${f2(y)} `; rr = `${f2(xs[i + 1] + (r() - 0.5) * 6)} ${f2(y)} ` + rr; }
    const pl = l.trim().split(' '), pr = rr.trim().split(' ');
    const lp = [], rp = [];
    for (let j = 0; j < pl.length; j += 2) lp.push([+pl[j], +pl[j + 1]]);
    for (let j = 0; j < pr.length; j += 2) rp.push([+pr[j], +pr[j + 1]]);
    b += `<path d="${poly(lp.concat(rp), true)}" fill="${mix(BARK.base, tone, k)}" opacity="0.5"/>`;
  }
  for (const x of xs) {                                              // grooves between the ridges, in broken pieces
    let y = yg + 8;
    while (y > yg - 380) {
      const len = 50 + r() * 150, y1 = y - len, wv = (r() - 0.5) * 9;
      if (r() < 0.8) b += `<path d="M${f2(x + (r() - 0.5) * 5)} ${f2(y)} q${f2(wv)} ${f2(-len / 2)} ${f2((r() - 0.5) * 6)} ${f2(-len)}" fill="none" stroke="${BARK.deep}" stroke-width="${f2(1.1 + r() * 1.4)}" stroke-linecap="round" opacity="0.85"/>` +
        `<path d="M${f2(x - 2)} ${f2(y - 2)} q${f2(wv)} ${f2(-len / 2)} ${f2((r() - 0.5) * 5)} ${f2(-len + 4)}" fill="none" stroke="${BARK.hi}" stroke-width="0.7" stroke-linecap="round" opacity="0.5"/>`;
      y = y1 - 8 - r() * 40;
    }
  }
  for (let i = 0; i < 16; i++) {                                     // short cracks across
    const x = cx - 250 + r() * 500, y = yg - 20 - r() * 330;
    b += `<path d="M${f2(x)} ${f2(y)} l${f2(8 + r() * 18)} ${f2((r() - 0.5) * 5)}" stroke="${BARK.deep}" stroke-width="0.9" stroke-linecap="round" opacity="0.7"/>`;
  }
  b += `<path d="${trunkD} ${holeD}" fill-rule="evenodd" fill="url(#${(() => { const id = uid('lt'); defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${cx - 270}" y1="0" x2="${cx + 270}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0.2"/><stop offset="0.45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2e2256" stop-opacity="0.3"/></linearGradient>`); return id; })()})"/>`;
  // the bark around the opening, thick: radial grooves, a ring of bark plates
  for (let i = 0; i < 64; i++) {
    const th = Math.PI * (i + 0.5) / 64 + (r() - 0.5) * 0.03;
    const a = archAt(cx, ySide, 104, yg - 170, nf, th), len = 16 + r() * 44, dx = Math.cos(th), dy = -Math.sin(th);
    b += `<path d="M${f2(a[0] + dx * 3)} ${f2(a[1] + dy * 3)} L${f2(a[0] + dx * len + (r() - 0.5) * 3)} ${f2(a[1] + dy * len + (r() - 0.5) * 3)}" stroke="${BARK.deep}" stroke-width="${f2(0.9 + r() * 1.1)}" stroke-linecap="round" opacity="0.85"/>`;
  }
  b += `<path d="${poly(arch(cx, H, ySide, 128, yg - 194, nf), false)}" fill="none" stroke="${BARK.deep}" stroke-width="2.4" opacity="0.55" filter="url(#${blur})"/>`;   // shade around the lip
  b += `</g>`;
  b += `<path d="${poly(trunkPts.slice(0, 8), false)}" fill="none" ${ink(2)}/><path d="${poly(trunkPts.slice(8), false)}" fill="none" ${ink(2)}/>`;
  // the pale wood lip of the hollow (cross-section: growth rings), lit from inside
  const bclip = uid('cb');
  defs.push(`<clipPath id="${bclip}"><path d="${bevD} ${holeD}" clip-rule="evenodd"/></clipPath>`);
  const wid = uid('wg');
  defs.push(`<radialGradient id="${wid}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${yg - 76}" r="124"><stop offset="0.62" stop-color="${WOODL.hi}"/><stop offset="0.78" stop-color="${WOODL.base}"/><stop offset="1" stop-color="${WOODL.sh}"/></radialGradient>`);
  b += `<path d="${bevD} ${holeD}" fill-rule="evenodd" fill="url(#${wid})"/>`;
  b += `<g clip-path="url(#${bclip})">`;
  b += `<path d="${poly(bev, false)}" fill="none" stroke="#5a3520" stroke-width="12" opacity="0.5" filter="url(#${blur})"/>`;
  for (const f of [0.35, 0.68]) b += `<path d="${poly(arch(cx, H, ySide, lerp(84, 104, f), yg - lerp(150, 170, f), nf), false)}" fill="none" stroke="${WOODL.ring}" stroke-width="0.7" opacity="0.65"/>`;
  for (let i = 0; i < 24; i++) {
    const th = Math.PI * (i + 0.5) / 24, a = archAt(cx, ySide, 84, yg - 150, nf, th), c = archAt(cx, ySide, 104, yg - 170, nf, th), t0 = r() * 0.3, t1 = 0.5 + r() * 0.5;
    b += `<path d="M${f2(lerp(a[0], c[0], t0))} ${f2(lerp(a[1], c[1], t0))} L${f2(lerp(a[0], c[0], t1))} ${f2(lerp(a[1], c[1], t1))}" stroke="${WOODL.ring}" stroke-width="0.5" opacity="0.28"/>`;
  }
  for (const sd of [-1, 1]) b += `<ellipse cx="${cx + sd * 90}" cy="${yg + 6}" rx="36" ry="56" fill="${radial(GLOW, 0.5, defs)}"/>`;
  b += `</g>`;
  b += `<path d="${poly(bev, false)}" fill="none" stroke="${INK}" stroke-width="1.1" opacity="0.8" stroke-linejoin="round"/>`;
  b += `<path d="${poly(hole, false)}" fill="none" ${ink(1.8)}/>`;
  b += `<path d="${poly(arch(cx, H, ySide, 82.6, yg - 148.6, nf), false)}" fill="none" stroke="#fff3cf" stroke-width="1.1" opacity="0.85" stroke-linecap="round"/>`;
  for (const [sd, t, w] of rootTop) {                                 // lit ridge, grooves and moss on the visible part of each root
    const pa = t.at(0.45), pb = t.at(0.82), pm = t.at(0.62);
    b += `<path d="M${f2(pa[0] - sd * 4)} ${f2(pa[1] - w * 0.2)} Q${f2(lerp(pa[0], pb[0], 0.5) - sd * 3)} ${f2(lerp(pa[1], pb[1], 0.5) - w * 0.25)} ${f2(pb[0] - sd * 2)} ${f2(pb[1] - w * 0.1)}" fill="none" stroke="${BARK.hi}" stroke-width="1" stroke-linecap="round" opacity="0.6"/>`;
    for (let i = 0; i < 3; i++) { const q = t.at(0.5 + i * 0.13); b += `<path d="M${f2(q[0])} ${f2(q[1] - 2)} l${f2(sd * 10)} ${f2(7)}" stroke="${BARK.deep}" stroke-width="1" stroke-linecap="round" opacity="0.7"/>`; }
    if (r() < 0.75) b += mossPatch(pm[0], pm[1] - w * 0.42, 9 + r() * 5, defs, r);
  }
  // moss on the bark (more on the shaded side), glowing and bracket mushrooms, ivy
  for (let i = 0; i < 10; i++) b += mossPatch(cx + (r() - 0.5) * 380, yg - 150 - r() * 170, 10 + r() * 8, defs, r);
  for (const [x, y, w] of [[cx - 142, yg - 60, 8], [cx - 128, yg - 44, 5.5], [cx + 140, yg - 92, 7], [cx + 160, yg - 70, 5], [cx - 168, yg - 150, 6]]) b += fungus(x, y, w, defs, true, 1);
  for (const [x, y, w] of [[cx - 120, yg + 4, 5], [cx - 134, yg + 6, 3.6], [cx + 126, yg + 6, 5]]) b += fungus(x, yg - 8 + (y - yg), w, defs, true, 1);
  for (let i = 0; i < 9; i++) {
    const th = Math.PI * (0.06 + 0.88 * r()), p = archAt(cx, ySide, 104, yg - 170, nf, th);
    b += ivy(p[0], p[1] - 3, 18 + r() * 40, r, defs, 4);
  }
  for (let i = 0; i < 6; i++) b += ivy(cx + (r() < 0.5 ? -1 : 1) * (130 + r() * 90), yg - 220 - r() * 70, 38 + r() * 60, r, defs, 4);
  // the canopy: layered leafy clusters (dark back, mid, lit front) in the Level 1 tree style
  const cl = (n, y0, y1, r0, r1, dark, spread) => {
    const out = [];
    for (let i = 0; i < n; i++) out.push({ x: cx + (i / (n - 1) - 0.5) * spread + (r() - 0.5) * 30, y: lerp(y0, y1, r()), r: lerp(r0, r1, r()), n: 6 + Math.floor(r() * 3), ph: r() * 6, dark });
    return out;
  };
  const canopy = (list) => list.map(c => clumps([{ x: c.x, y: c.y, r: c.r, n: 8, ph: r() * 6, dark: c.dark }], OAK, defs, 0.9) + leafy(c.x, c.y, c.r * 0.92, c.dark, r, defs, 0.6)).join('');
  b += canopy(cl(11, 92, 175, 56, 84, true, 640));
  b += canopy(cl(10, 74, 155, 46, 70, false, 600));
  b += canopy(cl(8, 72, 125, 32, 52, false, 520));
  for (const sd of [-1, 1]) b += canopy([{ x: cx + sd * 290, y: 236, r: 46, dark: false }, { x: cx + sd * 232, y: 262, r: 38, dark: false }]);   // leaves draped over the shoulders
  return { name, S, svg: doc(W, H, S, `<g mask="url(#${mk})">${b}</g>`, defs.join('')), anchor: [cx * S, yg * S] };
}

// ---------------------------------------------------------------- the hanging roots (the slide obstacle)
// Same place as before: the bar's lower edge is 1.0 m above the path, rootlets reach down to 0.85 m (the sprite's bottom edge,
// anchor below the image). They hang from the ceiling: thick twisted roots joined by a gnarled cross root, rootlets, rim light.
function roots(name) {
  const W = 190, H = 140, S = 2.0, defs = [], r = rng(31);
  const fadeId = uid('rf'), maskId = uid('rm');
  defs.push(`<linearGradient id="${fadeId}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="16"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>`);
  defs.push(`<mask id="${maskId}"><rect width="${W}" height="${H}" fill="url(#${fadeId})"/></mask>`);
  let b = '';
  const rim = (d, w) => `<path d="${d}" fill="none" stroke="#7ff5de" stroke-width="0.7" stroke-linecap="round" opacity="0.85" transform="translate(${f2(w * 0.42)} ${f2(w * 0.3)})"/>`;   // rim light from the mushrooms
  const strands = [[12, 14, 108], [36, 12, 100], [64, 17, 112], [92, 13, 104], [118, 18, 114], [148, 13, 106], [176, 14, 110]];
  for (const [x, w, len] of strands) {
    const dx = (r() - 0.5) * 26, p = [[x, -3], [x + dx, len * 0.3], [x - dx * 0.9, len * 0.64], [x + dx * 0.3, len]];
    for (let k = 0; k < 4; k++) {
      const t0 = k / 4, t1 = (k + 1) / 4, q = [0, 1, 2, 3].map(i => cubicAt(p, lerp(t0, t1, i / 3)));
      const d = `M${f2(q[0][0])} ${f2(q[0][1])} C${f2(q[1][0])} ${f2(q[1][1])} ${f2(q[2][0])} ${f2(q[2][1])} ${f2(q[3][0])} ${f2(q[3][1])}`;
      const ww = w * (1 - 0.17 * k), marks = [0.3, 0.7].map(u => { const m = cubicAt(p, lerp(t0, t1, u)); return [m[0], m[1], 24 + r() * 20]; });
      b += tube(d, ww, marks) + rim(d, ww);
    }
    for (let k = 0; k < 3; k++) {
      const m = cubicAt(p, 0.25 + 0.2 * k), dir = k % 2 ? 1 : -1, ex = m[0] + dir * (7 + r() * 6), ey = m[1] + 12 + r() * 10;
      b += tube(`M${f2(m[0])} ${f2(m[1])} Q${f2(m[0] + dir * 8)} ${f2(m[1] + 2)} ${f2(ex)} ${f2(ey)}`, 3.2);
    }
  }
  const pa = [[-8, H - 15], [W * 0.3, H - 26], [W * 0.62, H - 9], [W + 8, H - 19]];
  const dA = `M${f2(pa[0][0])} ${f2(pa[0][1])} C${f2(pa[1][0])} ${f2(pa[1][1])} ${f2(pa[2][0])} ${f2(pa[2][1])} ${f2(pa[3][0])} ${f2(pa[3][1])}`;
  const marksA = []; for (let i = 1; i < 14; i++) { const m = cubicAt(pa, i / 14); marksA.push([m[0], m[1], 22 + r() * 30]); }
  b += tube(dA, 20, marksA) + rim(dA, 20);
  const pb = [[-8, H - 24], [W * 0.38, H - 9], [W * 0.7, H - 28], [W + 8, H - 12]];
  const dB = `M${f2(pb[0][0])} ${f2(pb[0][1])} C${f2(pb[1][0])} ${f2(pb[1][1])} ${f2(pb[2][0])} ${f2(pb[2][1])} ${f2(pb[3][0])} ${f2(pb[3][1])}`;
  const marksB = []; for (let i = 1; i < 12; i++) { const m = cubicAt(pb, i / 12); marksB.push([m[0], m[1], -22 - r() * 24]); }
  b += tube(dB, 12, marksB) + rim(dB, 12);
  for (let i = 0; i < 4; i++) { const m = cubicAt(pa, 0.14 + i * 0.22); b += `<ellipse cx="${f2(m[0])}" cy="${f2(m[1] - 3)}" rx="5.4" ry="3.6" fill="${BARK.sh}" ${ink(0.6)}/><ellipse cx="${f2(m[0] - 1)}" cy="${f2(m[1] - 4)}" rx="2.6" ry="1.5" fill="${BARK.hi}" opacity="0.6"/>`; }
  for (let x = 4; x < W - 2; x += 4 + Math.floor(r() * 4)) {
    const m = cubicAt(pa, (x + 8) / (W + 16)), y0 = m[1] + 8, len = Math.min(H - y0, 3 + r() * 5), dir = r() < 0.5 ? -1 : 1;
    if (len < 1.5) continue;
    const d = `M${f2(x)} ${f2(y0)} Q${f2(x + dir)} ${f2(y0 + len * 0.5)} ${f2(x + dir * (2 + r() * 3))} ${f2(y0 + len)}`;
    b += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${BARK.base}" stroke-width="1.1" stroke-linecap="round"/>`;
  }
  return { name, S, svg: doc(W, H, S, `<g mask="url(#${maskId})">${b}</g>`, defs.join('')), anchor: [W / 2 * S, (H + 21) * S] };
}

// ---------------------------------------------------------------- small things
function shroomCluster(name) {
  const W = 30, H = 24, S = 4, defs = [], base = H - 1;
  let b = `<ellipse cx="15" cy="${base}" rx="12" ry="2.6" fill="#0b1020" opacity="0.4"/>`;
  const capT = { hi: '#e2fff6', base: '#5fe0c8', sh: '#2a8f8e' };
  for (const [x, k] of [[21, 0.7], [8, 0.85], [15, 1.15], [26, 0.45]]) {
    const sh = 8 * k, cw = 5.4 * k, ch = 4.8 * k;
    b += `<path d="M${f2(x - cw * 0.2)} ${base} L${f2(x - cw * 0.15)} ${f2(base - sh)} L${f2(x + cw * 0.15)} ${f2(base - sh)} L${f2(x + cw * 0.2)} ${base} Z" fill="${hgrad({ hi: '#fffaf0', base: '#e7dccb', sh: '#a99d93' }, x - cw * 0.2, x + cw * 0.2, defs)}" ${ink(0.5)}/>`;
    b += `<path d="M${f2(x - cw)} ${f2(base - sh + ch * 0.2)} Q${f2(x - cw)} ${f2(base - sh - ch)} ${f2(x)} ${f2(base - sh - ch)} Q${f2(x + cw)} ${f2(base - sh - ch)} ${f2(x + cw)} ${f2(base - sh + ch * 0.2)} Z" fill="${rgrad(capT, x, base - sh - ch * 0.4, cw, defs)}" ${ink(0.55)}/>`;
    b += `<ellipse cx="${f2(x - cw * 0.35)}" cy="${f2(base - sh - ch * 0.6)}" rx="${f2(cw * 0.25)}" ry="${f2(ch * 0.15)}" fill="#fff" opacity="0.85"/>`;
  }
  return { name, S, svg: doc(W, H, S, b, defs.join('')), anchor: [15 * S, base * S] };
}
// a slanted moonlight shaft (additive): soft edges, fades toward the floor
function shaft(name) {
  const W = 56, H = 150, S = 2, defs = [];
  const id = uid('sh');
  defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.35" stop-color="#d9f1ff" stop-opacity="0.5"/><stop offset="1" stop-color="#bfe6ff" stop-opacity="0"/></linearGradient>`);
  const bl = uid('bl');
  defs.push(`<filter id="${bl}" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="2.4"/></filter>`);
  const b = `<path d="M16 4 L26 4 L46 ${H - 6} L12 ${H - 6} Z" fill="url(#${id})" filter="url(#${bl})"/><path d="M19 4 L23 4 L30 ${H * 0.6} L22 ${H * 0.6} Z" fill="#ffffff" opacity="0.35" filter="url(#${bl})"/>`;
  return { name, S, svg: doc(W, H, S, b, defs.join('')), anchor: [29 * S, (H - 6) * S], noCrop: true };
}
// the band of shadow under the hanging roots: soft, with darker streaks where the strands are
function rootShadow(name) {
  const W = 190, H = 18, S = 2.4, defs = [];
  const id = uid('rs');
  defs.push(`<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#0b1020" stop-opacity="0.6"/><stop offset="0.65" stop-color="#0b1020" stop-opacity="0.38"/><stop offset="1" stop-color="#0b1020" stop-opacity="0"/></radialGradient>`);
  let b = `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${W / 2}" ry="${H / 2}" fill="url(#${id})"/>`;
  const r = rng(5);
  for (const x of [14, 38, 66, 94, 120, 150, 176]) b += `<ellipse cx="${x + (r() - 0.5) * 6}" cy="${H / 2}" rx="7" ry="7.5" fill="#05080f" opacity="0.1"/>`;
  return { name, S, svg: doc(W, H, S, b, defs.join('')), anchor: [W / 2 * S, H / 2 * S], noCrop: true };
}
// the bloom at the exit: pale cool white, additive
function exitBloom(name) {
  const W = 128, S = 1.5, defs = [];
  const id = uid('eb');
  defs.push(`<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="1"/><stop offset="0.25" stop-color="#e6fbff" stop-opacity="0.8"/><stop offset="0.6" stop-color="#9fe2ff" stop-opacity="0.3"/><stop offset="1" stop-color="#7fd0ff" stop-opacity="0"/></radialGradient>`);
  return { name, S, svg: doc(W, W, S, `<circle cx="${W / 2}" cy="${W / 2}" r="${W / 2}" fill="url(#${id})"/>`, defs.join('')), anchor: [W / 2 * S, W / 2 * S], noCrop: true };
}

function sprites() {
  return [
    ring('tn_ring_a', 3, { crack: true }),
    ring('tn_ring_b', 8, { ivy: true }),
    ring('tn_ring_c', 15, { crack: true, ivy: true }),
    ring('tn_exit', 22, { exit: true }),
    gate('tn_gate'),
    roots('roots_a'),
    shroomCluster('tn_shroom'),
    shaft('tn_shaft'),
    rootShadow('tn_root_shadow'),
    exitBloom('tn_bloom'),
  ];
}

module.exports = { sprites };
