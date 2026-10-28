// tools/l2gfx/tunnel_preview.js - dev only: renders the tunnel sprites (tunnel.js) to a contact sheet.
//     node tools/l2gfx/tunnel_preview.js [out.png]
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib'), T = require('./tunnel');
const t0 = Date.now();
const items = T.sprites().map(sp => ({ img: L.raster(sp.svg), label: sp.name, S: sp.S }));
console.log('rendered', items.length, 'in', Date.now() - t0, 'ms', items.map(i => `${i.label} ${i.img.w}x${i.img.h}`).join(', '));
const out = process.argv[2] || path.join(__dirname, '..', 'level2_gfx', 'tunnel_sprites.png');
fs.mkdirSync(path.dirname(out), { recursive: true });
const bg = '#3a4a3a';
const sheet = L.sheet(items.map(i => ({ img: i.img, label: i.label })), { z: 0.5, maxW: 1500, bg });
fs.writeFileSync(out, sheet);
