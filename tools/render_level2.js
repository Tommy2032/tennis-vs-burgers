// render_level2.js — pixel art of Level 2, the night forest runner (run from the project root: node tools/render_level2.js)
// Pure Node (fs + zlib), no dependencies, drawn pixel by pixel like tools/render_menu_pixel.js.
// Writes assets/level2/*.png, main/level2/level2.atlas, main/level2/l2_art.lua (GENERATED: sizes + ground anchors, do not
// edit by hand) and the review sheet tools/preview_level2.png (every sprite at 3x).
//
// Scale: everything is drawn at its size at the hero's depth, 25 px = 1 m (main/level2/level2_config.lua VIEW: lane 1.6 m =
// 40 px of the 180 px wide low-res frame). The game scales the billboards by depth; trees, rocks and the obstacles get two
// smaller copies (_h = 1/2, _q = 1/4, downsampled here with the palette kept) so far sprites do not shimmer.
// Palette: the menu's brand colours (lime #A6E22E, white, yellow-orange #FFB02E, dark #1C1F24 / #2A2F36) + night forest
// greens, browns and moonlight blue. Light comes from the moon at the upper left: rim highlights on the left/top edges.
const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'level2');
fs.mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------- PNG + canvas
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xFFFFFFFF; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePng(w, h, rgba) {
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

class Canvas {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8Array(w * h * 4); }
  px(x, y, col, a = 1) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || !col) return;
    const c = typeof col === 'string' ? hex(col) : col, i = (y * this.w + x) * 4, d = this.d;
    const da = d[i + 3] / 255, oa = a + da * (1 - a);
    if (oa <= 0) return;
    for (let k = 0; k < 3; k++) d[i + k] = Math.round((c[k] * a + d[i + k] * da * (1 - a)) / oa);
    d[i + 3] = Math.round(oa * 255);
  }
  set(x, y, col) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const c = hex(col), i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = 255; }
  a(x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; return this.d[(y * this.w + x) * 4 + 3]; }
  rect(x, y, w, h, col, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, col, a); }
  line(x0, y0, x1, y1, col, a = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.px(x0, y0, col, a);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  // 1 px outline around every opaque pixel (outside), only where the pixel is empty
  outline(col, opts = {}) {
    const m = new Uint8Array(this.w * this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) m[y * this.w + x] = this.a(x, y) > 127 ? 1 : 0;
    const at = (x, y) => (x < 0 || y < 0 || x >= this.w || y >= this.h) ? 0 : m[y * this.w + x];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (at(x, y)) continue;
      const n = at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) || (opts.diag && (at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)));
      if (n) this.set(x, y, col);
    }
  }
  save(name) { fs.writeFileSync(path.join(OUT, name + '.png'), encodePng(this.w, this.h, this.d)); }
}

function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

// ---------------------------------------------------------------- palette
const C = {
  ink: '#0B0C0E', dark: '#1C1F24', dark2: '#2A2F36', dark3: '#3A414A',
  lime: '#A6E22E', limeD: '#6E9A1A', limeL: '#D6F58A',
  yel: '#FFB02E', yelD: '#C97E0C', yelL: '#FFD98A', white: '#FFFFFF',
  moon: '#E9EEF5', moonD: '#C3CCD8', moonDD: '#9FAABB',
};
// night forest
const F = {
  ink: '#08110D',
  fol: ['#4C8A62', '#33694A', '#224A36', '#163426', '#0F241B'],   // moonlit .. deep shade
  rim: '#9CC7B4',
  trunk: ['#6B5040', '#4A3529', '#33241C', '#22180F'],
  bark: '#2A1D14',
  rock: ['#A3B0C0', '#76838F', '#56616D', '#3C4550', '#2A313A'],
  moss: ['#6FA35A', '#4A7D3E', '#30592B'],
  wood: ['#E2BE86', '#C99C62', '#9E7446', '#6E4E2E'],              // cut wood (rings)
  leaf: ['#5E9C55', '#3E7A3C', '#285A2A', '#183D1C'],
  shadow: '#05080A',
};
// Tom (same colours as the menu chase and tools/render_sprites.js)
const TOM = {
  hair: ['#7a5230', '#5b3a20', '#3c2412'], band: ['#7fe0d0', '#43c3b1', '#2a8c7e'],
  skin: ['#f9d6b6', '#f1c39d', '#cf9c78'], shirt: ['#ffffff', '#f3f1ec', '#c9c3b8', '#a8a397'],
  shorts: ['#2f8450', '#1f5a36', '#133a22'], shoe: ['#ffffff', '#e8ecf2', '#aeb6c3'], sole: ['#6a7480', '#3a414a'],
  frame: ['#f06a62', '#d8413a', '#9e2a25'], grip: '#2a2a2e', string: '#d9dee6', out: '#14161c',
};

const IMAGES = [];   // { name, w, h, ax, ay } — ax/ay: the ground contact point, px from the left / from the bottom
function emit(c, name, ax, ay) { c.save(name); IMAGES.push({ name, w: c.w, h: c.h, ax, ay, canvas: c }); return c; }

// palette-preserving downsample (k = 2 or 4): a block is opaque when at least half of it is; its colour is the most
// frequent opaque colour of the block (keeps the pixel-art palette, no blur)
function downsample(src, k) {
  const w = Math.max(1, Math.ceil(src.w / k)), h = Math.max(1, Math.ceil(src.h / k));
  const c = new Canvas(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const counts = new Map(); let opaque = 0, total = 0;
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) {
      const sx = x * k + i, sy = y * k + j;
      if (sx >= src.w || sy >= src.h) continue;
      total++;
      const o = (sy * src.w + sx) * 4;
      if (src.d[o + 3] < 128) continue;
      opaque++;
      const key = (src.d[o] << 16) | (src.d[o + 1] << 8) | src.d[o + 2];
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    if (opaque * 2 < total || opaque === 0) continue;
    let best = 0, bk = 0; for (const [key, n] of counts) if (n > best) { best = n; bk = key; }
    const o = (y * w + x) * 4; c.d[o] = bk >> 16; c.d[o + 1] = (bk >> 8) & 255; c.d[o + 2] = bk & 255; c.d[o + 3] = 255;
  }
  return c;
}
function emitLod(c, name, ax, ay) {
  emit(c, name, ax, ay);
  emit(downsample(c, 2), name + '_h', ax / 2, ay / 2);
  emit(downsample(c, 4), name + '_q', ax / 4, ay / 4);
}

// ---------------------------------------------------------------- the hero, seen from behind (Tom)
// Canvas 42 x 46, the feet (sole bottom) on row 44, body centre on column 19. pose:
//   bob (px up), crouch (px down: slide), legs [{ lift, dx, sole }] (left, right), hands [{ dx, dy, front }] (left, right),
//   shirtH, shear (px the top row shifts, +right), band (0/1 knot flap), racket { dx, dy } relative to the right hand, dust
const HW = 42, HH = 46, HCX = 19, HF = 44;
function hero(P, pose) {
  const c = new Canvas(HW, HH);
  const bob = pose.bob || 0, cr = pose.crouch || 0;
  const hip = HF - 13 - bob + cr;                         // last row of the shorts
  const shirtH = pose.shirtH || 12;
  const shTop = hip - 5 - shirtH;                         // first row of the shirt
  const headTop = shTop - 12;
  const X = dx => HCX + dx;

  // legs (skin + sock + shoe / sole); drawn first, the shorts cover their tops
  const legs = pose.legs || [{ lift: 0 }, { lift: 0 }];
  legs.forEach((g, i) => {
    if (g.hidden) return;
    const side = i === 0 ? -1 : 1;
    const lx = X(side < 0 ? -4 : 1) + (g.dx || 0);
    const footBottom = HF - (g.lift || 0) + (g.raise ? -g.raise : 0);
    const sole = g.sole !== undefined ? g.sole : (g.lift || 0) >= 3;
    const shoeTop = footBottom - 2;
    for (let y = hip + 1; y < shoeTop - 2; y++) { c.set(lx, y, P.skin[0]); c.set(lx + 1, y, P.skin[1]); c.set(lx + 2, y, P.skin[2]); }
    if (shoeTop - 2 > hip) { c.rect(lx, shoeTop - 2, 3, 2, P.shoe[1]); c.set(lx + 2, shoeTop - 1, P.shoe[2]); }   // socks
    if (sole) {   // kicked back: the sole faces the camera
      c.rect(lx - 1, shoeTop, 5, 3, P.sole[1]);
      c.rect(lx - 1, shoeTop, 5, 1, P.shoe[0]);
      c.set(lx, shoeTop + 1, P.sole[0]); c.set(lx + 2, shoeTop + 1, P.sole[0]); c.set(lx + 1, shoeTop + 2, P.sole[0]);
    } else {      // planted: the heel of the shoe
      c.rect(lx - 1, shoeTop, 5, 2, P.shoe[0]);
      c.set(lx + 3, shoeTop, P.shoe[2]); c.set(lx + 3, shoeTop + 1, P.shoe[2]);
      c.rect(lx - 1, shoeTop + 2, 5, 1, P.sole[1]);
    }
  });

  const arm = (i, behind) => {
    const h = (pose.hands || [{}, {}])[i] || {};
    if (!!h.front !== behind) return;       // front = swung forward = hidden behind the torso (drawn before it)
    const side = i === 0 ? -1 : 1;
    const sx = X(side < 0 ? -10 : 8);
    const sy = shTop + 4;                   // sleeve bottom
    const hx = sx + (h.dx || 0), hy = sy + 8 + (h.dy || 0);
    // upper arm + forearm as a 2 px wide line from the sleeve to the hand
    const n = Math.max(Math.abs(hx - sx), Math.abs(hy - sy), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(sx + (hx - sx) * k / n), y = Math.round(sy + (hy - sy) * k / n);
      c.set(x, y, P.skin[side < 0 ? 0 : 1]); c.set(x + 1, y, P.skin[side < 0 ? 1 : 2]);
    }
    c.rect(hx - (side < 0 ? 1 : 0), hy, 3, 2, P.skin[1]); c.set(hx + (side < 0 ? 1 : 2), hy + 1, P.skin[2]);
    return [hx, hy];
  };
  const handPos = [null, null];
  handPos[0] = arm(0, false) || handPos[0]; handPos[1] = arm(1, false) || handPos[1];

  // shorts
  for (let y = hip - 5; y <= hip; y++) {
    const inset = y === hip ? 1 : 0;
    for (let x = X(-7) + inset; x <= X(6) - inset; x++) {
      const u = (x - X(-7)) / 13;
      c.set(x, y, u < 0.3 ? P.shorts[0] : u < 0.75 ? P.shorts[1] : P.shorts[2]);
    }
  }
  c.set(X(-1), hip, P.shorts[2]); c.set(X(0), hip, P.shorts[2]);                 // the split between the legs
  c.rect(X(-7), hip - 5, 14, 1, P.shorts[2]);                                    // waistband shadow under the shirt
  // shirt (torso narrows from the shoulders to the waist)
  for (let y = shTop; y < hip - 4; y++) {
    const t = (y - shTop) / Math.max(1, shirtH - 1);
    const l = X(-8) + (t > 0.6 ? 1 : 0), r = X(7) - (t > 0.6 ? 1 : 0);
    for (let x = l; x <= r; x++) {
      const u = (x - l) / (r - l);
      c.set(x, y, u < 0.25 ? P.shirt[0] : u < 0.7 ? P.shirt[1] : P.shirt[2]);
    }
    if (y > shTop + 2) c.set(X(0), y, P.shirt[2]);                              // spine crease
  }
  c.rect(X(-7), hip - 5, 14, 1, P.shirt[3]);                                     // hem shadow
  c.rect(X(-8), shTop, 16, 1, P.shirt[0]);                                       // shoulder light
  // sleeves
  c.rect(X(-10), shTop + 1, 2, 4, P.shirt[1]); c.set(X(-10), shTop + 1, P.shirt[0]);
  c.rect(X(8), shTop + 1, 2, 4, P.shirt[2]);
  // neck + head (back of the head: hair, ears, the headband with its knot)
  c.rect(X(-2), shTop - 2, 4, 2, P.skin[2]); c.set(X(-2), shTop - 2, P.skin[1]);
  const hcx = HCX - 0.5, hcy = headTop + 5.5;
  for (let y = headTop; y <= headTop + 10; y++) for (let x = X(-6); x <= X(6); x++) {
    const dx = (x + 0.5 - (hcx + 0.5)) / 5.6, dy = (y + 0.5 - (hcy + 0.5)) / 5.6;
    if (dx * dx + dy * dy > 1) continue;
    const lit = -dx * 0.6 - dy * 0.8;
    if (pose.front) { c.set(x, y, y < headTop + 4 ? (lit > 0.3 ? P.hair[0] : lit > -0.35 ? P.hair[1] : P.hair[2]) : (lit > 0.1 ? P.skin[0] : lit > -0.45 ? P.skin[1] : P.skin[2])); continue; }
    c.set(x, y, lit > 0.45 ? P.hair[0] : lit > -0.35 ? P.hair[1] : P.hair[2]);
  }
  if (pose.front) {                                                              // the face: headband, wide eyes, an open mouth
    for (let x = X(-5); x <= X(5); x++) { c.set(x, headTop + 3, P.band[1]); c.set(x, headTop + 4, P.band[2]); }
    c.set(X(-5), headTop + 3, P.band[0]); c.set(X(-4), headTop + 3, P.band[0]);
    [-3, 2].forEach(dx => { c.rect(X(dx), headTop + 5, 2, 3, '#ffffff'); c.rect(X(dx) + (dx < 0 ? 1 : 0), headTop + 6, 1, 2, '#1b0f08'); c.set(X(dx), headTop + 5, P.hair[2]); c.set(X(dx + 1), headTop + 5, P.hair[2]); });
    c.rect(X(-1), headTop + 9, 3, 2, '#5a1c1c'); c.set(X(0), headTop + 10, '#c0535a');
    c.set(X(-6), headTop + 6, P.skin[1]); c.set(X(5), headTop + 6, P.skin[2]);
  } else {
  c.set(X(-6), headTop + 6, P.skin[1]); c.set(X(-6), headTop + 7, P.skin[2]);     // ears
  c.set(X(5), headTop + 6, P.skin[2]); c.set(X(5), headTop + 7, P.skin[2]);
  c.rect(X(-2), headTop + 10, 4, 1, P.skin[2]);                                  // nape
  for (let x = X(-5); x <= X(5); x++) { c.set(x, headTop + 3, P.band[1]); c.set(x, headTop + 4, P.band[2]); }
  c.set(X(-5), headTop + 3, P.band[0]); c.set(X(-4), headTop + 3, P.band[0]);
  const fl = pose.band || 0;                                                     // knot tails flap
  c.set(X(2), headTop + 4, P.band[0]); c.set(X(3), headTop + 5, P.band[1]); c.set(X(4), headTop + 6 - fl, P.band[1]); c.set(X(5), headTop + 6 - fl, P.band[2]);
  c.set(X(3), headTop + 6, P.band[2]); c.set(X(4), headTop + 7 - fl, P.band[2]);
  }

  handPos[0] = arm(0, true) || handPos[0]; handPos[1] = arm(1, true) || handPos[1];

  // racket in the right hand: grip up-right, red frame with strings
  const rh = handPos[pose.front ? 0 : 1], fs_ = pose.front ? -1 : 1;     // seen from the front the racket hand is on the viewer's left
  if (rh && pose.racket !== false) {
    const r = pose.racket || {};
    const gx = rh[0] + (pose.front ? 0 : 2), gy = rh[1];
    const cx = gx + 3 * fs_ + (r.dx || 0), cy = gy - 8 + (r.dy || 0);
    c.line(gx, gy, cx - fs_, cy + 4, P.grip); c.line(gx + 1, gy, cx, cy + 4, P.grip);
    for (let y = cy - 5; y <= cy + 5; y++) for (let x = cx - 4; x <= cx + 4; x++) {
      const d = ((x - cx) / 3.9) ** 2 + ((y - cy) / 5.0) ** 2;
      if (d > 1.15) continue;
      if (d > 0.62) c.set(x, y, (x < cx && y < cy) ? P.frame[0] : (x > cx || y > cy + 1) ? P.frame[2] : P.frame[1]);
      else if ((x + y) % 2 === 0) c.set(x, y, P.string);
    }
  }
  // shear (stumble): shift rows, the top most
  if (pose.shear) {
    const src = new Uint8Array(c.d);
    c.d.fill(0);
    for (let y = 0; y < HH; y++) {
      const off = Math.round(pose.shear * (1 - y / HF));
      for (let x = 0; x < HW; x++) { const sx = x - off; if (sx < 0 || sx >= HW) continue; const so = (y * HW + sx) * 4, o = (y * HW + x) * 4; for (let k = 0; k < 4; k++) c.d[o + k] = src[so + k]; }
    }
  }
  c.outline(P.out);
  if (pose.dust) {   // slide: dirt thrown up in front of / beside the feet
    const rnd = rng(pose.dust);
    for (let k = 0; k < 14; k++) {
      const x = HCX + Math.round((rnd() - 0.5) * 30), y = HF - Math.round(rnd() * 6);
      if (c.a(x, y) < 128) c.px(x, y, rnd() < 0.5 ? '#8a7458' : '#6b5640', 0.9);
    }
  }
  return c;
}

