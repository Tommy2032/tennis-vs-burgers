// render_menu_pixel.js вЂ” pixel art for the main menu (run from the project root: node tools/render_menu_pixel.js)
// Pure Node (fs + zlib), no dependencies: every sprite is drawn pixel by pixel at its real low resolution and the
// GUI scales it up with a nearest-neighbour material (main/menu/menu_pixel.material).
// Writes assets/menu_pixel/*.png, main/menu/menu_pixel.atlas, main/menu/menu_chase.atlas and the preview
// tools/preview_menu_pixel.png.
//
// Palette (brand 7om32): lime #A6E22E, white, yellow-orange #FFB02E, dark #1C1F24 / #2A2F36 (+ the burger's natural colours).
// The title uses a hand-made 5x7 pixel font defined below (no font file, no licence to carry).
const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'menu_pixel');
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
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const c = typeof col === 'string' ? hex(col) : col, i = (y * this.w + x) * 4, d = this.d;
    const da = d[i + 3] / 255, oa = a + da * (1 - a);
    if (oa <= 0) return;
    for (let k = 0; k < 3; k++) d[i + k] = Math.round((c[k] * a + d[i + k] * da * (1 - a)) / oa);
    d[i + 3] = Math.round(oa * 255);
  }
  get(x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; return this.d[(y * this.w + x) * 4 + 3]; }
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
  // draws a string map: '.' transparent, other chars looked up in pal
  map(rows, pal, x, y, flip) {
    rows.forEach((row, j) => {
      if (row.length !== rows[0].length) throw new Error('ragged sprite row ' + j + ': ' + row);
      for (let i = 0; i < row.length; i++) {
        const ch = row[flip ? row.length - 1 - i : i];
        if (ch !== '.' && pal[ch]) this.px(x + i, y + j, pal[ch]);
      }
    });
  }
  save(name) { fs.writeFileSync(path.join(OUT, name), encodePng(this.w, this.h, this.d)); }
}

const C = {
  ink: '#0B0C0E', dark: '#1C1F24', dark2: '#2A2F36', dark3: '#3A414A',
  lime: '#A6E22E', limeD: '#6E9A1A', limeL: '#D6F58A',
  yel: '#FFB02E', yelD: '#C97E0C', yelL: '#FFD98A',
  white: '#FFFFFF',
};

