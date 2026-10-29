// tools/l2gfx/check_pendulums.js: the numbers the art is drawn with (pendulums.js G) must equal the ones the hit test uses
// (OBST.SWING in level2_config.lua), and the bands must keep the grammar: bar = head band with a gap over a sliding hero, log =
// shin band, low for the whole swing.      node tools/l2gfx/check_pendulums.js
'use strict';
const fs = require('fs'), path = require('path');
const { G } = require('./pendulums');
const cfg = fs.readFileSync(path.join(__dirname, '..', '..', 'main', 'level2', 'level2_config.lua'), 'utf8');
const num = k => { const m = cfg.match(new RegExp('[ {,]' + k + ' *= *([0-9.]+)')); if (!m) throw new Error('missing ' + k); return +m[1]; };
let bad = 0;
const eq = (a, b, what) => { if (Math.abs(a - b) > 1e-9) { bad++; console.log('MISMATCH', what, 'art', a, 'config', b); } };
eq(G.BOUGH_M, num('BOUGH_M'), 'BOUGH_M'); eq(G.BAR_BOTTOM_M, num('BAR_BOTTOM_M'), 'BAR_BOTTOM_M'); eq(G.BAR_TOP_M, num('BAR_TOP_M'), 'BAR_TOP_M');
eq(G.TREE_X_M, num('TREE_X_M'), 'TREE_X_M'); eq(G.BEAM_M, num('PIVOT_M'), 'PIVOT_M'); eq(G.LOG_R_M, num('RADIUS_M'), 'RADIUS_M');
eq(G.LOG_HALF_M, num('HALF_W_M'), 'HALF_W_M'); eq(G.EYE_X_M, num('EYE_X_M'), 'EYE_X_M');
// the swing: top / bottom of the log over a whole period
const PIVOT = num('PIVOT_M'), ROPE = num('ROPE_M'), AMP = num('AMP_M'), R = num('RADIUS_M'), SLIDE_H = num('SLIDE_H'), RUN_H = num('RUN_H');
let lo = 9, hi = 0;
for (let i = 0; i < 360; i++) { const th = Math.asin(AMP / ROPE) * Math.sin(i * Math.PI / 180), c = PIVOT - ROPE * Math.cos(th); lo = Math.min(lo, c - R); hi = Math.max(hi, c + R); }
console.log(`log: lowest ${lo.toFixed(2)} m, highest top ${hi.toFixed(2)} m (hip height ~0.9 m); bar band ${G.BAR_BOTTOM_M}..${G.BAR_TOP_M} m; sliding hero ${SLIDE_H} m -> gap ${(G.BAR_BOTTOM_M - SLIDE_H).toFixed(2)} m = ${((G.BAR_BOTTOM_M - SLIDE_H) * 25).toFixed(1)} px; running head ${RUN_H} m`);
if (!(hi <= 0.9)) { bad++; console.log('the log rises above hip height'); }
if (G.BAR_BOTTOM_M - SLIDE_H < 0.2) { bad++; console.log('no room under the bar for a slide'); }
if (G.BAR_BOTTOM_M > RUN_H * 0.7 || G.BAR_TOP_M < RUN_H) { bad++; console.log('the bar is not at head height'); }
console.log(bad ? 'FAILED' : 'ok: art == hitbox numbers, bands keep the grammar');
process.exit(bad ? 1 : 0);
