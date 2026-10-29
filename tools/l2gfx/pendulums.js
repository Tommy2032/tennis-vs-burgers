// l2gfx/pendulums.js - the two hanging obstacles of Level 2 (docs/art_style.md, vector, moonlight from the upper left).
//
//   VINE CURTAIN (slide):  pd_trunk_a/b  gnarled tree with a dark canopy      pd_bough   the bough between two trees
//                          pd_vines      5 thick vines with leaves hanging from it (pivot = top centre)
//                          pd_bar        the twisted bundle they are knotted into: the head-height bar (HEAD band)
//   LOW PENDULUM LOG (jump): pd_post_a/b stout posts       pd_beam   the beam lashed to them, rope eyes at +-1.7 m
//                          pd_log        the hanging log (bark, stubs, moss, clean cut ends, lashings)
//   pd_moonlight           pale light in the slide gap (drawn behind the bar so the empty band reads bright)
//
// Heights are in metres on the sprite grid (25 design px = 1 m); the bands are the same numbers as OBST.SWING in
// level2_config.lua (BAR_BOTTOM_M .. BAR_TOP_M, the log's radius), so what is drawn is what is tested.
// sprites() -> [{ name, S, svg, anchor: [x, y] output px from the top-left }]
'use strict';
const L = require('./lib');
const { INK, mix, rng, f2 } = L;
const F = require('./forest').H;
const { doc, P, ink, hgrad, rgrad, vgrad, BARK, MOSS, OAK } = F;

const PXM = 25;
const VINE = { hi: '#86c46c', base: '#3d8a4a', sh: '#235a46', deep: '#163f3e' };
const LEAFC = { hi: '#9ad06e', base: '#4a9650', sh: '#2a6046', deep: '#1a443d' };
const CANOPY = { hi: '#5f9d78', base: '#2c6650', sh: '#1b4443', deep: '#122f38' };
const ROPE = { hi: '#ecd7a6', base: '#c29f64', sh: '#80603c', deep: '#4c3828' };
const WOODC = { hi: '#f1cf93', base: '#d9a866', sh: '#a87444', ring: '#b07a46' };

// numbers shared with the config (kept in step by tools/l2gfx/check_pendulums.js)
const G = {
  BOUGH_M: 4.7, BAR_BOTTOM_M: 0.98, BAR_TOP_M: 1.72, TREE_X_M: 3.5,
  BEAM_M: 5.0, LOG_R_M: 0.24, LOG_HALF_M: 1.85, EYE_X_M: 1.5,
};

// a closed organic blob from n points around (cx, cy)
function blob(cx, cy, rx, ry, r, n = 11) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 0.82 + r() * 0.3; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  let d = '';
  for (let i = 0; i < n; i++) {
    const p0 = pts[i], p1 = pts[(i + 1) % n], m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
    d += i === 0 ? `M${f2((pts[n - 1][0] + p0[0]) / 2)} ${f2((pts[n - 1][1] + p0[1]) / 2)} ` : '';
    d += `Q${f2(p0[0])} ${f2(p0[1])} ${f2(m[0])} ${f2(m[1])} `;
  }
  return d + 'Z';
}
// foliage clumps: dark back layer, mid, lit front clumps (the pines / oaks of forest.js do the same)
function foliage(list, tone, defs, seed, inkW = 0.7) {
  const r = rng(seed);
  let s = '';
  for (const [cx, cy, rx, ry, t] of list) {
    const tt = t || tone;
    s += `<path d="${blob(cx, cy, rx, ry, r)}" fill="${rgrad(tt, cx, cy, Math.max(rx, ry), defs)}" ${ink(inkW)}/>`;
    // two or three small light leaf arcs on the lit side
    for (let i = 0; i < 2; i++) {
      const a = Math.PI * (0.95 + r() * 0.45), px = cx + Math.cos(a) * rx * 0.55, py = cy + Math.sin(a) * ry * 0.5;
      s += `<path d="M${f2(px)} ${f2(py)} q${f2(rx * 0.22)} ${f2(-ry * 0.12)} ${f2(rx * 0.4)} ${f2(ry * 0.04)}" fill="none" stroke="${tt.hi}" stroke-width="0.6" stroke-linecap="round" opacity="0.8"/>`;
    }
  }
  return s;
}
// a single leaf (pointed oval) at (x, y) turned by deg
function leaf(x, y, len, deg, tone, w = 0.42) {
  const l = len, h = len * w;
  return `<g transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(deg)})"><path d="M0 0 Q${f2(l * 0.4)} ${f2(-h)} ${f2(l)} 0 Q${f2(l * 0.4)} ${f2(h)} 0 0 Z" fill="${tone.base}" ${ink(0.5)}/>` +
    `<path d="M${f2(l * 0.1)} ${f2(-h * 0.1)} Q${f2(l * 0.45)} ${f2(-h * 0.6)} ${f2(l * 0.8)} ${f2(-h * 0.1)}" fill="none" stroke="${tone.hi}" stroke-width="0.45" stroke-linecap="round"/></g>`;
}

