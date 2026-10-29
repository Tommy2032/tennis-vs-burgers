// tools/l2gfx/build.js - the Level 2 art (vector, Level 1 style: docs/art_style.md). Rasterises every sprite of
// hero.js / forest.js with resvg at its own scale (S atlas px per design px), crops it to the opaque area, and writes
//   assets/level2/vec/<name>.png
//   main/level2/level2.atlas, l2_world_b.atlas, l2_hero.atlas, l2_chaser.atlas, l2_tunnel.atlas   (each kept under one 2048x2048 page)
//   main/level2/l2_art.lua    GENERATED: per image design size, ground anchor, art scale s and atlas index a
//   tools/l2gfx/preview_*.png contact sheets
// Sprites not redrawn yet come from the frozen pixel-art manifest (legacy_manifest.json, PNGs in assets/level2/, s = 2).
//     node tools/l2gfx/build.js        (from the project root; needs `cd tools && npm install` once)
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib');
const hero = require('./hero'), forest = require('./forest'), tunnel = require('./tunnel'), ambush = require('./ambush'), pendulums = require('./pendulums');

const ROOT = L.ROOT;
const OUT = path.join(ROOT, 'assets', 'level2', 'vec');
const LEGACY = JSON.parse(fs.readFileSync(path.join(__dirname, 'legacy_manifest.json'), 'utf8'));
const HERO_S = 5;
const PAD = 2;                                    // transparent px kept around a cropped image (mipmaps, linear filter)
const ATLASES = ['level2', 'l2_world_b', 'l2_hero', 'l2_chaser', 'l2_tunnel'];   // fixed set: the director declares them as resources
const PAGE = 2048 * 2048, BUDGET = PAGE * 0.7;    // packing is never perfect: keep each atlas well under one page
const SKINS = Object.keys(hero.SKINS);

fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.png')) fs.unlinkSync(path.join(OUT, f));

// ---------------------------------------------------------------- render the vector sprites
const t0 = Date.now();
const specs = [...hero.sprites(HERO_S).map(s => Object.assign(s, { S: HERO_S })), ...forest.sprites(), ...tunnel.sprites(), ...ambush.sprites(), ...pendulums.sprites()];
const META = {}, IMAGES = {}, FILES = {};
for (const sp of specs) {
  let img = L.raster(sp.svg), [ax, ay] = sp.anchor;
  if (!sp.noCrop) {
    const b = L.bbox(img);
    if (!b) throw new Error(sp.name + ': empty');
    const x0 = b.x0 - PAD, y0 = b.y0 - PAD, w = b.x1 - b.x0 + 1 + 2 * PAD, h = b.y1 - b.y0 + 1 + 2 * PAD;
    img = L.crop(img, x0, y0, w, h); ax -= x0; ay -= y0;
  }
  const S = sp.S;
  META[sp.name] = { w: img.w / S, h: img.h / S, ax: ax / S, ay: (img.h - ay) / S, s: S };
  IMAGES[sp.name] = img;
  FILES[sp.name] = path.join(OUT, sp.name + '.png');
  fs.writeFileSync(FILES[sp.name], L.encodePng(img));
}
console.log(`rendered ${specs.length} vector sprites in ${((Date.now() - t0) / 1000).toFixed(1)} s`);

// ---------------------------------------------------------------- aliases and the legacy sprites
const ALIAS = {};
for (const sk of SKINS) for (let i = 0; i < hero.RUN; i++) ALIAS[`${sk}_runw_${i}`] = `${sk}_run_${i}`;   // wet run = run + the director's wet tint
const isLod = n => /_(h|q)$/.test(n) && LEGACY.img[n.slice(0, -2)];
for (const [n, m] of Object.entries(LEGACY.img)) {
  if (META[n] || ALIAS[n]) continue;
  if (isLod(n) && META[n.slice(0, -2)]) continue;            // the vector art has mipmaps instead of LOD copies
  if (/^(tom|bob7|stacey)_run(w)?_\d+$/.test(n)) continue;    // replaced by the vector run cycle (other frame counts)
  META[n] = Object.assign({}, m, { s: LEGACY.scale, legacy: true });
  FILES[n] = path.join(ROOT, 'assets', 'level2', n + '.png');
}

// ---------------------------------------------------------------- atlases
const area = n => (META[n].w * META[n].s + 2 * PAD + 4) * (META[n].h * META[n].s + 2 * PAD + 4);
const groups = { level2: [], l2_world_b: [], l2_hero: [], l2_chaser: [], l2_tunnel: [] }, used = { level2: 0, l2_world_b: 0, l2_hero: 0, l2_chaser: 0, l2_tunnel: 0 };
const put = (a, n) => { groups[a].push(n); used[a] += area(n); META[n].a = ATLASES.indexOf(a) + 1; };
const names = Object.keys(META).sort((a, b) => area(b) - area(a));
for (const n of ['px_white', 'glow_soft', 'glow_pool']) if (META[n]) put('level2', n);   // the ground / glow sprites' default atlas
for (const n of names) {
  if (META[n].a) continue;
  const pref = /^pd_/.test(n) ? ['l2_world_b', 'level2'] : /^tn_|^roots_a$/.test(n) ? ['l2_tunnel'] : /^chaser_/.test(n) ? ['l2_chaser', 'l2_world_b'] : (/^(tom|bob7|stacey)_/.test(n) ? (META[n].legacy ? ['l2_world_b', 'l2_chaser', 'level2'] : ['l2_hero', 'l2_world_b']) : ['level2', 'l2_world_b', 'l2_chaser']);
  const a = pref.find(x => used[x] + area(n) <= BUDGET);
  if (!a) throw new Error(`no atlas has room for ${n}: ${JSON.stringify(used)}`);
  put(a, n);
}
for (const a of ATLASES) {
  if (!groups[a].length) put(a, 'px_white');                  // every atlas resource has to exist
  let s = '';
  for (const n of groups[a].sort()) s += `images {\n  image: "/${path.relative(ROOT, FILES[n]).split(path.sep).join('/')}"\n}\n`;
  s += 'margin: 2\nextrude_borders: 2\ninner_padding: 0\nmax_page_width: 0\nmax_page_height: 0\n';
  fs.writeFileSync(path.join(ROOT, 'main', 'level2', a + '.atlas'), s);
  console.log(`  ${a}.atlas: ${groups[a].length} images, ${(used[a] / PAGE * 100).toFixed(0)}% of a 2048 page`);
}

