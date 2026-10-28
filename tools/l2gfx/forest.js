// l2gfx/forest.js - the scenery of Level 2 as vector art in the Level 1 style (docs/art_style.md): trees (pines, fir,
// round oaks, birch, a dead tree), ground cover (bushes, ferns, grass tufts, mushrooms, rocks, stumps, leaves, roots),
// the log obstacle, tennis ball, firefly, soft glows and shadows, the moon and the distant treelines.
// Every sprite is drawn in DESIGN units (25 px = 1 m at the hero's depth); the svg is rendered at S atlas px per design px.
// sprites() -> [{ name, S, svg, anchor: [x, y] output px from the top-left (the ground contact point) }]
'use strict';
const L = require('./lib');
const { INK, mix, rng, f2 } = L;

// moonlight from the upper left: every gradient goes light (left / top) -> base -> cool shadow (right / bottom)
const LEAF = { hi: '#6fae7c', base: '#2f6f53', sh: '#1d4544', deep: '#163536' };          // pine needles, moonlit teal-green
const FIR = { hi: '#5e9c80', base: '#286050', sh: '#183f42', deep: '#12313a' };
const OAK = { hi: '#86bf6a', base: '#3f8051', sh: '#245043', deep: '#1a3d3a' };
const BIRCH = { hi: '#b8d77a', base: '#6fa14d', sh: '#3f6b45', deep: '#2c5040' };
const BARK = { hi: '#9a7458', base: '#6a4b37', sh: '#43302a', deep: '#2e2124' };
const WOOD = { hi: '#f1cf93', base: '#d9a866', sh: '#a87444', ring: '#b07a46' };
const STONE = { hi: '#b7c2d0', base: '#7d8a9c', sh: '#4c5668', deep: '#363e4f' };
const MOSS = { hi: '#9fd06a', base: '#5f9a46', sh: '#3c6a3c' };

const doc = (W, H, S, body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(W * S)}" height="${Math.round(H * S)}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>`;
const P = pts => 'M' + pts.map(p => `${f2(p[0])} ${f2(p[1])}`).join(' L') + ' Z';
const ink = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
let GID = 0;
// horizontal three-tone gradient (light at the left), soft: scenery uses wide transitions (docs/art_style.md)
function hgrad(t, x0, x1, defsOut, soft = true) {
  const id = 'g' + (GID++);
  const a = soft ? [0, 0.42, 1] : [0.3, 0.32, 0.72];
  defsOut.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f2(x0)}" y1="0" x2="${f2(x1)}" y2="0">` +
    `<stop offset="${a[0]}" stop-color="${t.hi}"/><stop offset="${a[1]}" stop-color="${t.base}"/><stop offset="${a[2]}" stop-color="${t.sh}"/></linearGradient>`);
  return `url(#${id})`;
}
// radial three-tone gradient with its light spot up-left of the centre
function rgrad(t, cx, cy, r, defsOut) {
  const id = 'g' + (GID++);
  defsOut.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f2(cx - r * 0.45)}" cy="${f2(cy - r * 0.5)}" r="${f2(r * 1.55)}">` +
    `<stop offset="0" stop-color="${t.hi}"/><stop offset="0.38" stop-color="${t.base}"/><stop offset="0.9" stop-color="${t.sh}"/></radialGradient>`);
  return `url(#${id})`;
}
function vgrad(stops, y0, y1, defsOut) {
  const id = 'g' + (GID++);
  defsOut.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f2(y0)}" x2="0" y2="${f2(y1)}">` +
    stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('') + '</linearGradient>');
  return `url(#${id})`;
}

// ---------------------------------------------------------------- trunks
function trunk(cx, top, bottom, wTop, wBot, defs, o = {}) {
  const t = o.bark || BARK;
  const flare = o.flare === undefined ? 1.6 : o.flare;
  const pts = [[cx - wTop / 2, top], [cx + wTop / 2, top], [cx + wBot / 2, bottom - 3], [cx + wBot / 2 + flare, bottom], [cx - wBot / 2 - flare, bottom], [cx - wBot / 2, bottom - 3]];
  let s = `<path d="${P(pts)}" fill="${hgrad(t, cx - wBot / 2, cx + wBot / 2, defs)}" ${ink(o.inkW || 0.8)}/>`;
  if (o.lines !== false) {                    // two or three bark strokes, darker than the bark (not ink)
    const r = rng(o.seed || 3);
    for (let i = 0; i < 3; i++) {
      const x = cx + (r() - 0.5) * wBot * 0.5, y0 = top + (bottom - top) * (0.15 + r() * 0.3), y1 = y0 + (bottom - top) * (0.25 + r() * 0.3);
      s += `<path d="M${f2(x)} ${f2(y0)} Q${f2(x + (r() - 0.5) * 1.5)} ${f2((y0 + y1) / 2)} ${f2(x + (r() - 0.5))} ${f2(y1)}" fill="none" stroke="${t.deep}" stroke-width="0.45" stroke-linecap="round" opacity="0.8"/>`;
    }
  }
  return s;
}