// ---------------------------------------------------------------- trees and posts
// a gnarled trunk: wobbling edges, a root flare, bark strokes, moss at the foot, a dark canopy at the top
function trunkSvg(name, seed, W, H, S, o = {}) {
  const r = rng(seed), defs = [], cx = W / 2, base = H - 4, top = o.top || 40;
  const wTop = o.wTop || 17, wBot = o.wBot || 25;
  const L_ = [], R_ = [], N = 26;
  for (let i = 0; i <= N; i++) {
    const t = i / N, y = top + (base - top) * t, w = wTop + (wBot - wTop) * Math.pow(t, 1.5);
    const wob = Math.sin(t * 5.2 + seed) * 2.4 + Math.sin(t * 13 + seed * 2) * 0.7;
    L_.push([cx + wob - w / 2 - (t > 0.93 ? (t - 0.93) * 90 : 0), y]); R_.push([cx + wob + w / 2 + (t > 0.93 ? (t - 0.93) * 110 : 0), y]);
  }
  const pts = L_.concat(R_.reverse());
  let b = `<ellipse cx="${cx}" cy="${base + 0.5}" rx="${f2(wBot * 1.15)}" ry="2.2" fill="#0b1020" opacity="0.28"/>`;
  b += `<path d="${P(pts)}" fill="${hgrad(BARK, cx - wBot / 2, cx + wBot / 2, defs)}" ${ink(0.9)}/>`;
  // bark: long dark strokes along the trunk, knots, a lit edge
  for (let i = 0; i < 9; i++) {
    const t0 = 0.05 + r() * 0.6, y0 = top + (base - top) * t0, y1 = y0 + (base - top) * (0.15 + r() * 0.3);
    const x = cx + (r() - 0.5) * wBot * 0.55 + Math.sin(t0 * 5.2 + seed) * 2.4;
    b += `<path d="M${f2(x)} ${f2(y0)} q${f2((r() - 0.5) * 2)} ${f2((y1 - y0) / 2)} ${f2((r() - 0.5) * 1.4)} ${f2(y1 - y0)}" fill="none" stroke="${BARK.deep}" stroke-width="0.55" stroke-linecap="round" opacity="0.85"/>`;
  }
  for (const [ky, kx] of [[0.55, -0.15], [0.34, 0.18]]) {
    const y = top + (base - top) * ky, x = cx + kx * wBot + Math.sin(ky * 5.2 + seed) * 2.4;
    b += `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="2.6" ry="3.4" fill="${BARK.sh}" ${ink(0.5)}/><ellipse cx="${f2(x - 0.5)}" cy="${f2(y - 0.8)}" rx="1.1" ry="1.5" fill="${BARK.hi}" opacity="0.7"/>`;
  }
  // moss at the foot (grows on the dark side), stones in the roots
  b += `<path d="${blob(cx + wBot * 0.22, base - 6, 7, 4.2, r, 8)}" fill="${MOSS.base}" ${ink(0.5)}/>`;
  b += `<path d="${blob(cx - wBot * 0.45, base - 2, 4.5, 2.6, r, 7)}" fill="${MOSS.hi}" ${ink(0.45)}/>`;
  // the canopy: dark back clumps, mid, then lit ones on the moon side
  const cy = top - 6;
  const back = [[cx - 14, cy + 6, 17, 11], [cx + 14, cy + 4, 17, 11], [cx, cy - 4, 20, 12]].map(c => [...c, { hi: CANOPY.sh, base: CANOPY.deep, sh: mix(CANOPY.deep, '#000000', 0.2) }]);
  const mid = [[cx - 18, cy + 12, 13, 9], [cx + 17, cy + 12, 14, 9], [cx + 2, cy + 4, 16, 10]].map(c => [...c, CANOPY]);
  const front = [[cx - 11, cy - 2, 11, 7.5], [cx + 7, cy - 6, 11, 7], [cx - 3, cy + 9, 10, 6.5]].map(c => [...c, { hi: LEAFC.hi, base: CANOPY.hi, sh: CANOPY.base }]);
  b += foliage(back, CANOPY, defs, seed + 1) + foliage(mid, CANOPY, defs, seed + 2) + foliage(front, CANOPY, defs, seed + 3);
  return { name, S, svg: doc(W, H, S, b, defs.join('')), anchor: [cx * S, base * S] };
}