function heroSet(id, P) {
  // run: 8 frames per stride
  for (let i = 0; i < 8; i++) {
    const ph = i / 8 * Math.PI * 2, s = Math.sin(ph);
    const liftL = Math.round(Math.max(0, s) * 7), liftR = Math.round(Math.max(0, -s) * 7);
    const bob = Math.round(0.5 - 0.5 * Math.cos(2 * ph));
    const sway = s > 0.6 ? 1 : s < -0.6 ? -1 : 0;
    const a = Math.round(s * 3);
    emit(hero(P, {
      bob,
      legs: [{ lift: liftL, dx: liftL > 3 ? 1 : 0 }, { lift: liftR, dx: liftR > 3 ? -1 : 0 }],
      // left leg kicked back (s > 0) = left arm swung forward (up, inward, behind the torso)
      hands: [{ dx: s > 0 ? 2 : -1, dy: -a, front: s > 0.3 }, { dx: s < 0 ? -2 : 1, dy: a, front: s < -0.3 }],
      band: i % 2, shear: sway * 0.6,
    }), id + '_run_' + i, HCX + 0.5, HH - HF - 1);
  }
  // jump: 0 rising, 1 tuck at the top, 2 falling
  emit(hero(P, { bob: 2, legs: [{ lift: 3, dx: 1 }, { lift: 3, dx: -1 }], hands: [{ dx: -3, dy: -7 }, { dx: 2, dy: -7 }], racket: { dy: -2 }, band: 1 }), id + '_jump_0', HCX + 0.5, HH - HF - 1);
  emit(hero(P, { bob: 6, legs: [{ lift: 9, dx: -1, sole: true }, { lift: 9, dx: 1, sole: true }], hands: [{ dx: -5, dy: -5 }, { dx: 4, dy: -6 }], racket: { dy: -1 }, band: 0 }), id + '_jump_1', HCX + 0.5, HH - HF - 1);
  emit(hero(P, { bob: 3, legs: [{ lift: 2, dx: -1, sole: false }, { lift: 4, dx: 1, sole: true }], hands: [{ dx: -6, dy: -2 }, { dx: 5, dy: -3 }], band: 1 }), id + '_jump_2', HCX + 0.5, HH - HF - 1);
  // slide: low, legs out in front (hidden), the left knee out to the side, the right hand on the ground, racket up
  for (let i = 0; i < 2; i++) {
    emit(hero(P, {
      crouch: 12, shirtH: 9,
      legs: [{ lift: 0, dx: -4, sole: true }, { hidden: true }],
      hands: [{ dx: -2, dy: -3 }, { dx: 3, dy: -9 }], racket: { dx: 1, dy: -1 }, band: i, dust: 11 + i * 7,
    }), id + '_slide_' + i, HCX + 0.5, HH - HF - 1);
  }
  // stumble: thrown off balance, arms up
  emit(hero(P, { bob: 1, legs: [{ lift: 5, dx: 1 }, { lift: 0 }], hands: [{ dx: -4, dy: -10 }, { dx: 4, dy: -9 }], shear: 3, band: 1 }), id + '_stumble_0', HCX + 0.5, HH - HF - 1);
  emit(hero(P, { bob: 0, legs: [{ lift: 0 }, { lift: 4, dx: -1 }], hands: [{ dx: -5, dy: -6 }, { dx: 5, dy: -11 }], shear: -2, band: 0 }), id + '_stumble_1', HCX + 0.5, HH - HF - 1);
  // front view (the eat sequence: the camera has swung round): staggering, the arms thrown up, the racket on his left
  emit(hero(P, { front: true, bob: 1, legs: [{ lift: 0 }, { lift: 4, dx: -1 }], hands: [{ dx: -4, dy: -11 }, { dx: 4, dy: -9 }], shear: 2 }), id + '_front_0', HCX + 0.5, HH - HF - 1);
  emit(hero(P, { front: true, bob: 0, legs: [{ lift: 4, dx: 1 }, { lift: 0 }], hands: [{ dx: -5, dy: -8 }, { dx: 5, dy: -11 }], shear: -2 }), id + '_front_1', HCX + 0.5, HH - HF - 1);
}

// ---------------------------------------------------------------- trees and plants
// generic shading of a foliage mask: lit from the upper left, darker underneath each clump, rim on the lit top edge
function shadeFoliage(c, mask, clumpOf, W, H, r) {
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : mask[y * W + x];
  for (let y = 0; y < H; y++) {
    let l = -1, rr = -1;
    for (let x = 0; x < W; x++) if (at(x, y)) { if (l < 0) l = x; rr = x; }
    for (let x = 0; x < W; x++) {
      if (!at(x, y)) continue;
      const u = rr > l ? (x - l) / (rr - l) : 0.5;
      const under = !at(x, y + 1) || !at(x, y + 2) || (clumpOf && clumpOf[(y + 1) * W + x] !== clumpOf[y * W + x] && clumpOf[(y + 1) * W + x] > 0);
      let k = u < 0.28 ? 1 : u < 0.62 ? 2 : 3;
      if (under) k = Math.min(4, k + 1);
      if (!at(x, y - 1) && u < 0.55) k = 0;                                   // lit top edge
      if (k <= 2 && r() < 0.08) k++;                                           // needle texture
      c.set(x, y, F.fol[k]);
      if (k === 0 && !at(x, y - 1) && u < 0.35 && r() < 0.5) c.set(x, y, F.rim);
    }
  }
}

function pine(name, seed, W, H) {
  const r = rng(seed);
  const c = new Canvas(W, H);
  const cx = Math.floor(W / 2);
  const trunkH = Math.round(H * 0.16), tw = Math.max(4, Math.round(W * 0.11));
  // trunk with a root flare
  for (let y = H - trunkH - 8; y < H - 1; y++) {
    const flare = y > H - 5 ? (y - (H - 5)) : 0;
    const x0 = cx - Math.floor(tw / 2) - flare, x1 = cx + Math.ceil(tw / 2) + flare;
    for (let x = x0; x < x1; x++) {
      const u = (x - x0) / (x1 - x0);
      c.set(x, y, u < 0.25 ? F.trunk[0] : u < 0.7 ? F.trunk[1] : F.trunk[2]);
      if (r() < 0.12) c.set(x, y, F.bark);
    }
  }
  // foliage tiers (skirts), wider downwards, jagged lower edges
  const mask = new Uint8Array(W * H), clump = new Uint8Array(W * H);
  const tiers = 5 + Math.floor(r() * 2);
  const top = 2, bottom = H - trunkH - 2;
  for (let k = 0; k < tiers; k++) {
    const t1 = (k + 1) / tiers;
    const yTop = Math.round(top + (bottom - top) * Math.max(0, k / tiers - 0.07));
    const yBot = Math.round(top + (bottom - top) * t1);
    const half = (W / 2 - 1) * (0.28 + 0.72 * t1) * (0.9 + r() * 0.1);
    const phase = Math.floor(r() * 4);
    for (let y = yTop; y <= yBot + 2; y++) {
      const v = (y - yTop) / Math.max(1, yBot - yTop);
      const hw = half * Math.min(1, 0.12 + v * 0.95);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        // teeth on the lower edge: every 3rd-4th column hangs lower
        const tooth = ((x + phase) % 4 === 0) ? 2 : ((x + phase) % 4 === 1 ? 1 : 0);
        if (y > yBot + tooth - 1 && y > yBot) continue;
        if (y > yBot - 1 + tooth) continue;
        if (x < 0 || x >= W) continue;
        mask[y * W + x] = 1; clump[y * W + x] = k + 1;
      }
    }
  }
  shadeFoliage(c, mask, clump, W, H, r);
  c.outline(F.ink);
  emitLod(c, name, cx + 0.5, 1);
}

function blobTree(name, seed, W, H, crownFrac, trunkW) {
  const r = rng(seed);
  const c = new Canvas(W, H);
  const cx = Math.floor(W / 2);
  const crownH = Math.round(H * crownFrac);
  for (let y = crownH - 6; y < H - 1; y++) {
    const flare = y > H - 5 ? (y - (H - 5)) : 0;
    const x0 = cx - Math.floor(trunkW / 2) - flare, x1 = cx + Math.ceil(trunkW / 2) + flare;
    for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0); c.set(x, y, u < 0.25 ? F.trunk[0] : u < 0.7 ? F.trunk[1] : F.trunk[2]); if (r() < 0.12) c.set(x, y, F.bark); }
  }
  const mask = new Uint8Array(W * H);
  // blobs on a dome over the trunk (each centre inside the crown ellipse, so nothing floats)
  const ccx = cx, ccy = crownH * 0.52, crx = W * 0.4, cry = crownH * 0.42;
  const blobs = 9 + Math.floor(r() * 4);
  for (let b = 0; b < blobs; b++) {
    const a = r() * Math.PI * 2, q = Math.sqrt(r()) * 0.7;
    const bx = ccx + Math.cos(a) * crx * q, by = ccy + Math.sin(a) * cry * q, rad = W * 0.13 + r() * W * 0.1;
    for (let y = Math.floor(by - rad); y <= by + rad; y++) for (let x = Math.floor(bx - rad); x <= bx + rad; x++) {
      if (x < 0 || y < 0 || x >= W || y >= crownH) continue;
      if (Math.hypot(x - bx, (y - by) * 1.15) <= rad) mask[y * W + x] = 1;
    }
  }
  shadeFoliage(c, mask, null, W, H, r);
  c.outline(F.ink);
  emitLod(c, name, cx + 0.5, 1);
}

function bush(name, seed, W, H) {
  const r = rng(seed);
  const c = new Canvas(W, H);
  const mask = new Uint8Array(W * H);
  for (let b = 0; b < 6; b++) {
    const bx = 4 + r() * (W - 8), by = H - 4 - r() * (H * 0.45), rad = 3 + r() * (H * 0.4);
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - bx, (y - by) * 1.2) <= rad) mask[y * W + x] = 1;
  }
  shadeFoliage(c, mask, null, W, H, r);
  c.outline(F.ink);
  emitLod(c, name, W / 2, 1);
}

function fern(name, seed, W, H) {
  const r = rng(seed);
  const c = new Canvas(W, H);
  const cx = W / 2, by = H - 1;
  for (let k = 0; k < 7; k++) {
    const ang = -Math.PI / 2 + (k - 3) * 0.32 + (r() - 0.5) * 0.1, len = H * (0.6 + r() * 0.4);
    for (let t = 0; t < len; t++) {
      const bend = (t / len) ** 2 * 3 * Math.sign(k - 3);
      const x = cx + Math.cos(ang) * t + bend, y = by + Math.sin(ang) * t + (t / len) ** 2 * 2;
      c.set(Math.round(x), Math.round(y), t < len * 0.4 ? F.leaf[2] : (k < 3 ? F.leaf[0] : F.leaf[1]));
      if (t % 2 === 0 && t > 2) { c.set(Math.round(x) - 1, Math.round(y) + 1, F.leaf[2]); c.set(Math.round(x) + 1, Math.round(y) + 1, F.leaf[3]); }
    }
  }
  emitLod(c, name, W / 2, 1);
}

// ---------------------------------------------------------------- obstacles
// rock in a lane: 1.2 m wide, 0.9 m tall (30 x 23 + outline)
function rock(name, seed, W, H) {
  const r = rng(seed);
  const c = new Canvas(W, H);
  const cx = W / 2, cy = H * 0.62, rx = W / 2 - 1.5, ry = H * 0.6;
  const facets = [];
  for (let k = 0; k < 5; k++) facets.push({ x: cx + (r() - 0.5) * rx, y: cy - r() * ry * 0.8 });
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W; x++) {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
    let d = nx * nx + ny * ny;
    if (y > cy) d = nx * nx * 0.85 + (ny * 0.6) ** 2;                  // flat-ish bottom sitting on the ground
    const bump = 0.08 * Math.sin(x * 1.3 + seed) + 0.06 * Math.cos(y * 0.9);
    if (d > 1 + bump) continue;
    // fake normal: lit from the upper left; facets make flat planes
    let lit = -nx * 0.55 - ny * 0.85;
    let fi = 0, fd = 1e9; facets.forEach((f, i) => { const q = Math.hypot(x - f.x, y - f.y); if (q < fd) { fd = q; fi = i; } });
    lit += (fi - 2) * 0.08;
    const k = lit > 0.55 ? 0 : lit > 0.15 ? 1 : lit > -0.3 ? 2 : lit > -0.65 ? 3 : 4;
    c.set(x, y, F.rock[k]);
  }
  // moss on the top
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (c.a(x, y) > 127 && c.a(x, y - 1) < 128 && r() < 0.55) { c.set(x, y, F.moss[1]); if (r() < 0.6) c.set(x, y + 1, F.moss[2]); if (x < cx) c.set(x, y, F.moss[0]); }
  // a crack
  let x = Math.round(cx + 2), y = Math.round(cy - ry * 0.3);
  for (let k = 0; k < 6; k++) { if (c.a(x, y) > 127) c.set(x, y, F.rock[4]); x += r() < 0.5 ? 1 : 0; y++; }
  c.outline(C.ink);
  emitLod(c, name, W / 2, 1);
}

// stump in a lane: 1.0 m wide, 0.8 m tall; the cut top is seen from above (the camera is high)
function stump(name, seed, W, H) {
  const r = rng(seed);
  const c = new Canvas(W, H);
  const cx = W / 2, rx = W / 2 - 4, topY = 5, ey = 4;
  for (let y = topY; y < H - 2; y++) for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
    const u = (x - (cx - rx)) / (2 * rx);
    c.set(x, y, u < 0.22 ? F.trunk[0] : u < 0.65 ? F.trunk[1] : F.trunk[2]);
    if ((x * 7 + Math.floor(y / 3)) % 5 === 0) c.set(x, y, F.bark);
  }
  // roots
  [[-1, 5], [1, 5], [-1, 2], [1, 3]].forEach(([s, len]) => {
    for (let k = 0; k < len; k++) { const x = Math.round(cx + s * (rx - 1 + k)), y = H - 3 - Math.floor(k / 2) + 1; c.set(x, y, F.trunk[2]); c.set(x, y + 1, F.trunk[3]); }
  });
  // cut top: rings
  for (let y = topY - ey; y <= topY + ey; y++) for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
    const d = Math.hypot((x - cx) / rx, (y - topY) / ey);
    if (d > 1) continue;
    const ring = Math.floor(d * 4);
    c.set(x, y, d > 0.86 ? F.trunk[0] : [F.wood[0], F.wood[1], F.wood[0], F.wood[1]][ring]);
  }
  c.set(Math.round(cx), topY, F.wood[2]);
  c.line(Math.round(cx), topY, Math.round(cx + rx * 0.6), topY + 2, F.wood[3]);   // a crack in the cut
  c.outline(C.ink);
  emitLod(c, name, W / 2, 1);
}