// ---------------------------------------------------------------- conifers: stacked drooping tiers
function conifer(name, seed, W, H, o) {
  const r = rng(seed), defs = [];
  const C = o.col, cx = W / 2, base = H - 1;
  const trunkTop = base - o.trunkH;
  let body = trunk(cx, trunkTop - 6, base, o.trunkW * 0.75, o.trunkW, defs, { seed });
  const tiers = o.tiers, top = 2, bot = trunkTop + 2;
  const shapes = [];
  for (let i = 0; i < tiers; i++) {
    const k = i / (tiers - 1);                                 // 0 top .. 1 bottom
    const yb = top + (bot - top) * (0.22 + 0.78 * k) + (r() - 0.5) * 2;      // tier bottom
    const ya = top + (bot - top) * Math.max(0, (0.22 + 0.78 * k) - o.tierH) ; // tier apex
    const hw = (W / 2 - 2) * (0.28 + 0.72 * Math.pow(k, 0.9)) * (0.92 + r() * 0.12);
    shapes.push({ ya: i === 0 ? top : ya, yb, hw, i });
  }
  // back to front: the lower (bigger) tiers first, upper tiers overlap them
  for (const t of shapes.slice().reverse()) {
    const { ya, yb, hw } = t, droop = (yb - ya) * 0.16;
    const n = 4 + Math.floor(hw / 9);                          // scallops along the bottom edge
    const pts = [[cx + (r() - 0.5) * 1.2, ya]];
    // left edge: concave, dropping to the left tip
    pts.push([cx - hw * 0.45, ya + (yb - ya) * 0.55]);
    pts.push([cx - hw, yb + droop * 0.4]);
    for (let j = 1; j < n; j++) {                              // bottom: drooping points
      const x = cx - hw + (2 * hw) * j / n, up = (j % 2 ? 2.4 : 0.8) + r() * 1.2;
      pts.push([x - hw / n * 0.5, yb - up]);
      pts.push([x, yb + droop * (0.3 + r() * 0.5)]);
    }
    pts.push([cx + hw - hw / n * 0.5, yb - 1.5]);
    pts.push([cx + hw, yb + droop * 0.5]);
    pts.push([cx + hw * 0.45, ya + (yb - ya) * 0.55]);
    // smooth the polygon with quadratic midpoints
    let d = `M${f2(pts[0][0])} ${f2(pts[0][1])}`;
    for (let j = 1; j < pts.length; j++) {
      const p = pts[j], q = pts[(j + 1) % pts.length];
      d += ` Q${f2(p[0])} ${f2(p[1])} ${f2((p[0] + q[0]) / 2)} ${f2((p[1] + q[1]) / 2)}`;
    }
    d += ' Z';
    body += `<path d="${d}" fill="${hgrad(C, cx - hw, cx + hw, defs)}" ${ink(o.inkW || 0.75)}/>`;
    // underside shade of the tier (a dark band along the bottom edge) and a moonlit rim on the upper-left edge
    body += `<path d="M${f2(cx - hw * 0.92)} ${f2(yb - 0.2)} Q${f2(cx)} ${f2(yb - (yb - ya) * 0.28)} ${f2(cx + hw * 0.92)} ${f2(yb - 0.2)}" fill="none" stroke="${C.deep}" stroke-width="${f2(Math.max(0.8, (yb - ya) * 0.12))}" stroke-linecap="round" opacity="0.55"/>`;
    body += `<path d="M${f2(cx - 0.6)} ${f2(ya + 1.4)} Q${f2(cx - hw * 0.35)} ${f2(ya + (yb - ya) * 0.45)} ${f2(cx - hw * 0.86)} ${f2(yb - 1)}" fill="none" stroke="${C.hi}" stroke-width="0.7" stroke-linecap="round" opacity="0.75"/>`;
    // a few needle strokes
    for (let j = 0; j < 3; j++) {
      const x = cx + (r() - 0.6) * hw * 1.2, y = ya + (yb - ya) * (0.45 + r() * 0.4);
      body += `<path d="M${f2(x)} ${f2(y)} l${f2(-1.2 - r())} ${f2(1.6 + r())}" stroke="${C.sh}" stroke-width="0.45" stroke-linecap="round" opacity="0.7"/>`;
    }
  }
  return { name, S: o.S, svg: doc(W, H, o.S, body, defs.join('')), anchor: [cx * o.S, base * o.S] };
}

// ---------------------------------------------------------------- round trees: overlapping leaf clumps
function clumps(list, C, defs, inkW) {
  let s = '';
  for (const c of list) {
    const t = c.dark ? { hi: C.base, base: C.sh, sh: C.deep } : C;
    // a scalloped cloud: n bumps bulging out between points on the circle
    const n = c.n || 7, ph = c.ph || 0, pts = [];
    for (let i = 0; i < n; i++) { const a = ph + i / n * Math.PI * 2; pts.push([c.x + Math.cos(a) * c.r, c.y + Math.sin(a) * c.r * 0.9]); }
    let d = `M${f2(pts[0][0])} ${f2(pts[0][1])}`;
    for (let i = 1; i <= n; i++) {
      const p = pts[i % n], q = pts[i - 1], ch = Math.hypot(p[0] - q[0], p[1] - q[1]);
      d += ` A${f2(ch * 0.58)} ${f2(ch * 0.58)} 0 0 1 ${f2(p[0])} ${f2(p[1])}`;
    }
    s += `<path d="${d} Z" fill="${rgrad(t, c.x, c.y, c.r, defs)}" ${ink(inkW)}/>`;
    if (!c.dark) {                                            // lit leaf flecks on the moon side
      for (let i = 0; i < 3; i++) {
        const a = Math.PI * (1.05 + i * 0.22), rr = c.r * 0.62;
        s += `<ellipse cx="${f2(c.x + Math.cos(a) * rr)}" cy="${f2(c.y + Math.sin(a) * rr)}" rx="${f2(c.r * 0.14)}" ry="${f2(c.r * 0.09)}" transform="rotate(${-30 + i * 25} ${f2(c.x + Math.cos(a) * rr)} ${f2(c.y + Math.sin(a) * rr)})" fill="${C.hi}" opacity="0.7"/>`;
      }
    }
  }
  return s;
}

