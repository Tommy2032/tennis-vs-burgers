// l2art/burger.js - the chasing burger as vector art (canvas 112 x 128, soles on row 124, centre column 56).
// BACK view (it runs after the hero: only the toasted dome with sesame seeds, a lettuce edge, the backs of arms and legs):
// chaser_run_0..7, chaser_lunge_0..1. FRONT view (the eat sequence): chaser_frun_0..3, chaser_open_0..2, chaser_chomp_0..1,
// chaser_gulp, chaser_chew_0..2, chaser_happy. Lit from the moon at the upper left, with a cool rim light.
const R = require('./raster');
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = n => +n.toFixed(2);

const BW = 112, BH = 128, BF = 124, BCX = 56;
const BUN = ['#FFE3A6', '#F6B85A', '#DC8D2C', '#A85D1B', '#6C3711'];
const LET = ['#8CCF5C', '#4F9E3A', '#33694A', '#224A36'];
const CHE = ['#FFF08A', '#FFC72E', '#DC8D2C'];
const PAT = ['#8A6249', '#6B5040', '#4A3529', '#33241C'];
const LIMB = ['#F1C39D', '#CF9C78', '#A5765A'];

const lin = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rad = (id, cx, cy, r, stops) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;

// p: view 'back'|'front', bob, sq (squash px), lift (lid opening px), legs [l, r] lift, arms [[x,y] left fist, [x,y] right fist] offsets,
//    face 'angry'|'closed'|'wide'|'smug'|'happy'|null, frill (phase), seed, bulge, dust
function burgerSvg(p) {
  const rnd = rng(p.seed || 1), front = p.view === 'front';
  const bob = p.bob || 0, sq = p.sq || 0, lift = p.lift || 0, ph = p.frill || 0;
  const defs = rad('dome', 0.34, 0.26, 0.95, [[0, BUN[0]], [0.3, BUN[1]], [0.7, BUN[2]], [1, BUN[3]]]) +
    lin('bunb', [[0, BUN[1]], [0.5, BUN[2]], [1, BUN[3]]]) + lin('pat', [[0, PAT[0]], [0.45, PAT[1]], [1, PAT[3]]]) +
    lin('limb', [[0, LIMB[0]], [0.5, LIMB[1]], [1, LIMB[2]]], 0, 0, 1, 0) + lin('shoe', [[0, '#FFFFFF'], [0.6, '#E9EEF5'], [1, '#9FAABB']]) +
    lin('under', [[0, '#F3F1EC'], [1, '#C9C3B8']]) + lin('glove', [[0, '#E9EEF5'], [0.6, '#C3CCD8'], [1, '#76838F']], 0, 0, 1, 1) + lin('ch', [[0, CHE[0]], [0.6, CHE[1]], [1, CHE[2]]]);
  // geometry of the stack (front y = down)
  const yBase = BF - 26 - bob;                    // bottom of the bottom bun
  const yBunB0 = yBase - 14, yPat0 = yBunB0 - 14, yChe0 = yPat0 - 5, yLet0 = yChe0 - 6, yLid = yLet0 + 3;
  const cx = BCX, hw = 46;
  let b = '';

  // ---- legs: thick tan legs with sneakers (the soles show when a leg is kicked back)
  const legs = p.legs || [0, 0];
  [-1, 1].forEach((side, i) => {
    const lift_ = legs[i], x = cx + side * 15, y0 = yBase - 4, y1 = BF - lift_ - 3;
    b += `<path d="M${f(x)} ${f(y0)} L${f(x + side * 0.6)} ${f(y1)}" stroke="url(#limb)" stroke-width="10" stroke-linecap="round"/>`;
    b += `<path d="M${f(x - 3)} ${f(y0 + 2)} L${f(x - 3)} ${f(y1)}" stroke="${LIMB[0]}" stroke-width="2" opacity="0.7" stroke-linecap="round"/>`;
    if (lift_ >= 3 && !front) {
      b += `<rect x="${f(x - 8)}" y="${f(y1 - 1)}" width="16" height="9" rx="4" fill="#3C4550"/><rect x="${f(x - 8)}" y="${f(y1 - 1)}" width="16" height="3" rx="1.5" fill="url(#shoe)"/>`;
      b += `<path d="M${f(x - 4)} ${f(y1 + 4)} h8 M${f(x - 4)} ${f(y1 + 6.4)} h8" stroke="#76838F" stroke-width="0.8"/>`;
    } else {
      b += `<rect x="${f(x - 9)}" y="${f(y1 - 2)}" width="18" height="9" rx="4.5" fill="url(#shoe)"/><rect x="${f(x - 9)}" y="${f(y1 + 5.4)}" width="18" height="2.4" rx="1" fill="#56616D"/>`;
      if (front) b += `<path d="M${f(x - 4)} ${f(y1)} h8" stroke="${side < 0 ? '#F06A62' : '#43C3B1'}" stroke-width="1.4"/>`;
    }
  });

  // ---- the stack (squashes / stretches as a whole around its base)
  const sy = 1 - sq / 70, sx = 1 + sq / 90;
  let st = '';
  const wave = (y, amp, n, col, w) => {                          // a ruffled edge
    let d = `M${f(cx - w)} ${f(y)}`;
    for (let i = 0; i <= n; i++) { const x = cx - w + 2 * w * i / n; d += ` Q${f(x - w / n * 0.5)} ${f(y + amp * Math.sin(ph + i * 1.3) + amp * 0.9)} ${f(x)} ${f(y + amp * 0.2 * Math.cos(ph + i))}`; }
    return d;
  };
  // bottom bun
  st += `<path d="M${cx - hw + 2} ${f(yBunB0)} L${cx + hw - 2} ${f(yBunB0)} Q${cx + hw + 2} ${f(yBase)} ${cx + hw - 10} ${f(yBase + 1)} L${cx - hw + 10} ${f(yBase + 1)} Q${cx - hw - 2} ${f(yBase)} ${cx - hw + 2} ${f(yBunB0)} Z" fill="url(#bunb)"/>`;
  st += `<path d="M${cx - hw + 6} ${f(yBunB0 + 2)} L${cx + hw - 6} ${f(yBunB0 + 2)}" stroke="${BUN[3]}" stroke-width="1.6" opacity="0.8"/>`;
  // patty with grill marks
  st += `<path d="M${cx - hw - 2} ${f(yPat0 + 2)} Q${cx - hw - 3} ${f(yBunB0 + 1)} ${cx - hw + 3} ${f(yBunB0 + 1)} L${cx + hw - 3} ${f(yBunB0 + 1)} Q${cx + hw + 3} ${f(yBunB0 + 1)} ${cx + hw + 2} ${f(yPat0 + 2)} Q${cx + hw + 1} ${f(yPat0 - 2)} ${cx + hw - 6} ${f(yPat0 - 2)} L${cx - hw + 6} ${f(yPat0 - 2)} Q${cx - hw - 1} ${f(yPat0 - 2)} ${cx - hw - 2} ${f(yPat0 + 2)} Z" fill="url(#pat)"/>`;
  for (let i = -3; i <= 3; i++) st += `<path d="M${cx + i * 11 - 2} ${f(yPat0 + 1)} l4 ${f(yBunB0 - yPat0 - 2)}" stroke="${PAT[3]}" stroke-width="1.5" opacity="0.7"/>`;
  st += `<path d="M${cx - hw + 2} ${f(yPat0 + 0.5)} L${cx - 8} ${f(yPat0 + 0.5)}" stroke="#B88B6C" stroke-width="1" opacity="0.8"/>`;
  // cheese: a slice hanging over the patty with drips
  st += `<path d="M${cx - hw + 3} ${f(yChe0)} L${cx + hw - 3} ${f(yChe0)} L${cx + hw - 1} ${f(yPat0 + 2)} L${cx + hw - 12} ${f(yPat0 + 2)} L${cx + hw - 15} ${f(yPat0 + 9)} L${cx + hw - 20} ${f(yPat0 + 2)} L${cx - hw + 18} ${f(yPat0 + 2)} L${cx - hw + 14} ${f(yPat0 + 6)} L${cx - hw + 9} ${f(yPat0 + 2)} L${cx - hw + 1} ${f(yPat0 + 2)} Z" fill="url(#ch)"/>`;
  st += `<path d="M${cx - hw + 5} ${f(yChe0 + 1.2)} L${cx - 6} ${f(yChe0 + 1.2)}" stroke="#FFF8C0" stroke-width="1" opacity="0.8"/>`;
  // lettuce ruffle
  st += `<path d="${wave(yLet0 + 4, 3.4, 11, '', hw + 4)} L${cx + hw + 4} ${f(yChe0 + 1)} L${cx - hw - 4} ${f(yChe0 + 1)} Z" fill="${LET[1]}"/>`;
  st += `<path d="${wave(yLet0 + 4, 3.4, 11, '', hw + 4)}" fill="none" stroke="${LET[0]}" stroke-width="1.8"/>`;
  st += `<path d="${wave(yLet0 + 8, 2.4, 9, '', hw)}" fill="none" stroke="${LET[2]}" stroke-width="1.6" opacity="0.8"/>`;

  // ---- the open mouth: the dark gap and the underside of the lid, when the lid lifts
  if (front && lift > 0) {
    st += `<path d="M${cx - hw + 4} ${f(yLet0 + 2)} Q${cx} ${f(yLet0 + 8)} ${cx + hw - 4} ${f(yLet0 + 2)} L${cx + hw - 4} ${f(yLet0 - lift + 2)} L${cx - hw + 4} ${f(yLet0 - lift + 2)} Z" fill="#1F150E"/>`;
    st += `<path d="M${cx - hw + 8} ${f(yLet0 - lift + 4)} Q${cx} ${f(yLet0 - lift + 10)} ${cx + hw - 8} ${f(yLet0 - lift + 4)} L${cx + hw - 10} ${f(yLet0 - 2)} Q${cx} ${f(yLet0 + 3)} ${cx - hw + 10} ${f(yLet0 - 2)} Z" fill="#6C3711" opacity="0.9"/>`;
    for (const x of [-26, -8, 12, 30]) st += `<path d="M${cx + x} ${f(yLet0 - lift + 5)} L${cx + x + 1} ${f(yLet0 - 1)}" stroke="${CHE[1]}" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>`;   // cheese strings
  }

  // ---- the top bun (dome). It rises by `lift` (hinged: the front edge rises more)
  const top = yLid - 50 - lift;
  const domeD = `M${cx - hw} ${f(yLid - lift)} C${cx - hw} ${f(top + 16)} ${cx - hw * 0.62} ${f(top)} ${cx} ${f(top)} C${cx + hw * 0.62} ${f(top)} ${cx + hw} ${f(top + 16)} ${cx + hw} ${f(yLid - lift)} Q${cx} ${f(yLid - lift + 7)} ${cx - hw} ${f(yLid - lift)} Z`;
  st += `<path d="${domeD}" fill="url(#dome)"/>`;
  st += `<path d="M${cx - hw + 2} ${f(yLid - lift - 2)} Q${cx} ${f(yLid - lift + 5)} ${cx + hw - 2} ${f(yLid - lift - 2)}" fill="none" stroke="${BUN[3]}" stroke-width="2.4" opacity="0.85"/>`;   // toasted rim
  st += `<path d="M${cx - hw + 5} ${f(yLid - lift - 10)} C${cx - hw + 7} ${f(top + 18)} ${cx - hw * 0.55} ${f(top + 4)} ${cx - 6} ${f(top + 2.4)}" fill="none" stroke="#FFF6D6" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`;   // highlight
  st += `<path d="M${cx - hw + 3} ${f(yLid - lift - 6)} C${cx - hw + 3} ${f(top + 20)} ${cx - hw * 0.62} ${f(top + 1)} ${cx - 8} ${f(top - 0.4)}" fill="none" stroke="#C3CCD8" stroke-width="0.9" opacity="0.8"/>`;    // moon rim
  // sesame seeds, squashed by the curvature
  for (let i = 0; i < 30; i++) {
    const u = rnd() * 2 - 1, v = rnd();
    const x = cx + u * hw * 0.8, y = top + 6 + v * (yLid - lift - top - 14) * (1 - u * u * 0.55);
    if (front && y > yLid - lift - 22 && Math.abs(u) < 0.8) continue;       // the face area is clear
    const a = u * 28;
    st += `<g transform="rotate(${f(a)} ${f(x)} ${f(y)})"><ellipse cx="${f(x + 0.7)}" cy="${f(y + 0.9)}" rx="2.7" ry="1.3" fill="${BUN[3]}" opacity="0.7"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="2.7" ry="1.3" fill="#FFF6D6"/></g>`;
  }

  // ---- face (front view): eyes peeking from under the bun, brows, mouth line
  const yEye = yLid - lift - 13;
  if (front && p.face) {
    const e = p.face;
    const eye = (x, r) => {
      if (e === 'closed') return `<path d="M${f(x - 5)} ${f(yEye)} Q${f(x)} ${f(yEye + 3)} ${f(x + 5)} ${f(yEye)}" fill="none" stroke="#1F150E" stroke-width="1.8" stroke-linecap="round"/>`;
      if (e === 'happy') return `<path d="M${f(x - 5)} ${f(yEye + 2)} Q${f(x)} ${f(yEye - 3)} ${f(x + 5)} ${f(yEye + 2)}" fill="none" stroke="#1F150E" stroke-width="2" stroke-linecap="round"/>`;
      const big = e === 'wide' ? 1.25 : 1;
      return `<ellipse cx="${f(x)}" cy="${f(yEye)}" rx="${f(5.4 * big)}" ry="${f(6.4 * big)}" fill="#FFFFFF"/><circle cx="${f(x + (x < cx ? 1.4 : -1.4))}" cy="${f(yEye + 1.4 + (e === 'down' ? 3 : 0))}" r="${f(2.8 * big)}" fill="#1F150E"/><circle cx="${f(x + (x < cx ? 0.6 : -2.2))}" cy="${f(yEye - 0.4 + (e === 'down' ? 3 : 0))}" r="1" fill="#FFFFFF"/>`;
    };
    st += eye(cx - 14, 5) + eye(cx + 14, 5);
    if (e === 'angry') st += `<path d="M${cx - 21} ${f(yEye - 9)} L${cx - 8} ${f(yEye - 4.4)} M${cx + 21} ${f(yEye - 9)} L${cx + 8} ${f(yEye - 4.4)}" stroke="#4A3529" stroke-width="2.6" stroke-linecap="round"/>`;
    if (e === 'down') st += `<path d="M${cx - 21} ${f(yEye - 8)} L${cx - 8} ${f(yEye - 7)} M${cx + 21} ${f(yEye - 8)} L${cx + 8} ${f(yEye - 7)}" stroke="#4A3529" stroke-width="2.4" stroke-linecap="round"/>`;
    if (e === 'sad') st += `<path d="M${cx - 21} ${f(yEye - 5)} L${cx - 8} ${f(yEye - 10)} M${cx + 21} ${f(yEye - 5)} L${cx + 8} ${f(yEye - 10)}" stroke="#4A3529" stroke-width="2.6" stroke-linecap="round"/>`;
    if (e === 'sad') st += `<path d="M${cx - 6} ${f(yEye + 15)} Q${cx} ${f(yEye + 10)} ${cx + 6} ${f(yEye + 15)}" fill="none" stroke="#1F150E" stroke-width="1.6" stroke-linecap="round"/>`;
    if (e === 'smug') st += `<path d="M${cx - 20} ${f(yEye - 7)} L${cx - 8} ${f(yEye - 7.4)} M${cx + 8} ${f(yEye - 7.4)} L${cx + 20} ${f(yEye - 7)}" stroke="#4A3529" stroke-width="2.2" stroke-linecap="round"/>`;
    st += `<circle cx="${cx - 23}" cy="${f(yEye + 7)}" r="3" fill="#F06A62" opacity="0.4"/><circle cx="${cx + 23}" cy="${f(yEye + 7)}" r="3" fill="#F06A62" opacity="0.4"/>`;
    if (e === 'happy') st += `<path d="M${cx - 6} ${f(yEye + 10)} Q${cx} ${f(yEye + 16)} ${cx + 6} ${f(yEye + 10)}" fill="#6C3711" stroke="#1F150E" stroke-width="1.2"/>`;
  }

  b += `<g transform="translate(${cx} ${f(yBase)}) scale(${f(sx)} ${f(sy)}) translate(${-cx} ${f(-yBase)})">${st}</g>`;

  // ---- arms (thick tan limbs with white mitts), drawn in front of the stack
  const yS = yPat0 + 4;
  const arms = p.armPts || [[-1, 1], [1, 1]].map((s, i) => [s[0] * (8 + 10 * (p.arms ? p.arms[i] : 0)), 10 + (p.arms ? -6 * p.arms[i] : 0)]);
  [-1, 1].forEach((side, i) => {
    const sx0 = cx + side * (hw + 1), sy0 = yS + 2;
    const fx = sx0 + side * 5 + arms[i][0] * (front || true ? 1 : 1) * (side === (i === 0 ? -1 : 1) ? 1 : 1), fy = sy0 + (arms[i][1]);
    const mx = (sx0 + fx) / 2 + side * 6, my = (sy0 + fy) / 2 + 2;
    b += `<path d="M${f(sx0)} ${f(sy0)} Q${f(mx)} ${f(my)} ${f(fx)} ${f(fy)}" fill="none" stroke="url(#limb)" stroke-width="9" stroke-linecap="round"/>`;
    b += `<path d="M${f(sx0 - side * 1.6)} ${f(sy0 - 1)} Q${f(mx - side * 1.6)} ${f(my - 1)} ${f(fx - side * 1.6)} ${f(fy - 1)}" fill="none" stroke="${LIMB[0]}" stroke-width="2" opacity="0.7" stroke-linecap="round"/>`;
    b += `<ellipse cx="${f(fx - side * 5.4)}" cy="${f(fy + 1.4)}" rx="2.6" ry="3.6" fill="url(#glove)"/>`;                                  // thumb
    b += `<rect x="${f(fx - 5.8)}" y="${f(fy - 5.4)}" width="11.6" height="10.4" rx="4.2" fill="url(#glove)"/>`;
    b += `<path d="M${f(fx - 3.4)} ${f(fy - 4.6)} v5 M${f(fx - 0.6)} ${f(fy - 5.2)} v6 M${f(fx + 2.2)} ${f(fy - 4.6)} v5" stroke="#76838F" stroke-width="0.8" stroke-linecap="round"/>`;   // fingers
    b += `<rect x="${f(fx - 5.2)}" y="${f(fy + 3.4)}" width="10.4" height="2.6" rx="1" fill="#56616D"/><path d="M${f(fx - 4.6)} ${f(fy - 3.6)} h3" stroke="#FFFFFF" stroke-width="0.8" opacity="0.9"/>`;
  });
  if (p.dust) b += `<ellipse cx="${p.dust > 0 ? cx + 18 : cx - 18}" cy="${BF + 1}" rx="8" ry="2.4" fill="#C9C3B8" opacity="0.7"/>`;
  return R.svgDoc(BW, BH, b, defs);
}

