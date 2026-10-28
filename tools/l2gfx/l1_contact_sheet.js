// tools/l2gfx/l1_contact_sheet.js - dev only: a contact sheet of the Level 1 sprites (the style reference for Level 2,
// see docs/art_style.md). Writes tools/l2gfx/l1_contact_sheet.png.   node tools/l2gfx/l1_contact_sheet.js
'use strict';
const fs = require('fs'), path = require('path');
const { Resvg } = require('../node_modules/@resvg/resvg-js');
const ROOT = path.resolve(__dirname, '..', '..');
const ROWS = [
  ['hero (top-down)', ['assets/sprites3d/player/run_up_00.png', 'assets/sprites3d/player/run_up_03.png', 'assets/sprites3d/player/idle_00.png', 'assets/sprites3d/player/hit_react_02.png', 'assets/sprites3d/fat_player/run_up_00.png', 'assets/sprites3d/girl_player/run_up_00.png']],
  ['burgers', ['assets/sprites3d/burger/walk_00.png', 'assets/sprites3d/burger/telegraph_02.png', 'assets/sprites3d/burger/jump_03.png', 'assets/sprites3d/burger/devour_03.png', 'assets/level1/repair/' + (fs.readdirSync(path.join(ROOT, 'assets/level1/repair')).find(f => f.endsWith('.png')) || '')]],
  ['fries, pizza', ['assets/level1/fries_guard/fries_guard_idle.png', 'assets/level1/fries_guard/fries_guard_telegraph.png', 'assets/level1/fries_window/l1_fries_win_angry_02_r.png', 'assets/level1/fries_window/l1_fries_hand_grip_r.png', 'assets/boat/fries_idle.png', 'assets/boat/boat_0.png']],
  ['cars, props', ['assets/level1/car/l1_car_body.png', 'assets/level1/car/l1_car_lid_06.png', 'assets/level1/car/l1_car_wheel_0.png', 'assets/hatchback_oncoming.png', 'assets/level1/car/l1_racket_prop.png', 'assets/tennis_ball.png']],
  ['fx, glow, forest', ['assets/level1/fx/l1_dust_03.png', 'assets/level1/fx/l1_sparks_03.png', 'assets/level1/car/l1_glow_soft.png', 'assets/level1/car/l1_car_hazard_on.png', 'assets/level1/forest/l1_fir_a.png', 'assets/level1/forest/l1_fir_b.png']],
];
const CELL = 220, LABEL = 150, PAD = 10;
const pngSize = b => [b.readUInt32BE(16), b.readUInt32BE(20)];
let body = '';
ROWS.forEach(([label, files], r) => {
  const y = r * (CELL + PAD) + PAD;
  body += `<text x="10" y="${y + CELL / 2}" font-family="sans-serif" font-size="18" fill="#dfe6f2">${label}</text>`;
  files.forEach((f, c) => {
    const p = path.join(ROOT, f);
    if (!f || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return;
    const b = fs.readFileSync(p), [w, h] = pngSize(b), k = Math.min((CELL - 16) / w, (CELL - 16) / h, 2);
    const x = LABEL + c * (CELL + PAD);
    body += `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="8" fill="#3b4660"/>`;
    body += `<image x="${x + (CELL - w * k) / 2}" y="${y + (CELL - h * k) / 2}" width="${w * k}" height="${h * k}" href="data:image/png;base64,${b.toString('base64')}"/>`;
    body += `<text x="${x + 4}" y="${y + CELL - 4}" font-family="sans-serif" font-size="10" fill="#9aa6bd">${path.basename(f)} ${w}x${h}</text>`;
  });
});
const W = LABEL + 6 * (CELL + PAD), H = ROWS.length * (CELL + PAD) + PAD;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#232a3a"/>${body}</svg>`;
const out = path.join(__dirname, 'l1_contact_sheet.png');
fs.writeFileSync(out, new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng());
console.log('wrote', out);