// ---------------------------------------------------------------- 5x7 title font
const GLYPH = {
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  N: ['10001', '11001', '10101', '10101', '10101', '10011', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  // Cyrillic (shop header): С К Н look like C K H; И and Ы are their own shapes (Ы is 7 wide)
  'С': null, 'К': null, 'Н': null,
  'И': ['10001', '10011', '10011', '10101', '11001', '11001', '10001'],
  'Ы': ['1000001', '1000001', '1000001', '1111001', '1000101', '1000101', '1111001'],
  // "VS" between the two title words: a small 3x4 face on the same pixel grid (4 of 7 rows = 57% of the word height)
  v: ['11011', '11011', '01110', '00100'],
  s: ['01111', '10000', '00001', '11110'],
  '-': ['0000', '1111', '1111', '0000'],     // dash beside VS
  '_': ['0', '0', '0', '0'],                 // 1 px spacer
};
GLYPH['С'] = GLYPH.C; GLYPH['К'] = GLYPH.K; GLYPH['Н'] = GLYPH.H;
// Logotype: fill with a light top row and a dark bottom row, 1 px white outline, hard dark shadow (+1,+1)
// styleAt(charIndex) may override the colours of single letters ({ fill, fillD, fillL, outline }): "VS" is white with a
// light-grey outline (a white outline would swallow a white fill).
function title(text, fill, fillD, fillL, gap, name, styleAt) {
  const adv = ch => (ch === ' ' ? 3 : GLYPH[ch][0].length);
  let tw = 0, gh = 0; for (const ch of text) { tw += adv(ch) + gap; if (GLYPH[ch]) gh = Math.max(gh, GLYPH[ch].length); } tw -= gap;
  const M = 2, W = tw + M * 2 + 1, H = gh + M * 2 + 1;
  const mask = new Uint8Array(W * H);
  const fillPx = [];
  let x = M, idx = 0;
  const owner = new Int16Array(W * H).fill(-1);
  for (const ch of text) {
    const g = GLYPH[ch];
    if (g) g.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') { mask[(M + j) * W + x + i] = 1; owner[(M + j) * W + x + i] = idx; fillPx.push([x + i, M + j, j, idx, g.length]); } });
    x += adv(ch) + gap;
    idx++;
  }
  const sty = i => Object.assign({ fill, fillD, fillL, outline: C.white }, styleAt ? styleAt(i) : null);
  const c = new Canvas(W, H);
  const at = (xx, yy) => (xx < 0 || yy < 0 || xx >= W || yy >= H) ? 0 : mask[yy * W + xx];
  const outl = new Uint8Array(W * H);
  for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
    if (at(xx, yy)) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (at(xx + dx, yy + dy)) outl[yy * W + xx] = 1;
  }
  // shadow = shifted (fill + outline)
  for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (mask[yy * W + xx] || outl[yy * W + xx]) c.px(xx + 1, yy + 1, C.ink, 0.9);
  // an outline pixel takes the style of the nearest letter pixel (8-neighbourhood)
  for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (outl[yy * W + xx]) {
    let who = -1;
    for (let dy = -1; dy <= 1 && who < 0; dy++) for (let dx = -1; dx <= 1; dx++) { const o = (xx + dx < 0 || yy + dy < 0 || xx + dx >= W || yy + dy >= H) ? -1 : owner[(yy + dy) * W + xx + dx]; if (o >= 0) { who = o; break; } }
    c.px(xx, yy, sty(who).outline);
  }
  for (const [fx, fy, j, ci, h] of fillPx) { const s = sty(ci); c.px(fx, fy, j === 0 ? s.fillL : (j >= h - 2 ? s.fillD : s.fill)); }
  c.save(name);
  return { w: W, h: H };
}

// ---------------------------------------------------------------- UI pill (9-slice, drawn at screen resolution)
function pill() {
  const S = 40, ins = [8, 4, 0, 0];
  const c = new Canvas(S, S);
  for (let y = 0; y < S; y++) {
    const k = y < 16 ? ins[Math.floor(y / 4)] : (y >= S - 16 ? ins[Math.floor((S - 1 - y) / 4)] : 0);
    for (let x = k; x < S - k; x++) c.px(x, y, '#FFFFFF');
  }
  c.save('pill.png');
}

// ---------------------------------------------------------------- 7om32 logo (recreated from the description)
function brand() {
  if (fs.existsSync(path.join(OUT, 'brand_logo_original.png'))) return; // the real logo (pre-scaled to 144x144) is in place
  const S = 28, c = new Canvas(S, S), cx = 13.5, cy = 13.5;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d <= 13.6) c.px(x, y, d > 12.4 ? C.dark3 : C.dark);
  }
  const blk = (col, row, color) => { c.rect(5 + 3 * col, 8 + 3 * row, 2, 2, color); c.px(5 + 3 * col, 8 + 3 * row, C.limeL); };
  [0, 1, 2, 3].forEach(i => blk(i, 0, C.lime));
  blk(3, 1, C.lime); blk(3, 2, C.lime); blk(2, 3, C.lime); blk(2, 4, C.lime);
  // pencil tip: wood, then graphite
  c.rect(11, 23, 2, 1, '#E8C38A'); c.px(11, 24, '#E8C38A'); c.px(11, 25, C.white);
  const D3 = ['111', '001', '011', '001', '111'], D2 = ['111', '001', '111', '100', '111'];
  [[16, D3], [20, D2]].forEach(([x0, g]) => g.forEach((row, j) => { for (let i = 0; i < 3; i++) if (row[i] === '1') c.px(x0 + i, 5 + j, C.white); }));
  c.save('brand_logo.png');
}

