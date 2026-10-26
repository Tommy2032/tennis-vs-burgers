// l2art/trees.js - the forest of Level 2 as vector art: pines and a spruce (layered, jagged tiers with a lit left side and a
// shaded right side), two oaks (clustered canopies), a dead tree and a birch. Seeded, so every run draws the same trees.
const R = require('./raster');

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = n => +n.toFixed(2);
const FOL = ['#6FB08A', '#4C8A62', '#33694A', '#224A36', '#163426', '#0F241B'];
const hgrad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const vgrad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a === undefined ? 1 : a}"/>`).join('')}</linearGradient>`;

function trunk(cx, y0, y1, wBase, wTop, bark, rnd) {
  // a tapered trunk with a flared root, a lit left side and bark cracks
  let s = `<path d="M${f(cx - wBase / 2 - 1.6)} ${y1} Q${f(cx - wBase / 2)} ${f(y1 - 5)} ${f(cx - wTop / 2)} ${y0} L${f(cx + wTop / 2)} ${y0} Q${f(cx + wBase / 2)} ${f(y1 - 5)} ${f(cx + wBase / 2 + 1.6)} ${y1} Z" fill="url(#bark)"/>`;
  for (let i = 0; i < 7; i++) {
    const x = cx - wBase / 2 + rnd() * wBase, ya = y0 + rnd() * (y1 - y0) * 0.7, len = 4 + rnd() * 9;
    s += `<path d="M${f(x)} ${f(ya)} l${f((rnd() - 0.5) * 1.2)} ${f(len)}" stroke="${bark}" stroke-width="0.55" opacity="0.75" stroke-linecap="round"/>`;
  }
  s += `<path d="M${f(cx - wBase / 2 + 0.7)} ${f(y1 - 2)} L${f(cx - wTop / 2 + 0.7)} ${y0}" stroke="#8A6249" stroke-width="0.8" opacity="0.6"/>`;
  return s;
}