// fallen log across the whole path (jump): 6 m long, 0.6 m thick
function log(name, seed, W, H) {
  const r = rng(seed);
  const c = new Canvas(W, H);
  const d = 14, top = H - d - 2, capW = 4;
  for (let x = capW; x < W - capW; x++) {
    for (let j = 0; j < d; j++) {
      const v = j / (d - 1);
      const k = v < 0.15 ? 0 : v < 0.55 ? 1 : v < 0.85 ? 2 : 3;
      c.set(x, top + j, F.trunk[k]);
    }
    if (r() < 0.2) { const j = 2 + Math.floor(r() * (d - 5)), len = 2 + Math.floor(r() * 3); for (let q = 0; q < len; q++) c.set(x, top + j + q, F.bark); }
  }
  // moss along the top and dangling a little
  for (let x = capW; x < W - capW; x++) if (r() < 0.45) { c.set(x, top, F.moss[r() < 0.5 ? 0 : 1]); if (r() < 0.4) c.set(x, top + 1, F.moss[2]); }
  // broken branch stubs sticking up
  [0.27, 0.71].forEach((p, i) => {
    const bx = Math.round(W * p), lean = i ? 1 : -1;
    for (let k = 0; k < 6; k++) { c.set(bx + Math.round(k * lean * 0.5), top - 1 - k, F.trunk[1]); c.set(bx + 1 + Math.round(k * lean * 0.5), top - 1 - k, F.trunk[2]); }
  });
  // cut ends: rings
  [[0, 1], [W - capW, -1]].forEach(([x0, s]) => {
    for (let j = 0; j < d; j++) for (let i = 0; i < capW; i++) {
      const dx = s > 0 ? (capW - 1 - i) : i;
      const dd = Math.hypot(dx / capW, (j - d / 2 + 0.5) / (d / 2));
      if (dd > 1.05) continue;
      c.set(x0 + i, top + j, dd > 0.8 ? F.trunk[2] : (Math.floor(dd * 4) % 2 ? F.wood[1] : F.wood[0]));
    }
  });
  c.outline(C.ink);
  emitLod(c, name, W / 2, 1);
}

// low branch / fallen tree across the path at head height (slide): the tree fell from the right - its torn-up root plate
// stands at the right, outside the path, the trunk rests on a boulder at the left; the trunk from 1.0 m up (25 px),
// 0.5 m thick, leaves and moss hanging from it (never lower than 0.85 m). Path half width 2.6 m = 65 px: the supports
// stay beyond that from the centre.
function branch(name, seed, W, H) {
  const r = rng(seed);
  const c = new Canvas(W, H);
  const bottom = H - 1 - 25, d = 12, top = bottom - d + 1;
  const cx = W / 2;
  // boulder under the left end
  {
    const bx = cx - 88, by = H - 1, rx = 15, ry = 27;
    for (let y = by - ry; y < H - 1; y++) for (let x = bx - rx; x <= bx + rx; x++) {
      const nx = (x - bx) / rx, ny = (y - by) / ry;
      if (nx * nx + ny * ny > 1) continue;
      const lit = -nx * 0.6 - ny * 0.5 - 0.35;
      c.set(x, y, F.rock[lit > 0.35 ? 1 : lit > 0 ? 2 : lit > -0.4 ? 3 : 4]);
      if (ny < -0.82 && r() < 0.6) c.set(x, y, F.moss[1]);
    }
  }
  // root plate at the right end: a disc of earth and roots, standing on its edge
  {
    const px = cx + 92, py = bottom - d / 2, R = 24;
    for (let y = Math.round(py - R); y < H - 1; y++) for (let x = Math.round(px - R); x <= Math.round(px + R); x++) {
      const dd = Math.hypot(x - px, (y - py) * 0.95);
      if (dd > R + (r() < 0.3 ? 1 : 0)) continue;
      const lit = -(x - px) / R * 0.5 - (y - py) / R * 0.6;
      c.set(x, y, dd > R - 2 ? F.trunk[3] : lit > 0.3 ? '#4A3A2C' : lit > -0.2 ? '#3A2D22' : '#2A2018');
      if (r() < 0.07) c.set(x, y, F.rock[2]);                              // stones in the earth
    }
    for (let k = 0; k < 9; k++) {                                          // root tendrils
      const a = r() * Math.PI * 2, len = R * (0.6 + r() * 0.5);
      for (let t = R * 0.3; t < R + len * 0.5; t++) { const x = Math.round(px + Math.cos(a) * t), y = Math.round(py + Math.sin(a) * t + (t / R) ** 2 * 2); if (y < H - 1) c.set(x, y, t > R ? F.trunk[2] : F.trunk[1]); }
    }
    for (let y = Math.round(py + R * 0.6); y < H - 1; y++) for (let x = Math.round(px - 8); x <= Math.round(px + 10); x++) if (c.a(x, y) < 128 && r() < 0.5) c.set(x, y, '#2A2018');   // earth at the foot
  }
  // the trunk, slightly sagging in the middle, thinner towards the top (left)
  for (let x = Math.round(cx - 100); x < Math.round(cx + 88); x++) {
    const sag = Math.round(1.5 * Math.sin(Math.PI * x / W));
    for (let j = 0; j < d; j++) {
      const v = j / (d - 1);
      c.set(x, top + j + sag, v < 0.18 ? F.trunk[0] : v < 0.55 ? F.trunk[1] : v < 0.85 ? F.trunk[2] : F.trunk[3]);
    }
    if (r() < 0.18) { const j = 2 + Math.floor(r() * (d - 4)); c.set(x, top + j + sag, F.bark); c.set(x, top + j + 1 + sag, F.bark); }
    if (r() < 0.5) c.set(x, top + sag, F.moss[x < W / 2 ? 0 : 1]);
  }
  // hanging moss and leaf clusters (bottom edge stays >= 0.85 m above the ground: row H-1-21)
  const lowest = H - 1 - 21;
  for (let x = Math.round(cx - 96); x < Math.round(cx + 70); x += 3 + Math.floor(r() * 4)) {
    const sag = Math.round(1.5 * Math.sin(Math.PI * x / W));
    const len = 1 + Math.floor(r() * 4);
    for (let k = 0; k < len; k++) { const y = bottom + 1 + k + sag; if (y <= lowest) { c.set(x, y, k === len - 1 ? F.leaf[0] : F.leaf[2]); if (r() < 0.5) c.set(x + 1, y, F.leaf[1]); } }
  }
  // leafy twigs on top
  for (let k = 0; k < 6; k++) {
    const x = Math.round(cx - 95 + r() * 160), len = 3 + Math.floor(r() * 4);
    for (let q = 0; q < len; q++) { c.set(x + Math.round(q * 0.4), top - 1 - q, F.trunk[2]); if (q > 1) { c.set(x - 1 + Math.round(q * 0.4), top - 1 - q, F.leaf[1]); c.set(x + 1 + Math.round(q * 0.4), top - 2 - q, F.leaf[0]); } }
  }
  c.outline(C.ink);
  emitLod(c, name, W / 2, 1);
}

// thicket blocking a branch of a fork: a dense bramble wall with two crossed fallen poles in front (reads as "no way"
// from any angle), 2.9 m wide, 2 m tall
function thicket(name, seed, W, H) {
  const r = rng(seed);
  const c = new Canvas(W, H);
  const mask = new Uint8Array(W * H);
  for (let b = 0; b < 16; b++) {
    const bx = 6 + r() * (W - 12), by = H * 0.35 + r() * H * 0.5, rad = 7 + r() * 9;
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - bx, (y - by) * 1.1) <= rad) mask[y * W + x] = 1;
  }
  for (let x = 0; x < W; x++) for (let y = H - 6; y < H - 1; y++) mask[y * W + x] = 1;      // a flat foot on the ground
  shadeFoliage(c, mask, null, W, H, r);
  // thorny stems and red berries
  for (let k = 0; k < 9; k++) {
    let x = 4 + r() * (W - 8), y = H - 3, a = -Math.PI / 2 + (r() - 0.5) * 1.6;
    for (let t = 0; t < 14 + r() * 12; t++) {
      x += Math.cos(a); y += Math.sin(a); a += (r() - 0.5) * 0.4;
      if (c.a(Math.round(x), Math.round(y)) > 127) c.set(Math.round(x), Math.round(y), '#5A3A26');
      if (t % 4 === 2) c.set(Math.round(x + 1), Math.round(y), '#7A5236');
    }
  }
  for (let k = 0; k < 14; k++) { const x = Math.floor(4 + r() * (W - 8)), y = Math.floor(8 + r() * (H - 16)); if (c.a(x, y) > 127) { c.set(x, y, '#D0453A'); c.set(x + 1, y, '#9E2A25'); } }
  // two crossed poles
  const pole = (x0, y0, x1, y1) => { for (let k = -1; k <= 1; k++) c.line(x0, y0 + k, x1, y1 + k, k < 0 ? F.trunk[0] : k > 0 ? F.trunk[2] : F.trunk[1]); };
  pole(2, H - 6, W - 3, Math.round(H * 0.3));
  pole(2, Math.round(H * 0.35), W - 3, H - 8);
  c.outline(C.ink);
  emitLod(c, name, W / 2, 1);
}

function firefly() {
  const c = new Canvas(5, 5);
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
    const d = Math.hypot(x - 2, y - 2);
    if (d < 0.5) c.set(x, y, '#F4FFC0'); else if (d < 1.2) c.px(x, y, C.lime, 0.85); else if (d < 2.3) c.px(x, y, C.lime, 0.28);
  }
  emit(c, 'firefly', 2.5, 2.5);
  const g = new Canvas(48, 12);
  for (let y = 0; y < 12; y++) for (let x = 0; x < 48; x++) {
    const d = Math.hypot((x + 0.5 - 24) / 24, (y + 0.5 - 6) / 6);
    if (d < 1) g.px(x, y, C.lime, d < 0.5 ? 0.3 : ((x + y) % 2 ? 0.2 : 0.08));
  }
  emit(g, 'glow_pool', 24, 6);
}

// tennis ball on the path (0.36 m: bigger than life so it reads at the low resolution)
function ball() {
  const c = new Canvas(9, 9);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    const d = Math.hypot(x - 4, y - 4);
    if (d <= 3.6) c.set(x, y, (x + y < 7) ? '#EAF79A' : (d > 2.6 && x + y > 9 ? '#9FBF2A' : '#CDE646'));
  }
  [[2, 1], [1, 2], [1, 3], [2, 4], [2, 5], [6, 3], [7, 4], [7, 5], [6, 6], [6, 7]].forEach(([x, y]) => c.set(x, y, C.white));
  c.outline(C.ink);
  emit(c, 'ball', 4.5, 0);
}

// ---------------------------------------------------------------- the chaser: ONE big burger (pixel art, lit from the moon at the upper left)
// Two views of the same character, drawn 1:1 for the screen (same pixel size as the hero, no scaling in the game):
//   BACK view (it runs after the hero, in the same direction, the camera behind both): the back of the bun dome with its
//   sesame seeds, the back edge of lettuce / cheese / patty, arms pumping at the sides, the backs of the legs and the
//   sneaker soles kicking up. NO face. Frames: chaser_run_0..7 (8-frame cycle: bounce, the dome squashes on landing, the
//   lettuce flaps, dust on a foot strike), chaser_lunge_0..1 (arms reaching up and forward over the hero).
//   FRONT view (only in the eat sequence, when the camera has swung round to look back down the path): the face sits
//   low on the dome - eyes peeking from under the bun with angry brows. The "mouth" is the gap between the top bun and
//   the patty: the lid lifts hinged at the back. Frames: chaser_frun_0..3 (running at us), chaser_open_0..2 (the lid
//   lifting: lettuce, cheese, the toasted underside, cheese strings), chaser_chomp_0..1 (shut and squashed),
//   chaser_gulp (a lump), chaser_chew_0..2 (the bun bobs), chaser_happy (content, burp). Props: racket_0..3, fx_puff,
//   fx_crumb, fx_sesame.
// Canvas 112 x 128, the soles on row 124 (BF), centre column 56. Every material has 4-5 tones, a dark 1 px outline only on
// the silhouette and a cool moonlight rim on the lit (upper left) edges.
const BW = 112, BH = 128, BF = 124, BCX = 56;
const BP = {
  bun: ['#ffe3a6', '#f6b85a', '#dc8d2c', '#a85d1b', '#6c3711'],        // highlight .. baked edge
  bunIn: ['#f6e6bd', '#dcbc82', '#a98450', '#7a5a34'],                  // untoasted underside of the lid
  pat: ['#b0683c', '#86492a', '#5d2d12', '#37190a'],
  let: ['#c8eb96', '#8ccf5c', '#4f9e3a', '#2f7230', '#1b4a22'],
  che: ['#fff08a', '#ffc72e', '#e09a10', '#a96a06'],
  limb: ['#dba06c', '#bb7e4a', '#8b572d', '#5c3519'],
  shoe: ['#ffffff', '#e6ebf3', '#aab3c3', '#7a8496'], sole: ['#818c99', '#3d444e', '#22272e'],
  lime: '#A6E22E', limeD: '#6E9A1A',
  seed: ['#fff6d6', '#f1d89c', '#b98a42'],
  inside: '#1d0d06', insideL: '#3a1b0d',
  out: '#1f0f08', rim: '#cfe5f7', dust: '#C8B89A',
  eyeW: ['#ffffff', '#dfe5ee'], pupil: '#1b0f08', blush: '#f08c7c',
};
const LV = (() => { const v = [-0.55, 0.62, 0.56], n = Math.hypot(...v); return v.map(x => x / n); })();
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const hash2 = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mixHex = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const TH5 = [0.78, 0.55, 0.34, 0.16], TH4 = [0.72, 0.46, 0.22];
function tone(l, x, y, tones, th) {
  const t = l + (BAYER[y & 3][x & 3] / 16 - 0.47) * 0.1;
  let i = 0; while (i < th.length && t < th[i]) i++;
  return tones[i];
}
const lam = (nx, ny, nz) => { const k = Math.hypot(nx, ny, nz) || 1; return clampN((nx * LV[0] + ny * LV[1] + nz * LV[2]) / k, 0, 1) * 1.05 + 0.14; };

// shaded sphere-ish blob (fists, bulges)
function fist(c, cx, cy, r, tones) {
  for (let y = -Math.ceil(r); y <= Math.ceil(r); y++) for (let x = -Math.ceil(r); x <= Math.ceil(r); x++) {
    const u = (x + 0.5) / r, v = -(y + 0.5) / r, d = u * u + v * v;
    if (d > 1) continue;
    c.set(cx + x, cy + y, tone(lam(u, v, Math.sqrt(1 - d)) + (u < -0.2 && v > 0.2 ? 0.2 : 0), cx + x, cy + y, tones, TH4));
  }
}
// thick limb: a capsule from p0 to p1, lit from the upper left, shaded across
function limb(c, p0, p1, t, tones) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const px = -uy, py = ux, lw = -0.6, lh = -0.8;              // perpendicular, direction towards the light (screen coordinates)
  let sgn = px * lw + py * lh >= 0 ? 1 : -1;
  const x0 = Math.floor(Math.min(p0[0], p1[0]) - t), x1 = Math.ceil(Math.max(p0[0], p1[0]) + t);
  const y0 = Math.floor(Math.min(p0[1], p1[1]) - t), y1 = Math.ceil(Math.max(p0[1], p1[1]) + t);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const ox = x + 0.5 - p0[0], oy = y + 0.5 - p0[1];
    const along = clampN(ox * ux + oy * uy, 0, len), cx = ox - ux * along, cy = oy - uy * along;
    const d = Math.hypot(cx, cy);
    if (d > t / 2) continue;
    const s = sgn * (cx * px + cy * py) / (t / 2);          // +1 towards the light
    const k = s > 0.35 ? 0 : s > -0.15 ? 1 : s > -0.6 ? 2 : 3;
    c.set(x, y, tones[k]);
  }
}