// ---------------------------------------------------------------- background (72x128 -> x10 = 720x1280)
function background() {
  const W = 72, H = 128, c = new Canvas(W, H);
  const top = hex('#0F1216'), mid = hex('#1A1E24');
  for (let y = 0; y < H; y++) {
    const t = Math.min(1, y / 88), col = top.map((v, k) => Math.round(v + (mid[k] - v) * t));
    for (let x = 0; x < W; x++) c.px(x, y, col);
  }
  const hor = 88;
  c.rect(0, hor - 4, W, 4, C.lime, 0.05);
  c.rect(0, hor, W, 1, C.lime, 0.2);
  [90, 92, 95, 99, 104, 110, 117, 125].forEach(y => c.rect(0, y, W, 1, C.lime, 0.07));
  for (let xi = -60; xi <= 130; xi += 15) c.line(36, hor, 36 + (xi - 36) * 2.4, H - 1, C.lime, 0.055);
  c.save('bg_art.png');

  // seamless-by-construction star tile (no star crosses an edge)
  const s = new Canvas(W, H);
  let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const cols = [C.white, C.white, C.lime, C.yel];
  for (let i = 0; i < 30; i++) {
    const x = 2 + Math.floor(rnd() * (W - 4)), y = 2 + Math.floor(rnd() * (H - 4)), col = cols[Math.floor(rnd() * cols.length)];
    if (i % 9 === 0) { s.px(x, y, col, 0.3); s.px(x - 1, y, col, 0.12); s.px(x + 1, y, col, 0.12); s.px(x, y - 1, col, 0.12); s.px(x, y + 1, col, 0.12); }
    else s.px(x, y, col, 0.14 + rnd() * 0.2);
  }
  s.save('bg_stars.png');
}

// ---------------------------------------------------------------- chase animation (96x54, 10 fps, 56 frames, loops seamlessly)
const FW = 96, FH = 54, FRAMES = 56, FEET = 45;
const HERO = [
  '...OOOOOO...',
  '..OYYYYYYO..',
  '.OSSSSSSSSO.',
  '.OSSSSSSKSO.',
  '.OSSSSSSSSO.',
  '..OOSSSSOO..',
  '.OWWWWWWWWO.',
  'OWWWWWWWWWWO',
  'OWwWWWWWWwWO',
  'OWWWWWWWWWWO',
  '.OGGGGGGGGO.',
  '..OGGGGGGO..',
];
const HPAL = { O: C.ink, S: '#F2C49B', W: C.white, w: '#C9D1D9', G: C.lime, Y: C.yel, K: C.ink };
const BURGER = [
  '....OOOOOOOO....',
  '..OOBBBBBBBBOO..',
  '.OBBBsBBBBsBBBO.',
  'OBBKKBBBBBBKKBBO',
  'OBWWWBBBBBBWWWBO',
  'OBWKWBBBBBBWKWBO',
  'OLLLLLLLLLLLLLLO',
  'OCCKWKWKWKWKWCCO',
  'ODDDDDDDDDDDDDDO',
  'ODDDDDDDDDDDDDDO',
  'OBBBBBBBBBBBBBBO',
  '.OOBBBBBBBBBBOO.',
  '...OOOOOOOOOO...',
];
const BPAL = { O: C.ink, B: '#E8A23C', s: '#FFF1C9', K: C.ink, W: C.white, L: '#7BC043', C: '#FFD23F', D: '#6B3A1E' };

const SKY = ['#13161A', '#161A1F', '#1A1D23', '#1C2026'];
const SKYLINE = [5, 5, 8, 8, 8, 6, 6, 10, 10, 10, 10, 7, 7, 7, 4, 4, 9, 9, 9, 6, 6, 6, 8, 8, 5, 5, 5, 5]; // period 28
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

function ring(c, cx, cy, r0, r1, col, a = 1) {
  for (let y = Math.floor(cy - r1); y <= Math.ceil(cy + r1); y++) for (let x = Math.floor(cx - r1); x <= Math.ceil(cx + r1); x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d >= r0 && d <= r1) c.px(x, y, col, a);
  }
}