// ---- pine / spruce: n tiers, trunk visible at the bottom. lean = how much the tiers droop (jagged edge depth)
function pine(name, seed, W, H, n, opts = {}) {
  const rnd = rng(seed), cx = W / 2, hwMax = W / 2 - 1.5;
  const yTop = H * 0.03, yBot = H * (opts.foliageBottom || 0.87);
  const step = (yBot - yTop) / (n - 1 + (opts.tierH || 2.2));
  const defs = hgrad('bark', [[0, '#6B5040'], [0.45, '#4A3529'], [1, '#22180F']]) +
    hgrad('tier', [[0, FOL[0]], [0.28, FOL[1]], [0.62, FOL[2]], [1, FOL[3]]]) +
    vgrad('band', [[0, '#0F241B', 0], [1, '#0F241B', 0.7]]);
  let b = trunk(cx + (opts.lean || 0), yTop + (yBot - yTop) * 0.4, H - 0.5, 6.4, 3.6, '#22180F', rnd);
  let clips = '';
  const tiers = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);                                           // 0 bottom .. 1 top
    const yb = yBot - i * step, ya = yb - step * (opts.tierH || 2.2);
    const hw = hwMax * (1 - 0.8 * Math.pow(t, 0.85)) * (0.94 + rnd() * 0.1);
    const ox = (rnd() - 0.5) * 1.6 + (opts.lean || 0) * (0.3 + 0.7 * t);
    const k = 5 + Math.round(hw / 6);                                // zig-zag points along the bottom
    let pts = [[cx + ox, ya]];
    const side = (sgn, jit) => {
      const out = [];
      for (const u of [0.42, 0.78]) out.push([cx + ox + sgn * hw * u * (0.92 + rnd() * 0.16) + sgn * jit, ya + (yb - ya) * u * 0.96]);
      return out;
    };
    pts = pts.concat(side(-1, 0)); pts.push([cx + ox - hw, yb]);
    for (let j = 1; j < k; j++) {
      const u = j / k, x = cx + ox - hw + 2 * hw * u;
      pts.push([x + (rnd() - 0.5) * 1.4, yb - (j % 2 ? 2.6 + rnd() * 2.2 : -0.6 - rnd() * 0.8)]);
    }
    pts.push([cx + ox + hw, yb]);
    pts = pts.concat(side(1, 0).reverse());
    const d = 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join(' L') + ' Z';
    const id = 'c' + i;
    clips += `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
    let tier = `<path d="${d}" fill="url(#tier)"/>`;
    tier += `<g clip-path="url(#${id})">`;
    tier += `<rect x="0" y="${f(yb - step * 0.95)}" width="${W}" height="${f(step * 1.0)}" fill="url(#band)"/>`;      // the tier above casts a shadow down onto it
    // branch lines: the drooping boughs
    for (let j = 0; j < 4 + Math.round(hw / 8); j++) {
      const x0 = cx + ox + (rnd() - 0.5) * hw * 1.2, y0 = ya + (yb - ya) * (0.3 + rnd() * 0.6);
      const dir = x0 < cx + ox ? -1 : 1;
      tier += `<path d="M${f(x0)} ${f(y0)} q${f(dir * hw * 0.25)} ${f(2 + rnd() * 2)} ${f(dir * hw * (0.3 + rnd() * 0.25))} ${f(step * 0.45)}" fill="none" stroke="${FOL[4]}" stroke-width="0.75" opacity="0.7"/>`;
    }
    // needle clumps catching the moon on the left
    for (let j = 0; j < 5 + Math.round(hw / 5); j++) {
      const x0 = cx + ox - hw * (0.15 + rnd() * 0.7), y0 = ya + (yb - ya) * (0.25 + rnd() * 0.7);
      tier += `<path d="M${f(x0)} ${f(y0)} l${f(-1.6 - rnd())} ${f(1.2 + rnd())}" stroke="#9CC7B4" stroke-width="0.55" opacity="0.8" stroke-linecap="round"/>`;
    }
    tier += `<path d="${d}" fill="none" stroke="${FOL[5]}" stroke-width="1.3" opacity="0.8"/>`;
    tier += `</g>`;
    tiers.push(tier);
  }
  // the lowest tier first, the upper ones overlap it
  b += tiers.join('');
  return { name, w: W, h: H, ax: W / 2, ay: 0.5, svg: R.svgDoc(W, H, b, defs + clips), opts: TREE_OPTS };
}

// ---- oak: a trunk and a canopy of overlapping lit blobs
function oak(name, seed, W, H, opts = {}) {
  const rnd = rng(seed), cx = W / 2;
  const trunkTop = H * 0.52, canopyCy = H * 0.34, rx = W * 0.47, ry = H * 0.31;
  const defs = hgrad('bark', [[0, '#6B5040'], [0.45, '#4A3529'], [1, '#22180F']]) +
    `<radialGradient id="blob" cx="0.32" cy="0.28" r="0.85"><stop offset="0" stop-color="${FOL[0]}"/><stop offset="0.35" stop-color="${FOL[1]}"/><stop offset="0.7" stop-color="${FOL[2]}"/><stop offset="1" stop-color="${FOL[3]}"/></radialGradient>` +
    `<radialGradient id="blobd" cx="0.35" cy="0.3" r="0.9"><stop offset="0" stop-color="${FOL[2]}"/><stop offset="0.6" stop-color="${FOL[3]}"/><stop offset="1" stop-color="${FOL[4]}"/></radialGradient>`;
  let b = trunk(cx + (opts.lean || 0), trunkTop - 6, H - 0.5, 9, 5.4, '#22180F', rnd);
  // two limbs going into the canopy
  b += `<path d="M${f(cx)} ${f(trunkTop + 6)} Q${f(cx - 8)} ${f(trunkTop - 2)} ${f(cx - 15)} ${f(trunkTop - 10)}" fill="none" stroke="#4A3529" stroke-width="3.2" stroke-linecap="round"/>`;
  b += `<path d="M${f(cx)} ${f(trunkTop + 4)} Q${f(cx + 8)} ${f(trunkTop - 3)} ${f(cx + 14)} ${f(trunkTop - 11)}" fill="none" stroke="#33241C" stroke-width="3" stroke-linecap="round"/>`;
  const blobs = [];
  const N = opts.blobs || 11;
  for (let i = 0; i < N; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd());
    const x = cx + Math.cos(a) * rx * d * 0.78, y = canopyCy + Math.sin(a) * ry * d * 0.78;
    const r = W * (0.16 + rnd() * 0.1) * (opts.blobScale || 1);
    blobs.push({ x: Math.max(r + 1, Math.min(W - r - 1, x)), y: Math.max(r + 2, y), r });
  }
  blobs.sort((p, q) => p.y - q.y);
  // dark underside blobs, then the main ones, then the moonlit ones on top left
  for (const o of blobs) b += `<circle cx="${f(o.x + 1.5)}" cy="${f(o.y + 3)}" r="${f(o.r)}" fill="url(#blobd)"/>`;
  for (const o of blobs) b += `<circle cx="${f(o.x)}" cy="${f(o.y)}" r="${f(o.r)}" fill="url(#blob)"/>`;
  // leaf dapple: small clusters on the lit side, dark gaps on the other
  for (let i = 0; i < 46; i++) {
    const o = blobs[Math.floor(rnd() * blobs.length)], a = rnd() * Math.PI * 2, d = rnd() * o.r * 0.85;
    const x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d, lit = (x - cx) < 0 && (y - canopyCy) < ry * 0.3;
    b += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(1.6 + rnd() * 1.6)}" ry="${f(1 + rnd() * 1.1)}" fill="${lit ? '#8CCF5C' : FOL[4]}" opacity="${lit ? 0.5 : 0.45}"/>`;
  }
  return { name, w: W, h: H, ax: W / 2, ay: 0.5, svg: R.svgDoc(W, H, b, defs), opts: TREE_OPTS };
}

