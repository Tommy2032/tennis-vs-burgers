// l2art/cover.js - ground cover and props of Level 2 as vector art: ferns, grass tufts, bushes, mushrooms (a few glow), leaf
// piles, roots across the path edge, stones, rocks, a stump, the log, the signpost lantern, the tennis ball, the moon, the
// distant treelines and the soft light / shadow sprites.
const R = require('./raster');
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = n => +n.toFixed(2);
const FOL = ['#6FB08A', '#4C8A62', '#33694A', '#224A36', '#163426', '#0F241B'];
const lin = (id, stops, x1 = 0, y1 = 0, x2 = 1, y2 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rad = (id, cx, cy, r, stops) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
const OPT = { outline: '#08110D', dither: 6, rim: { color: '#9FAABB', amount: 0.3 } };
const OPT_WARM = { outline: '#1F150E', dither: 6, rim: { color: '#C3CCD8', amount: 0.25 } };
const S = (name, w, h, ax, ay, body, defs, opts = OPT) => ({ name, w, h, ax, ay, svg: R.svgDoc(w, h, body, defs || ''), opts });

function fern(name, seed, W, H) {
  const rnd = rng(seed); let b = '';
  const n = 8;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = -1.15 + t * 2.3 + (rnd() - 0.5) * 0.2, len = H * (0.8 + rnd() * 0.45) * (1 - Math.abs(t - 0.5) * 0.4);
    const x0 = W / 2, y0 = H - 0.6, x1 = x0 + Math.sin(a) * len * 0.95, y1 = y0 - Math.cos(a) * len, mx = x0 + Math.sin(a) * len * 0.35 + Math.sign(a) * 1.6, my = y0 - Math.cos(a) * len * 0.62;
    const col = Math.abs(a) < 0.5 ? FOL[1] : FOL[2];
    b += `<path d="M${f(x0)} ${f(y0)} Q${f(mx)} ${f(my)} ${f(x1)} ${f(y1)}" fill="none" stroke="${col}" stroke-width="1.5" stroke-linecap="round"/>`;
    for (let k = 1; k < 6; k++) {                                   // leaflets along the frond
      const u = k / 6, px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
      const l = (1 - u * 0.6) * H * 0.2;
      for (const s of [-1, 1]) b += `<path d="M${f(px)} ${f(py)} l${f(s * l)} ${f(-l * 0.5)}" stroke="${s < 0 ? FOL[0] : FOL[2]}" stroke-width="0.95" stroke-linecap="round"/>`;
    }
  }
  return S(name, W, H, W / 2, 1, b);
}

function tuft(name, seed, W, H) {
  const rnd = rng(seed); let b = '';
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), x0 = W * (0.18 + 0.64 * t) + (rnd() - 0.5), lean = (t - 0.5) * W * 0.9 + (rnd() - 0.5) * 3, hh = H * (0.55 + rnd() * 0.45) * (1 - Math.abs(t - 0.5) * 0.35);
    const x1 = x0 + lean, y1 = H - hh;
    const col = rnd() < 0.35 ? FOL[0] : (rnd() < 0.6 ? FOL[1] : FOL[2]);
    b += `<path d="M${f(x0 - 1)} ${f(H - 0.5)} Q${f(x0 + lean * 0.2)} ${f(H - hh * 0.6)} ${f(x1)} ${f(y1)} Q${f(x0 + lean * 0.35 + 0.5)} ${f(H - hh * 0.5)} ${f(x0 + 1)} ${f(H - 0.5)} Z" fill="${col}"/>`;
  }
  return S(name, W, H, W / 2, 1, b);
}