function background96(c, t) {
  for (let y = 0; y < 36; y++) c.rect(0, y, FW, 1, SKY[Math.min(3, Math.floor(y / 9))]);
  const stars = [[6, 4], [18, 9], [31, 3], [47, 7], [60, 2], [73, 10], [88, 5], [12, 16], [54, 15], [82, 18], [26, 21], [67, 22]];
  stars.forEach(([x, y], i) => c.px(x, y, i % 3 ? C.white : C.lime, 0.3 + 0.2 * ((i + Math.floor(t / 7)) % 3)));
  const sh = Math.floor(t / 2);                       // skyline drifts 1 px / 2 frames: 28 px per loop = its period
  for (let x = 0; x < FW; x++) { const hgt = SKYLINE[(x + sh) % 28]; c.rect(x, 36 - hgt - 2, 1, hgt + 2, '#232930'); }
  for (let x = 0; x < FW; x += 4) if (SKYLINE[(x + sh) % 28] > 7) c.px(x, 36 - 6, C.yel, 0.35);
  c.rect(0, 36, FW, 18, '#2B3038');
  c.rect(0, 36, FW, 1, C.dark3);
  c.rect(0, 37, FW, 1, '#20242A');
  c.rect(0, 52, FW, 2, '#23272D');
  const off = (t * 3) % 24;                           // 56 * 3 = 168 = 7 dash periods
  for (let x = -24; x < FW + 24; x += 24) c.rect(x - off, 46, 12, 2, C.limeD);
}

function drawHero(c, x, feet, o) {
  const crouch = o.crouch ? 3 : 0;
  const legLen = o.crouch ? 2 : 5;
  const bob = (!o.crouch && o.f % 2 === 1) ? 1 : 0;
  const top = feet - legLen - 12 - bob + crouch * 0;
  const bodyTop = o.crouch ? feet - legLen - 12 : top;
  c.map(HERO, HPAL, x, bodyTop);
  // legs: [dx, lift] for A and B per run frame
  const P = [[[3, 0], [-3, 1]], [[1, 0], [-1, 2]], [[-3, 1], [3, 0]], [[-1, 2], [1, 0]]];
  const pose = o.crouch ? [[[1, 0], [-1, 0]]][0] : P[o.f % 4];
  const bodyBottom = bodyTop + 12;
  pose.forEach(([dx, lift], i) => {
    const lx = x + 5 + dx, ly = bodyBottom;
    const len = feet - bodyBottom - lift;
    c.rect(lx, ly, 2, Math.max(1, len - 2), '#F2C49B');
    c.px(lx - 1, ly, C.ink);
    const fy = feet - lift - 2;
    c.rect(lx - 1, fy, 5, 1, C.white);
    c.rect(lx - 1, fy + 1, 5, 1, C.ink);
  });
  // racket
  const rb = o.crouch ? 0 : (o.f % 2 ? -1 : 0);
  if (o.crouch) {
    c.rect(x + 12, bodyTop + 7, 3, 2, '#F2C49B');
    c.line(x + 9, feet - 1, x + 15, feet - 2, '#C9D1D9');
    ring(c, x + 18, feet - 3, 2.2, 3.6, C.yel); c.px(x + 18, feet - 3, C.white, 0.5);
  } else {
    c.rect(x + 11, bodyTop + 6 + rb, 3, 2, '#F2C49B');
    c.line(x + 13, bodyTop + 6 + rb, x + 15, bodyTop + 3 + rb, '#C9D1D9');
    ring(c, x + 17.5, bodyTop + 1.5 + rb, 2.4, 3.9, C.yel);
    c.px(x + 17, bodyTop + 1 + rb, C.white, 0.6); c.px(x + 18, bodyTop + 2 + rb, C.white, 0.6);
    c.rect(x - 1, bodyTop + 8, 2, 2, '#F2C49B');
  }
}

