// node tools/l2art/preview.js <group> [zoom]  -> tools/level2_gfx/art_<group>.png (contact sheet of the redrawn Level 2 sprites)
const fs = require('fs'), path = require('path');
const R = require('./raster'), P = require('./png');
const group = process.argv[2] || 'hero', zoom = +process.argv[3] || 4;
const mods = { hero: () => require('./hero'), trees: () => require('./trees'), cover: () => require('./cover'), burger: () => require('./burger'), props: () => require('./props') };
const items = [];
const m = mods[group]();
for (const s of m.sprites ? m.sprites(process.argv[4]) : []) {
  items.push({ img: R.sprite(s.svg, s.w, s.h, 2, s.opts), label: s.name });
}
if (m.frames && !m.sprites) {
  for (const s of m.frames(process.argv[4] || 'tom')) items.push({ img: R.sprite(s.svg, m.HW, m.HH, 2, m.OPTS), label: s.name });
}
const out = path.join(__dirname, '..', 'level2_gfx');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'art_' + group + '.png'), P.encode(P.sheet(items, zoom, 1500)));
console.log(items.length, 'sprites');