// ---- parts -------------------------------------------------------------------------------------------------------------
// the dome (top bun): a fat superellipse, sphere-shaded; returns a function that tells if a pixel is on the dome
function domeShape(c, cx, base, hw, h, seed) {
  const info = new Map();
  for (let y = base - h; y < base; y++) {
    const v = (base - y - 0.5) / h;
    for (let x = cx - hw - 1; x <= cx + hw; x++) {
      const u = (x + 0.5 - cx) / hw;
      if (Math.abs(u) ** 2.45 + Math.abs(v) ** 2.45 > 1) continue;
      const w = Math.sqrt(Math.max(0.1, 1 - u * u - v * v));
      let l = lam(u, v * 0.95, w);
      l += 0.3 * Math.exp(-((u + 0.4) ** 2 + (v - 0.58) ** 2) / 0.045);              // moonlight sheen
      l -= v < 0.22 ? (0.22 - v) * 1.5 : 0;                                          // baked edge
      l += (hash2(x >> 1, y >> 1, seed) - 0.5) * 0.11;                               // toasting mottle
      if (y >= base - 1) l = -1;
      c.set(x, y, tone(l, x, y, BP.bun, TH5));
      info.set(x + ',' + y, { u, v, w });
    }
  }
  return info;
}
function seedsOn(c, info, cx, base, hw, h, dz, avoid) {
  const r = rng(77), list = [];
  [0.15, 0.31, 0.47, 0.62, 0.76, 0.88].forEach((v, row) => {
    const umax = Math.sqrt(Math.max(0, 1 - v * v)) * 0.9;
    for (let u = -umax + (row % 2) * 0.12 + r() * 0.05; u <= umax; u += 0.26 + r() * 0.07) list.push([u, v + (r() - 0.5) * 0.05]);
  });
  list.forEach(([u, v]) => {
    const x = Math.round(cx + u * hw), y = Math.round(base - v * h - dz);
    const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    if (avoid && avoid(x, y)) return;
    const wpx = nz > 0.72 ? 3 : nz > 0.4 ? 2 : 1, tilt = Math.abs(u) > 0.5 ? Math.sign(u) : 0;
    if (!info.get(x + ',' + (y + dz)) && !c.a(x, y)) return;
    for (let i = 0; i < wpx; i++) { c.set(x + i, y, BP.seed[i === 0 ? 0 : 1]); }
    for (let i = 0; i < wpx; i++) { c.set(x + i + tilt, y + 1, BP.seed[i === wpx - 1 ? 2 : 1]); }
    c.set(x + wpx - 1 + tilt, y + 2, BP.bun[3]);                                      // contact shadow on the bun
  });
}
function lettuceBand(c, cx, yTop, hw, thick, phase, amp) {
  const bots = [];
  for (let x = cx - hw; x <= cx + hw; x++) {
    const w1 = Math.sin(x * 0.62 + phase) * amp + Math.sin(x * 1.35 + phase * 1.7) * amp * 0.45;
    bots.push(yTop + thick + Math.round(w1));
  }
  bots.forEach((yb, i) => {
    const x = cx - hw + i, fall = Math.abs(x - cx) / hw;
    const top = yTop + (fall > 0.93 ? 2 : 0);
    const crest = (bots[i - 1] === undefined || yb >= bots[i - 1]) && (bots[i + 1] === undefined || yb >= bots[i + 1]) && yb > yTop + thick;
    for (let y = top; y <= yb; y++) {
      const t = (y - top) / Math.max(1, yb - top);
      let k = x < cx - hw * 0.35 ? 0 : x < cx + hw * 0.3 ? 1 : 2;
      if (t > 0.55) k++;
      if (t > 0.85) k++;
      if (crest && t > 0.4) k--;
      if (x % 11 === 0 && t < 0.5) k--;                       // a lighter vein
      c.set(x, y, BP.let[clampN(k, 0, 4)]);
    }
  });
}
function cheeseBand(c, cx, yTop, hw, seed) {
  for (let y = yTop; y < yTop + 3; y++) for (let x = cx - hw; x <= cx + hw; x++) {
    const u = (x - (cx - hw)) / (2 * hw);
    c.set(x, y, y === yTop ? BP.che[0] : u < 0.35 ? BP.che[1] : u < 0.8 ? BP.che[2] : BP.che[3]);
  }
  [-27, -14, -2, 10, 22, 31].forEach((dx, i) => {
    const len = 3 + (i * 5 + seed) % 4, x = cx + dx;
    for (let k = 0; k < len; k++) { c.set(x, yTop + 3 + k, k === len - 1 ? BP.che[2] : BP.che[1]); c.set(x + 1, yTop + 3 + k, k < 1 ? BP.che[1] : (k === len - 1 ? BP.che[3] : BP.che[2])); }
    c.set(x, yTop + 3 + len, BP.che[2]);
  });
}
function pattyBand(c, cx, yTop, h, hw, view, seed) {
  for (let y = yTop; y < yTop + h; y++) {
    const k = y - yTop, end = (k === 0 || k === h - 1) ? 2 : (k === 1 || k === h - 2) ? 1 : 0;
    for (let x = cx - hw + end; x <= cx + hw - end; x++) {
      const nx = (x + 0.5 - cx) / hw, nz = Math.sqrt(1 - nx * nx * 0.9);
      let l = lam(nx, 0.0, nz) - 0.05;
      if (k <= 1) l += 0.22; if (k >= h - 2) l -= 0.18;
      const hs = hash2(x, y, seed);
      if (hs < 0.1) l -= 0.2; else if (hs > 0.94) l += 0.12;
      c.set(x, y, tone(l, x, y, BP.pat, TH4));
    }
  }
  if (view === 'front') {                                   // sear marks of the grill
    for (let x = cx - hw + 5; x < cx + hw - 6; x += 9) { for (let k = 0; k < 4; k++) { const yy = yTop + 3 + k; c.set(x + k, yy, BP.pat[3]); c.set(x + k, yy - 1, BP.pat[2]); } }
  }
  c.rect(cx - 26, yTop + 1, 11, 1, '#c98055'); c.rect(cx - 24, yTop + 2, 5, 1, '#9a5a35');       // glossy highlight
}
function bottomBun(c, cx, yTop, h, hw) {
  for (let y = yTop; y < yTop + h; y++) {
    const k = y - yTop, inset = k >= h - 3 ? (k - h + 4) * 1.3 | 0 : 0;
    for (let x = cx - hw + inset; x <= cx + hw - inset; x++) {
      const nx = (x + 0.5 - cx) / hw, nz = Math.sqrt(1 - nx * nx * 0.9);
      let l = lam(nx, -0.1, nz) - 0.12;
      if (k === 0) l -= 0.3; if (k >= h - 2) l -= 0.25;
      l += (hash2(x >> 1, y, 5) - 0.5) * 0.09;
      c.set(x, y, tone(l, x, y, BP.bun, TH5));
    }
  }
}

// ---- shoes -------------------------------------------------------------------------------------------------------------
function shoe(c, xc, top, view, kicked) {
  if (kicked) {                                              // the sole faces the camera
    c.rect(xc - 6, top, 12, 6, BP.sole[1]);
    c.rect(xc - 6, top, 12, 1, BP.shoe[1]); c.rect(xc + 3, top, 3, 1, BP.shoe[2]);
    c.rect(xc - 6, top + 1, 1, 4, BP.sole[0]);
    c.rect(xc - 6, top + 5, 12, 1, BP.sole[2]);
    for (let k = 0; k < 3; k++) c.rect(xc - 4 + k * 4, top + 2, 2, 1, BP.sole[0]);
    c.rect(xc - 4, top + 4, 8, 1, BP.sole[2]);
    c.rect(xc - 2, top + 3, 4, 1, BP.sole[0]);
    return;
  }
  if (view === 'back') {
    c.rect(xc - 4, top, 9, 2, BP.shoe[1]); c.set(xc - 4, top, BP.shoe[0]); c.set(xc - 3, top, BP.shoe[0]); c.rect(xc + 3, top, 2, 2, BP.shoe[2]);
    c.rect(xc - 5, top + 2, 11, 3, BP.shoe[1]); c.rect(xc - 5, top + 2, 3, 3, BP.shoe[0]); c.rect(xc + 3, top + 2, 3, 3, BP.shoe[2]);
    c.rect(xc - 4, top + 3, 9, 1, BP.lime);                                                       // lime stripe (brand)
    c.set(xc + 4, top + 3, BP.limeD); c.set(xc + 3, top + 3, BP.limeD);
    c.rect(xc - 6, top + 5, 13, 2, BP.sole[1]); c.rect(xc - 6, top + 5, 13, 1, BP.sole[0]); c.rect(xc - 6, top + 6, 13, 1, BP.sole[2]);
  } else {                                                                                         // toe box towards the camera
    c.rect(xc - 4, top, 9, 2, BP.shoe[1]); c.rect(xc - 4, top, 3, 2, BP.shoe[0]);
    c.set(xc - 1, top, BP.shoe[3]); c.set(xc + 1, top, BP.shoe[3]); c.set(xc - 1, top + 1, BP.shoe[3]); c.set(xc + 1, top + 1, BP.shoe[3]);   // laces
    c.rect(xc - 5, top + 2, 11, 3, BP.shoe[0]); c.rect(xc + 3, top + 2, 3, 3, BP.shoe[2]); c.rect(xc + 1, top + 2, 2, 3, BP.shoe[1]);
    c.rect(xc - 5, top + 4, 11, 1, BP.shoe[1]);
    c.rect(xc - 4, top + 3, 9, 1, BP.lime); c.set(xc + 4, top + 3, BP.limeD);
    c.rect(xc - 6, top + 5, 13, 2, BP.sole[1]); c.rect(xc - 6, top + 5, 13, 1, BP.sole[0]); c.rect(xc - 6, top + 6, 13, 1, BP.sole[2]);
  }
}

// ---- the whole burger ----------------------------------------------------------------------------------------------------
// p: view 'back' | 'front'; bob (px up), sq (squash, <0 = stretched), legs [liftL, liftR] (px the foot is off the ground),
// arms [a, a] (-1 swung back .. +1 swung forward) or armPts [[dx, dy] x 2] relative to the shoulders, armsFront,
// lift (px the lid is raised), face 'angry' | 'wide' | 'closed' | 'smug' | 'happy' | null, frill (lettuce phase),
// bulge (a lump on the belly), jiggle (seeds hop), dust (-1 / 1), seed
function chaserFrame(p) {
  const c = new Canvas(BW, BH), cx = BCX, front = p.view === 'front';
  const bob = p.bob || 0, sq = p.sq || 0, lift = p.lift || 0;
  const legs = p.legs || [0, 0];
  const bbH = 12 - Math.round(sq / 3), patH = 11 - Math.round(sq / 3);
  const bbBot = BF - 6 - 13 - bob + Math.round(sq / 2), bbTop = bbBot - bbH, patTop = bbTop - patH, cheTop = patTop - 3, letTop = cheTop - 5;
  const hwB = 37 + Math.round(sq * 0.7), domeHW = 38 + Math.round(sq * 0.8), domeH = 34 - sq;
  const base = letTop + 1 - lift, domeTop = base - domeH;
  const side = [-1, 1];

  // limbs: arms
  const shY = patTop + 4;
  const armPt = i => {
    const s = side[i], sx = cx + s * (hwB - 1);
    let hx, hy;
    if (p.armPts) { hx = sx + p.armPts[i][0]; hy = shY + p.armPts[i][1]; }
    else { const a = (p.arms || [0, 0])[i]; hx = sx + s * Math.round(11 - 3 * a); hy = shY + Math.round(8 - 10 * a); }
    return [[sx, shY], [hx, hy]];
  };
  const drawArm = i => { const [s0, h] = armPt(i); limb(c, s0, h, 9, BP.limb); fist(c, h[0], h[1], 5.4, BP.limb); c.set(h[0] - 2, h[1] - 2, BP.limb[0]); };
  const armsBehind = i => !p.armsFront && (p.arms || [0, 0])[i] > 0.35 && !front;

  // legs
  [-1, 1].forEach((s, i) => {
    const lx = cx + s * 16, lf = legs[i], top = BF - 6 - lf;
    limb(c, [lx, bbBot - 3], [lx, top + 1], 10, BP.limb);
    c.rect(lx - 5, bbBot, 10, 2, BP.limb[3]);                                                      // the shade under the bun
    shoe(c, lx, top, p.view, lf >= 3 && !front);
  });
  [0, 1].forEach(i => { if (armsBehind(i)) drawArm(i); });

  // the stack
  bottomBun(c, cx, bbTop, bbH, hwB);
  if (lift > 0 && front) { /* the inside is drawn below, after the layers */ }
  pattyBand(c, cx, patTop, patH, hwB - 1 + (p.bulge ? 3 : 0), p.view, p.seed || 1);
  if (p.bulge) { for (let y = patTop - 2; y < bbTop + 4; y++) for (let x = cx - 10; x <= cx + 10; x++) { const d = ((x - cx) / 10) ** 2 + ((y - (patTop + 5)) / 9) ** 2; if (d < 1) c.set(x, y, tone(0.9 - d * 0.7 - (x > cx ? 0.2 : 0), x, y, BP.pat, TH4)); } }
  cheeseBand(c, cx, cheTop, hwB - 2, p.seed || 1);
  // the inside of an open burger: dark, the lettuce sheet, cheese strings, the underside of the lid
  if (lift > 0) {
    const gapTop = base, gapBot = letTop;
    for (let y = gapTop; y <= gapBot; y++) for (let x = cx - hwB + 2; x <= cx + hwB - 2; x++) c.set(x, y, (y < gapTop + 3 || Math.abs(x - cx) > hwB - 5) ? BP.inside : BP.insideL);
    // far edge of the lettuce sheet, then the sheet itself seen a little from above
    for (let x = cx - hwB + 3; x <= cx + hwB - 3; x++) {
      const u = (x - cx) / (hwB - 3), ry = Math.round(5 * Math.sqrt(Math.max(0, 1 - u * u)));
      for (let k = 0; k <= ry; k++) {
        const y = letTop + 1 - k;
        c.set(x, y, k === ry ? BP.let[4] : k > ry - 2 ? BP.let[3] : (x < cx - 8 ? BP.let[1] : BP.let[2]));
      }
      if ((x * 5 + (p.seed || 0)) % 7 === 0) c.set(x, letTop + 1 - ry, BP.let[2]);
    }
    if (lift > 6) [-22, -4, 15].forEach((dx, i) => {                                               // melted cheese strings from the lid
      const x = cx + dx + ((p.seed || 0) % 3), top = base + 3, bot = letTop - 2 - i % 2;
      for (let y = top; y <= bot; y++) { const sag = Math.round(Math.sin((y - top) / (bot - top + 1) * Math.PI) * (i - 1)); c.set(x + sag, y, BP.che[1]); c.set(x + sag + 1, y, BP.che[2]); }
    });
  }
  lettuceBand(c, cx, letTop, hwB + 5, 5, p.frill || 0, 1.3);
  // lid: the toasted underside shows when it is raised
  const info = domeShape(c, cx, base, domeHW, domeH, p.seed || 1);
  if (lift > 5 && front) {
    const k = Math.min(6, Math.round(lift * 0.2));
    for (let x = cx - domeHW + 2; x <= cx + domeHW - 2; x++) {
      const u = (x + 0.5 - cx) / domeHW, e = Math.round(k * Math.sqrt(Math.max(0, 1 - u * u)));
      for (let y = base; y < base + e; y++) c.set(x, y, y === base + e - 1 ? BP.bunIn[3] : (x < cx - 14 ? BP.bunIn[0] : x < cx + 18 ? BP.bunIn[1] : BP.bunIn[2]));
    }
  }
  // face (front view only): eyes low on the dome, peeking from under the bun
  const dz = p.jiggle || 0;
  let avoid = null;
  if (front && p.face) {
    const ey = base - 10, exs = [cx - 14, cx + 14];
    avoid = (x, y) => exs.some(ex => Math.abs(x - ex) < 9 && Math.abs(y + dz - ey) < 8);
    exs.forEach((ex, i) => eye(c, ex, ey, i, p.face));
  }
  seedsOn(c, info, cx, base, domeHW, domeH, dz ? -dz : 0, avoid);
  if (front && p.face === 'happy') { c.rect(cx - 25, base - 5, 3, 2, BP.blush); c.rect(cx + 22, base - 5, 3, 2, BP.blush); }
  [0, 1].forEach(i => { if (!armsBehind(i)) drawArm(i); });

  // cool moonlight rim on the lit edges, then the dark outline on the silhouette
  const rimmed = [];
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (c.a(x, y) > 127 && (c.a(x - 1, y) < 128 || c.a(x, y - 1) < 128)) rimmed.push([x, y]);
  rimmed.forEach(([x, y]) => { const o = (y * BW + x) * 4, col = [c.d[o], c.d[o + 1], c.d[o + 2]], r = hex(BP.rim); const t = 0.5; c.d[o] = Math.round(col[0] + (r[0] - col[0]) * t); c.d[o + 1] = Math.round(col[1] + (r[1] - col[1]) * t); c.d[o + 2] = Math.round(col[2] + (r[2] - col[2]) * t); });
  c.outline(BP.out);
  // ground shadow under it (dithered ellipse), then the dust of a foot strike
  const out = new Canvas(BW, BH), rx = 46 - bob * 2, ry = 5;
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const d = Math.hypot(x / rx, y / ry);
    if (d <= 1) out.px(cx + x, BF - 1 + y, F.shadow, d < 0.6 ? 0.55 : ((x + y) & 1 ? 0.45 : 0.2));
  }
  for (let i = 0; i < c.d.length; i += 4) if (c.d[i + 3]) { out.d[i] = c.d[i]; out.d[i + 1] = c.d[i + 1]; out.d[i + 2] = c.d[i + 2]; out.d[i + 3] = c.d[i + 3]; }
  if (p.dust) {
    const s = p.dust < 0 ? -1 : 1;
    for (let k = 0; k < 3; k++) {
      const px = cx + s * (24 + k * 7), py = BF - 1 - k * 2, rr = 3.4 - k * 0.7;
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= rr * rr && out.a(px + x, py + y) < 128) out.px(px + x, py + y, BP.dust, 0.8 - k * 0.2);
    }
  }
  return { c: out, top: domeTop };
}