function roundTree(name, seed, W, H, o) {
  const r = rng(seed), defs = [], cx = W / 2, base = H - 1;
  const crownBot = base - o.trunkH, crownTop = 3;
  let body = trunk(cx, crownBot - 14, base, o.trunkW * 0.7, o.trunkW, defs, { seed, bark: o.bark, lines: !o.birch });
  if (o.birch) {                                                 // white bark with dark dashes
    for (let i = 0; i < 9; i++) {
      const y = crownBot - 10 + (base - crownBot + 8) * (i / 9) + r() * 2, w = 1.2 + r() * 2.2, x = cx - o.trunkW * 0.4 + r() * o.trunkW * 0.5;
      body += `<path d="M${f2(x)} ${f2(y)} h${f2(w)}" stroke="#2a2b33" stroke-width="${f2(0.6 + r() * 0.5)}" stroke-linecap="round"/>`;
    }
  }
  // two boughs into the crown
  for (const s of [-1, 1]) body += `<path d="M${f2(cx + s * 0.6)} ${f2(crownBot - 4)} Q${f2(cx + s * W * 0.12)} ${f2(crownBot - 10)} ${f2(cx + s * W * 0.22)} ${f2(crownBot - 18)}" fill="none" stroke="${INK}" stroke-width="${f2(o.trunkW * 0.42 + 0.8)}" stroke-linecap="round"/>` +
    `<path d="M${f2(cx + s * 0.6)} ${f2(crownBot - 4)} Q${f2(cx + s * W * 0.12)} ${f2(crownBot - 10)} ${f2(cx + s * W * 0.22)} ${f2(crownBot - 18)}" fill="none" stroke="${(o.bark || BARK).base}" stroke-width="${f2(o.trunkW * 0.42)}" stroke-linecap="round"/>`;
  const list = [], front = [];
  const ccx = cx, ccy = (crownTop + crownBot) / 2 - 2, rx = W / 2 - 4, ry = (crownBot - crownTop) / 2 - 2;
  const R0 = Math.min(rx, ry);
  for (let i = 0; i < o.n; i++) {                                // back layer: darker clumps around the rim of the crown
    const a = i / o.n * Math.PI * 2 + r() * 0.4;
    list.push({ x: ccx + Math.cos(a) * rx * 0.62, y: ccy + Math.sin(a) * ry * 0.62, r: R0 * (0.46 + r() * 0.1), dark: true, ph: r() * 6, n: 7 });
  }
  list.push({ x: ccx, y: ccy, r: R0 * 0.62, dark: true, n: 9 });
  list.sort((a, b) => a.y - b.y);
  for (let i = 0; i < o.n - 2; i++) {                            // front layer: lit clumps, biased toward the moon (upper left)
    const a = Math.PI * (0.85 + 0.9 * i / Math.max(1, o.n - 3)) + (r() - 0.5) * 0.3, d = 0.32 + r() * 0.22;
    front.push({ x: ccx + Math.cos(a) * rx * d, y: ccy + Math.sin(a) * ry * d, r: R0 * (0.36 + r() * 0.1), ph: r() * 6, n: 6 });
  }
  front.push({ x: ccx + rx * 0.22, y: ccy + ry * 0.25, r: R0 * 0.38, ph: 1, n: 6 });
  front.push({ x: ccx - rx * 0.28, y: ccy - ry * 0.3, r: R0 * 0.42, ph: 2, n: 7 });
  front.sort((a, b) => (b.x + b.y) - (a.x + a.y));
  body += clumps(list, o.col, defs, o.inkW || 0.75) + clumps(front, o.col, defs, (o.inkW || 0.75) * 0.8);
  return { name, S: o.S, svg: doc(W, H, o.S, body, defs.join('')), anchor: [cx * o.S, base * o.S] };
}

function deadTree(name, seed, W, H, S) {
  const r = rng(seed), defs = [], cx = W / 2, base = H - 1;
  let body = trunk(cx, base - H * 0.55, base, 5, 9, defs, { seed, bark: { hi: '#8e8a86', base: '#5f5a5c', sh: '#3b3840', deep: '#29262e' } });
  const strokes = [];
  function branch(x, y, ang, len, w, depth) {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    strokes.push([x, y, x2, y2, w]);
    if (depth > 0) {
      branch(x2, y2, ang - 0.35 - r() * 0.3, len * (0.62 + r() * 0.15), w * 0.65, depth - 1);
      branch(x2, y2, ang + 0.3 + r() * 0.35, len * (0.55 + r() * 0.15), w * 0.6, depth - 1);
    }
  }
  branch(cx, base - H * 0.5, -Math.PI / 2, H * 0.28, 4.2, 4);
  branch(cx, base - H * 0.42, -Math.PI / 2 - 0.8, H * 0.2, 2.6, 3);
  branch(cx, base - H * 0.36, -Math.PI / 2 + 0.75, H * 0.18, 2.4, 3);
  for (const [x, y, x2, y2, w] of strokes) body += `<path d="M${f2(x)} ${f2(y)} L${f2(x2)} ${f2(y2)}" stroke="${INK}" stroke-width="${f2(w + 1.2)}" stroke-linecap="round"/>`;
  for (const [x, y, x2, y2, w] of strokes) body += `<path d="M${f2(x)} ${f2(y)} L${f2(x2)} ${f2(y2)}" stroke="#6b6567" stroke-width="${f2(w)}" stroke-linecap="round"/>` +
    `<path d="M${f2(x - w * 0.2)} ${f2(y)} L${f2(x2 - w * 0.2)} ${f2(y2)}" stroke="#9d9898" stroke-width="${f2(w * 0.3)}" stroke-linecap="round" opacity="0.7"/>`;
  return { name, S, svg: doc(W, H, S, body, defs.join('')), anchor: [cx * S, base * S] };
}

// ---------------------------------------------------------------- ground cover
function bush(name, seed, W, H, S, col = OAK) {
  const r = rng(seed), defs = [], base = H - 0.5;
  const list = [], front = [];
  for (let i = 0; i < 5; i++) list.push({ x: W * (0.2 + 0.6 * i / 4) + (r() - 0.5) * 2, y: base - H * 0.42 - r() * H * 0.1, r: H * (0.36 + r() * 0.08), dark: true });
  for (let i = 0; i < 4; i++) front.push({ x: W * (0.22 + 0.56 * i / 3) + (r() - 0.5) * 2, y: base - H * 0.34, r: H * (0.3 + r() * 0.08) });
  front.sort((a, b) => b.x - a.x);
  const body = `<ellipse cx="${W / 2}" cy="${base - 0.5}" rx="${W * 0.46}" ry="${H * 0.14}" fill="${col.deep}"/>` + clumps(list, col, defs, 0.6) + clumps(front, col, defs, 0.5);
  return { name, S, svg: doc(W, H, S, body, defs.join('')), anchor: [W / 2 * S, base * S] };
}