function bush(name, seed, W, H, berries) {
  const rnd = rng(seed);
  const defs = rad('blob', 0.3, 0.28, 0.9, [[0, FOL[0]], [0.4, FOL[1]], [0.75, FOL[2]], [1, FOL[3]]]) + rad('blobd', 0.35, 0.3, 0.9, [[0, FOL[2]], [1, FOL[4]]]);
  const bl = [];
  const N = 6;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), r = H * (0.26 + rnd() * 0.14);
    bl.push({ x: W * (0.2 + 0.6 * t) + (rnd() - 0.5) * 2, y: H - r * 0.9 - rnd() * H * 0.22, r });
  }
  let b = '';
  for (const o of bl) b += `<circle cx="${f(o.x + 0.8)}" cy="${f(o.y + 1.5)}" r="${f(o.r)}" fill="url(#blobd)"/>`;
  for (const o of bl) b += `<circle cx="${f(o.x)}" cy="${f(o.y)}" r="${f(o.r)}" fill="url(#blob)"/>`;
  for (let i = 0; i < 16; i++) { const o = bl[Math.floor(rnd() * bl.length)]; const a = rnd() * 6.28, d = rnd() * o.r * 0.8; const x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d; b += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="1.4" ry="0.9" fill="${x < W / 2 ? '#8CCF5C' : FOL[4]}" opacity="0.55"/>`; }
  if (berries) for (let i = 0; i < 5; i++) { const o = bl[Math.floor(rnd() * bl.length)]; b += `<circle cx="${f(o.x + (rnd() - 0.5) * o.r)}" cy="${f(o.y + (rnd() - 0.3) * o.r * 0.7)}" r="0.9" fill="#F06A62"/>`; }
  return S(name, W, H, W / 2, 1, b, defs);
}

function mushroom(name, seed, W, H, glow) {
  const rnd = rng(seed);
  const cap = glow ? ['#B6FFD9', '#43C3B1', '#2A8C7E'] : ['#FFC72E', '#DC8D2C', '#A85D1B'];
  const defs = lin('stalk', [[0, '#F3F1EC'], [0.5, '#C9C3B8'], [1, '#8A6249']]) + rad('cap', 0.32, 0.3, 0.95, [[0, cap[0]], [0.45, cap[1]], [1, cap[2]]]);
  let b = '';
  const one = (x, h, w) => {
    let s = `<path d="M${f(x - w * 0.2)} ${f(H)} Q${f(x - w * 0.12)} ${f(H - h * 0.5)} ${f(x - w * 0.14)} ${f(H - h)} L${f(x + w * 0.14)} ${f(H - h)} Q${f(x + w * 0.12)} ${f(H - h * 0.5)} ${f(x + w * 0.2)} ${f(H)} Z" fill="url(#stalk)"/>`;
    s += `<path d="M${f(x - w * 0.5)} ${f(H - h + 1)} Q${f(x - w * 0.5)} ${f(H - h - w * 0.55)} ${f(x)} ${f(H - h - w * 0.55)} Q${f(x + w * 0.5)} ${f(H - h - w * 0.55)} ${f(x + w * 0.5)} ${f(H - h + 1)} Q${f(x)} ${f(H - h + 2.4)} ${f(x - w * 0.5)} ${f(H - h + 1)} Z" fill="url(#cap)"/>`;
    s += `<path d="M${f(x - w * 0.42)} ${f(H - h + 1.2)} Q${f(x)} ${f(H - h + 3)} ${f(x + w * 0.42)} ${f(H - h + 1.2)}" fill="none" stroke="${cap[2]}" stroke-width="0.8" opacity="0.8"/>`;
    for (let i = 0; i < 4; i++) s += `<circle cx="${f(x + (rnd() - 0.5) * w * 0.6)}" cy="${f(H - h - w * 0.2 + (rnd() - 0.5) * w * 0.25)}" r="${f(0.55 + rnd() * 0.45)}" fill="${glow ? '#FFFFFF' : '#FFE3A6'}" opacity="0.9"/>`;
    return s;
  };
  b += one(W * 0.62, H * 0.62, W * 0.38) + one(W * 0.3, H * 0.9, W * 0.5) + one(W * 0.84, H * 0.42, W * 0.26);
  return S(name, W, H, W / 2, 1, b, defs, glow ? { ...OPT, rim: { color: '#B6FFD9', amount: 0.25 } } : OPT_WARM);
}

function leaves(name, seed, W, H) {
  const rnd = rng(seed); let b = `<ellipse cx="${W / 2}" cy="${H - 2.2}" rx="${f(W * 0.46)}" ry="2.4" fill="#33241C"/>`;
  const cols = ['#DC8D2C', '#A85D1B', '#F6B85A', '#6B5040', '#4F9E3A', '#8A6249'];
  for (let i = 0; i < 18; i++) {
    const x = W * (0.12 + 0.76 * rnd()), y = H - 3 - rnd() * (H - 4.5), a = rnd() * 180, c = cols[Math.floor(rnd() * cols.length)];
    b += `<g transform="rotate(${f(a)} ${f(x)} ${f(y)})"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(2.2 + rnd() * 1.2)}" ry="${f(1.1 + rnd() * 0.5)}" fill="${c}"/><path d="M${f(x - 2.2)} ${f(y)} h4.4" stroke="#33241C" stroke-width="0.35" opacity="0.7"/></g>`;
  }
  return S(name, W, H, W / 2, 1, b, '', OPT_WARM);
}