function eye(c, ex, ey, i, kind) {
  const o = BP.out;
  if (kind === 'closed' || kind === 'happy') {                                // content arcs
    for (let dx = -5; dx <= 5; dx++) { const dy = Math.round(-2.2 * (1 - (dx / 5.5) ** 2)); c.set(ex + dx, ey + dy, o); c.set(ex + dx, ey + dy + 1, o); }
    return;
  }
  const wide = kind === 'wide', rx = wide ? 6.2 : 5.6, ry = wide ? 6 : 5;
  for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) {
    const d = (x / rx) ** 2 + (y / ry) ** 2;
    if (d <= 1) c.set(ex + x, ey + y, (x > 2 || y > 2) && d > 0.55 ? BP.eyeW[1] : BP.eyeW[0]);
    else if (d <= 1.5) c.set(ex + x, ey + y, o);
  }
  const s = i ? -1 : 1;                                                       // +1: this eye's inner side is on the right
  const lidy = x => kind === 'smug' ? -ry + 6 : -ry + 1 + ((s > 0 ? x + rx : rx - x) / (2 * rx)) * 5.5;
  if (!wide) {
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) {
      if ((x / rx) ** 2 + (y / ry) ** 2 <= 1.5 && y < lidy(x)) c.set(ex + x, ey + y, (y > lidy(x) - 1.5) ? BP.bun[4] : BP.bun[3]);    // the bun's brow ridge
    }
    for (let x = -Math.ceil(rx) - 1; x <= Math.ceil(rx) + 1; x++) { const y = Math.round(lidy(x)); c.set(ex + x, ey + y, o); c.set(ex + x, ey + y - 1, o); }
  }
  const py = ey + (wide ? 0 : 2), px = ex - s * 1 + (kind === 'smug' ? s : 0);
  c.rect(px - 1, py - 1, wide ? 3 : 3, 3, BP.pupil); c.set(px - 1, py - 1, '#ffffff');
}

// ---- the hero seen from the front (only in the eat sequence) --------------------------------------------------------------
// uses hero() with pose.front: a face, the racket on the viewer's left
function racketFrames() {
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 4, S = 18, c = new Canvas(S, S), ca = Math.cos(a), sa = Math.sin(a);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x + 0.5 - S / 2, dy = y + 0.5 - S / 2;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;                  // racket space: head up (-v), handle down
      const d = (u / 4.2) ** 2 + ((v + 3) / 5.2) ** 2;
      if (d <= 1.15 && d > 0.6) c.set(x, y, u < 0 ? TOM.frame[0] : TOM.frame[1]);
      else if (d <= 0.6) { if ((x + y) % 2 === 0) c.set(x, y, TOM.string); }
      else if (Math.abs(u) <= 0.8 && v > 1.8 && v < 8.5) c.set(x, y, v > 5 ? TOM.grip : TOM.frame[2]);
    }
    c.outline(TOM.out);
    emit(c, 'racket_' + i, S / 2, S / 2);
  }
}

function chaserProps() {
  // burp puff (a small cloud), crumb, sesame seed
  const pf = new Canvas(18, 13);
  [[9, 7, 5.2], [5, 8, 3.8], [13, 8, 3.8], [8, 4, 3.4], [12, 5, 3]].forEach(([x0, y0, r]) => {
    for (let y = 0; y < 13; y++) for (let x = 0; x < 18; x++) if (Math.hypot(x + 0.5 - x0, y + 0.5 - y0) <= r) pf.set(x, y, (x + y < x0 + y0 - 2) ? '#f4f6f8' : (x + y > x0 + y0 + 3 ? '#a9b2bd' : '#d5dae0'));
  });
  pf.outline('#5c4a3a');
  emit(pf, 'fx_puff', 3, 0);
  const cr = new Canvas(3, 3); cr.set(0, 0, BP.bun[1]); cr.set(1, 0, BP.bun[2]); cr.set(0, 1, BP.bun[2]); cr.set(1, 1, BP.bun[3]); cr.set(2, 1, BP.bun[2]); emit(cr, 'fx_crumb', 1.5, 1.5);
  const se = new Canvas(2, 1); se.set(0, 0, BP.seed[0]); se.set(1, 0, BP.seed[1]); emit(se, 'fx_sesame', 1, 0.5);
}

let CHASER_TOP = 0;
function chaser() {
  const put = (name, p) => { const f = chaserFrame(p); emit(f.c, name, BCX, BH - 1 - BF); return f; };
  for (let i = 0; i < 8; i++) {
    const ph = i / 8 * Math.PI * 2, s = Math.sin(ph);
    const sq = [2, 1, -1, 0, 2, 1, -1, 0][i];                                  // lands (squashed) on a foot strike, stretched in the air
    const f = put('chaser_run_' + i, {
      view: 'back', bob: Math.round(3 * s * s), sq,
      legs: [Math.round(Math.max(0, s) * 8), Math.round(Math.max(0, -s) * 8)],
      arms: [s, -s],
      frill: i * 0.9, seed: i + 1, dust: i === 0 ? -1 : (i === 4 ? 1 : 0),
    });
    if (i === 3) CHASER_TOP = BH - f.top;
  }
  put('chaser_lunge_0', { view: 'back', bob: 2, sq: -1, legs: [6, 0], armPts: [[-6, -22], [6, -22]], frill: 1, seed: 21 });
  put('chaser_lunge_1', { view: 'back', bob: 0, sq: 2, legs: [0, 6], armPts: [[-9, -26], [9, -24]], frill: 3.5, seed: 22 });
  for (let i = 0; i < 4; i++) {
    const s = [0, 1, 0, -1][i];
    put('chaser_frun_' + i, {
      view: 'front', face: 'angry', bob: i % 2 ? 3 : 0, sq: i % 2 ? -1 : 2, legs: [s > 0 ? 7 : 0, s < 0 ? 7 : 0],
      arms: [s, -s], frill: i * 1.4, seed: 30 + i, dust: i === 0 ? 1 : (i === 2 ? -1 : 0),
    });
  }
  [10, 20, 30].forEach((l, i) => put('chaser_open_' + i, { view: 'front', face: 'angry', lift: l, armPts: [[-9 - i * 2, -6 - i * 4], [9 + i * 2, -6 - i * 4]], frill: i * 1.1, seed: 40 + i, jiggle: i === 1 ? 1 : 0, bob: 0 }));
  put('chaser_chomp_0', { view: 'front', face: 'closed', sq: 8, armPts: [[8, 8], [-8, 8]], seed: 50, jiggle: -1 });
  put('chaser_chomp_1', { view: 'front', face: 'closed', sq: 3, armPts: [[8, 8], [-8, 8]], seed: 51 });
  put('chaser_gulp', { view: 'front', face: 'wide', bulge: true, armPts: [[9, 8], [-9, 8]], seed: 52, sq: -1 });
  [[0.0, 0, 1], [4, 2, 0], [0.0, -1, 2]].forEach(([l, sq, k]) => put('chaser_chew_' + k, { view: 'front', face: 'smug', lift: l, sq, armPts: [[10, 7], [-10, 7]], seed: 53 + k, frill: k }));
  put('chaser_happy', { view: 'front', face: 'happy', bob: 1, lift: 0, armPts: [[11, -4], [-11, -4]], seed: 60 });
  racketFrames();
  chaserProps();
}

// contact sheet: every chaser frame at 2x, then a strip of the low-res view at 2x next to the hero and a forest-ground
// backdrop (back view run, the peek behind the hero, and four moments of the eat sequence) - the in-game scale
function chaserSheet() {
  const get = n => IMAGES.find(i => i.name === n);
  const frames = IMAGES.filter(i => /^chaser_/.test(i.name));
  const Z = 2, cols = 8, fw = BW * Z + 6, fh = BH * Z + 6;
  const blit = (dst, img, x, yTop, z) => { const d = img.canvas.d; for (let y = 0; y < img.h; y++) for (let xx = 0; xx < img.w; xx++) { const o = (y * img.w + xx) * 4; if (d[o + 3]) dst.rect(x + xx * z, yTop + y * z, z, z, [d[o], d[o + 1], d[o + 2]], d[o + 3] / 255); } };
  const MW = 180, MH = 250, mocks = [
    { hero: 'tom_run_0', b: 'chaser_run_3', feet: -30, sc: 1 },                                      // peeking from behind
    { hero: 'tom_run_4', b: 'chaser_lunge_1', feet: -26 },
    { hero: 'tom_front_0', b: 'chaser_frun_1', feet: 44 + 16, behind: true },
    { hero: 'tom_front_1', b: 'chaser_open_2', feet: 44 + 8, behind: true },
    { hero: null, b: 'chaser_chomp_0', feet: 44 - 8 },
    { hero: null, b: 'chaser_chew_1', feet: 44 - 8 },
  ];
  const W = Math.max(cols * fw, mocks.length * (MW * Z + 8)), H = Math.ceil(frames.length / cols) * fh + MH * Z + 16;
  const sh = new Canvas(W, H); sh.rect(0, 0, W, H, '#2B3A52');
  frames.forEach((f, k) => { const ox = (k % cols) * fw, oy = Math.floor(k / cols) * fh; sh.rect(ox, oy, BW * Z, BH * Z, '#4E3D2C'); blit(sh, f, ox, oy, Z); });
  const my0 = Math.ceil(frames.length / cols) * fh + 8;
  mocks.forEach((m, k) => {
    const cv = new Canvas(MW, MH);
    for (let y = 0; y < MH; y++) cv.rect(0, y, MW, 1, y < MH - 150 ? '#141F22' : (y % 8 < 4 ? '#5C4733' : '#523F2D'));
    for (let x = 4; x < MW; x += 22) { cv.rect(x, MH - 190, 10, 60, '#0d1a14'); cv.rect(x - 4, MH - 160, 18, 30, '#10241c'); }   // trees
    const bur = get(m.b), hero = m.hero && get(m.hero);
    const bTop = MH - m.feet - (BH - 1 - (BH - 1 - BF)) - 1 + 0;                                         // canvas top so the soles land on `feet`
    const bY = MH - m.feet - BF - 1 + 0 + 1;
    const hY = MH - 44 - (46 - 1 - 1);
    if (hero && m.behind) { blit(cv, bur, MW / 2 - BCX, bY, 1); blit(cv, hero, MW / 2 - 21, hY, 1); }
    else { if (hero) blit(cv, hero, MW / 2 - 21, hY, 1); blit(cv, bur, MW / 2 - BCX, bY, 1); }
    blit(sh, { canvas: cv, w: MW, h: MH }, k * (MW * Z + 8), my0, Z);
  });
  fs.writeFileSync(path.join(__dirname, 'preview_level2_chaser.png'), encodePng(sh.w, sh.h, sh.d));
}


// ---- falls: the splash, ripple rings, the distant splash in the ravine, the "!" pop. Anchors: splash = bottom centre, ring = centre.
function fallFx() {
  const W = '#FFFFFF', W2 = '#E9EEF5', T1 = '#7FE0D0', T2 = '#43C3B1', T3 = '#2A8C7E', G = '#C3CCD8';
  // a crown splash: a water column that opens into a ring of droplets, then falls back (n frames, size sc)
  const splash = (name, n, w, h, sc, seed) => {
    for (let k = 0; k < n; k++) {
      const c = new Canvas(w, h), u = k / (n - 1), cx = Math.floor(w / 2), base = h - 2 - Math.round(2 * sc), rnd = rng(seed);
      const rx = Math.max(2, Math.round((4 + u * 14) * sc));
      for (let x = -rx; x <= rx; x++) { const y = Math.round(Math.sqrt(1 - (x / rx) ** 2) * 2 * sc); c.set(cx + x, base + y, u < 0.7 ? W2 : G); c.set(cx + x, base - y + Math.round(sc), u < 0.5 ? W : T2); }
      const col = Math.round((1 - u) * 14 * sc * Math.min(1, u * 5 + 0.3));
      for (let y = 0; y < col; y++) { const hw = Math.max(1, Math.round((1 - y / Math.max(1, col)) * 3 * sc * (1 - u * 0.6))); for (let x = -hw; x <= hw; x++) c.set(cx + x, base - 1 - y, x < 0 ? W : (x > 0 ? T1 : W2)); }
      for (let j = 0; j < 16; j++) {
        const ang = (-1 + 2 * (j + 0.5) / 16) * 1.15 + (rnd() - 0.5) * 0.2, sp = (0.55 + rnd() * 0.5) * sc;
        const t = u * 1.1;
        const x = cx + Math.sin(ang) * sp * 26 * t, y = base - (Math.cos(ang) * sp * 34 * t - 26 * sc * t * t);
        if (y > base + 1) continue;
        c.rect(Math.round(x), Math.round(y), sc > 0.7 ? 2 : 1, sc > 0.7 ? 2 : 1, j % 3 === 0 ? T1 : W);
        if (u < 0.6 && sc > 0.7) c.set(Math.round(x), Math.round(y) + 2, T2);
      }
      emit(c, name + '_' + k, cx, h - 1 - base);
    }
  };
  splash('fx_splash', 8, 56, 44, 1, 71);
  splash('fx_dsplash', 6, 28, 22, 0.45, 83);
  // ripple rings spreading on the water (flat ellipses, fading)
  for (let k = 0; k < 6; k++) {
    const c = new Canvas(56, 16), u = k / 5;
    for (const [r0, col] of [[3 + u * 22, u < 0.8 ? W2 : G], [Math.max(0, u * 22 - 6), T2]]) {
      if (r0 < 2) continue;
      for (let a = 0; a < 360; a += 3) { const x = 28 + Math.cos(a * Math.PI / 180) * r0, y = 8 + Math.sin(a * Math.PI / 180) * r0 * 0.28; if (u > 0.55 && (a / 3) % 3 === 0) continue; c.set(Math.round(x), Math.round(y), col); }
    }
    emit(c, 'fx_ring_' + k, 28, 8);
  }
  const b = new Canvas(9, 15);
  b.rect(3, 1, 3, 8, '#FFC72E'); b.rect(3, 11, 3, 3, '#FFC72E'); b.rect(3, 1, 1, 8, '#FFF08A'); b.rect(3, 11, 1, 3, '#FFF08A'); b.rect(5, 3, 1, 6, '#C97E0C'); b.rect(5, 12, 1, 2, '#C97E0C');
  b.outline('#0B0C0E'); emit(b, 'fx_bang', 4.5, 0);
}

