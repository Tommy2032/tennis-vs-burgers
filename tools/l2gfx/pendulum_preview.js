// tools/l2gfx/pendulum_preview.js: a quick sheet of the pd_* sprites (vine curtain + hanging log), drawn on the night bg.
//     node tools/l2gfx/pendulum_preview.js [out.png]
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib');
const sp = require('./pendulums').sprites();
const items = sp.map(s => ({ img: L.raster(s.svg), label: s.name }));
fs.writeFileSync(process.argv[2] || path.join(__dirname, 'preview_pendulums.png'), L.sheet(items, { z: 1, maxW: 1500, bg: '#26385a' }));