function fern(name, seed, W, H, S) {
  const r = rng(seed), base = H - 0.5, cx = W / 2;
  let back = '', front = '';
  const fronds = 6;
  for (let i = 0; i < fronds; i++) {
    const a = Math.PI * (1.08 + 0.84 * i / (fronds - 1)) + (r() - 0.5) * 0.1;   // from left to right, arching up
    const len = H * (0.85 + r() * 0.25) * (i === 0 || i === fronds - 1 ? 0.85 : 1);
    const tx = cx + Math.cos(a) * len * (W / H) * 0.62, ty = base + Math.sin(a) * len;
    const mx = cx + Math.cos(a) * len * 0.35 * (W / H), my = base - len * 0.95;
    const lit = Math.cos(a) < 0;
    const col = lit ? '#5fa16a' : '#3b7556';
    let leaf = '';
    for (let j = 1; j <= 7; j++) {                       // leaflets along the stem
      const t = j / 8, x = (1 - t) * (1 - t) * cx + 2 * (1 - t) * t * mx + t * t * tx, y = (1 - t) * (1 - t) * base + 2 * (1 - t) * t * my + t * t * ty;
      const s = (1 - t * 0.7) * H * 0.16;
      leaf += `<ellipse cx="${f2(x - s * 0.55)}" cy="${f2(y + s * 0.2)}" rx="${f2(s)}" ry="${f2(s * 0.38)}" transform="rotate(${f2(-25 + (lit ? -10 : 10))} ${f2(x)} ${f2(y)})" fill="${col}"/>` +
              `<ellipse cx="${f2(x + s * 0.55)}" cy="${f2(y + s * 0.2)}" rx="${f2(s)}" ry="${f2(s * 0.38)}" transform="rotate(${f2(25 + (lit ? -10 : 10))} ${f2(x)} ${f2(y)})" fill="${col}"/>`;
    }
    const stem = `<path d="M${f2(cx)} ${f2(base)} Q${f2(mx)} ${f2(my)} ${f2(tx)} ${f2(ty)}" fill="none" stroke="#24503f" stroke-width="0.5" stroke-linecap="round"/>`;
    const g = `<g>${leaf}${stem}</g>`;
    if (i % 2) back += g; else front += g;
  }
  // the ink silhouette: the whole fern drawn once more underneath, fattened
  const all = back + front;
  const body = `<g stroke="${INK}" stroke-width="0.9" stroke-linejoin="round">${all.replace(/fill="#[0-9a-f]+"/g, `fill="${INK}"`)}</g>` + `<g opacity="0.92">${back}</g>${front}`;
  return { name, S, svg: doc(W, H, S, body), anchor: [cx * S, base * S] };
}

function tuft(name, seed, W, H, S, col = '#6ab060') {
  const r = rng(seed), base = H - 0.3, cx = W / 2;
  let blades = '';
  const n = 9;
  for (let i = 0; i < n; i++) {
    const x0 = cx + (i / (n - 1) - 0.5) * W * 0.55, lean = (i / (n - 1) - 0.5) * W * 0.8 + (r() - 0.5) * 2;
    const h = H * (0.55 + r() * 0.45), w = 0.9 + r() * 0.5;
    const tip = [x0 + lean, base - h], mid = [x0 + lean * 0.3, base - h * 0.6];
    const c = i % 3 === 0 ? mix(col, '#ffffff', 0.18) : (i % 3 === 1 ? col : mix(col, '#1d4544', 0.35));
    blades += `<path d="M${f2(x0 - w)} ${f2(base)} Q${f2(mid[0] - w * 0.5)} ${f2(mid[1])} ${f2(tip[0])} ${f2(tip[1])} Q${f2(mid[0] + w * 0.5)} ${f2(mid[1])} ${f2(x0 + w)} ${f2(base)} Z" fill="${c}"/>`;
  }
  const body = `<g stroke="${INK}" stroke-width="0.8" stroke-linejoin="round">${blades.replace(/fill="#[0-9a-f]+"/g, `fill="${INK}"`)}</g>${blades}`;
  return { name, S, svg: doc(W, H, S, body), anchor: [cx * S, base * S] };
}

function mushroom(name, seed, W, H, S, glow) {
  const r = rng(seed), defs = [], base = H - 0.5;
  let body = '';
  const caps = glow ? [[W * 0.38, 1], [W * 0.68, 0.7]] : [[W * 0.45, 1], [W * 0.72, 0.65]];
  const capT = glow ? { hi: '#c8fff2', base: '#56d8c2', sh: '#2a8c8a' } : { hi: '#ff9f7a', base: '#d9533b', sh: '#8f2f2b' };
  for (const [x, k] of caps.slice().reverse()) {
    const sh = H * 0.55 * k, cw = W * 0.3 * k, ch = H * 0.32 * k;
    body += `<path d="M${f2(x - cw * 0.22)} ${f2(base)} L${f2(x - cw * 0.16)} ${f2(base - sh)} L${f2(x + cw * 0.16)} ${f2(base - sh)} L${f2(x + cw * 0.22)} ${f2(base)} Z" fill="${hgrad({ hi: '#fffaf0', base: '#e7dccb', sh: '#a99d93' }, x - cw * 0.22, x + cw * 0.22, defs)}" ${ink(0.5)}/>`;
    body += `<path d="M${f2(x - cw)} ${f2(base - sh + ch * 0.15)} Q${f2(x - cw)} ${f2(base - sh - ch)} ${f2(x)} ${f2(base - sh - ch)} Q${f2(x + cw)} ${f2(base - sh - ch)} ${f2(x + cw)} ${f2(base - sh + ch * 0.15)} Z" fill="${rgrad(capT, x, base - sh - ch * 0.4, cw, defs)}" ${ink(0.55)}/>`;
    if (!glow) for (let i = 0; i < 3; i++) body += `<ellipse cx="${f2(x - cw * 0.5 + i * cw * 0.45)}" cy="${f2(base - sh - ch * (0.45 + (i % 2) * 0.2))}" rx="${f2(cw * 0.12)}" ry="${f2(ch * 0.1)}" fill="#fff6e8"/>`;
    else body += `<ellipse cx="${f2(x - cw * 0.35)}" cy="${f2(base - sh - ch * 0.6)}" rx="${f2(cw * 0.25)}" ry="${f2(ch * 0.15)}" fill="#ffffff" opacity="0.8"/>`;
  }
  return { name, S, svg: doc(W, H, S, body, defs.join('')), anchor: [W / 2 * S, base * S] };
}

