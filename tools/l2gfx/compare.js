// tools/l2gfx/compare.js - dev only: lays screenshots side by side with labels (+ optional strips of sprites) into one PNG.
//   node tools/l2gfx/compare.js out.png "Label A=a.png" "Label B=b.png" ... [--sprites name,name,...] [--cols N]
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib');
const args = process.argv.slice(2), out = args.shift();
let sprites = [], cols = 0;
const shots = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--sprites') sprites = args[++i].split(',');
  else if (args[i] === '--cols') cols = +args[++i];
  else { const k = args[i].indexOf('='); shots.push({ label: args[i].slice(0, k), file: args[i].slice(k + 1) }); }
}
const W = 540, H = 960, PAD = 24, LAB = 44;
cols = cols || shots.length;
const rows = Math.ceil(shots.length / cols);
let body = '', y = PAD;
shots.forEach((s, i) => {
  const c = i % cols, r = Math.floor(i / cols), x = PAD + c * (W + PAD), yy = PAD + r * (H + LAB + PAD);
  body += `<text x="${x}" y="${yy + 30}" font-family="Segoe UI, Arial" font-weight="bold" font-size="26" fill="#e8eef8">${s.label}</text>`;
  body += `<image x="${x}" y="${yy + LAB}" width="${W}" height="${H}" href="data:image/png;base64,${fs.readFileSync(s.file).toString('base64')}"/>`;
});
y = PAD + rows * (H + LAB + PAD);
const TW = PAD + cols * (W + PAD);
if (sprites.length) {
  body += `<text x="${PAD}" y="${y + 30}" font-family="Segoe UI, Arial" font-weight="bold" font-size="26" fill="#e8eef8">Level 2 sprites (vector, atlas resolution)</text>`;
  y += LAB;
  let x = PAD, rowH = 0;
  for (const n of sprites) {
    const f = path.join(L.ROOT, 'assets', 'level2', 'vec', n + '.png');
    const b = fs.readFileSync(f), w = b.readUInt32BE(16), h = b.readUInt32BE(20), k = Math.min(1, 230 / h);
    if (x + w * k > TW - PAD) { x = PAD; y += rowH + 30; rowH = 0; }
    body += `<image x="${x}" y="${y}" width="${w * k}" height="${h * k}" href="data:image/png;base64,${b.toString('base64')}"/>`;
    body += `<text x="${x}" y="${y + h * k + 18}" font-family="Segoe UI, Arial" font-size="14" fill="#9fb0c8">${n}</text>`;
    x += w * k + 20; rowH = Math.max(rowH, h * k);
  }
  y += rowH + 40;
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${y}"><rect width="100%" height="100%" fill="#1a2030"/>${body}</svg>`;
fs.writeFileSync(out, L.svgPng(svg));
console.log('wrote', out);