function drawBurger(c, x, feet, f, o = {}) {
  const hop = o.happy ? (f % 2) : 0;
  const top = feet - 3 - 13 - hop;
  c.map(BURGER, BPAL, x, top);
  if (o.happy) {                                      // eyes become happy arcs
    c.rect(x + 2, top + 4, 4, 2, '#E8A23C'); c.rect(x + 10, top + 4, 4, 2, '#E8A23C');
    c.line(x + 2, top + 5, x + 3, top + 4, C.ink); c.line(x + 3, top + 4, x + 5, top + 5, C.ink);
    c.line(x + 10, top + 5, x + 11, top + 4, C.ink); c.line(x + 11, top + 4, x + 13, top + 5, C.ink);
  }
  const s = f % 2;
  c.rect(x + 4, top + 13 - s * 0, 2, 3 - s, '#6B3A1E'); c.rect(x + 10, top + 13, 2, 2 + s, '#6B3A1E');
  c.rect(x + 3, feet - 1 - hop * 0, 4, 1, C.ink); c.rect(x + 9, feet - 1, 4, 1, C.ink);
}

function drawNet(c, hand, head, bagT) {
  c.line(hand[0], hand[1], head[0], head[1], '#C48A4B');
  c.line(hand[0] + 1, hand[1], head[0] + 1, head[1], '#8F6030', 0.7);
  const R = 6.6;
  if (bagT > 0) {                                     // bag hanging down over the hero
    const bottom = head[1] + Math.round(18 * bagT);
    for (let y = head[1]; y <= bottom; y++) {
      const k = (y - head[1]) / Math.max(1, bottom - head[1] + 2), hw = Math.round(R * 1.35 * Math.sqrt(Math.max(0, 1 - k * k)));
      for (let x = -hw; x <= hw; x++) {
        const edge = Math.abs(x) >= hw - 0 || y === bottom;
        if (edge) c.px(head[0] + x, y, '#EAF0F5', 0.95); else if ((x + y) % 3 === 0) c.px(head[0] + x, y, '#B9C6D2', 0.45);
      }
    }
  }
  for (let y = Math.floor(head[1] - R); y <= Math.ceil(head[1] + R); y++) for (let x = Math.floor(head[0] - R); x <= Math.ceil(head[0] + R); x++) {
    const d = Math.hypot(x + 0.5 - head[0], y + 0.5 - head[1]);
    if (d >= 5.4 && d <= R) c.px(x, y, '#EAF0F5');
    else if (d < 5.4 && bagT <= 0 && (x + y) % 2 === 0) c.px(x, y, '#9DAAB7', 0.6);
  }
}

function excl(c, x, y) {                              // "!" pop
  c.rect(x - 1, y - 1, 5, 9, C.ink);
  c.rect(x, y, 3, 5, C.yel); c.rect(x, y + 6, 3, 1, C.yel);
  c.rect(x, y, 1, 5, C.yelL, 0.9);
}

const T_SWING = 22, T_HIT = 27, CATCH_X = 61;
function heroX(t) { return t < T_HIT ? -8 + 2.3 * t : -8 + 2.3 * T_HIT; }
function burgerX(t) { return t < T_HIT ? -34 + 2.1 * t : -34 + 2.1 * T_HIT; }