function root(name, seed, W, H) {
  const rnd = rng(seed);
  const defs = lin('bk', [[0, '#8A6249'], [0.5, '#6B5040'], [1, '#33241C']], 0, 0, 0, 1);
  let b = `<path d="M0 ${f(H * 0.7)} Q${f(W * 0.25)} ${f(H * 0.2)} ${f(W * 0.5)} ${f(H * 0.45)} Q${f(W * 0.75)} ${f(H * 0.75)} ${W} ${f(H * 0.3)} L${W} ${f(H * 0.66)} Q${f(W * 0.75)} ${f(H * 1.0)} ${f(W * 0.5)} ${f(H * 0.78)} Q${f(W * 0.25)} ${f(H * 0.56)} 0 ${H} Z" fill="url(#bk)"/>`;
  for (let i = 0; i < 9; i++) { const x = W * rnd(); b += `<path d="M${f(x)} ${f(H * (0.35 + rnd() * 0.3))} l${f(3 + rnd() * 4)} ${f(rnd() * 1.4)}" stroke="#22180F" stroke-width="0.55" opacity="0.8"/>`; }
  b += `<ellipse cx="${f(W * 0.3)}" cy="${f(H * 0.36)}" rx="4.4" ry="1.4" fill="#4A7D3E" opacity="0.8"/><ellipse cx="${f(W * 0.74)}" cy="${f(H * 0.5)}" rx="3.6" ry="1.2" fill="#33694A" opacity="0.8"/>`;
  return S(name, W, H, W / 2, 1, b, defs, OPT_WARM);
}

function rock(name, seed, W, H, moss) {
  const rnd = rng(seed), n = 8, cx = W / 2, cy = H * 0.58;
  const pts = [];
  for (let i = 0; i < n; i++) { const a = Math.PI + (i / (n - 1)) * Math.PI; pts.push([cx + Math.cos(a) * W * 0.49 * (0.88 + rnd() * 0.12), H - 1 + Math.sin(a) * (H - 2) * (0.9 + rnd() * 0.1)]); }
  pts[0][1] = H - 1; pts[n - 1][1] = H - 1;
  const d = 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join(' L') + ' Z';
  const defs = lin('rk', [[0, '#C3CCD8'], [0.35, '#9FAABB'], [0.7, '#56616D'], [1, '#2A313A']], 0, 0, 1, 1) + `<clipPath id="cl"><path d="${d}"/></clipPath>`;
  let b = `<path d="${d}" fill="url(#rk)"/><g clip-path="url(#cl)">`;
  b += `<path d="M${f(cx - W * 0.1)} ${H} L${f(cx + W * 0.05)} ${f(H * 0.4)} L${f(cx + W * 0.5)} ${f(H * 0.7)} L${f(cx + W * 0.5)} ${H} Z" fill="#2A313A" opacity="0.45"/>`;   // shaded facet
  b += `<path d="M${f(cx - W * 0.5)} ${f(H * 0.7)} L${f(cx - W * 0.15)} ${f(H * 0.18)} L${f(cx + W * 0.05)} ${f(H * 0.4)} L${f(cx - W * 0.2)} ${f(H * 0.8)} Z" fill="#E9EEF5" opacity="0.35"/>`; // lit facet
  for (let i = 0; i < 3; i++) b += `<path d="M${f(cx + (rnd() - 0.5) * W * 0.5)} ${f(H * (0.3 + rnd() * 0.3))} l${f((rnd() - 0.5) * 6)} ${f(4 + rnd() * 5)}" stroke="#2A313A" stroke-width="0.6" opacity="0.7"/>`;
  if (moss) b += `<path d="M${f(cx - W * 0.45)} ${f(H * 0.62)} Q${f(cx - W * 0.2)} ${f(H * 0.1)} ${f(cx + W * 0.15)} ${f(H * 0.22)} Q${f(cx - W * 0.1)} ${f(H * 0.5)} ${f(cx - W * 0.1)} ${f(H * 0.66)} Z" fill="#4A7D3E" opacity="0.9"/><path d="M${f(cx - W * 0.4)} ${f(H * 0.5)} Q${f(cx - W * 0.25)} ${f(H * 0.2)} ${f(cx)} ${f(H * 0.2)}" fill="none" stroke="#6FB08A" stroke-width="0.8" opacity="0.8"/>`;
  b += '</g>';
  return S(name, W, H, W / 2, 1, b, defs);
}