function fx() {
  [['leaf_a', ['#4A7D3E', '#30592B']], ['leaf_b', ['#C98A3A', '#8A5A26']]].forEach(([n, [a, b]]) => {
    const c = new Canvas(3, 3); c.set(1, 0, a); c.set(0, 1, a); c.set(1, 1, a); c.set(2, 1, b); c.set(1, 2, b); emit(c, n, 1.5, 1.5);
  });
  const s = new Canvas(7, 7);
  [[3, 0], [3, 1], [3, 2], [3, 4], [3, 5], [3, 6], [0, 3], [1, 3], [2, 3], [4, 3], [5, 3], [6, 3], [2, 2], [4, 2], [2, 4], [4, 4]].forEach(([x, y]) => s.set(x, y, C.yel));
  s.set(3, 3, C.white);
  emit(s, 'star', 3.5, 3.5);
  // speed line (vertical streak, fades at both ends) and a ball sparkle
  const sl = new Canvas(1, 16);
  for (let y = 0; y < 16; y++) sl.px(0, y, '#EAF2FA', 0.95 * Math.sin(Math.PI * (y + 0.5) / 16));
  emit(sl, 'fx_speed', 0.5, 8);
  const sp = new Canvas(5, 5);
  [[2, 0], [2, 1], [0, 2], [1, 2], [3, 2], [4, 2], [2, 3], [2, 4]].forEach(([x, y]) => sp.px(x, y, '#F4FFC0', 0.55));
  sp.set(2, 2, '#FFFFFF');
  emit(sp, 'fx_spark', 2.5, 2.5);
  // splinters / chips for impacts (2 px) and a dust puff already exists (fx_dust)
  const ch = new Canvas(3, 2); ch.set(0, 0, F.wood[0]); ch.set(1, 0, F.wood[1]); ch.set(1, 1, F.wood[2]); ch.set(2, 1, F.wood[3]); emit(ch, 'fx_chip', 1.5, 1);
}

// soft ground shadow (a dithered ellipse; scaled by the game)
function shadow(name, W, H) {
  const c = new Canvas(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot((x + 0.5 - W / 2) / (W / 2), (y + 0.5 - H / 2) / (H / 2));
    if (d <= 1) c.px(x, y, F.shadow, d < 0.6 ? 0.55 : ((x + y) % 2 ? 0.45 : 0.2));
  }
  emit(c, name, W / 2, H / 2);
}

// ---------------------------------------------------------------- sky
function moon(name) {
  const S = 22, c = new Canvas(S, S), r = rng(5);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2);
    if (d > S / 2 - 1) continue;
    const lit = -(x - S / 2) * 0.05 - (y - S / 2) * 0.03;
    c.set(x, y, d > S / 2 - 2.2 ? C.moonD : (lit > 0.15 ? '#F7FAFD' : C.moon));
  }
  [[8, 8, 2.2], [14, 12, 1.6], [10, 15, 1.2], [15, 6, 1.0]].forEach(([x0, y0, rr]) => {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (Math.hypot(x - x0, y - y0) <= rr) c.set(x, y, Math.hypot(x - x0 + 0.6, y - y0 + 0.6) <= rr ? C.moonD : C.moonDD);
  });
  emit(c, name, S / 2, S / 2);
}

// tileable far treeline (silhouette of fir tops), two layers: far (fogged) and near (darker)
function treeline(name, seed, W, H, col, colTop, minH, maxH) {
  const r = rng(seed);
  const c = new Canvas(W, H);
  const heights = new Array(W).fill(0);
  let x = 0;
  while (x < W + 12) {
    const w = 5 + Math.floor(r() * 7), h = minH + Math.floor(r() * (maxH - minH));
    for (let i = -w; i <= w; i++) {
      const xx = ((x + i) % W + W) % W;
      const hh = Math.round(h * (1 - Math.abs(i) / (w + 1)) + (Math.abs(i) % 2 ? -1 : 0));
      heights[xx] = Math.max(heights[xx], hh);
    }
    x += 3 + Math.floor(r() * 6);
  }
  for (let xx = 0; xx < W; xx++) {
    const base = Math.max(heights[xx], 3);
    for (let y = H - base; y < H; y++) c.set(xx, y, col);
    if (colTop && r() < 0.6) c.set(xx, H - base, colTop);
  }
  emit(c, name, 0, 0);
}

// ---------------------------------------------------------------- HUD (5x7 pixel font = the menu's title font, + digits)
const GLYPH = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  sl: ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  m: ['00000', '00000', '11010', '10101', '10101', '10101', '10101'],
  mr: ['00000', '00000', '10001', '11011', '10101', '10001', '10001'],      // Cyrillic м
  x: ['00000', '10001', '01010', '00100', '01010', '10001', '00000'],
  plus: ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  ex: ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
};
function glyphs() {
  for (const [k, rows] of Object.entries(GLYPH)) {
    const w = rows[0].length, c = new Canvas(w + 1, 8);
    rows.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] === '1') c.set(i + 1, j + 1, C.ink); });
    rows.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] === '1') c.set(i, j, C.white); });
    emit(c, 'g_' + k, 0, 0);
  }
}
function hud() {
  // tennis ball icon 7x7
  let c = new Canvas(8, 8);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
    const d = Math.hypot(x - 3, y - 3);
    if (d <= 3.4) c.set(x + 1, y + 1, C.ink);
  }
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
    const d = Math.hypot(x - 3, y - 3);
    if (d <= 3.4) c.set(x, y, (x + y < 5) ? '#E9F7A0' : '#C9E34A');
  }
  [[1, 1], [1, 2], [2, 3], [2, 4], [1, 5], [5, 1], [5, 2], [4, 3], [4, 4], [5, 5]].forEach(([x, y]) => c.set(x, y, C.white));
  emit(c, 'hud_ball', 0, 0);
  // pause pill 15x13: dark fill, ink outline, white bars
  const pill = (w, h, fill, name, draw) => {
    const p = new Canvas(w + 1, h + 1);
    const inside = (x, y) => { const k = Math.min(x, w - 1 - x, y, h - 1 - y); if (k >= 2) return true; const cx = Math.min(x, w - 1 - x), cy = Math.min(y, h - 1 - y); return cx + cy >= 2; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) p.set(x + 1, y + 1, C.ink);   // hard shadow
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) {
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      p.set(x, y, edge ? C.ink : fill);
    }
    draw(p);
    emit(p, name, 0, 0);
  };
  pill(15, 13, C.dark2, 'hud_pause', p => { p.rect(5, 3, 2, 7, C.white); p.rect(8, 3, 2, 7, C.white); p.rect(5, 3, 2, 1, C.limeL); });
  pill(25, 17, C.lime, 'btn_resume', p => { for (let j = 0; j < 9; j++) { const w = Math.min(j, 8 - j); p.rect(10, 4 + j, w + 1, 1, C.dark); } });
  pill(25, 17, C.lime, 'btn_retry', p => {
    for (let y = 0; y < 17; y++) for (let x = 0; x < 25; x++) {
      const d = Math.hypot(x - 12, y - 8), a = Math.atan2(y - 8, x - 12);
      if (d >= 3 && d <= 5 && !(a > -1.2 && a < -0.2)) p.set(x, y, C.dark);
    }
    p.rect(15, 2, 4, 1, C.dark); p.rect(16, 3, 3, 1, C.dark); p.rect(17, 4, 2, 1, C.dark); p.rect(18, 5, 1, 1, C.dark);   // arrow head
  });
  pill(25, 17, C.white, 'btn_home', p => {
    const X = 8, Y = 4;
    for (let j = 0; j < 4; j++) p.rect(X + 4 - j, Y + j, 1 + j * 2, 1, C.dark);     // roof
    p.rect(X + 1, Y + 4, 7, 5, C.dark); p.rect(X + 4, Y + 6, 2, 3, C.white);         // walls + door
  });
  // 1x1 colours for bars and overlays (scaled by the game)
  [['px_white', C.white], ['px_lime', C.lime], ['px_ink', C.ink], ['px_dark2', C.dark2], ['px_yel', C.yel]].forEach(([n, col]) => { const p = new Canvas(1, 1); p.set(0, 0, col); emit(p, n, 0, 0); });
  const dim = new Canvas(1, 1); dim.px(0, 0, C.ink, 0.2); emit(dim, 'px_dim', 0, 0);
}

// ---------------------------------------------------------------- set-pieces (hard remix, phase 2)
// rolling log (4 frames: the bark bands crawl down the front as it rolls at us; 5.6 m across, 1 m thick, jump it)
function rollLog(name, phase, W, H) {
  const r = rng(77);
  const c = new Canvas(W, H);
  const d = 28, top = H - d - 1, capW = 6;
  for (let x = capW; x < W - capW; x++) {
    for (let j = 0; j < d; j++) {
      const v = ((j + phase * 7) % d) / d;                  // 0..1 around the cylinder, scrolling with the roll
      const k = v < 0.12 ? 0 : v < 0.45 ? 1 : v < 0.8 ? 2 : 3;
      c.set(x, top + j, F.trunk[k]);
    }
  }
  const rs = rng(5);
  for (let x = capW; x < W - capW; x++) if (rs() < 0.16) { const j = Math.floor(((rs() * d) + phase * 7) % d), len = 2 + Math.floor(rs() * 3); for (let q = 0; q < len; q++) c.set(x, top + (j + q) % d, F.bark); }
  for (let x = capW; x < W - capW; x += 9) { const j = Math.floor(((x * 7) % d + phase * 7) % d); c.set(x, top + j, F.moss[1]); c.set(x + 1, top + j, F.moss[2]); }
  // the cut ends turn too: rings rotate
  [[0, 1], [W - capW, -1]].forEach(([x0, s]) => {
    for (let j = 0; j < d; j++) for (let i = 0; i < capW; i++) {
      const dx = s > 0 ? (capW - 1 - i) : i;
      const dd = Math.hypot(dx / capW, (j - d / 2 + 0.5) / (d / 2));
      if (dd > 1.05) continue;
      c.set(x0 + i, top + j, dd > 0.8 ? F.trunk[2] : (Math.floor(dd * 4 + phase * 0.5) % 2 ? F.wood[1] : F.wood[0]));
    }
  });
  c.outline(C.ink);
  emit(c, name, W / 2, 1);
}

// hanging vine: a rope of leaves with a heavy thorny bundle at the end (pivot at the top, 3 m long = 75 px)
function vine(name) {
  const W = 26, H = 78, r = rng(91), c = new Canvas(W, H), cx = 13;
  for (let y = 0; y < H - 14; y++) {
    const sw = Math.round(Math.sin(y * 0.25) * 1.2);
    c.set(cx + sw, y, '#C9B47A'); c.set(cx + sw + 1, y, '#8E7A4A'); c.set(cx + sw - 1, y, '#8E7A4A');
    if (y % 6 === 2) { c.set(cx + sw - 1, y, F.leaf[1]); c.set(cx + sw - 2, y + 1, F.leaf[0]); }
    if (y % 6 === 5) { c.set(cx + sw + 2, y, F.leaf[1]); c.set(cx + sw + 3, y + 1, F.leaf[2]); }
  }
  for (let y = H - 22; y < H - 1; y++) for (let x = 0; x < W; x++) {   // the bundle
    const dd = Math.hypot((x - cx) / 10.5, (y - (H - 12)) / 10.5);
    if (dd > 1) continue;
    const lit = (-(x - cx) * 0.5 - (y - (H - 12)) * 0.6) / 10;
    c.set(x, y, lit > 0.35 ? F.leaf[0] : lit > 0 ? F.leaf[1] : lit > -0.4 ? F.leaf[2] : F.leaf[3]);
    if (r() < 0.1) c.set(x, y, F.trunk[1]);
  }
  for (let k = 0; k < 7; k++) { const a = r() * 6.28; c.set(Math.round(cx + Math.cos(a) * 11), Math.round(H - 12 + Math.sin(a) * 11), '#D0453A'); }
  c.outline(C.ink);
  emit(c, name, cx, 0);
}

// swinging log trap: a heavy log on two ropes (a V), low over the ground (jump it)
function swinger(name) {
  const W = 52, H = 78, c = new Canvas(W, H), cx = 26, logTop = H - 14;
  for (const s of [-1, 1]) { c.line(cx, 0, cx + s * 20, logTop, '#D8C08A'); c.line(cx + 1, 0, cx + s * 20 + 1, logTop, '#A58A58'); c.line(cx - 1, 0, cx + s * 20 - 1, logTop, '#A58A58'); }
  
  for (let x = 2; x < W - 2; x++) for (let j = 0; j < 12; j++) {
    const v = j / 11, k = v < 0.15 ? 0 : v < 0.55 ? 1 : v < 0.85 ? 2 : 3;
    c.set(x, logTop + j, F.trunk[k]);
    if ((x * 5 + j * 3) % 17 === 0) c.set(x, logTop + j, F.bark);
  }
  for (let j = 0; j < 12; j++) for (let i = 0; i < 3; i++) { c.set(i, logTop + j, F.wood[i === 0 ? 0 : 1]); c.set(W - 1 - i, logTop + j, F.wood[i === 0 ? 0 : 1]); }
  for (let y = logTop + 1; y < logTop + 11; y += 3) for (let x = cx - 3; x <= cx + 3; x++) c.set(x, y, '#9aa4b0');   // iron band
  c.outline(C.ink);
  emit(c, name, cx, 0);
}