function postSvg(name, seed, W, H, S) {
  const r = rng(seed), defs = [], cx = W / 2, base = H - 3, top = 6, wTop = 17, wBot = 22;
  const Lp = [], Rp = [], N = 22;
  for (let i = 0; i <= N; i++) {
    const t = i / N, y = top + (base - top) * t, w = wTop + (wBot - wTop) * t, wob = Math.sin(t * 4 + seed) * 1.1;
    Lp.push([cx + wob - w / 2 - (t > 0.94 ? (t - 0.94) * 60 : 0), y]); Rp.push([cx + wob + w / 2 + (t > 0.94 ? (t - 0.94) * 70 : 0), y]);
  }
  let b = `<ellipse cx="${cx}" cy="${base + 0.4}" rx="${f2(wBot)}" ry="2.2" fill="#0b1020" opacity="0.3"/>`;
  b += `<path d="${P(Lp.concat(Rp.reverse()))}" fill="${hgrad(BARK, cx - wBot / 2, cx + wBot / 2, defs)}" ${ink(0.9)}/>`;
  // the top is sawn off clean: light wood with rings
  const tw = wTop / 2 + 0.4;
  b += `<ellipse cx="${f2(cx + Math.sin(4 + seed) * 1.1)}" cy="${top}" rx="${f2(tw)}" ry="2.7" fill="${WOODC.base}" ${ink(0.8)}/>`;
  for (const k of [0.66, 0.34]) b += `<ellipse cx="${f2(cx + Math.sin(4 + seed) * 1.1)}" cy="${top}" rx="${f2(tw * k)}" ry="${f2(2.7 * k)}" fill="none" stroke="${WOODC.ring}" stroke-width="0.4"/>`;
  for (let i = 0; i < 8; i++) {
    const y0 = top + 10 + r() * (base - top - 40), x = cx + (r() - 0.5) * 12;
    b += `<path d="M${f2(x)} ${f2(y0)} q${f2((r() - 0.5) * 1.6)} ${f2(8)} ${f2((r() - 0.5))} ${f2(12 + r() * 18)}" fill="none" stroke="${BARK.deep}" stroke-width="0.5" stroke-linecap="round" opacity="0.85"/>`;
  }
  // cut-off branch stubs
  for (const [sy, sx, dir] of [[0.42, -1, -1], [0.66, 1, 1]]) {
    const y = top + (base - top) * sy, x = cx + sx * (wTop + (wBot - wTop) * sy) / 2;
    b += `<path d="M${f2(x)} ${f2(y - 2.2)} l${3.6 * dir} ${-2} l${0.5 * dir} ${4.4} l${-3.6 * dir} ${0.4} Z" fill="${BARK.base}" ${ink(0.6)}/><ellipse cx="${f2(x + 3.8 * dir)}" cy="${f2(y - 2.4)}" rx="0.9" ry="2.2" fill="${WOODC.base}" ${ink(0.4)}/>`;
  }
  b += `<path d="${blob(cx + 3, base - 5, 6.4, 3.8, r, 8)}" fill="${MOSS.base}" ${ink(0.5)}/>`;
  // stones wedged around the foot
  for (const [sx, sw] of [[-12, 6], [11, 5.4]]) b += `<path d="${blob(cx + sx, base - 1.5, sw, 3.2, r, 8)}" fill="${hgrad({ hi: '#b7c2d0', base: '#7d8a9c', sh: '#4c5668' }, cx + sx - sw, cx + sx + sw, defs)}" ${ink(0.6)}/>`;
  return { name, S, svg: doc(W, H, S, b, defs.join('')), anchor: [cx * S, base * S] };
}