function rock(name, seed, W, H, S, moss = true) {
  const r = rng(seed), defs = [], base = H - 0.5, cx = W / 2;
  const n = 9, pts = [];
  for (let i = 0; i < n; i++) {
    const a = Math.PI + i / (n - 1) * Math.PI, rr = 0.85 + r() * 0.2;
    pts.push([cx + Math.cos(a) * W * 0.47 * rr, base - 1 + Math.sin(a) * (H - 2) * rr]);
  }
  let d = `M${f2(pts[0][0])} ${f2(base)} L${f2(pts[0][0])} ${f2(pts[0][1])}`;
  for (let i = 1; i < n; i++) { const p = pts[i - 1], q = pts[i]; d += ` Q${f2(p[0])} ${f2(p[1])} ${f2((p[0] + q[0]) / 2)} ${f2((p[1] + q[1]) / 2)}`; }
  d += ` L${f2(pts[n - 1][0])} ${f2(base)} Z`;
  let body = `<path d="${d}" fill="${rgrad(STONE, cx, base - H * 0.55, W * 0.55, defs)}" ${ink(0.7)}/>`;
  body += `<path d="M${f2(cx - W * 0.1)} ${f2(base - H * 0.75)} Q${f2(cx + W * 0.05)} ${f2(base - H * 0.45)} ${f2(cx + W * 0.02)} ${f2(base - H * 0.15)}" fill="none" stroke="${STONE.deep}" stroke-width="0.5" stroke-linecap="round" opacity="0.7"/>`;
  body += `<ellipse cx="${f2(cx - W * 0.2)}" cy="${f2(base - H * 0.68)}" rx="${f2(W * 0.12)}" ry="${f2(H * 0.07)}" fill="#dfe7f0" opacity="0.6"/>`;
  if (moss) body += `<path d="M${f2(cx - W * 0.38)} ${f2(base - H * 0.62)} Q${f2(cx - W * 0.1)} ${f2(base - H * 1.02)} ${f2(cx + W * 0.25)} ${f2(base - H * 0.78)} Q${f2(cx)} ${f2(base - H * 0.72)} ${f2(cx - W * 0.38)} ${f2(base - H * 0.62)} Z" fill="${MOSS.base}" ${ink(0.45)}/>`;
  return { name, S, svg: doc(W, H, S, body, defs.join('')), anchor: [cx * S, base * S] };
}

function stones(name, seed, W, H, S) {
  const r = rng(seed), defs = [], base = H - 0.4;
  let body = '';
  for (const [x, w, h] of [[0.28, 0.34, 0.75], [0.62, 0.42, 0.95], [0.86, 0.24, 0.55]]) {
    const cx = W * x, rx = W * w / 2, ry = H * h / 2;
    body += `<ellipse cx="${f2(cx)}" cy="${f2(base - ry)}" rx="${f2(rx)}" ry="${f2(ry)}" fill="${rgrad(STONE, cx, base - ry, rx, defs)}" ${ink(0.5)}/>`;
  }
  return { name, S, svg: doc(W, H, S, body, defs.join('')), anchor: [W / 2 * S, base * S] };
}

function stump(name, seed, W, H, S) {
  const defs = [], base = H - 0.5, cx = W / 2, rw = W * 0.36, topY = H * 0.3, ery = H * 0.13;
  let body = `<path d="M${f2(cx - rw)} ${f2(topY)} L${f2(cx - rw)} ${f2(base - 2)} Q${f2(cx - rw - 2.5)} ${f2(base)} ${f2(cx - rw - 3)} ${f2(base)} L${f2(cx + rw + 3)} ${f2(base)} Q${f2(cx + rw + 2.5)} ${f2(base)} ${f2(cx + rw)} ${f2(base - 2)} L${f2(cx + rw)} ${f2(topY)} Z" fill="${hgrad(BARK, cx - rw, cx + rw, defs)}" ${ink(0.7)}/>`;
  body += `<ellipse cx="${cx}" cy="${topY}" rx="${rw}" ry="${ery}" fill="${WOOD.base}" ${ink(0.6)}/>`;
  for (const k of [0.66, 0.36]) body += `<ellipse cx="${cx}" cy="${topY}" rx="${f2(rw * k)}" ry="${f2(ery * k)}" fill="none" stroke="${WOOD.ring}" stroke-width="0.4"/>`;
  body += `<path d="M${f2(cx - rw * 0.5)} ${f2(topY + 3)} V${f2(base - 3)} M${f2(cx + rw * 0.3)} ${f2(topY + 5)} V${f2(base - 4)}" stroke="${BARK.deep}" stroke-width="0.45" stroke-linecap="round" opacity="0.8"/>`;
  body += `<path d="M${f2(cx - rw)} ${f2(topY + 2)} Q${f2(cx - rw * 0.4)} ${f2(topY + 6)} ${f2(cx - rw * 0.1)} ${f2(topY + 2.5)}" fill="${MOSS.base}" ${ink(0.4)}/>`;
  return { name, S, svg: doc(W, H, S, body, defs.join('')), anchor: [cx * S, base * S] };
}