// root arch across the path in the hollow tree (slide under: bar 1.0 m up), roots hanging from it
function roots(name, seed, W, H) {
  const r = rng(seed), c = new Canvas(W, H);
  const cx = W / 2, bottom = H - 1 - 25, d = 12, top = bottom - d + 1;
  for (const side of [-1, 1]) {        // the two root legs beyond the path edge (path half width 65 px)
    const px = cx + side * 92;
    for (let y = top - 2; y < H - 1; y++) {
      const w = 7 + Math.round((y - top) * 0.08) + (y > H - 9 ? (y - (H - 9)) : 0);
      for (let x = Math.round(px - w); x <= Math.round(px + w); x++) {
        const u = (x - (px - w)) / (2 * w);
        c.set(x, y, u < 0.2 ? F.trunk[0] : u < 0.55 ? F.trunk[1] : u < 0.85 ? F.trunk[2] : F.trunk[3]);
        if (r() < 0.05) c.set(x, y, F.bark);
      }
    }
  }
  for (let x = Math.round(cx - 98); x < Math.round(cx + 98); x++) {
    const sag = Math.round(2 * Math.sin(Math.PI * x / W));
    for (let j = 0; j < d; j++) { const v = j / (d - 1); c.set(x, top + j + sag, v < 0.18 ? F.trunk[0] : v < 0.55 ? F.trunk[1] : v < 0.85 ? F.trunk[2] : F.trunk[3]); }
    if (r() < 0.2) { const j = 2 + Math.floor(r() * (d - 4)); c.set(x, top + j + sag, F.bark); c.set(x, top + j + 1 + sag, F.bark); }
  }
  const lowest = H - 1 - 21;
  for (let x = Math.round(cx - 90); x < Math.round(cx + 90); x += 3 + Math.floor(r() * 4)) {   // hanging rootlets (never below 0.85 m)
    const sag = Math.round(2 * Math.sin(Math.PI * x / W)), len = 2 + Math.floor(r() * 5);
    for (let k = 0; k < len; k++) { const y = bottom + 1 + k + sag; if (y <= lowest) { c.set(x, y, k === len - 1 ? F.trunk[0] : F.trunk[2]); } }
  }
  c.outline(C.ink);
  emitLod(c, name, W / 2, 1);
}

// the hollow giant tree: the gateway into the dark stretch (a huge trunk with an arched hollow, roots at its feet)
function hollowArch(name) {
  const W = 300, H = 176, r = rng(404), c = new Canvas(W, H), cx = W / 2;
  const openHW = 74, openH = 74;
  // the trunk: flares into roots at its feet, narrows to a rounded top; the hollow is a tall arch
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W; x++) {
    const fy = y / H;                                              // 0 top .. 1 ground
    const half = 104 + 44 * Math.pow(fy, 3) - 22 * Math.pow(1 - fy, 2) * (1 - fy) * 3;
    const top = 26;                                                // rounded shoulders
    if (y < top) { const k = 1 - (top - y) / top; if (Math.abs(x - cx) > half * (0.55 + 0.45 * Math.sqrt(Math.max(0, 1 - (1 - k) * (1 - k))))) continue; }
    if (Math.abs(x - cx) > half) continue;
    const nx = (x - cx) / openHW, ny = (H - 1 - y) / openH;
    const inside = (Math.abs(nx) <= 1 && ny <= 1 && (ny <= 0.5 || nx * nx + ((ny - 0.5) / 0.5) ** 2 <= 1));
    if (inside) continue;
    const u = (x - (cx - half)) / (2 * half);
    let k = u < 0.18 ? 0 : u < 0.5 ? 1 : u < 0.8 ? 2 : 3;
    const ridge = Math.floor((x + Math.sin(y * 0.13 + x * 0.05) * 5) / 7) % 3;      // wavy bark ridges
    if (ridge === 0) k = Math.min(3, k + 1);
    if (ridge === 2 && k > 0) k -= 1;
    c.set(x, y, F.trunk[k]);
    if (r() < 0.035) c.set(x, y, F.bark);
  }
  // a glowing rim inside the hollow (bark in shadow, lit from the path's lights) and fungi
  for (let x = 0; x < W; x++) for (let y = 0; y < H - 1; y++) {
    if (c.a(x, y) > 127 && (c.a(x, y + 1) < 128 || c.a(x + 1, y) < 128 || c.a(x - 1, y) < 128) && Math.abs(x - cx) < openHW + 3) c.set(x, y, F.trunk[0]);
  }
  for (let k = 0; k < 16; k++) {
    const a = Math.PI * (0.05 + 0.9 * r()), rr = openHW + 2 + r() * 6;
    const x = Math.round(cx + Math.cos(a) * rr * 0.97), y = Math.round(H - 1 - 36 - Math.sin(a) * (openH - 38) - 2);
    if (c.a(x, y) > 127) { c.set(x, y, '#A6E22E'); c.set(x + 1, y, '#6E9A1A'); c.set(x, y + 1, '#6E9A1A'); }
  }
  // a crown of leaves over the shoulders and moss on top
  const mask = new Uint8Array(W * H);
  for (let b = 0; b < 12; b++) {
    const bx = 24 + r() * (W - 48), by = 16 + r() * 18, rad = 14 + r() * 14;
    for (let y = 0; y < 64; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - bx, (y - by) * 1.15) <= rad && (c.a(x, y) < 128 || y < 40)) mask[y * W + x] = 1;
  }
  const crown = new Canvas(W, H);
  shadeFoliage(crown, mask, null, W, H, r);
  for (let i = 0; i < c.d.length; i += 4) if (crown.d[i + 3] > 127) { c.d[i] = crown.d[i]; c.d[i + 1] = crown.d[i + 1]; c.d[i + 2] = crown.d[i + 2]; c.d[i + 3] = 255; }
  // hanging vines at the opening's top
  for (let x = cx - openHW + 6; x < cx + openHW - 6; x += 5 + Math.floor(r() * 5)) {
    const nx = (x - cx) / openHW, ytop = Math.round(H - 1 - (openH * 0.5 + openH * 0.5 * Math.sqrt(Math.max(0, 1 - nx * nx))));
    const len = 4 + Math.floor(r() * 12);
    for (let q = 0; q < len; q++) { c.set(x, ytop + 1 + q, q === len - 1 ? F.leaf[0] : F.leaf[2]); if (q % 3 === 1) c.set(x + 1, ytop + 1 + q, F.leaf[1]); }
  }
  c.outline(C.ink);
  emit(c, name, cx, 1);
}
// the burger ambush: a bush that shakes, with glowing eyes in the dark of it (frame 1)
function ambushBush(name, eyes) {
  const W = 46, H = 40, r = rng(55), c = new Canvas(W, H), mask = new Uint8Array(W * H);
  for (let b = 0; b < 9; b++) {
    const bx = 6 + r() * (W - 12), by = H - 6 - r() * (H * 0.5), rad = 5 + r() * 9;
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - bx, (y - by) * 1.1) <= rad) mask[y * W + x] = 1;
  }
  shadeFoliage(c, mask, null, W, H, r);
  if (eyes) {
    for (const ex of [W / 2 - 6, W / 2 + 4]) {
      c.rect(Math.round(ex), 20, 3, 3, '#1b0f08');
      c.set(Math.round(ex) + 1, 21, '#FFD23A'); c.set(Math.round(ex) + 2, 21, '#FF8A1E'); c.set(Math.round(ex) + 1, 20, '#FFF2A0');
      c.line(Math.round(ex) - 1, 18, Math.round(ex) + 3, 19 + (ex < W / 2 ? 1 : 0), '#1b0f08');
    }
  }
  c.outline(F.ink);
  emit(c, name, W / 2, 1);
}

// the leaping burger: the chaser's front frames shrunk 1/3 (a 1.7 m burger); air = the open-lid lunge
function leaperArt() {
  const get = n => IMAGES.find(i => i.name === n);
  for (let i = 0; i < 4; i++) { const s = get('chaser_frun_' + i); emit(downsample(s.canvas, 3), 'leaper_run_' + i, BCX / 3, (BH - 1 - BF) / 3); }
  const a = get('chaser_open_2'); emit(downsample(a.canvas, 3), 'leaper_air', BCX / 3, (BH - 1 - BF) / 3);
}

// the warm glow at the far end of the tunnel (a dithered ellipse of amber light with a bright core)
function exitGlow(name) {
  const W = 120, H = 56, c = new Canvas(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot((x + 0.5 - W / 2) / (W / 2), (y + 0.5 - H) / H);
    if (d >= 1) continue;
    const a = d < 0.35 ? 0.55 : d < 0.65 ? ((x + y) % 2 ? 0.36 : 0.18) : ((x + y) % 2 ? 0.14 : 0.04);
    c.px(x, y, d < 0.35 ? '#FFF0B0' : '#FFC24A', a);
  }
  emit(c, name, W / 2, 2);
}

function bridgeProps() {
  exitGlow('exit_glow');
  // rail post (0.9 m) and loose planks
  let c = new Canvas(9, 30);
  for (let y = 4; y < 30; y++) for (let x = 2; x < 7; x++) c.set(x, y, x < 3 ? F.wood[0] : x < 5 ? F.wood[1] : F.wood[2]);
  c.rect(1, 2, 7, 3, F.wood[1]); c.rect(1, 2, 7, 1, F.wood[0]); c.rect(3, 12, 3, 1, F.wood[3]); c.rect(2, 20, 4, 1, F.wood[3]);
  c.outline(C.ink); emit(c, 'post_a', 4.5, 1);
  [['plank_a', 14, 4], ['plank_b', 8, 3]].forEach(([n, w, h]) => {
    const p = new Canvas(w + 2, h + 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.set(x + 1, y + 1, y === 0 ? F.wood[0] : (y < h - 1 ? F.wood[1] : F.wood[3]));
    p.set(w, 1, F.wood[3]); p.outline(C.ink); emit(p, n, (w + 2) / 2, (h + 2) / 2);
  });
  // flat colours for the chasm (scaled by the game) and the darkness overlay steps
  [['px_pit', '#05080A'], ['px_pit2', '#0B1418'], ['px_rim', '#7A5A38'], ['px_rim2', '#4E3A24'], ['px_wall', '#33261C'], ['px_wall2', '#241A13']].forEach(([n, col]) => { const p = new Canvas(1, 1); p.set(0, 0, col); emit(p, n, 0, 0); });
  [0.2, 0.34, 0.48, 0.6].forEach((a, i) => { const p = new Canvas(1, 1); p.px(0, 0, '#03060A', a); emit(p, 'px_dark_' + (i + 1), 0, 0); });
  const d = new Canvas(6, 6);
  [[2, 1], [3, 1], [1, 2], [2, 2], [3, 2], [4, 2], [2, 3], [3, 3], [4, 3], [3, 4]].forEach(([x, y]) => d.px(x, y, '#9A8A6A', 0.8));
  emit(d, 'fx_dust', 3, 0);
}

// ---------------------------------------------------------------- GFX: hi-res sprites (level2_config.lua GFX.MODE)
// The art above is drawn once at design resolution (25 px = 1 m). finalize() turns it into the sprite set of the chosen
// GFX mode: ART px per design px. A: Scale2x (crisp, edge-smoothed pixels). B: Scale2x twice, area-resampled to ART x, softly
// anti-aliased, with a moonlight rim from the upper left. UI images (px_ / g_ / hud_ / btn_) are always scaled with
// nearest. The LOD copies (_h / _q) are made from the hi-res base so the whole chain stays consistent.
function readGfx() {
  const src = fs.readFileSync(path.join(ROOT, 'main', 'level2', 'level2_config.lua'), 'utf8');
  const g = src.slice(src.indexOf('M.GFX = {'));
  const mode = /MODE\s*=\s*"([ABH])"/.exec(g)[1];
  const blk = new RegExp('\\b' + mode + '\\s*=\\s*\\{([^}]*)\\}').exec(g)[1];
  return { mode, S: +/ART\s*=\s*(\d+)/.exec(blk)[1], smooth: mode === 'H' ? false : /SMOOTH\s*=\s*true/.test(blk), linear: /FILTER\s*=\s*"linear"/.test(blk), vector: mode === 'H' };
}

function scale2x(src) {
  const w = src.w, h = src.h, out = new Canvas(w * 2, h * 2), s = src.d;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? -1 : (y * w + x) * 4;
  const eq = (a, b) => {
    const ta = a < 0 || s[a + 3] === 0, tb = b < 0 || s[b + 3] === 0;
    if (ta || tb) return ta && tb;
    return s[a] === s[b] && s[a + 1] === s[b + 1] && s[a + 2] === s[b + 2] && s[a + 3] === s[b + 3];
  };
  const put = (x, y, o) => { const i = (y * out.w + x) * 4; if (o < 0) return; out.d[i] = s[o]; out.d[i + 1] = s[o + 1]; out.d[i + 2] = s[o + 2]; out.d[i + 3] = s[o + 3]; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const P = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
    let p1 = P, p2 = P, p3 = P, p4 = P;
    if (eq(C, A) && !eq(C, D) && !eq(A, B)) p1 = A;
    if (eq(A, B) && !eq(A, C) && !eq(B, D)) p2 = B;
    if (eq(D, C) && !eq(D, B) && !eq(C, A)) p3 = C;
    if (eq(B, D) && !eq(B, A) && !eq(D, C)) p4 = D;
    put(2 * x, 2 * y, p1); put(2 * x + 1, 2 * y, p2); put(2 * x, 2 * y + 1, p3); put(2 * x + 1, 2 * y + 1, p4);
  }
  return out;
}
function nearestUp(src, k) {
  const out = new Canvas(src.w * k, src.h * k);
  for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) { const o = (Math.floor(y / k) * src.w + Math.floor(x / k)) * 4, i = (y * out.w + x) * 4; out.d[i] = src.d[o]; out.d[i + 1] = src.d[o + 1]; out.d[i + 2] = src.d[o + 2]; out.d[i + 3] = src.d[o + 3]; }
  return out;
}
// float premultiplied RGBA buffers {w, h, d: Float32Array}
function toF(c) { const d = new Float32Array(c.w * c.h * 4); for (let i = 0; i < c.w * c.h; i++) { const a = c.d[i * 4 + 3] / 255; d[i * 4] = c.d[i * 4] / 255 * a; d[i * 4 + 1] = c.d[i * 4 + 1] / 255 * a; d[i * 4 + 2] = c.d[i * 4 + 2] / 255 * a; d[i * 4 + 3] = a; } return { w: c.w, h: c.h, d }; }
function fromF(f) {
  const c = new Canvas(f.w, f.h);
  for (let i = 0; i < f.w * f.h; i++) {
    const a = Math.max(0, Math.min(1, f.d[i * 4 + 3]));
    c.d[i * 4 + 3] = Math.round(a * 255);
    if (a > 0.002) for (let k = 0; k < 3; k++) c.d[i * 4 + k] = Math.max(0, Math.min(255, Math.round(f.d[i * 4 + k] / a * 255)));
  }
  return c;
}
function resizeArea(f, nw, nh) {
  const out = { w: nw, h: nh, d: new Float32Array(nw * nh * 4) }, sx = f.w / nw, sy = f.h / nh;
  for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
    const x0 = x * sx, x1 = (x + 1) * sx, y0 = y * sy, y1 = (y + 1) * sy;
    let tw = 0; const acc = [0, 0, 0, 0];
    for (let j = Math.floor(y0); j < Math.min(f.h, Math.ceil(y1)); j++) {
      const wy = Math.min(y1, j + 1) - Math.max(y0, j);
      for (let i = Math.floor(x0); i < Math.min(f.w, Math.ceil(x1)); i++) {
        const wt = wy * (Math.min(x1, i + 1) - Math.max(x0, i)), o = (j * f.w + i) * 4;
        for (let k = 0; k < 4; k++) acc[k] += f.d[o + k] * wt; tw += wt;
      }
    }
    for (let k = 0; k < 4; k++) out.d[(y * nw + x) * 4 + k] = tw ? acc[k] / tw : 0;
  }
  return out;
}
function blurF(f, sigma, chans = [0, 1, 2, 3]) {
  const r = Math.max(1, Math.ceil(sigma * 3)), ker = []; let sum = 0;
  for (let i = -r; i <= r; i++) { const v = Math.exp(-i * i / (2 * sigma * sigma)); ker.push(v); sum += v; }
  for (let i = 0; i < ker.length; i++) ker[i] /= sum;
  const tmp = new Float32Array(f.d.length), out = { w: f.w, h: f.h, d: new Float32Array(f.d.length) };
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) for (const k of chans) {
    let a = 0; for (let i = -r; i <= r; i++) { const xx = x + i; if (xx >= 0 && xx < f.w) a += f.d[(y * f.w + xx) * 4 + k] * ker[i + r]; }
    tmp[(y * f.w + x) * 4 + k] = a;
  }
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) for (const k of chans) {
    let a = 0; for (let i = -r; i <= r; i++) { const yy = y + i; if (yy >= 0 && yy < f.h) a += tmp[(yy * f.w + x) * 4 + k] * ker[i + r]; }
    out.d[(y * f.w + x) * 4 + k] = a;
  }
  return out;
}
const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// the smooth illustrated look: Scale2x x2, area resample to S, soft anti-aliased edge, gentle colour blend, rim light
function smoothUp(src, S, lit) {
  const big = scale2x(scale2x(src));
  const f = resizeArea(toF(big), src.w * S, src.h * S);
  const cb = blurF(f, 0.45 * S);                                  // colour: the posterised bands melt into soft gradients
  const ab = blurF(f, 0.3 * S, [3]);
  const hf = lit ? blurF(f, 0.9 * S, [3]) : null;                 // height field for the rim light
  const out = { w: f.w, h: f.h, d: new Float32Array(f.d.length) };
  const W = f.w, Hh = f.h;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, a0 = ab.d[i + 3];
    const a = smoothstep(0.22, 0.78, a0);
    if (a <= 0) continue;
    const ba = Math.max(cb.d[i + 3], 1e-4);
    let r = cb.d[i] / ba, g = cb.d[i + 1] / ba, b = cb.d[i + 2] / ba;
    if (hf) {
      const hx = (hf.d[(y * W + Math.min(W - 1, x + 1)) * 4 + 3] - hf.d[(y * W + Math.max(0, x - 1)) * 4 + 3]) * 0.5;
      const hy = (hf.d[(Math.min(Hh - 1, y + 1) * W + x) * 4 + 3] - hf.d[(Math.max(0, y - 1) * W + x) * 4 + 3]) * 0.5;
      const l = (hx * 0.62 + hy * 0.78) * (2.2 / S) * 4;          // + = the edge faces the moon (upper left)
      const rim = Math.max(0, Math.min(1, l)), shade = Math.max(0, Math.min(1, -l));
      r = r * (1 - 0.30 * shade) + 0.58 * 0.34 * rim; g = g * (1 - 0.30 * shade) + 0.76 * 0.34 * rim; b = b * (1 - 0.26 * shade) + 0.95 * 0.34 * rim;
    }
    out.d[i] = Math.min(1, r) * a; out.d[i + 1] = Math.min(1, g) * a; out.d[i + 2] = Math.min(1, b) * a; out.d[i + 3] = a;
  }
  return fromF(out);
}
function softUp(src, S) { return fromF(blurF(toF(nearestUp(src, S)), 0.5 * S)); }
// pad / crop to exactly w x h (anchored top-left) so the PNG is always ART x its design size
function fitTo(c, w, h) { if (c.w === w && c.h === h) return c; const o = new Canvas(w, h); for (let y = 0; y < Math.min(h, c.h); y++) for (let x = 0; x < Math.min(w, c.w); x++) { const a = (y * c.w + x) * 4, b = (y * w + x) * 4; for (let k = 0; k < 4; k++) o.d[b + k] = c.d[a + k]; } return o; }