function frame(t) {
  const c = new Canvas(FW, FH);
  background96(c, t);
  const hx = Math.round(heroX(t)), bx = Math.round(burgerX(t));
  const hit = t >= T_HIT, f = hit ? 0 : t;
  const burgerTop = FEET - 16;
  drawBurger(c, bx, FEET, t, { happy: t >= T_HIT + 2 });
  const jitter = hit && t > T_HIT + 1 ? (t % 2 ? 1 : -1) : 0;
  drawHero(c, hx + jitter, FEET, { f, crouch: hit });
  // net
  const hand = [bx + 15, burgerTop + 7];
  let head, bag = 0;
  const hoopHit = [hx + jitter + 6, 27];
  if (t < 14) head = [hand[0] - 2, hand[1] - 17 - (t % 2)];
  else if (t < T_SWING) { const k = smooth((t - 14) / 8); head = [lerp(hand[0] - 2, hand[0] - 7, k), lerp(hand[1] - 17, hand[1] - 22, k)]; }
  else if (t < T_HIT) { const k = (t - T_SWING + 1) / (T_HIT - T_SWING + 1); const e = k * k; head = [lerp(hand[0] - 7, hoopHit[0], e), lerp(hand[1] - 22, hoopHit[1], e)]; }
  else { head = hoopHit; bag = Math.min(1, (t - T_HIT + 1) / 2); }
  if (t >= T_HIT) { hand[0] = bx + 15; hand[1] = burgerTop + 7 + ((t % 2) && t > T_HIT + 1 ? -1 : 0); }
  drawNet(c, hand, head, bag);
  // dust puffs + "!"
  if (t >= T_HIT && t < T_HIT + 6) {
    const k = t - T_HIT;
    [[-5, 0], [6, 1], [0, -1]].forEach(([dx, dy], i) => ring(c, hx + 6 + dx * (1 + k * 0.4), FEET - 1 + dy - k * 0.3, k * 0.9, k * 0.9 + 1.4, '#C8D0D8', 0.8 - k * 0.12 - i * 0.05));
  }
  if (t >= T_HIT + 1 && t < T_HIT + 12) excl(c, hx + jitter + 5, 8 + Math.max(0, 3 - (t - T_HIT)) + ((t - T_HIT) % 4 < 2 ? 0 : 1));
  // wipe: opens over frames 0-2, closes over 50-53, 54-55 stay covered
  const cover = '#0B0C0E';
  if (t <= 2) { const w = Math.round(FW * (t + 1) / 3); c.rect(w, 0, FW - w, FH, cover); c.rect(w - 1, 0, 1, FH, C.lime); }
  else if (t >= 50) { const k = Math.min(1, (t - 49) / 4), w = Math.round(FW * k); c.rect(FW - w, 0, w, FH, cover); if (w < FW) c.rect(FW - w, 0, 1, FH, C.lime); }
  return c;
}

// ---------------------------------------------------------------- atlases + preview
// anims: [{ id, images, fps }]; played once each, the menu script chains them (the variant every 3rd loop)
function writeAtlas(file, images, anims) {
  let s = '';
  if (anims) {
    for (const a of anims) s += 'animations {\n  id: "' + a.id + '"\n' + a.images.map(i => '  images {\n    image: "' + i + '"\n  }\n').join('') +
      '  playback: PLAYBACK_ONCE_FORWARD\n  fps: ' + a.fps + '\n  flip_horizontal: 0\n  flip_vertical: 0\n}\n';
  } else s += images.map(i => 'images {\n  image: "' + i + '"\n}\n').join('');
  s += 'margin: 0\nextrude_borders: 1\ninner_padding: 0\n';
  fs.writeFileSync(path.join(ROOT, 'main', 'menu', file), s);
}