// ---------------------------------------------------------------- the bough and the beam
function boughSvg(S) {
  const W = 176, H = 50, defs = [], r = rng(31), cx = W / 2;
  const topY = x => 16 + Math.sin(x / 19) * 1.3 + (x - cx) * (x - cx) / 4800 * 2.4;           // sags a little in the middle
  const T = [], B = [];
  for (let x = 2; x <= W - 2; x += 4) { const th = 18 - 4 * Math.pow(Math.abs(x - cx) / cx, 2.2) + Math.sin(x / 11) * 0.9; T.push([x, topY(x)]); B.push([x, topY(x) + th]); }
  const yU = topY(cx) + 18 - 0;                                                                // underside at the centre = anchor
  let b = '';
  // leafy twigs on top (dark, behind) and a drooping fringe
  b += foliage([[18, 11, 16, 9], [52, 7, 14, 8], [cx, 5, 17, 8], [124, 7, 14, 8], [158, 11, 16, 9]].map(c => [...c, { hi: CANOPY.sh, base: CANOPY.deep, sh: mix(CANOPY.deep, '#000000', 0.2) }]), CANOPY, defs, 5);
  b += `<path d="${P(T.concat(B.reverse()))}" fill="${vgrad([[0, BARK.hi], [0.38, BARK.base], [1, BARK.sh]], 12, 38, defs)}" ${ink(1)}/>`;
  for (let i = 0; i < 14; i++) {
    const x = 8 + r() * (W - 28), y = topY(x) + 4 + r() * 9, l = 10 + r() * 20;
    b += `<path d="M${f2(x)} ${f2(y)} q${f2(l / 2)} ${f2((r() - 0.5) * 1.6)} ${f2(l)} ${f2((r() - 0.5) * 1.2)}" fill="none" stroke="${BARK.deep}" stroke-width="0.55" stroke-linecap="round" opacity="0.8"/>`;
  }
  b += `<path d="M6 ${f2(topY(6) + 2.4)} H${W - 6}" stroke="${BARK.hi}" stroke-width="0.8" stroke-linecap="round" opacity="0.5" transform="translate(0 0)"/>`;
  // knots and the nubs the vines grow from
  for (const x of [cx - 31, cx, cx + 31, cx - 62, cx + 62]) {
    const y = topY(x) + 18 - 4 * Math.pow(Math.abs(x - cx) / cx, 2.2) + 0.5;
    b += `<ellipse cx="${x}" cy="${f2(y)}" rx="4.4" ry="3.1" fill="${BARK.sh}" ${ink(0.7)}/><ellipse cx="${x - 1}" cy="${f2(y - 0.9)}" rx="1.8" ry="1" fill="${BARK.hi}" opacity="0.7"/>`;
  }
  b += `<path d="${blob(44, topY(44) + 1.2, 11, 3.2, r, 8)}" fill="${MOSS.base}" ${ink(0.5)}/><path d="${blob(112, topY(112) + 1.2, 8, 2.6, r, 8)}" fill="${MOSS.hi}" ${ink(0.45)}/>`;
  b += foliage([[30, 12, 12, 6.4], [88, 8.6, 14, 6.4], [140, 12, 12, 6.4]].map(c => [...c, OAK]), OAK, defs, 9);
  return { name: 'pd_bough', S, svg: doc(W, H, S, b, defs.join('')), anchor: [cx * S, (yU + 0.5) * S] };
}

function beamSvg(S) {
  const W = 180, H = 36, defs = [], r = rng(47), cx = W / 2, cy = 13, th = 13, x0 = 8, x1 = W - 8;
  let b = '';
  b += `<path d="M${x0} ${cy - th / 2} H${x1} A3 ${th / 2} 0 0 1 ${x1} ${cy + th / 2} H${x0} Z" fill="${vgrad([[0, BARK.hi], [0.4, BARK.base], [1, BARK.sh]], cy - th / 2, cy + th / 2, defs)}" ${ink(1)}/>`;
  for (let i = 0; i < 16; i++) { const x = x0 + 6 + r() * (x1 - x0 - 30), y = cy - th / 2 + 2 + r() * (th - 4), l = 8 + r() * 20; b += `<path d="M${f2(x)} ${f2(y)} q${f2(l / 2)} ${f2((r() - 0.5))} ${f2(l)} 0" fill="none" stroke="${BARK.deep}" stroke-width="0.5" stroke-linecap="round" opacity="0.8"/>`; }
  b += `<path d="M${x0 + 3} ${cy - th / 2 + 1.7} H${x1 - 4}" stroke="${BARK.hi}" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>`;
  // the sawn left end: light wood with rings
  b += `<ellipse cx="${x0}" cy="${cy}" rx="3" ry="${th / 2}" fill="${WOODC.base}" ${ink(0.8)}/>`;
  for (const k of [0.66, 0.34]) b += `<ellipse cx="${x0}" cy="${cy}" rx="${f2(3 * k)}" ry="${f2(th / 2 * k)}" fill="none" stroke="${WOODC.ring}" stroke-width="0.4"/>`;
  // rope lashings: where the beam meets each post, and the two eyes the log's ropes hang from
  const wrap = (x, n) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const xx = x + (i - (n - 1) / 2) * 3.6;
      s += `<path d="M${f2(xx - 1.8)} ${cy - th / 2 - 0.9} Q${f2(xx + 1.6)} ${cy} ${f2(xx - 1.2)} ${cy + th / 2 + 0.9}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>` +
        `<path d="M${f2(xx - 1.8)} ${cy - th / 2 - 0.9} Q${f2(xx + 1.6)} ${cy} ${f2(xx - 1.2)} ${cy + th / 2 + 0.9}" fill="none" stroke="${ROPE.base}" stroke-width="2.1" stroke-linecap="round"/>` +
        `<path d="M${f2(xx - 2.2)} ${cy - th / 2 - 0.5} Q${f2(xx + 0.7)} ${cy} ${f2(xx - 1.6)} ${cy + th / 2 + 0.5}" fill="none" stroke="${ROPE.hi}" stroke-width="0.7" stroke-linecap="round"/>`;
    }
    return s;
  };
  for (const s of [-1, 1]) b += wrap(cx + s * G.TREE_X_M * PXM, 3);
  for (const s of [-1, 1]) {
    const x = cx + s * G.EYE_X_M * PXM;
    b += wrap(x, 2);
    b += `<ellipse cx="${f2(x)}" cy="${cy + th / 2 + 2.6}" rx="2.4" ry="3.1" fill="none" stroke="${INK}" stroke-width="2.4"/><ellipse cx="${f2(x)}" cy="${cy + th / 2 + 2.6}" rx="2.4" ry="3.1" fill="none" stroke="${ROPE.base}" stroke-width="1.3"/>`;
  }
  b += `<path d="${blob(cx - 26, cy - th / 2 + 0.4, 7, 2.2, r, 8)}" fill="${MOSS.base}" ${ink(0.45)}/>`;
  return { name: 'pd_beam', S, svg: doc(W, H, S, b, defs.join('')), anchor: [cx * S, (cy + th / 2) * S] };
}

