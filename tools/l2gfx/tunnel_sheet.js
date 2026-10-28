// tools/l2gfx/tunnel_sheet.js - dev only: the five moments of the tunnel on one sheet (tools/level2_gfx/tunnel.png).
//     node tools/level2_gfx_capture.js <shots_dir> "l2&bot&seed=5&sc=tunnel" d=8,44,53,59,101.5 720 1280
//     node tools/l2gfx/tunnel_sheet.js <shots_dir> [out.png]
// (the capture names the files d<value>.png; the sheet takes them in that order)
'use strict';
const fs = require('fs'), path = require('path');
const { Resvg } = require('../node_modules/@resvg/resvg-js');
const dir = process.argv[2], out = process.argv[3] || path.join(__dirname, '..', 'level2_gfx', 'tunnel.png');
const LABELS = ['1. far approach', '2. close to the entrance', '3. just inside', '4. mid-tunnel, the roots (slide)', '5. the exit'];
const files = fs.readdirSync(dir).filter(f => /^d[\d.]+\.png$/.test(f)).sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1)));
const W = 360, H = 640, pad = 12, top = 34;
let body = '';
files.forEach((f, i) => {
  const x = pad + i * (W + pad);
  body += `<text x="${x}" y="22" font-family="sans-serif" font-size="15" fill="#e6ecf7">${LABELS[i] || f}</text>`;
  body += `<image x="${x}" y="${top}" width="${W}" height="${H}" href="data:image/png;base64,${fs.readFileSync(path.join(dir, f)).toString('base64')}"/>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pad + files.length * (W + pad)}" height="${top + H + pad}"><rect width="100%" height="100%" fill="#1b2233"/>${body}</svg>`;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng());
console.log('wrote', out, files.join(' '));
