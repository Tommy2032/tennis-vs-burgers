// l2gfx/lib.js - shared helpers of the Level 2 vector art (tools/l2gfx/build.js): rasterise SVG with resvg, crop to the
// opaque area, PNG encode, colour helpers, and loading the Level 1 character models with another camera tilt.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), Module = require('module');
const { Resvg } = require('../node_modules/@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..', '..');
const INK = '#1c1f2e';                                   // render_sprites.js OUTLINE_COLOR (docs/art_style.md)

// ---------------------------------------------------------------- PNG
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xFFFFFFFF; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
// img = { w, h, d: straight RGBA bytes }
function encodePng(img) {
  const { w, h, d } = img;
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// ---------------------------------------------------------------- raster
// svg string (its width / height = the output pixels) -> { w, h, d: straight RGBA bytes }
function raster(svg) {
  const r = new Resvg(svg, { fitTo: { mode: 'original' }, font: { loadSystemFonts: false } }).render();
  const w = r.width, h = r.height, p = r.pixels, d = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {               // resvg pixels are premultiplied
    const a = p[i * 4 + 3];
    if (!a) continue;
    d[i * 4] = Math.min(255, Math.round(p[i * 4] * 255 / a)); d[i * 4 + 1] = Math.min(255, Math.round(p[i * 4 + 1] * 255 / a));
    d[i * 4 + 2] = Math.min(255, Math.round(p[i * 4 + 2] * 255 / a)); d[i * 4 + 3] = a;
  }
  return { w, h, d };
}

// opaque bounding box (alpha > th), or null when empty
function bbox(img, th = 2) {
  let x0 = img.w, y0 = img.h, x1 = -1, y1 = -1;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    if (img.d[(y * img.w + x) * 4 + 3] > th) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  return x1 < 0 ? null : { x0, y0, x1, y1 };
}

function crop(img, x0, y0, w, h) {
  const o = { w, h, d: new Uint8Array(w * h * 4) };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = x + x0, sy = y + y0;
    if (sx < 0 || sy < 0 || sx >= img.w || sy >= img.h) continue;
    const a = (sy * img.w + sx) * 4, b = (y * w + x) * 4;
    o.d[b] = img.d[a]; o.d[b + 1] = img.d[a + 1]; o.d[b + 2] = img.d[a + 2]; o.d[b + 3] = img.d[a + 3];
  }
  return o;
}

// ---------------------------------------------------------------- colour
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => toHex(hexRgb(a).map((v, i) => v + (hexRgb(b)[i] - v) * t));
const SHADOW_TINT = '#2e2256';
// the three tones of docs/art_style.md: highlight (38% to white), base, shadow (36% to the cool violet)
const tones = (base, hi = 0.38, sh = 0.36) => ({ hi: mix(base, '#ffffff', hi), base, sh: mix(base, SHADOW_TINT, sh), deep: mix(base, SHADOW_TINT, Math.min(0.8, sh * 1.8)) });

function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
const f2 = v => (Math.round(v * 100) / 100);

// ---------------------------------------------------------------- the Level 1 models with another camera tilt
// Loads tools/<file> (render_sprites.js / render_fat_player.js / render_girl_player.js) as a fresh module with its
// CAMERA_TILT_DEG replaced, without running its main(); returns its model functions and constants.
function loadModel(file, tiltDeg, opts = {}) {
  const full = path.join(ROOT, 'tools', file);
  let src = fs.readFileSync(full, 'utf8');
  src = src.replace(/const OUTLINE_PX\s*=\s*[\d.]+;/, `const OUTLINE_PX = ${opts.outline || 2.2};`).replace(/const CAMERA_TILT_DEG\s*=\s*[\d.]+;/, `const CAMERA_TILT_DEG = ${tiltDeg};`)
           .replace(/^if \(require\.main === module\) main\(\);\s*$/m, '').replace(/^main\(\);\s*$/m, '');
  src += '\nmodule.exports = Object.assign(module.exports || {}, { buildPlayer, runPose, PLAYER, P_BASE, PLAYER_POSE, merge, blend, Scene, OUTLINE_COLOR, OUTLINE_PX, TS, TC, LIGHT, add, mul, rotX, rotY, rotZ, mixHex, ellipsoid, capsule, stroke3d, dot2d, poly3d, drawRacket: typeof drawRacket === "function" ? drawRacket : null, buildBurger: typeof buildBurger === "function" ? buildBurger : null, B_BASE: typeof B_BASE === "object" ? B_BASE : null, BURGER: typeof BURGER === "object" ? BURGER : null });\n';
  const m = new Module(full, module);
  m.filename = full; m.paths = Module._nodeModulePaths(path.dirname(full));
  m._compile(src, full);
  return m.exports;
}

module.exports = { ROOT, INK, encodePng, raster, bbox, crop, hexRgb, toHex, mix, tones, rng, f2, loadModel, SHADOW_TINT };

// a contact sheet PNG: items = [{ img, label }] laid out in rows of maxW, scaled by z, over bg
function sheet(items, { z = 1, maxW = 1800, bg = '#2b3550', cell = null } = {}) {
  const pad = 8, LAB = 14;
  let x = pad, y = pad, rowH = 0, body = '';
  for (const it of items) {
    const w = (cell ? cell[0] : it.img.w * z), h = (cell ? cell[1] : it.img.h * z);
    if (x + w + pad > maxW) { x = pad; y += rowH + pad + LAB; rowH = 0; }
    const k = cell ? Math.min(cell[0] / it.img.w, cell[1] / it.img.h) : z;
    const iw = it.img.w * k, ih = it.img.h * k;
    body += `<image x="${x + (w - iw) / 2}" y="${y + (h - ih)}" width="${iw}" height="${ih}" href="data:image/png;base64,${encodePng(it.img).toString('base64')}"/>`;
    if (it.label) body += `<text x="${x}" y="${y + h + 11}" font-family="sans-serif" font-size="10" fill="#c9d2e3">${it.label}</text>`;
    x += w + pad; rowH = Math.max(rowH, h);
  }
  const H = y + rowH + pad + LAB;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${maxW}" height="${H}"><rect width="100%" height="100%" fill="${bg}"/>${body}</svg>`;
  return encodePngFromSvg(svg);
}
function encodePngFromSvg(svg) { return new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng(); }
module.exports.sheet = sheet;
module.exports.svgPng = encodePngFromSvg;