function leaves(name, seed, W, H, S) {
  const r = rng(seed), base = H - 0.5;
  let body = '';
  const cols = ['#c9783a', '#e0a34a', '#9c5a2f', '#a7a84a'];
  for (let i = 0; i < 9; i++) {
    const x = W * (0.12 + 0.76 * r()), y = base - H * (0.15 + 0.6 * r()), a = r() * 180, s = 1.4 + r() * 1.2;
    body += `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(s)}" ry="${f2(s * 0.5)}" transform="rotate(${f2(a)} ${f2(x)} ${f2(y)})" fill="${cols[i % 4]}" ${ink(0.35)}/>`;
  }
  return { name, S, svg: doc(W, H, S, body), anchor: [W / 2 * S, base * S] };
}

function root(name, seed, W, H, S) {
  const base = H - 0.5;
  const d = `M1 ${f2(base)} Q${f2(W * 0.25)} ${f2(base - H * 0.95)} ${f2(W * 0.55)} ${f2(base - H * 0.5)} T${f2(W - 1)} ${f2(base - 0.5)}`;
  const body = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${BARK.base}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${BARK.hi}" stroke-width="0.7" stroke-linecap="round" transform="translate(-0.3 -0.7)" opacity="0.8"/>`;
  return { name, S, svg: doc(W, H, S, body), anchor: [W / 2 * S, base * S] };
}

// ---------------------------------------------------------------- the log obstacle: lying across the path, its ends in the grass
function log(name, W, H, S) {
  const defs = [], base = H - 1.5, cx = W / 2;
  const top = base - 13, endRx = 3.2, len0 = 6, len1 = W - 6, mid = (top + base) / 2, rad = (base - top) / 2;
  const barkV = vgrad([[0, '#a77d5a'], [0.35, '#7a5537'], [0.75, '#55392a'], [1, '#3a2724']], top, base, defs);
  let body = `<ellipse cx="${cx}" cy="${f2(base + 0.3)}" rx="${f2(W * 0.5)}" ry="2.2" fill="#0b1020" opacity="0.45"/>`;
  body += `<path d="M${len0} ${f2(top)} H${len1} A${endRx} ${rad} 0 0 1 ${len1} ${f2(base)} H${len0} Z" fill="${barkV}" ${ink(0.9)}/>`;
  // bark: long strokes and a couple of knots
  const r = rng(7);
  for (let i = 0; i < 14; i++) {
    const x = len0 + 4 + r() * (len1 - len0 - 14), y = top + 2 + r() * (base - top - 4), l = 8 + r() * 18;
    body += `<path d="M${f2(x)} ${f2(y)} q${f2(l / 2)} ${f2((r() - 0.5) * 1.2)} ${f2(l)} 0" fill="none" stroke="#3b2622" stroke-width="0.5" stroke-linecap="round" opacity="0.75"/>`;
  }
  body += `<path d="M${len0 + 2} ${f2(top + 2.2)} H${len1 - 3}" stroke="#c49a72" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>`;
  for (const kx of [W * 0.33, W * 0.71]) body += `<ellipse cx="${f2(kx)}" cy="${f2(mid + 1)}" rx="2.4" ry="1.6" fill="#4a3127" ${ink(0.4)}/><ellipse cx="${f2(kx - 0.4)}" cy="${f2(mid + 0.6)}" rx="1" ry="0.6" fill="#7a5537"/>`;
  // moss on the top
  for (const [mx, mw] of [[W * 0.2, 16], [W * 0.56, 22], [W * 0.84, 10]]) {
    body += `<path d="M${f2(mx - mw / 2)} ${f2(top + 1.6)} Q${f2(mx - mw / 4)} ${f2(top - 2)} ${f2(mx)} ${f2(top - 1)} Q${f2(mx + mw / 3)} ${f2(top - 2.2)} ${f2(mx + mw / 2)} ${f2(top + 1.6)} Q${f2(mx)} ${f2(top + 3.2)} ${f2(mx - mw / 2)} ${f2(top + 1.6)} Z" fill="${MOSS.base}" ${ink(0.5)}/>` +
      `<path d="M${f2(mx - mw / 3)} ${f2(top)} Q${f2(mx)} ${f2(top - 1.6)} ${f2(mx + mw / 4)} ${f2(top - 0.6)}" fill="none" stroke="${MOSS.hi}" stroke-width="0.6" stroke-linecap="round"/>`;
  }
  // the cut end on the left (the moon side): light wood with rings
  body += `<ellipse cx="${len0}" cy="${f2(mid)}" rx="${endRx}" ry="${f2(rad)}" fill="${WOOD.base}" ${ink(0.8)}/>`;
  for (const k of [0.68, 0.38]) body += `<ellipse cx="${len0}" cy="${f2(mid)}" rx="${f2(endRx * k)}" ry="${f2(rad * k)}" fill="none" stroke="${WOOD.ring}" stroke-width="0.4"/>`;
  body += `<ellipse cx="${len0 - 0.8}" cy="${f2(mid - rad * 0.4)}" rx="1" ry="${f2(rad * 0.25)}" fill="${WOOD.hi}" opacity="0.8"/>`;
  // grass growing over both ends (the ends lie in the grass beside the path)
  for (const gx of [len0 - 2, len1 + 1]) {
    const tf = tuftBlades(gx, base + 0.8, 14, 7, 11);
    body += `<g stroke="${INK}" stroke-width="0.8" stroke-linejoin="round">${tf.replace(/fill="#[0-9a-f]+"/g, `fill="${INK}"`)}</g>${tf}`;
  }
  return { name, S, svg: doc(W, H, S, body, defs.join('')), anchor: [cx * S, base * S] };
}
function tuftBlades(cx, base, W, H, seed, col = '#5fa35a') {
  const r = rng(seed);
  let blades = '';
  for (let i = 0; i < 7; i++) {
    const x0 = cx + (i / 6 - 0.5) * W * 0.6, lean = (i / 6 - 0.5) * W * 0.7, h = H * (0.6 + r() * 0.4), w = 0.8;
    const c = i % 3 === 0 ? mix(col, '#ffffff', 0.2) : (i % 3 === 1 ? col : mix(col, '#1d4544', 0.35));
    blades += `<path d="M${f2(x0 - w)} ${f2(base)} Q${f2(x0 + lean * 0.3)} ${f2(base - h * 0.6)} ${f2(x0 + lean)} ${f2(base - h)} Q${f2(x0 + lean * 0.3 + w)} ${f2(base - h * 0.6)} ${f2(x0 + w)} ${f2(base)} Z" fill="${c}"/>`;
  }
  return blades;
}