function stones(name, seed, W, H) {
  const rnd = rng(seed); let b = '';
  const defs = lin('rk', [[0, '#C3CCD8'], [0.5, '#76838F'], [1, '#2A313A']], 0, 0, 1, 1);
  for (const [x, w, h] of [[0.28, 0.42, 0.78], [0.66, 0.34, 0.6], [0.5, 0.26, 0.5], [0.86, 0.2, 0.36]]) {
    const cx = W * x, rw = W * w / 2, rh = H * h;
    b += `<path d="M${f(cx - rw)} ${H - 0.6} Q${f(cx - rw * 0.9)} ${f(H - rh)} ${f(cx)} ${f(H - rh - 0.6)} Q${f(cx + rw * 0.95)} ${f(H - rh)} ${f(cx + rw)} ${H - 0.6} Z" fill="url(#rk)"/>`;
  }
  return S(name, W, H, W / 2, 1, b, defs);
}

function stump(name, seed, W, H) {
  const rnd = rng(seed), cx = W / 2;
  const defs = lin('bk', [[0, '#8A6249'], [0.45, '#6B5040'], [1, '#33241C']]) + rad('top', 0.4, 0.4, 0.8, [[0, '#FFE3A6'], [0.6, '#F6B85A'], [1, '#DC8D2C']]);
  let b = `<path d="M${f(cx - W * 0.5)} ${H - 0.5} Q${f(cx - W * 0.3)} ${f(H - 7)} ${f(cx - W * 0.4)} ${f(H * 0.3)} L${f(cx + W * 0.4)} ${f(H * 0.3)} Q${f(cx + W * 0.3)} ${f(H - 7)} ${f(cx + W * 0.5)} ${H - 0.5} Z" fill="url(#bk)"/>`;
  for (let i = 0; i < 6; i++) { const x = cx - W * 0.36 + rnd() * W * 0.72; b += `<path d="M${f(x)} ${f(H * 0.4)} l${f((rnd() - 0.5) * 1.4)} ${f(H * 0.35)}" stroke="#22180F" stroke-width="0.6" opacity="0.8"/>`; }
  b += `<ellipse cx="${cx}" cy="${f(H * 0.3)}" rx="${f(W * 0.4)}" ry="${f(H * 0.2)}" fill="url(#top)"/>`;
  for (const k of [0.8, 0.55, 0.3]) b += `<ellipse cx="${cx}" cy="${f(H * 0.3)}" rx="${f(W * 0.4 * k)}" ry="${f(H * 0.2 * k)}" fill="none" stroke="#A85D1B" stroke-width="0.5" opacity="0.8"/>`;
  b += `<path d="M${f(cx - W * 0.4)} ${f(H * 0.32)} Q${f(cx - W * 0.2)} ${f(H * 0.5)} ${f(cx - W * 0.1)} ${f(H * 0.34)}" fill="#4A7D3E" opacity="0.85"/>`;
  return S(name, W, H, W / 2, 1, b, defs, OPT_WARM);
}