// ---- dead tree: a twisted trunk, forked bare branches, bark texture
function dead(name, seed, W, H) {
  const rnd = rng(seed), cx = W / 2;
  const defs = hgrad('bark', [[0, '#8A6249'], [0.4, '#6B5040'], [1, '#33241C']]);
  let b = trunk(cx, H * 0.18, H - 0.5, 9, 4, '#22180F', rnd);
  const branch = (x, y, ang, len, wd, depth) => {
    const x2 = x + Math.cos(ang) * len, y2 = y - Math.sin(ang) * len;
    const mx = (x + x2) / 2 + (rnd() - 0.5) * len * 0.3, my = (y + y2) / 2 + (rnd() - 0.5) * len * 0.2;
    let s = `<path d="M${f(x)} ${f(y)} Q${f(mx)} ${f(my)} ${f(x2)} ${f(y2)}" fill="none" stroke="#4A3529" stroke-width="${f(wd)}" stroke-linecap="round"/>`;
    s += `<path d="M${f(x - 0.4)} ${f(y)} Q${f(mx - 0.4)} ${f(my)} ${f(x2 - 0.3)} ${f(y2)}" fill="none" stroke="#8A6249" stroke-width="${f(Math.max(0.4, wd * 0.3))}" stroke-linecap="round" opacity="0.8"/>`;
    if (depth > 0 && wd > 0.7) {
      s += branch(x2, y2, ang + 0.5 + rnd() * 0.4, len * (0.6 + rnd() * 0.2), wd * 0.62, depth - 1);
      s += branch(x2, y2, ang - 0.5 - rnd() * 0.4, len * (0.55 + rnd() * 0.2), wd * 0.6, depth - 1);
    }
    return s;
  };
  b += branch(cx, H * 0.4, 2.2, H * 0.24, 3.0, 3);
  b += branch(cx, H * 0.34, 0.95, H * 0.26, 2.8, 3);
  b += branch(cx, H * 0.46, 2.7, H * 0.2, 2.2, 2);
  b += branch(cx, H * 0.5, 0.5, H * 0.2, 2.0, 2);
  b += branch(cx, H * 0.3, 1.6, H * 0.2, 2.4, 2);
  return { name, w: W, h: H, ax: W / 2, ay: 0.5, svg: R.svgDoc(W, H, b, defs), opts: TREE_OPTS };
}