const OPTS = { outline: '#1F150E', dither: 5, rim: { color: '#C3CCD8', amount: 0.25, not: (r, g, b2) => r + g + b2 < 150 } };

function sprites() {
  const out = [];
  const add = (name, p) => out.push({ name, w: BW, h: BH, ax: BCX, ay: BH - 1 - BF, svg: burgerSvg(p), opts: OPTS });
  for (let i = 0; i < 8; i++) {
    const ph = i / 8 * Math.PI * 2, s = Math.sin(ph);
    add('chaser_run_' + i, { view: 'back', bob: Math.round(3 * s * s), sq: [2, 1, -1, 0, 2, 1, -1, 0][i], legs: [Math.max(0, s) * 8, Math.max(0, -s) * 8], arms: [s, -s], frill: i * 0.9, seed: i + 1, dust: i === 0 ? -1 : (i === 4 ? 1 : 0) });
  }
  add('chaser_lunge_0', { view: 'back', bob: 2, sq: -1, legs: [6, 0], armPts: [[-6, -24], [6, -24]], frill: 1, seed: 21 });
  add('chaser_lunge_1', { view: 'back', bob: 0, sq: 2, legs: [0, 6], armPts: [[-9, -28], [9, -26]], frill: 3.5, seed: 22 });
  for (let i = 0; i < 4; i++) {
    const s = [0, 1, 0, -1][i];
    add('chaser_frun_' + i, { view: 'front', face: 'angry', bob: i % 2 ? 3 : 0, sq: i % 2 ? -1 : 2, legs: [s > 0 ? 7 : 0, s < 0 ? 7 : 0], arms: [s, -s], frill: i * 1.4, seed: 30 + i, dust: i === 0 ? 1 : (i === 2 ? -1 : 0) });
  }
  [10, 20, 30].forEach((l, i) => add('chaser_open_' + i, { view: 'front', face: 'angry', lift: l, armPts: [[-9 - i * 2, -6 - i * 4], [9 + i * 2, -6 - i * 4]], frill: i * 1.1, seed: 40 + i }));
  add('chaser_chomp_0', { view: 'front', face: 'closed', sq: 8, armPts: [[8, 8], [-8, 8]], seed: 50 });
  add('chaser_chomp_1', { view: 'front', face: 'closed', sq: 3, armPts: [[8, 8], [-8, 8]], seed: 51 });
  add('chaser_gulp', { view: 'front', face: 'wide', bulge: true, armPts: [[9, 8], [-9, 8]], seed: 52, sq: -1 });
  [[0, 0, 1], [4, 2, 0], [0, -1, 2]].forEach(([l, sq, k]) => add('chaser_chew_' + k, { view: 'front', face: 'smug', lift: l, sq, armPts: [[10, 7], [-10, 7]], seed: 53 + k, frill: k }));
  // at the edge of the ravine: looks down (2 frames, a bob), then a disappointed shrug (arms up, a frown)
  add('chaser_look_0', { view: 'front', face: 'down', bob: 0, armPts: [[9, 9], [-9, 9]], seed: 61 });
  add('chaser_look_1', { view: 'front', face: 'down', bob: 1, sq: 1, armPts: [[9, 9], [-9, 9]], seed: 62 });
  add('chaser_shrug_0', { view: 'front', face: 'sad', bob: 0, armPts: [[-6, -10], [6, -10]], seed: 63 });
  add('chaser_shrug_1', { view: 'front', face: 'sad', bob: 2, sq: -1, armPts: [[-9, -15], [9, -15]], seed: 64 });
  add('chaser_happy', { view: 'front', face: 'happy', bob: 1, armPts: [[11, -4], [-11, -4]], seed: 60 });
  return out;
}
module.exports = { BW, BH, BF, BCX, sprites, burgerSvg, OPTS };