// the fallen log across the path (154 x 22): bark with a lit top, ring ends, moss, stubs
function log(name, seed, W, H) {
  const rnd = rng(seed);
  const defs = lin('bk', [[0, '#8A6249'], [0.3, '#6B5040'], [0.7, '#4A3529'], [1, '#22180F']], 0, 0, 0, 1) + rad('end', 0.4, 0.4, 0.85, [[0, '#FFE3A6'], [0.55, '#F6B85A'], [1, '#DC8D2C']]);
  const r = H / 2 - 1;
  let b = `<rect x="${r}" y="1" width="${f(W - 2 * r)}" height="${H - 2}" rx="2" fill="url(#bk)"/>`;
  for (let i = 0; i < 26; i++) { const x = r + rnd() * (W - 2 * r - 6), y = 3 + rnd() * (H - 7); b += `<path d="M${f(x)} ${f(y)} h${f(4 + rnd() * 10)}" stroke="#22180F" stroke-width="0.7" opacity="${f(0.5 + rnd() * 0.4)}" stroke-linecap="round"/>`; }
  b += `<path d="M${r} 2.4 L${W - r} 2.4" stroke="#B88B6C" stroke-width="1.3" opacity="0.7"/>`;               // the moonlit top edge
  for (let i = 0; i < 5; i++) { const x = r + rnd() * (W - 2 * r - 16); b += `<ellipse cx="${f(x + 7)}" cy="${f(2.6 + rnd() * 2)}" rx="${f(5 + rnd() * 6)}" ry="1.9" fill="#4A7D3E" opacity="0.9"/><ellipse cx="${f(x + 5)}" cy="${f(2.2)}" rx="3" ry="0.9" fill="#6FB08A" opacity="0.7"/>`; }
  for (const x of [W * 0.3, W * 0.62]) b += `<path d="M${f(x)} 2 l-1.2 -3 l2.4 0 Z" fill="#4A3529"/>`;
  for (const [cx, sgn] of [[r, -1], [W - r, 1]]) {
    b += `<ellipse cx="${cx}" cy="${H / 2}" rx="${f(r * 0.75)}" ry="${f(r)}" fill="url(#end)"/>`;
    for (const k of [0.75, 0.5, 0.25]) b += `<ellipse cx="${cx}" cy="${H / 2}" rx="${f(r * 0.75 * k)}" ry="${f(r * k)}" fill="none" stroke="#A85D1B" stroke-width="0.55" opacity="0.85"/>`;
    b += `<path d="M${cx} ${H / 2} l${sgn * 2.4} ${f(-r * 0.6)}" stroke="#6C3711" stroke-width="0.5"/>`;
  }
  return S(name, W, H, W / 2, 1, b, defs, OPT_WARM);
}

// a signpost with a hanging lantern: marks a junction (the lantern's light pool is a ground light + a glow sprite)
function lantern(name, W, H) {
  const defs = lin('wd', [[0, '#8A6249'], [0.5, '#6B5040'], [1, '#33241C']]) + rad('gl', 0.5, 0.5, 0.6, [[0, '#FFF08A'], [0.6, '#FFC72E'], [1, '#DC8D2C']]);
  const cx = W * 0.4;
  let b = `<rect x="${f(cx - 1.8)}" y="6" width="3.6" height="${H - 6}" fill="url(#wd)"/>`;
  b += `<path d="M${f(cx)} 8 L${W - 2} 8" stroke="#6B5040" stroke-width="2"/>`;                               // the arm
  b += `<path d="M${f(cx - 1)} 12 L${f(cx + 10)} 12 L${f(cx + 13)} 15.5 L${f(cx + 10)} 19 L${f(cx - 1)} 19 Z" fill="#8A6249"/><path d="M${f(cx + 1)} 15.5 h8" stroke="#33241C" stroke-width="0.8"/>`;   // plank sign
  b += `<path d="M${W - 4} 8 L${W - 4} 12" stroke="#2A313A" stroke-width="0.8"/>`;
  b += `<rect x="${W - 7.2}" y="12" width="6.4" height="8" rx="1" fill="url(#gl)"/><path d="M${W - 7.6} 12 h7.2 M${W - 7.6} 20 h7.2 M${f(W - 4)} 12 v8" stroke="#2A313A" stroke-width="0.9"/>`;
  b += `<path d="M${W - 7.4} 11.6 L${W - 4} 9.4 L${W - 0.6} 11.6 Z" fill="#2A313A"/>`;
  return S(name, W, H, cx, 1, b, defs, { outline: '#0B0C0E', dither: 4, rim: { color: '#C3CCD8', amount: 0.22 } });
}