// ---- birch: a pale trunk with dark marks, light airy foliage
function birch(name, seed, W, H) {
  const rnd = rng(seed), cx = W / 2;
  const defs = hgrad('bark', [[0, '#E9EEF5'], [0.5, '#C3CCD8'], [1, '#76838F']]) +
    `<radialGradient id="blob" cx="0.3" cy="0.28" r="0.9"><stop offset="0" stop-color="#8CCF5C"/><stop offset="0.45" stop-color="#4F9E3A"/><stop offset="1" stop-color="${FOL[3]}"/></radialGradient>`;
  let b = trunk(cx, H * 0.32, H - 0.5, 6.4, 3.8, '#2A313A', rnd);
  for (let i = 0; i < 12; i++) {
    const y = H * 0.36 + rnd() * H * 0.6, w = 2 + rnd() * 3.4;
    b += `<path d="M${f(cx - w / 2 + (rnd() - 0.5))} ${f(y)} h${f(w)}" stroke="#2A313A" stroke-width="${f(0.7 + rnd() * 0.5)}" stroke-linecap="round"/>`;
  }
  for (const [a, l] of [[2.3, 22], [0.85, 24], [1.7, 16]]) {
    const y = H * (0.34 + rnd() * 0.12);
    b += `<path d="M${f(cx)} ${f(y)} q${f(Math.cos(a) * l * 0.6)} ${f(-Math.sin(a) * l * 0.4)} ${f(Math.cos(a) * l)} ${f(-Math.sin(a) * l)}" fill="none" stroke="#C3CCD8" stroke-width="1.7" stroke-linecap="round"/>`;
  }
  const blobs = [[cx - 10, H * 0.2, 11], [cx + 10, H * 0.17, 12], [cx, H * 0.1, 11], [cx - 4, H * 0.28, 10], [cx + 8, H * 0.29, 9], [cx - 14, H * 0.32, 7]];
  for (const [x, y, r] of blobs) b += `<circle cx="${f(x + 1.4)}" cy="${f(y + 2.4)}" r="${r}" fill="${FOL[3]}"/>`;
  for (const [x, y, r] of blobs) b += `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#blob)"/>`;
  for (let i = 0; i < 26; i++) { const o = blobs[Math.floor(rnd() * blobs.length)], a = rnd() * 6.28, d = rnd() * o[2] * 0.8; b += `<ellipse cx="${f(o[0] + Math.cos(a) * d)}" cy="${f(o[1] + Math.sin(a) * d)}" rx="${f(1.2 + rnd() * 1.4)}" ry="1" fill="#D6F58A" opacity="0.45"/>`; }
  return { name, w: W, h: H, ax: W / 2, ay: 0.5, svg: R.svgDoc(W, H, b, defs), opts: TREE_OPTS };
}

const TREE_OPTS = { outline: '#08110D', dither: 6, rim: { color: '#C3CCD8', amount: 0.42 } };

function sprites() {
  return [
    pine('pine_a', 11, 64, 168, 9),
    pine('pine_b', 23, 56, 148, 8, { lean: 1.2 }),
    pine('pine_c', 37, 74, 196, 10, { lean: -1.5 }),
    pine('fir_d', 53, 44, 176, 11, { tierH: 2.6, foliageBottom: 0.9 }),
    oak('oak_a', 41, 84, 150),
    oak('oak_b', 67, 96, 128, { blobs: 12, blobScale: 0.9 }),
    dead('dead_a', 73, 70, 150),
    birch('birch_a', 79, 52, 140),
  ];
}

module.exports = { sprites, TREE_OPTS };
