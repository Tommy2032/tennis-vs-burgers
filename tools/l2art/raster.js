// l2art/raster.js - the vector -> pixel art pipeline of Level 2 (GFX.MODE "H").
// A sprite is an SVG drawn in DESIGN units (the same numbers as the game: 25 px = 1 m at the hero's depth). render() rasterises
// it at ss times the target size with resvg, box-downsamples to the target size (clean anti-aliasing), and quantise()
// then snaps every pixel to the shared palette (PAL) with a light ordered dither and a hard 1-pixel silhouette, so the
// result is detailed, clean pixel art instead of chunky blocks. Dev-only (Node + @resvg/resvg-js, see tools/package.json).
const { Resvg } = require('@resvg/resvg-js');

const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

// ---------------------------------------------------------------- the shared palette (47 colours): forest + menu accents
const PAL_HEX = [
  // warm: bun / orange ramp, browns (trunks, dirt, hair, patty)
  '#FFE3A6', '#F6B85A', '#DC8D2C', '#A85D1B', '#6C3711', '#8A6249', '#6B5040', '#4A3529', '#33241C', '#1F150E',
  // greens: moonlit foliage .. deep shade, lettuce
  '#8CCF5C', '#6FB08A', '#4C8A62', '#33694A', '#224A36', '#163426', '#0F241B', '#4F9E3A',
  // cool: moonlight, stone, shirt shade
  '#E9EEF5', '#C3CCD8', '#9FAABB', '#76838F', '#56616D', '#3C4550', '#2A313A',
  // skin
  '#F9D6B6', '#F1C39D', '#CF9C78', '#A5765A',
  // white / cream
  '#FFFFFF', '#F3F1EC', '#C9C3B8',
  // racket red
  '#F06A62', '#D8413A', '#9E2A25',
  // band teal
  '#7FE0D0', '#43C3B1', '#2A8C7E',
  // menu accents: yellow-orange, lime
  '#FFF08A', '#FFC72E', '#FFB02E', '#C97E0C', '#A6E22E', '#6E9A1A',
  // ink, glow
  '#08110D', '#0B0C0E', '#B6FFD9',
];
const PAL = PAL_HEX.map(hex);

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

function nearest(r, g, b) {
  let best = 0, bd = 1e9;
  for (let i = 0; i < PAL.length; i++) {
    const p = PAL[i], dr = r - p[0], dg = g - p[1], db = b - p[2];
    const d = 2 * dr * dr + 4 * dg * dg + 3 * db * db;         // weighted: the eye is most sensitive to green
    if (d < bd) { bd = d; best = i; }
  }
  return PAL[best];
}

// ---------------------------------------------------------------- render + downsample
// svg: a complete SVG string with width/height/viewBox in design units. Returns { w, h, d: Float32Array straight RGBA 0..255 }.
function render(svg, w, h, ss = 4) {
  const r = new Resvg(svg, { fitTo: { mode: 'width', value: w * ss }, font: { loadSystemFonts: false } }).render();
  const px = r.pixels, W = r.width, Hh = r.height;
  const out = { w, h, d: new Float32Array(w * h * 4) };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let a = 0, rr = 0, gg = 0, bb = 0, n = 0;
    for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) {
      const sx = x * ss + i, sy = y * ss + j;
      if (sx >= W || sy >= Hh) continue;
      const o = (sy * W + sx) * 4, al = px[o + 3] / 255;
      a += al; rr += px[o]; gg += px[o + 1]; bb += px[o + 2]; n++;     // resvg pixels are premultiplied
    }
    const o = (y * w + x) * 4;
    if (a > 0) { out.d[o] = rr / a; out.d[o + 1] = gg / a; out.d[o + 2] = bb / a; }
    out.d[o + 3] = n ? a / n : 0;
  }
  return out;
}

// ---------------------------------------------------------------- quantise
// opts: dither (strength, 0..~20), thresh (alpha cut, 0.5), outline (palette hex | null), rim { color, amount } (the moonlit
// upper-left silhouette edge), keepSoft (leave a semi-transparent image as it is: glows, shadows)
function quantize(img, opts = {}) {
  const w = img.w, h = img.h, d = img.d, dither = opts.dither === undefined ? 9 : opts.dither, th = opts.thresh || 0.5;
  const out = { w, h, d: new Uint8Array(w * h * 4) };
  const solid = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) solid[i] = d[i * 4 + 3] >= th ? 1 : 0;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : solid[y * w + x];
  const rim = opts.rim ? hex(opts.rim.color) : null;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!solid[i]) continue;
    let r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    if (rim && (!at(x - 1, y) || !at(x, y - 1) || !at(x - 1, y - 1)) && !(opts.rim.not && opts.rim.not(r, g, b))) {
      const k = opts.rim.amount; r += (rim[0] - r) * k; g += (rim[1] - g) * k; b += (rim[2] - b) * k;
    }
    const t = (BAYER[y & 3][x & 3] / 16 - 0.47) * dither * 2;
    const p = nearest(Math.max(0, Math.min(255, r + t)), Math.max(0, Math.min(255, g + t)), Math.max(0, Math.min(255, b + t)));
    out.d[i * 4] = p[0]; out.d[i * 4 + 1] = p[1]; out.d[i * 4 + 2] = p[2]; out.d[i * 4 + 3] = 255;
  }
  if (opts.outline) {                       // 1 px outline outside the silhouette (4-neighbour), in a palette colour
    const c = hex(opts.outline), add = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (solid[y * w + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) add.push(y * w + x);
    }
    for (const i of add) { out.d[i * 4] = c[0]; out.d[i * 4 + 1] = c[1]; out.d[i * 4 + 2] = c[2]; out.d[i * 4 + 3] = 255; }
  }
  return out;
}

// soft images (glows, shadows): straight RGBA kept as is, rounded to bytes
function soft(img) {
  const out = { w: img.w, h: img.h, d: new Uint8Array(img.w * img.h * 4) };
  for (let i = 0; i < img.w * img.h * 4; i++) out.d[i] = Math.max(0, Math.min(255, Math.round(img.d[i] * (i % 4 === 3 ? 255 : 1))));
  return out;
}

// the whole chain: svg (design units, W x H) -> a pixel-art image W*scale x H*scale
function sprite(svg, W, H, scale, opts = {}) {
  const img = render(svg, W * scale, H * scale, opts.ss || 4);
  return opts.soft ? soft(img) : quantize(img, opts);
}

// a canvas-sized svg wrapper (design units)
const svgDoc = (W, H, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>`;

module.exports = { PAL, PAL_HEX, hex, render, quantize, soft, sprite, svgDoc, nearest };
