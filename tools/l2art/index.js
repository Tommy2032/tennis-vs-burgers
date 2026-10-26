// l2art/index.js - every redrawn sprite of Level 2 (GFX.MODE "H"): hero (3 skins), trees, ground cover and props, the burger.
// all(scale) -> [{ name, w, h, ax, ay, d (RGBA bytes at w*scale x h*scale), lod, vec: true }]
const R = require('./raster');
const hero = require('./hero'), trees = require('./trees'), cover = require('./cover'), burger = require('./burger'), props = require('./props');

const LOD = new Set(['pine_a', 'pine_b', 'pine_c', 'fir_d', 'oak_a', 'oak_b', 'dead_a', 'birch_a', 'bush_a', 'bush_b', 'fern_a', 'fern_b', 'rock_a', 'rock_b', 'stump_a', 'log_a', 'branch_a', 'roots_a', 'thicket_a']);

function all(scale) {
  const out = [];
  const push = (s, img) => out.push({ name: s.name, w: s.w, h: s.h, ax: s.ax, ay: s.ay, canvasW: img.w, canvasH: img.h, d: img.d, lod: LOD.has(s.name) });
  for (const skin of Object.keys(hero.SKINS)) {
    for (const fr of hero.frames(skin)) push({ name: fr.name, w: hero.HW, h: hero.HH, ax: 19.5, ay: 1 }, R.sprite(fr.svg, hero.HW, hero.HH, scale, hero.OPTS));
  }
  for (const s of [...trees.sprites(), ...cover.sprites()]) push(s, R.sprite(s.svg, s.w, s.h, scale, s.opts));
  for (const s of [...burger.sprites(), ...props.sprites()]) push(s, R.sprite(s.svg, s.w, s.h, scale, s.opts));
  return out;
}
module.exports = { all, CHASER: { BW: burger.BW, BH: burger.BH, BF: burger.BF, BCX: burger.BCX, TOP_ROW: 12 } };