// ---------------------------------------------------------------- small things, glows, shadows
function ball(name, S) {
  const W = 9, defs = [], c = 4.5;
  const body = `<circle cx="${c}" cy="${c}" r="3.7" fill="${rgrad({ hi: '#f6ff9a', base: '#d6ef3a', sh: '#8fae22' }, c, c, 3.7, defs)}" ${ink(0.7)}/>` +
    `<path d="M${c - 3.4} ${c - 1.2} Q${c} ${c + 0.6} ${c - 1} ${c + 3.5} M${c + 1.2} ${c - 3.5} Q${c} ${c - 0.6} ${c + 3.4} ${c + 1.2}" fill="none" stroke="#fbfff0" stroke-width="0.6" stroke-linecap="round"/>` +
    `<ellipse cx="${c - 1.4}" cy="${c - 1.6}" rx="0.9" ry="0.6" fill="#ffffff" opacity="0.85"/>`;
  return { name, S, svg: doc(W, W, S, body, defs.join('')), anchor: [c * S, W * S], noCrop: true };
}
function softDot(name, W, H, S, stops, anchor) {
  const id = 'r' + (GID++);
  const defs = `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
  return { name, S, svg: doc(W, H, S, `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${W / 2}" ry="${H / 2}" fill="url(#${id})"/>`, defs), anchor: anchor || [W / 2 * S, H / 2 * S], noCrop: true };
}
function moon(name, S) {
  const W = 22, c = 11, defs = [];
  let body = `<circle cx="${c}" cy="${c}" r="9.6" fill="${rgrad({ hi: '#fffdf2', base: '#f2edd6', sh: '#cfc8b2' }, c, c, 9.6, defs)}"/>`;
  for (const [x, y, rr] of [[c + 2.8, c - 2.5, 1.9], [c - 2.6, c + 3.4, 1.4], [c + 3.6, c + 3.2, 1.1], [c - 0.6, c - 0.4, 0.9]]) body += `<circle cx="${x}" cy="${y}" r="${rr}" fill="#d9d2b8" opacity="0.75"/><circle cx="${x - 0.25}" cy="${y - 0.25}" r="${rr * 0.75}" fill="#e6e0c7" opacity="0.7"/>`;
  body += `<circle cx="${c}" cy="${c}" r="9.6" fill="none" stroke="#fffbe8" stroke-width="0.4" opacity="0.9"/>`;
  return { name, S, svg: doc(W, W, S, body, defs.join('')), anchor: [c * S, c * S], noCrop: true };
}
// a tiling strip of distant forest (period W): conifer tips and rounded crowns, flat colours, lighter rim on top
function treeline(name, seed, W, H, S, col, colBot, rim, minH, maxH, roundChance) {
  const r = rng(seed), defs = [];
  const shapes = [];
  let x = 0;
  while (x < W) {
    const round = r() < roundChance, h = minH + r() * (maxH - minH), w = round ? 12 + r() * 8 : 11 + r() * 8;
    shapes.push({ x, h, w, round }); x += w * (0.55 + r() * 0.3);
  }
  let d = '';
  for (const off of [-W, 0, W]) for (const s of shapes) {
    const bx = s.x + off, top = H - s.h;
    if (s.round) {                              // a broad-leaf crown: three overlapping round bumps on a short mass
      const rr = s.w * 0.5;
      for (const [dx, dy, k] of [[-0.55, 0.35, 0.75], [0.55, 0.3, 0.8], [0, 0, 1]]) {
        const cx = bx + dx * rr, cy = top + rr * k + dy * rr;
        d += `M${f2(cx - rr * k)} ${H} L${f2(cx - rr * k)} ${f2(cy)} A${f2(rr * k)} ${f2(rr * k)} 0 0 1 ${f2(cx + rr * k)} ${f2(cy)} L${f2(cx + rr * k)} ${H} Z `;
      }
    }
    else d += `M${f2(bx - s.w / 2)} ${H} L${f2(bx - s.w * 0.5)} ${f2(top + s.h * 0.72)} L${f2(bx - s.w * 0.24)} ${f2(top + s.h * 0.62)} L${f2(bx - s.w * 0.36)} ${f2(top + s.h * 0.4)} L${f2(bx - s.w * 0.12)} ${f2(top + s.h * 0.32)} L${f2(bx)} ${f2(top)} L${f2(bx + s.w * 0.12)} ${f2(top + s.h * 0.32)} L${f2(bx + s.w * 0.36)} ${f2(top + s.h * 0.4)} L${f2(bx + s.w * 0.24)} ${f2(top + s.h * 0.62)} L${f2(bx + s.w * 0.5)} ${f2(top + s.h * 0.72)} L${f2(bx + s.w / 2)} ${H} Z `;
  }
  const fill = vgrad([[0, col], [1, colBot]], H - maxH, H, defs);
  const body = `<path d="${d}" fill="${rim}" transform="translate(-0.5 -0.6)"/><path d="${d}" fill="${fill}"/>`;
  return { name, S, svg: doc(W, H, S, body, defs.join('')), anchor: [0, H * S], noCrop: true };
}

// grows the canvas of a sprite by m design px on every side (shapes that bulge past their nominal box)
function pad(sp, m) {
  const mm = sp.svg.match(/width="(\d+)" height="(\d+)" viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const W = +mm[3], H = +mm[4], S = sp.S;
  sp.svg = sp.svg.replace(mm[0], `width="${Math.round((W + 2 * m) * S)}" height="${Math.round((H + 2 * m) * S)}" viewBox="${-m} ${-m} ${W + 2 * m} ${H + 2 * m}"`);
  sp.anchor = [sp.anchor[0] + m * S, sp.anchor[1] + m * S];
  return sp;
}

function sprites() {
  const out = [];
  const push0 = out.push.bind(out);
  out.push = sp => push0(sp.noCrop ? sp : pad(sp, 8));
  // trees (TS atlas px per design px: shown from far away up to ~2x near the camera)
  const TS = 3;
  out.push(conifer('pine_a', 11, 64, 168, { S: TS, col: LEAF, tiers: 7, tierH: 0.3, trunkH: 14, trunkW: 7 }));
  out.push(conifer('pine_b', 23, 56, 148, { S: TS, col: LEAF, tiers: 6, tierH: 0.32, trunkH: 12, trunkW: 6 }));
  out.push(conifer('pine_c', 37, 74, 196, { S: TS, col: { hi: '#79b585', base: '#33765a', sh: '#1f4a47', deep: '#173a3b' }, tiers: 8, tierH: 0.28, trunkH: 16, trunkW: 8 }));
  out.push(conifer('fir_d', 41, 44, 176, { S: TS, col: FIR, tiers: 10, tierH: 0.2, trunkH: 10, trunkW: 5 }));
  out.push(roundTree('oak_a', 53, 84, 150, { S: TS, col: OAK, n: 7, trunkH: 46, trunkW: 9 }));
  out.push(roundTree('oak_b', 67, 96, 128, { S: TS, col: { hi: '#93c46e', base: '#4b8a4f', sh: '#2a5443', deep: '#1d4039' }, n: 8, trunkH: 40, trunkW: 10 }));
  out.push(roundTree('birch_a', 71, 52, 140, { S: TS, col: BIRCH, n: 6, trunkH: 60, trunkW: 5.5, birch: true, bark: { hi: '#ffffff', base: '#e6e3d9', sh: '#a3a7b2', deep: '#2a2b33' } }));
  out.push(deadTree('dead_a', 83, 70, 150, TS));
  // ground cover
  const GS = 4;
  out.push(bush('bush_a', 5, 34, 22, GS));
  out.push(bush('bush_b', 9, 26, 16, GS, { hi: '#7fb767', base: '#3a774d', sh: '#244c42', deep: '#193a37' }));
  out.push(fern('fern_a', 13, 18, 12, GS));
  out.push(fern('fern_b', 17, 14, 10, GS));
  out.push(tuft('tuft_a', 19, 16, 10, GS));
  out.push(tuft('tuft_b', 29, 12, 8, GS, '#7cb85c'));
  out.push(mushroom('mushroom_a', 31, 14, 12, GS, true));
  out.push(mushroom('mushroom_b', 43, 12, 10, GS, false));
  out.push(leaves('leaves_a', 47, 20, 8, GS));
  out.push(root('root_a', 59, 44, 12, GS));
  out.push(stones('stones_a', 61, 20, 9, GS));
  out.push(rock('rock_a', 73, 32, 25, GS));
  out.push(rock('rock_b', 79, 30, 23, GS, false));
  out.push(stump('stump_a', 89, 28, 24, GS));
  // obstacle, collectibles, lights, shadows
  out.push(log('log_a', 154, 22, 4));
  out.push(ball('ball', 5));
  out.push(softDot('firefly', 5, 5, 6, [[0, '#ffffff', 1], [0.25, '#f4ff9c', 1], [0.6, '#b6ff5a', 0.6], [1, '#8cff3a', 0]]));
  out.push(softDot('glow_soft', 64, 64, 2, [[0, '#ffffff', 1], [0.2, '#ffffff', 0.55], [0.55, '#ffffff', 0.16], [1, '#ffffff', 0]]));
  out.push(softDot('glow_pool', 48, 12, 3, [[0, '#ffffff', 0.9], [0.5, '#ffffff', 0.35], [1, '#ffffff', 0]]));
  // shadows: cool dark blue (docs/art_style.md), soft edged; anchors as before (left / middle)
  const SH = '#0d1430';
  out.push(softDot('shadow', 24, 6, 4, [[0, SH, 0.55], [0.6, SH, 0.35], [1, SH, 0]]));
  out.push(softDot('shadow_hero', 26, 10, 4, [[0, SH, 0.6], [0.55, SH, 0.38], [1, SH, 0]], [2.6 * 4, 5 * 4]));
  out.push(softDot('shadow_tree', 40, 8, 3, [[0, SH, 0.5], [0.6, SH, 0.3], [1, SH, 0]], [4 * 3, 4 * 3]));
  // sky
  out.push(moon('moon', 5));
  out.push(treeline('treeline_far', 101, 256, 30, 4, '#34507a', '#2a4163', '#5f7fa8', 10, 26, 0.25));
  out.push(treeline('treeline_near', 103, 256, 40, 4, '#244657', '#1b3644', '#4d7d84', 16, 38, 0.35));
  return out;
}

module.exports = { sprites, H: { doc, P, ink, hgrad, rgrad, vgrad, clumps, tuftBlades, BARK, WOOD, MOSS, OAK, STONE } };