const CRISP = /^(px_|g_|hud_|btn_)/, SOFT = /^(glow_pool|exit_glow|shadow|moon|fx_|firefly|star|leaf_|ball)/;
const BACK_H = 64;     // design rows kept of the burger's back-view frames\n// mode H: the redrawn vector sprites (tools/l2art) replace / extend the old pixel art
function addVector(G) {
  const vecs = require('./l2art/index').all(G.S);
  for (const v of vecs) {
    let e = IMAGES.find(i => i.name === v.name);
    if (!e) { e = { name: v.name, w: v.w, h: v.h, ax: v.ax, ay: v.ay, canvas: new Canvas(v.w, v.h) }; IMAGES.push(e); }
    e.w = v.w; e.h = v.h; e.ax = v.ax; e.ay = v.ay;
    let c = new Canvas(v.canvasW, v.canvasH); c.d.set(v.d);
    if (/^chaser_(run|lunge)_/.test(v.name)) {      // back view: only the top of the bun ever shows, keep the top BACK_H rows
      const bh = BACK_H * G.S, k = new Canvas(v.canvasW, bh); k.d.set(c.d.subarray(0, v.canvasW * bh * 4)); c = k; e.h = BACK_H;
    }
    e.vec = c;
    if (v.lod) for (const [suf, k] of [['_h', 2], ['_q', 4]]) {
      let l = IMAGES.find(i => i.name === v.name + suf);
      if (!l) { l = { name: v.name + suf, canvas: new Canvas(1, 1) }; IMAGES.push(l); }
      l.w = Math.ceil(v.w / k); l.h = Math.ceil(v.h / k); l.ax = v.ax / k; l.ay = v.ay / k;
    }
  }
  // images that exist in both lists keep the old LOD entries; entries with a vector base are rebuilt in finalize
  CHASER_TOP = BACK_H - require('./l2art/index').CHASER.TOP_ROW;
  console.log('vector sprites:', vecs.length);
}

function finalize(G) {
  const hi = new Map();
  const base = n => n.replace(/_(h|q)$/, '');
  if (G.vector) addVector(G);
  for (const i of IMAGES) {
    if (i.vec) { hi.set(i.name, i.vec); continue; }
    if (/_(h|q)$/.test(i.name) && IMAGES.some(j => j.name === base(i.name))) continue;
    let c;
    if (CRISP.test(i.name)) c = nearestUp(i.canvas, G.S);
    else if (G.smooth) c = SOFT.test(i.name) ? softUp(i.canvas, G.S) : smoothUp(i.canvas, G.S, !/^treeline|^hollow_arch$/.test(i.name));
    else c = scale2x(i.canvas);                                  // A: ART is 2
    hi.set(i.name, fitTo(c, i.w * G.S, i.h * G.S));
  }
  for (const i of IMAGES) {                                      // LODs from the hi-res base: 1/2 and 1/4 of the design size
    const m = /_(h|q)$/.exec(i.name); if (!m || !hi.has(base(i.name))) continue;
    const k = m[1] === 'h' ? 2 : 4, b = hi.get(base(i.name));
    const small = G.smooth ? fromF(resizeArea(toF(b), Math.max(1, Math.round(b.w / k)), Math.max(1, Math.round(b.h / k)))) : downsample(b, k);
    hi.set(i.name, fitTo(small, i.w * G.S, i.h * G.S));
  }
  for (const i of IMAGES) { const c = hi.get(i.name); c.save(i.name); i.hi = c; }
  // sprite filter of the material follows the mode (nearest for A, linear for B)
  const mp = path.join(ROOT, 'main', 'level2', 'l2_sprite.material');
  let m = fs.readFileSync(mp, 'utf8');
  m = m.replace(/FILTER_MODE_MIN_\w+/, G.linear ? 'FILTER_MODE_MIN_LINEAR' : 'FILTER_MODE_MIN_NEAREST').replace(/FILTER_MODE_MAG_\w+/, G.linear ? 'FILTER_MODE_MAG_LINEAR' : 'FILTER_MODE_MAG_NEAREST');
  fs.writeFileSync(mp, m);
  let px = 0; for (const i of IMAGES) px += i.hi.w * i.hi.h;
  console.log('gfx mode ' + G.mode + ': art x' + G.S + ', ' + (G.linear ? 'linear' : 'nearest') + ', sprite pixels ' + px + ' (~' + (px * 4 / 1048576).toFixed(1) + ' MB raw)');
}

// ---------------------------------------------------------------- outputs
function writeAtlas() {
  let s = IMAGES.map(i => 'images {\n  image: "/assets/level2/' + i.name + '.png"\n}\n').join('');
  s += 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n';
  fs.writeFileSync(path.join(ROOT, 'main', 'level2', 'level2.atlas'), s);
}

function writeArtLua() {
  let s = '-- l2_art.lua: GENERATED by tools/render_level2.js - do not edit by hand.\n';
  s += '-- Every image of main/level2/level2.atlas: size in px and its ground contact point (ax from the left, ay from the bottom).\n';
  s += '-- Art scale: 25 px = 1 m at the hero\'s depth. Images with a _h / _q copy are drawn at 1/2 and 1/4 size for far LODs.\n';
  s += 'local M = {}\n\nM.PX_PER_M = 25\n-- GFX mode and art scale: PNG size = w * SCALE (level2_config.lua GFX.MODE must match)\nM.GFX, M.SCALE = "' + GFXC.mode + '", ' + GFXC.S + '\n\nM.img = {\n';
  for (const i of IMAGES) s += '    ' + i.name + ' = { w = ' + i.w + ', h = ' + i.h + ', ax = ' + (+i.ax.toFixed(2)) + ', ay = ' + (+i.ay.toFixed(2)) + ' },\n';
  s += '}\n\n';
  const H = GFXC.vector;
  s += '-- back-view hero frames per skin' + (H ? ' (all three skins are drawn: tools/l2art/hero.js)' : ' (TODO(art): Bob No7 and Stacey have no back view yet, they use Tom\'s)') + '\n';
  s += H ? 'M.hero = {\n    tom = "tom",\n    bob7 = "bob7",\n    stacey = "stacey",\n}\n' : 'M.hero = {\n    tom = "tom",\n    bob7 = "tom",     -- TODO(art)\n    stacey = "tom",   -- TODO(art)\n}\n';
  s += 'M.RUN_FRAMES, M.JUMP_FRAMES, M.SLIDE_FRAMES, M.STUMBLE_FRAMES = ' + (H ? 10 : 8) + ', 3, 2, 2\n\n';
  s += '-- the falls (stream / bridge gap): frames per animation. Hero frames are <skin>_<name>_<i>: fall (topple), sink, dazed, climb, shake, ohno, drop (tumble), frontw (front view in the water)\n';
  s += 'M.FALL = { runw = 10, fall = 6, sink = 3, dazed = 2, climb = 2, shake = 4, ohno = 2, drop = 8, frontw = 2, splash = 8, dsplash = 6, ring = 6 }\n\n';
  s += '-- the chaser (one big burger, drawn 1:1 for the screen): top = px from the canvas bottom to the top of its bun\n';
  s += 'M.CHASER = { run = 8, lunge = 2, frun = 4, open = 3, chomp = 2, chew = 3, look = 2, shrug = 2, w = ' + BW + ', h = ' + BH + ', feet = ' + (BH - 1 - BF) + ', top = ' + CHASER_TOP + ' }\n\n';
  s += H ? 'M.trees = { "pine_a", "pine_b", "pine_c", "fir_d", "pine_a", "pine_b", "fir_d", "oak_a", "oak_b", "birch_a", "dead_a" }\n'
         : 'M.trees = { "pine_a", "pine_b", "pine_c", "oak_a" }\n';
  s += '-- beside the path (rocks and stumps are decoration only: nothing stands on the path but logs and branches)\n';
  s += H ? 'M.plants = { "bush_a", "bush_b", "fern_a", "fern_b", "tuft_a", "tuft_b", "tuft_a", "tuft_b", "fern_a", "mushroom_a", "mushroom_b", "leaves_a", "stones_a", "rock_a", "rock_b", "stump_a", "bush_a", "fern_b" }\n\nreturn M\n'
         : 'M.plants = { "bush_a", "bush_b", "bush_a", "fern_a", "fern_b", "fern_a", "fern_b", "rock_a", "rock_b", "stump_a" }\n\nreturn M\n';
  fs.writeFileSync(path.join(ROOT, 'main', 'level2', 'l2_art.lua'), s);
}

function preview() {
  const S = 3, pad = 4, maxW = 900;
  const list = IMAGES.filter(i => !/_h$|_q$/.test(i.name) || /pine_a|rock_a|log_a/.test(i.name));
  let x = pad, y = pad, rowH = 0; const pos = [];
  for (const i of list) {
    const w = i.w * S, h = i.h * S;
    if (x + w + pad > maxW) { x = pad; y += rowH + pad; rowH = 0; }
    pos.push([i, x, y]); x += w + pad; rowH = Math.max(rowH, h);
  }
  const W = maxW, H = y + rowH + pad, sheet = new Canvas(W, H);
  sheet.rect(0, 0, W, H, '#2B3A52');
  for (const [i, ox, oy] of pos) {
    sheet.rect(ox, oy, i.w * S, i.h * S, '#1C2433');
    for (let yy = 0; yy < i.h; yy++) for (let xx = 0; xx < i.w; xx++) {
      const o = (yy * i.w + xx) * 4, d = i.canvas.d;
      if (d[o + 3]) sheet.rect(ox + xx * S, oy + yy * S, S, S, [d[o], d[o + 1], d[o + 2]], d[o + 3] / 255);
    }
  }
  fs.writeFileSync(path.join(__dirname, 'preview_level2.png'), encodePng(W, H, sheet.d));
  // the hero frames at 6x on the path colour
  const hero = IMAGES.filter(i => /^tom_/.test(i.name)), Z = 6, cols = 8;
  const hw = hero[0].w * Z + 4, hh = hero[0].h * Z + 4, hs = new Canvas(cols * hw, Math.ceil(hero.length / cols) * hh);
  hs.rect(0, 0, hs.w, hs.h, '#4E3D2C');
  hero.forEach((i, k) => {
    const ox = (k % cols) * hw, oy = Math.floor(k / cols) * hh, d = i.canvas.d;
    for (let yy = 0; yy < i.h; yy++) for (let xx = 0; xx < i.w; xx++) { const o = (yy * i.w + xx) * 4; if (d[o + 3]) hs.rect(ox + xx * Z, oy + yy * Z, Z, Z, [d[o], d[o + 1], d[o + 2]], d[o + 3] / 255); }
  });
  fs.writeFileSync(path.join(__dirname, 'preview_level2_hero.png'), encodePng(hs.w, hs.h, hs.d));
}

let GFXC;
function main() {
  GFXC = readGfx();
  for (const f of fs.readdirSync(OUT)) if (/\.png$/.test(f)) fs.unlinkSync(path.join(OUT, f));
  heroSet('tom', TOM);
  pine('pine_a', 11, 64, 168);
  pine('pine_b', 23, 56, 148);
  pine('pine_c', 37, 74, 196);
  blobTree('oak_a', 41, 84, 150, 0.62, 9);
  bush('bush_a', 5, 34, 22);
  bush('bush_b', 9, 26, 16);
  fern('fern_a', 3, 18, 12);
  fern('fern_b', 8, 14, 10);
  rock('rock_a', 3, 32, 25);
  rock('rock_b', 19, 30, 23);
  stump('stump_a', 7, 28, 24);
  log('log_a', 13, 154, 22);
  branch('branch_a', 17, 228, 56);
  thicket('thicket_a', 29, 72, 50);
  firefly();
  ball();
  chaser();
  leaperArt();
  for (let i = 0; i < 4; i++) rollLog('roll_' + i, i, 140, 34);
  vine('vine_a');
  swinger('swinger_a');
  roots('roots_a', 61, 228, 56);
  hollowArch('hollow_arch');
  ambushBush('ambush_bush_0', false);
  ambushBush('ambush_bush_1', true);
  bridgeProps();
  fx();
  fallFx();
  shadow('shadow', 24, 6);
  moon('moon');
  treeline('treeline_far', 31, 256, 30, '#1A2A30', '#24383C', 8, 24);
  treeline('treeline_near', 47, 256, 40, '#101C17', '#1A2E24', 12, 34);
  glyphs();
  hud();
  finalize(GFXC);
  writeAtlas();
  writeArtLua();
  preview();
  chaserSheet();
  console.log('level2 images:', IMAGES.length);
}
main();