function ball(name) {
  const defs = rad('b', 0.3, 0.28, 0.85, [[0, '#F3F9C0'], [0.35, '#D6F58A'], [0.7, '#A6E22E'], [1, '#6E9A1A']]);
  let b = `<circle cx="4.5" cy="4.5" r="4" fill="url(#b)"/>`;
  b += `<path d="M1.1 3 Q4.5 5.8 8 3 M1 6.4 Q4.5 3.6 8 6.4" fill="none" stroke="#FFFFFF" stroke-width="0.7" opacity="0.95"/>`;
  return S(name, 9, 9, 4.5, 0, b, defs, { outline: '#0B0C0E', dither: 3, rim: null });
}

function moon(name) {
  const defs = rad('m', 0.36, 0.34, 0.8, [[0, '#FFFFFF'], [0.5, '#E9EEF5'], [0.85, '#C3CCD8'], [1, '#9FAABB']]);
  let b = `<circle cx="11" cy="11" r="10" fill="url(#m)"/>`;
  for (const [x, y, r] of [[7, 7.5, 2.2], [14.5, 9, 1.6], [10.5, 15, 2.6], [15.6, 14.6, 1.2], [6.5, 13.4, 1.3]]) b += `<circle cx="${x}" cy="${y}" r="${r}" fill="#9FAABB" opacity="0.5"/><circle cx="${x - 0.5}" cy="${y - 0.5}" r="${f(r * 0.6)}" fill="#76838F" opacity="0.35"/>`;
  return S(name, 22, 22, 11, 11, b, defs, { outline: null, dither: 3, rim: null });
}

// soft sprites: not quantised (the glow / shadow must stay smooth)
function glowSoft(name, W, H, stops) {
  const defs = rad('g', 0.5, 0.5, 0.5, stops);
  return { name, w: W, h: H, ax: W / 2, ay: H / 2, svg: R.svgDoc(W, H, `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${W / 2}" ry="${H / 2}" fill="url(#g)"/>`, defs), opts: { soft: true } };
}

// a distant treeline: tiled horizontally (every tree is also drawn one width left and right), lit on the left, with a rim
function treeline(name, seed, W, H, cols, jag) {
  const rnd = rng(seed);
  const defs = lin('tl', [[0, cols[0]], [1, cols[1]]], 0, 0, 0, 1);
  let b = `<rect x="0" y="${H * 0.62}" width="${W}" height="${H * 0.38}" fill="url(#tl)"/>`;
  const trees = [];
  for (let x = 0; x < W; x += 5 + rnd() * jag) trees.push({ x, h: H * (0.55 + rnd() * 0.45), w: 9 + rnd() * 10 });
  for (const t of trees) for (const o of [-W, 0, W]) {
    const x = t.x + o, y0 = H - t.h * 0.2, n = 4;
    let d = `M${f(x)} ${f(H - t.h)}`;
    for (let i = 1; i <= n; i++) d += ` L${f(x + t.w * 0.5 * i / n + 1)} ${f(H - t.h + (t.h * 0.8) * i / n)} L${f(x + t.w * 0.28 * i / n + 1)} ${f(H - t.h + (t.h * 0.8) * i / n - 1)}`;
    d = `M${f(x)} ${f(H - t.h)}`;
    for (let i = 1; i <= n; i++) d += ` L${f(x + t.w * 0.5 * i / n + (i % 2 ? 1.2 : 0))} ${f(H - t.h + t.h * 0.8 * i / n)}`;
    for (let i = n; i >= 1; i--) d += ` L${f(x - t.w * 0.5 * i / n - (i % 2 ? 1.2 : 0))} ${f(H - t.h + t.h * 0.8 * i / n)}`;
    d += ' Z';
    b += `<path d="${d}" fill="${cols[rnd() < 0.5 ? 0 : 1]}"/>`;
    
  }
  return S(name, W, H, 0, 0, b, defs, { outline: null, dither: 3, rim: null });
}