// ---------------------------------------------------------------- the vine curtain
// vines hang from the bough's nubs (top centre = the pivot) down to the bar. SPAN_M wide, the pivot is at the top.
const VINES_X = [-62, -31, 0, 31, 62];
function vinesSvg(S, len) {
  const W = 160, H = len, defs = [], r = rng(77), cx = W / 2;
  let b = '';
  const strands = VINES_X.map((dx, i) => ({ dx, w: 8.2 + (i % 2) * 1.2, ph: i * 1.7 }));
  // thin extra strands between (they thicken the curtain without more bulk)
  for (const dx of [-46, -15, 15, 46]) strands.push({ dx, w: 4.6, ph: dx * 0.2, thin: true });
  strands.sort((a, c) => (a.thin ? 0 : 1) - (c.thin ? 0 : 1));
  const path = (s, off = 0) => {
    const pts = [];
    for (let y = 0; y <= H - 2; y += 4) pts.push([cx + s.dx + Math.sin(y / 11 + s.ph) * 2.2 + off + (s.thin ? Math.sin(y / 7) * 1.4 : 0), y]);
    return 'M' + pts.map(p => `${f2(p[0])} ${f2(p[1])}`).join(' L');
  };
  for (const s of strands) {
    b += `<path d="${path(s)}" fill="none" stroke="${INK}" stroke-width="${s.w + 1.7}" stroke-linecap="round" stroke-linejoin="round"/>`;
    b += `<path d="${path(s)}" fill="none" stroke="${s.thin ? VINE.sh : VINE.base}" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    b += `<path d="${path(s, -s.w * 0.22)}" fill="none" stroke="${VINE.hi}" stroke-width="${s.w * 0.28}" stroke-linecap="round" opacity="0.85"/>`;
    b += `<path d="${path(s, s.w * 0.28)}" fill="none" stroke="${VINE.deep}" stroke-width="${s.w * 0.22}" stroke-linecap="round" opacity="0.7"/>`;
    // twisted-rope marks across the vine
    for (let y = 8; y < H - 6; y += 6.5) {
      const x = cx + s.dx + Math.sin(y / 11 + s.ph) * 2.2 + (s.thin ? Math.sin(y / 7) * 1.4 : 0);
      b += `<path d="M${f2(x - s.w * 0.42)} ${f2(y - 1.3)} l${f2(s.w * 0.84)} ${f2(2.2)}" stroke="${VINE.deep}" stroke-width="0.55" stroke-linecap="round" opacity="0.8"/>`;
    }
  }
  // leaves: bigger and denser near the top (the dark foliage band), a few all the way down
  const leaves = [];
  for (const s of strands) {
    const n = s.thin ? 4 : 7;
    for (let i = 0; i < n; i++) {
      const y = 6 + (i / n) * (H - 24) + r() * 8, x = cx + s.dx + Math.sin(y / 11 + s.ph) * 2.2, side = r() < 0.5 ? -1 : 1;
      const big = y < H * 0.34;
      leaves.push([x, y, (big ? 8.5 : 6.2) + r() * 2.4, (side < 0 ? 180 + 28 : -28) + (r() - 0.5) * 50 + (y > H * 0.4 ? side * 18 : 0), big]);
    }
  }
  for (const [x, y, l, deg, big] of leaves) b += leaf(x, y, l, deg, big ? { base: LEAFC.sh, hi: LEAFC.base } : LEAFC);
  // the dark foliage band under the bough: dense dark clumps at the top, fading out
  b += foliage([[cx - 58, 7, 17, 9], [cx - 30, 5, 16, 8.4], [cx, 4, 18, 8.4], [cx + 30, 5, 16, 8.4], [cx + 58, 7, 17, 9]].map(c => [...c, { hi: CANOPY.base, base: CANOPY.deep, sh: mix(CANOPY.deep, '#000000', 0.25) }]), CANOPY, defs, 12);
  const fade = vgrad([[0, '#0a1626', 0.55], [0.45, '#0a1626', 0.18], [1, '#0a1626', 0]], 0, H * 0.7, defs);
  b += `<rect x="0" y="0" width="${W}" height="${f2(H * 0.7)}" fill="${fade}"/>`;
  return { name: 'pd_vines', S, svg: doc(W, H, S, b, defs.join('')), anchor: [cx * S, 0] };
}

// the bar: a thick twisted bundle of vines, knotted at every vine, with loose ends and leaves. Its body is
// BAR_BOTTOM_M..BAR_TOP_M; anchor = (centre, the bottom of the hanging ends = the bottom of the danger band)
function barSvg(S) {
  const W = 168, defs = [], r = rng(91), cx = W / 2;
  const tail = 4.5, yb = G.BAR_BOTTOM_M * PXM, yt = G.BAR_TOP_M * PXM, th = yt - yb - tail;   // body thickness (px); the ends hang tail px lower
  const top = 12, bottom = top + th, H = Math.round(bottom + tail + 3), x0 = 6, x1 = W - 6;
  let b = '';
  const wob = x => Math.sin(x / 9) * 0.7 + Math.sin(x / 23) * 0.9;
  const T = [], Bt = [];
  for (let x = x0; x <= x1; x += 3) { const bulge = 1 + 0.07 * Math.sin(x / 6.5); T.push([x, top + wob(x) + 1.4 - th * 0.03 * bulge]); Bt.push([x, bottom - 1.2 + wob(x) * 0.6 + th * 0.02 * bulge]); }
  b += `<path d="${P(T.concat(Bt.reverse()))}" fill="${vgrad([[0, VINE.hi], [0.34, VINE.base], [1, VINE.sh]], top, bottom, defs)}" ${ink(1.1)}/>`;
  // twist: diagonal darker bands with a light edge, running along the whole bar
  for (let x = x0 + 3; x < x1 - 2; x += 5.2) {
    b += `<path d="M${f2(x)} ${f2(top + 1.8)} l${f2(th * 0.34)} ${f2(th - 3.2)}" stroke="${VINE.deep}" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>`;
    b += `<path d="M${f2(x - 1.4)} ${f2(top + 2)} l${f2(th * 0.34)} ${f2(th - 3.6)}" stroke="${VINE.hi}" stroke-width="0.6" stroke-linecap="round" opacity="0.7"/>`;
  }
  // rounded ends, and the five tie-ropes where the vines come in (tan wraps round the whole bundle: "knotted together")
  for (const x of [x0, x1]) b += `<ellipse cx="${x}" cy="${f2((top + bottom) / 2)}" rx="3.2" ry="${f2(th / 2 - 0.6)}" fill="${VINE.sh}" ${ink(1)}/>`;
  for (const dx of VINES_X) {
    const x = cx + dx;
    b += `<ellipse cx="${x}" cy="${f2(top + th * 0.3)}" rx="6.2" ry="${f2(th * 0.62)}" fill="${vgrad([[0, VINE.hi], [0.4, VINE.base], [1, VINE.sh]], top, bottom, defs)}" ${ink(1)}/>`;
    for (let k = -1; k <= 1; k++) {
      const xx = x + k * 3.4, d = `M${f2(xx - 1.6)} ${f2(top - 1)} Q${f2(xx + 1.8)} ${f2((top + bottom) / 2)} ${f2(xx - 1)} ${f2(bottom + 0.6)}`;
      b += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${ROPE.base}" stroke-width="1.9" stroke-linecap="round"/>` +
        `<path d="M${f2(xx - 2.1)} ${f2(top - 0.5)} Q${f2(xx + 0.8)} ${f2((top + bottom) / 2)} ${f2(xx - 1.5)} ${f2(bottom)}" fill="none" stroke="${ROPE.hi}" stroke-width="0.55" stroke-linecap="round"/>`;
    }
  }
  // loose ends hanging below the bundle (their tips are the lowest point of the band) and leaves on top / below
  for (const dx of [-70, -47, -24, -5, 14, 36, 58, 76]) {
    const x = cx + dx + (r() - 0.5) * 4, y0 = bottom - 1, len = tail + 1 - r() * 1.6;
    b += `<path d="M${f2(x)} ${y0} q${f2((r() - 0.5) * 3)} ${f2(len * 0.6)} ${f2((r() - 0.5) * 2.6)} ${f2(len)}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M${f2(x)} ${y0} q${f2((r() - 0.5) * 3)} ${f2(len * 0.6)} ${f2((r() - 0.5) * 2.6)} ${f2(len)}" fill="none" stroke="${VINE.base}" stroke-width="2" stroke-linecap="round"/>`;
  }
  const lv = [];
  for (let i = 0; i < 26; i++) lv.push([x0 + 4 + r() * (x1 - x0 - 8), r() < 0.55 ? top + 1 : bottom - 1.4, 5.5 + r() * 3.5]);
  for (const [x, y, l] of lv) b += leaf(x, y, l, y < top + 4 ? -90 + (r() - 0.5) * 120 : 90 + (r() - 0.5) * 100, r() < 0.5 ? LEAFC : { base: LEAFC.sh, hi: LEAFC.base });
  // the bottom edge gets a thin dark underside line: a hard edge against the bright gap
  b += `<path d="M${x0 + 4} ${f2(bottom + 0.8)} H${x1 - 4}" stroke="${VINE.deep}" stroke-width="0.9" stroke-linecap="round" opacity="0.7"/>`;
  return { name: 'pd_bar', S, svg: doc(W, H, S, b, defs.join('')), anchor: [cx * S, (bottom + tail) * S] };
}