// ---------------------------------------------------------------- l2_art.lua
const r2 = v => Math.round(v * 100) / 100;
let lua = `-- l2_art.lua: GENERATED by tools/l2gfx/build.js - do not edit by hand.
-- Every image of the Level 2 atlases: size in design px (25 px = 1 m at the hero's depth), its ground contact point
-- (ax from the left, ay from the bottom, design px), s = atlas px per design px, a = atlas index in M.ATLASES.
-- Vector art (docs/art_style.md) is cropped to its opaque area; legacy pixel art (s = 2) is waiting to be redrawn.
local M = {}

M.PX_PER_M = 25
M.ATLASES = { ${ATLASES.map(a => `"${a}"`).join(', ')} }

M.img = {
`;
for (const n of Object.keys(META)) { const m = META[n]; lua += `    ${n} = { w = ${r2(m.w)}, h = ${r2(m.h)}, ax = ${r2(m.ax)}, ay = ${r2(m.ay)}, s = ${m.s}, a = ${m.a} },\n`; }
lua += '}\n\n-- images drawn by another one (the wet run reuses the run cycle; the director tints it)\nM.alias = {\n';
for (const [a, b] of Object.entries(ALIAS)) lua += `    ${a} = "${b}",\n`;
lua += '}\nfor k, v in pairs(M.alias) do M.img[k] = M.img[v] end\n\n';
let tail = LEGACY.tail.replace(/M\.RUN_FRAMES, M\.JUMP_FRAMES, M\.SLIDE_FRAMES, M\.STUMBLE_FRAMES = \d+/, `M.RUN_FRAMES, M.JUMP_FRAMES, M.SLIDE_FRAMES, M.STUMBLE_FRAMES = ${hero.RUN}`)
  .replace(/runw = \d+/, `runw = ${hero.RUN}`);
lua += tail;
fs.writeFileSync(path.join(ROOT, 'main', 'level2', 'l2_art.lua'), lua);

// ---------------------------------------------------------------- HUD icons (main/level2/l2_hud.atlas, GUI textures)
{
  const HUD = path.join(ROOT, 'assets', 'level2', 'hud');
  fs.mkdirSync(HUD, { recursive: true });
  const icons = {
    hud_ball: `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="b" cx="24" cy="22" r="40" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f6ff9a"/><stop offset="0.4" stop-color="#d6ef3a"/><stop offset="1" stop-color="#8fae22"/></radialGradient></defs>` +
      `<circle cx="32" cy="32" r="27" fill="url(#b)" stroke="${L.INK}" stroke-width="4"/><path d="M8 24 Q32 34 24 58 M40 6 Q32 30 56 40" fill="none" stroke="#fbfff0" stroke-width="4" stroke-linecap="round"/><ellipse cx="22" cy="20" rx="6" ry="4" fill="#fff" opacity="0.8"/></svg>`,
    hud_pause: `<svg xmlns="http://www.w3.org/2000/svg" width="76" height="76" viewBox="0 0 76 76"><circle cx="38" cy="38" r="34" fill="#0d121c" fill-opacity="0.55" stroke="#ffffff" stroke-opacity="0.85" stroke-width="3"/>` +
      `<rect x="26" y="23" width="8" height="30" rx="3" fill="#ffffff"/><rect x="42" y="23" width="8" height="30" rx="3" fill="#ffffff"/></svg>`,
    btn_round: `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect x="2" y="2" width="92" height="92" rx="26" fill="#ffffff"/><rect x="2" y="60" width="92" height="34" rx="0" fill="#000000" opacity="0" /></svg>`,
  };
  let atlas = '';
  for (const [n, svg] of Object.entries(icons)) {
    const f = path.join(HUD, n + '.png');
    fs.writeFileSync(f, L.encodePng(L.raster(svg)));
    atlas += `images {\n  image: "/${path.relative(ROOT, f).split(path.sep).join('/')}"\n}\n`;
  }
  fs.writeFileSync(path.join(ROOT, 'main', 'level2', 'l2_hud.atlas'), atlas + 'margin: 2\nextrude_borders: 2\ninner_padding: 0\n');
}

// ---------------------------------------------------------------- previews
const item = n => ({ img: IMAGES[n], label: n });
fs.writeFileSync(path.join(__dirname, 'preview_hero.png'), L.sheet(Object.keys(IMAGES).filter(n => /^(tom|bob7|stacey)_/.test(n)).map(item), { cell: [180, 230], maxW: 2000 }));
fs.writeFileSync(path.join(__dirname, 'preview_forest.png'), L.sheet(Object.keys(IMAGES).filter(n => !/^(tom|bob7|stacey)_/.test(n)).map(item), { z: 0.5, maxW: 2000 }));
console.log('wrote l2_art.lua, atlases, previews');