// a soft shadow shaped like the thing that casts it (blurred, cool dark blue, low opacity)
function blurShape(name, W, H, shapes, opacity, blur) {
  const defs = `<filter id="bl" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="${blur}"/></filter>`;
  const body = `<g filter="url(#bl)" opacity="${opacity}">${shapes}</g>`;
  return { name, w: W, h: H, ax: W * 0.1, ay: H / 2, svg: R.svgDoc(W, H, body, defs), opts: { soft: true } };
}

function leaf(name, col) {
  const b = `<g transform="rotate(30 1.5 1.5)"><ellipse cx="1.5" cy="1.5" rx="1.45" ry="0.8" fill="${col}"/></g>`;
  return S(name, 3, 3, 1.5, 1.5, b, '', { outline: null, dither: 0, rim: null });
}

function sprites() {
  return [
    fern('fern_a', 3, 18, 12), fern('fern_b', 8, 14, 10),
    tuft('tuft_a', 5, 16, 10), tuft('tuft_b', 9, 12, 8),
    bush('bush_a', 5, 34, 22, false), bush('bush_b', 9, 26, 16, true),
    mushroom('mushroom_a', 4, 14, 12, true), mushroom('mushroom_b', 6, 12, 10, false),
    leaves('leaves_a', 12, 20, 8), root('root_a', 14, 44, 12), stones('stones_a', 2, 20, 9),
    rock('rock_a', 3, 32, 25, true), rock('rock_b', 19, 30, 23, false),
    stump('stump_a', 7, 28, 24), log('log_a', 13, 154, 22), lantern('lantern_a', 22, 58),
    ball('ball'), moon('moon'),
    treeline('treeline_far', 31, 256, 30, ['#3C4550', '#2A313A', '#56616D'], 5),
    treeline('treeline_near', 47, 256, 40, ['#163426', '#0F241B', '#33694A'], 6),
    glowSoft('glow_soft', 64, 64, [[0, '#FFFFFF', 0.9], [0.25, '#FFFFFF', 0.4], [0.6, '#FFFFFF', 0.1], [1, '#FFFFFF', 0]]),
    glowSoft('glow_pool', 48, 12, [[0, '#FFFFFF', 0.8], [0.5, '#FFFFFF', 0.28], [1, '#FFFFFF', 0]]),
    glowSoft('firefly', 5, 5, [[0, '#FFFFFF', 1], [0.35, '#E8FF9A', 0.95], [1, '#A6E22E', 0]]),
    glowSoft('shadow', 24, 6, [[0, '#0A1424', 0.34], [0.6, '#0A1424', 0.18], [1, '#0A1424', 0]]),
    blurShape('shadow_hero', 26, 10, '<ellipse cx="12" cy="6.4" rx="9.5" ry="2.2" transform="rotate(-8 12 6.4)" fill="#0A1424"/><circle cx="21.4" cy="4.6" r="2.1" fill="#0A1424"/><rect x="4" y="5" width="3" height="2" fill="#0A1424"/>', 0.45, 0.8),
    blurShape('shadow_tree', 40, 8, '<path d="M2 4 Q12 2.2 38 3.4 Q12 6.2 2 4 Z" fill="#0A1424"/><ellipse cx="5" cy="4" rx="3.4" ry="2" fill="#0A1424"/>', 0.42, 0.7),
    leaf('leaf_a', '#DC8D2C'), leaf('leaf_b', '#6FB08A'),
  ];
}
module.exports = { sprites };