// moonlight in the gap under the bar: wide, pale and soft
function moonlightSvg(S) {
  const W = 176, H = 30, defs = [];
  const id = 'ml';
  defs.push(`<radialGradient id="${id}" cx="0.5" cy="0.62" r="0.62"><stop offset="0" stop-color="#e6f4ff" stop-opacity="0.62"/><stop offset="0.5" stop-color="#cfe6ff" stop-opacity="0.32"/><stop offset="1" stop-color="#bcd8ff" stop-opacity="0"/></radialGradient>`);
  return { name: 'pd_moonlight', S, svg: doc(W, H, S, `<rect width="${W}" height="${H}" fill="url(#${id})"/>`, defs.join('')), anchor: [W / 2 * S, H * 0.62 * S] };
}

// ---------------------------------------------------------------- the hanging log
function logSvg(S) {
  const half = G.LOG_HALF_M * PXM, R = G.LOG_R_M * PXM;
  const W = Math.ceil(half * 2 + 12), H = Math.ceil(R * 2 + 14), defs = [], r = rng(61), cx = W / 2, cy = H / 2;
  const x0 = cx - half, x1 = cx + half, top = cy - R, bot = cy + R;
  let b = '';
  b += `<path d="M${f2(x0)} ${f2(top)} H${f2(x1)} A2.4 ${f2(R)} 0 0 1 ${f2(x1)} ${f2(bot)} H${f2(x0)} Z" fill="${vgrad([[0, BARK.hi], [0.3, '#80593b'], [0.72, '#58392a'], [1, '#392524']], top, bot, defs)}" ${ink(1)}/>`;
  for (let i = 0; i < 16; i++) { const x = x0 + 5 + r() * (x1 - x0 - 24), y = top + 1.6 + r() * (2 * R - 3.2), l = 7 + r() * 16; b += `<path d="M${f2(x)} ${f2(y)} q${f2(l / 2)} ${f2((r() - 0.5) * 1.1)} ${f2(l)} 0" fill="none" stroke="#35201f" stroke-width="0.55" stroke-linecap="round" opacity="0.8"/>`; }
  b += `<path d="M${f2(x0 + 3)} ${f2(top + 1.6)} H${f2(x1 - 3)}" stroke="#d7b08a" stroke-width="0.9" stroke-linecap="round" opacity="0.6"/>`;    // moon rim on the top
  b += `<path d="M${f2(x0 + 5)} ${f2(bot - 1.2)} H${f2(x1 - 5)}" stroke="#1d1424" stroke-width="0.8" stroke-linecap="round" opacity="0.5"/>`;
  // the clean cut ends: the left one faces us a little (light wood, rings), the right one is only a bevel
  b += `<ellipse cx="${f2(x0)}" cy="${cy}" rx="2.4" ry="${f2(R)}" fill="${WOODC.base}" ${ink(0.8)}/>`;
  for (const k of [0.68, 0.38]) b += `<ellipse cx="${f2(x0)}" cy="${cy}" rx="${f2(2.4 * k)}" ry="${f2(R * k)}" fill="none" stroke="${WOODC.ring}" stroke-width="0.4"/>`;
  b += `<ellipse cx="${f2(x0 - 0.5)}" cy="${f2(cy - R * 0.35)}" rx="0.8" ry="${f2(R * 0.22)}" fill="${WOODC.hi}" opacity="0.8"/>`;
  // broken branch stubs (one up, one at the front) and knots
  const stub = (x, up) => up
    ? `<path d="M${f2(x - 2.4)} ${f2(top + 0.6)} l0.6 -4.4 l3.8 -0.3 l0.9 4.5 Z" fill="${BARK.base}" ${ink(0.6)}/><path d="M${f2(x - 1.9)} ${f2(top - 3.6)} l3.4 -0.4" stroke="${WOODC.base}" stroke-width="1" stroke-linecap="round"/><path d="M${f2(x + 3.4)} ${f2(top - 3.4)} q2 -1.2 3.6 -3.2" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/><path d="M${f2(x + 3.4)} ${f2(top - 3.4)} q2 -1.2 3.6 -3.2" fill="none" stroke="${BARK.sh}" stroke-width="0.7" stroke-linecap="round"/>`
    : `<ellipse cx="${f2(x)}" cy="${f2(cy + 1.4)}" rx="3" ry="2.3" fill="${BARK.sh}" ${ink(0.6)}/><ellipse cx="${f2(x)}" cy="${f2(cy + 1.4)}" rx="1.5" ry="1.1" fill="${WOODC.base}"/>`;
  b += stub(cx - 24, true) + stub(cx + 31, false) + stub(cx + 62, true);
  b += `<path d="${blob(cx - 6, top + 1, 13, 2.6, r, 8)}" fill="${MOSS.base}" ${ink(0.5)}/><path d="${blob(cx + 30, top + 1, 7, 2.2, r, 8)}" fill="${MOSS.hi}" ${ink(0.45)}/>`;
  // lashings at the rope eyes: three rope turns and the eye with the rope going up
  for (const s of [-1, 1]) {
    const x = cx + s * (G.EYE_X_M * PXM - 1);
    for (let i = -1; i <= 1; i++) {
      const xx = x + i * 3.5;
      b += `<path d="M${f2(xx - 1)} ${f2(top - 0.8)} Q${f2(xx + 1.8)} ${cy} ${f2(xx - 0.6)} ${f2(bot + 0.8)}" fill="none" stroke="${INK}" stroke-width="3.3" stroke-linecap="round"/>` +
        `<path d="M${f2(xx - 1)} ${f2(top - 0.8)} Q${f2(xx + 1.8)} ${cy} ${f2(xx - 0.6)} ${f2(bot + 0.8)}" fill="none" stroke="${ROPE.base}" stroke-width="2" stroke-linecap="round"/>` +
        `<path d="M${f2(xx - 1.5)} ${f2(top - 0.4)} Q${f2(xx + 0.9)} ${cy} ${f2(xx - 1)} ${f2(bot + 0.4)}" fill="none" stroke="${ROPE.hi}" stroke-width="0.6" stroke-linecap="round"/>`;
    }
    b += `<ellipse cx="${f2(x)}" cy="${f2(top - 2.6)}" rx="2.3" ry="3" fill="none" stroke="${INK}" stroke-width="2.4"/><ellipse cx="${f2(x)}" cy="${f2(top - 2.6)}" rx="2.3" ry="3" fill="none" stroke="${ROPE.base}" stroke-width="1.3"/>`;
  }
  return { name: 'pd_log', S, svg: doc(W, H, S, b, defs.join('')), anchor: [cx * S, cy * S] };
}

function sprites() {
  const TS = 3, DS = 4;
  const vinesLen = Math.round((G.BOUGH_M - G.BAR_TOP_M) * PXM + 12);
  return [
    trunkSvg('pd_trunk_a', 5, 70, 205, TS),
    trunkSvg('pd_trunk_b', 9, 66, 198, TS, { wTop: 16, wBot: 24, top: 44 }),
    postSvg('pd_post_a', 3, 50, 150, TS),
    postSvg('pd_post_b', 7, 48, 146, TS),
    boughSvg(DS), beamSvg(DS), vinesSvg(DS, vinesLen), barSvg(DS), moonlightSvg(2), logSvg(DS),
  ];
}

module.exports = { sprites, G, VINES_X };