function main() {
  // three rows: TENNIS / - VS - / BURGERS. "VS" is white with a light-grey outline (a white outline would swallow a white fill)
  const t1 = title('TENNIS', C.lime, C.limeD, C.limeL, 3, 'title_tennis.png');
  const tv = title('-_vs_-', C.white, C.white, C.white, 2, 'title_vs.png', () => ({ outline: C.dark }));
  const t2 = title('BURGERS', C.yel, C.yelD, C.yelL, 3, 'title_burgers.png');
  pill(); brand(); background();
  const shop = require('./shop_pixel_art')({ Canvas, hex, C, title, OUT, ROOT });
  // chase window: 160x90 (shown x3 = 480x270), 72 frames @ 12 fps; menu_chase_art.js draws the main loop and the variant
  for (const f of fs.readdirSync(OUT)) if (/^chase.*\.png$/.test(f)) fs.unlinkSync(path.join(OUT, f));
  const art = require('./menu_chase_art')({ Canvas, hex, C }).render();
  const seen = new Map(), unique = [];
  const nameOf = (c, label) => {
    const key = Buffer.from(c.d).toString('base64');
    if (seen.has(key)) return seen.get(key);
    const n = label + '.png'; c.save(n); seen.set(key, '/assets/menu_pixel/' + n); unique.push(n); return seen.get(key);
  };
  const mainNames = art.main.map((c, t) => nameOf(c, 'chase_' + String(t).padStart(2, '0')));
  const varNames = art.variant.map((c, t) => nameOf(c, 'chaseb_' + String(t).padStart(2, '0')));
  writeAtlas('menu_pixel.atlas', ['title_tennis', 'title_vs', 'title_burgers', 'brand_logo', 'pill', 'bg_art', 'bg_stars', ...shop.names].map(n => '/assets/menu_pixel/' + n + '.png'));
  writeAtlas('menu_chase.atlas', null, [{ id: 'chase', images: mainNames, fps: 12 }, { id: 'chase_b', images: varNames, fps: 12 }]);
  // contact sheets: every frame at 1x, key frames at 3x (tools/preview_menu_chase_*.png)
  const sheetOf = (frames, ids, cols, S, gap, file) => {
    const rows = Math.ceil(ids.length / cols), SW = cols * (art.FW * S + gap), SH = rows * (art.FH * S + gap);
    const sheet = new Canvas(SW, SH); sheet.rect(0, 0, SW, SH, '#404040');
    ids.forEach((t, k) => {
      const ox = (k % cols) * (art.FW * S + gap), oy = Math.floor(k / cols) * (art.FH * S + gap);
      for (let y = 0; y < art.FH; y++) for (let x = 0; x < art.FW; x++) { const i = (y * art.FW + x) * 4, d = frames[t].d; if (S === 1) sheet.px(ox + x, oy + y, [d[i], d[i + 1], d[i + 2]]); else sheet.rect(ox + x * S, oy + y * S, S, S, [d[i], d[i + 1], d[i + 2]], d[i + 3] / 255); }
    });
    fs.writeFileSync(path.join(__dirname, file), encodePng(SW, SH, sheet.d));
  };
  const all = [...Array(art.N).keys()];
  sheetOf(art.main, all, 8, 1, 2, 'preview_menu_chase_main_1x.png');
  sheetOf(art.variant, all, 8, 1, 2, 'preview_menu_chase_variant_1x.png');
  sheetOf(art.main, [4, 14, 22, 26, 29, 30, 31, 32, 33, 34, 40, 50, 56, 60], 3, 3, 4, 'preview_menu_chase_main_3x.png');
  sheetOf(art.variant, [30, 31, 32, 34, 36, 38, 40, 43, 46, 50], 3, 3, 4, 'preview_menu_chase_variant_3x.png');
  // review helper: CHASE_ZOOM="v:t,v:t" (v 0 main / 1 variant) -> preview_menu_chase_zoom.png at 6x
  if (process.env.CHASE_ZOOM) {
    const list = process.env.CHASE_ZOOM.split(',').map(s => s.split(':').map(Number)), Z = 6, cw = 100, ch = 62, cx0 = +(process.env.CHASE_X || 30), cy0 = +(process.env.CHASE_Y || 24);
    const cols = 2, rows = Math.ceil(list.length / cols), sh = new Canvas(cols * (cw * Z + 4), rows * (ch * Z + 4)); sh.rect(0, 0, sh.w, sh.h, '#404040');
    list.forEach(([v, t], k) => {
      const f = (v ? art.variant : art.main)[t], ox = (k % cols) * (cw * Z + 4), oy = Math.floor(k / cols) * (ch * Z + 4);
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const i = ((y + cy0) * art.FW + x + cx0) * 4; sh.rect(ox + x * Z, oy + y * Z, Z, Z, [f.d[i], f.d[i + 1], f.d[i + 2]], f.d[i + 3] / 255); }
    });
    fs.writeFileSync(path.join(__dirname, 'preview_menu_chase_zoom.png'), encodePng(sh.w, sh.h, sh.d));
  }
  console.log('title_tennis', t1, 'title_vs', tv, 'title_burgers', t2, 'shop', JSON.stringify(shop.sizes), 'frames', art.N, 'unique images', unique.length);
}
main();

