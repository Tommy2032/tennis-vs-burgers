// l2art/png.js - a tiny PNG encoder and contact-sheet helper for the Level 2 art tools (no dependencies)
const zlib = require('zlib');
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xFFFFFFFF; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
// img = { w, h, d: Uint8 RGBA }
function encode(img) {
  const { w, h, d } = img;
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// a contact sheet: items = [{ img, label }], each drawn at zoom z (nearest) over a background colour, wrapped at maxW
function sheet(items, z = 3, maxW = 1400, bg = [74, 58, 44]) {
  const pad = 6;
  let x = pad, y = pad, rowH = 0; const pos = [];
  for (const it of items) {
    const w = it.img.w * z, h = it.img.h * z;
    if (x + w + pad > maxW) { x = pad; y += rowH + pad; rowH = 0; }
    pos.push([it, x, y]); x += w + pad; rowH = Math.max(rowH, h);
  }
  const W = maxW, H = y + rowH + pad, d = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) { d[i * 4] = bg[0]; d[i * 4 + 1] = bg[1]; d[i * 4 + 2] = bg[2]; d[i * 4 + 3] = 255; }
  for (const [it, ox, oy] of pos) {
    const s = it.img;
    for (let yy = 0; yy < s.h; yy++) for (let xx = 0; xx < s.w; xx++) {
      const o = (yy * s.w + xx) * 4, a = s.d[o + 3] / 255; if (!a) continue;
      for (let j = 0; j < z; j++) for (let i = 0; i < z; i++) {
        const p = ((oy + yy * z + j) * W + ox + xx * z + i) * 4;
        for (let k = 0; k < 3; k++) d[p + k] = Math.round(s.d[o + k] * a + d[p + k] * (1 - a));
      }
    }
  }
  return { w: W, h: H, d };
}
module.exports = { encode, sheet };
