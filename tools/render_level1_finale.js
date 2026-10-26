#!/usr/bin/env node
// tools/render_level1_finale.js
// Dev-only: draws the art of the end of Level 1 (main/level1/: the red sedan at 100 m, the boarding zone, cutscene 2's
// cabin cut-in, a few particles) as SVG and rasterises it with resvg. Same ink colour and cold top-left night light as
// render_sprites.js / render_level1.js; the sedan follows the shape and red paint of the traffic sedan (assets/sedan_normal.png)
// but is drawn at twice its density and split into parts so the driver's door can open and the hero can disappear
// under the roof.
//
//   1. red sedan, strict top-down, front UP, canvas 192x400: body (driver's door cut out: sill + seat show through), the
//      driver's door (own small canvas, hinge at its front end), roof + glass (drawn above the hero), shadow, lights
//   2. boarding zone: ring + soft fill + arrow (additive), particles: dust puff, spark
//   3. cutscene 2 cut-in (gui, 1024x508 like the stage-2 cabin): the cabin from the driver's seat (windshield, night road,
//      side window, dashboard), backlight overlay, tachometer needle, steering wheel, the hero's hand at the ignition key
//      (3 frames: holding / turning / straining), headlight beams, a burger pressed against the side glass, mirror
//
// Writes assets/level1/finale/*.png, main/level1/l1_finale.atlas (world), main/level1/l1_inset2.atlas (gui),
// main/level1/l1_finale_art.lua (GENERATED anchors), tools/preview_level1_finale.png
//
//     node tools/render_level1_finale.js        (from the project root; needs `cd tools && npm install` once)
// TODO(art): the hand has no fingers animation beyond the 3 frames; the burger at the window is a single pressed pose.
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'level1', 'finale');
fs.mkdirSync(OUT, { recursive: true });

const INK = '#1c1f2e';                  // render_sprites.js OUTLINE_COLOR
const SKIN = '#f1c39d', SHIRT = '#f3f1ec', FOLD = '#c9c3b8';       // the hero (render_sprites.js PLAYER.colors)
const BUN = '#e8952e', SEED = '#fbf0d2', LETTUCE = '#4fb33c', CHEESE = '#ffc632', PATTY = '#6e3b1f';   // burger colours
const RED = { hi: '#ff6a5c', base: '#d8312b', mid: '#b6221f', dark: '#7c1514', deep: '#4a0b0c' };

const f1 = v => Math.round(v * 10) / 10;
const svgDoc = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const files = {}, sizes = {}, opaque = {};
function raster(svg) {
    const r = new Resvg(svg, { fitTo: { mode: 'original' }, font: { loadSystemFonts: false } }).render();
    return r;
}
function bbox(r) {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    const px = r.pixels, W = r.width, H = r.height;     // the getter copies the buffer: read it once
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (px[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
function save(name, w, h, body) {
    if (process.env.DEBUG_ART) console.log('render', name, w, h);
    const r = raster(svgDoc(w, h, body));
    const f = path.join(OUT, name + '.png');
    fs.writeFileSync(f, r.asPng());
    files[name] = f; sizes[name] = [w, h]; opaque[name] = bbox(r);
    return r;
}
const rel = f => '/' + path.relative(ROOT, f).split(path.sep).join('/');
const dataUri = name => 'data:image/png;base64,' + fs.readFileSync(files[name]).toString('base64');

// ═════════════════════════════════════════════ 1. RED SEDAN ═════════════════════════════════════════════
// canvas 192x400, centre (96, 200), front up; "local" = x right, y up from the centre (art px)
const SW = 192, SH = 400;
const B = { x0: 38, x1: 154, y0: 70, y1: 330 };            // body box
const DOOR = { x0: 36, x1: 54, y0: 160, y1: 230 };          // driver's (front-left) door, outer panel + side glass
const SEAT = [70, 196];                                     // driver's seat under the roof
const ROOF = { x0: 54, x1: 138, y0: 186, y1: 262 };
const loc = (x, y) => [f1(x - SW / 2), f1(SH / 2 - y)];

const BODY_D = (() => {
    const { x0, x1, y0, y1 } = B;
    return `M${x0 + 30} ${y0} Q96 ${y0 - 7} ${x1 - 30} ${y0} Q${x1 - 2} ${y0 + 4} ${x1} ${y0 + 34} L${x1 + 1} ${y1 - 30} ` +
        `Q${x1} ${y1 - 2} ${x1 - 26} ${y1} Q96 ${y1 + 4} ${x0 + 26} ${y1} Q${x0} ${y1 - 2} ${x0 - 1} ${y1 - 30} L${x0} ${y0 + 34} Q${x0 + 2} ${y0 + 4} ${x0 + 30} ${y0} Z`;
})();

const DEFS = `
  <linearGradient id="paint" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${RED.hi}"/><stop offset=".14" stop-color="${RED.base}"/><stop offset=".55" stop-color="${RED.mid}"/>
    <stop offset=".88" stop-color="${RED.dark}"/><stop offset="1" stop-color="${RED.deep}"/></linearGradient>
  <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#5d7898"/><stop offset=".4" stop-color="#28374f"/><stop offset="1" stop-color="#0b1220"/></linearGradient>
  <linearGradient id="roofg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f0544a"/><stop offset=".5" stop-color="${RED.base}"/><stop offset="1" stop-color="${RED.dark}"/></linearGradient>
  <linearGradient id="refl" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#eaf2ff" stop-opacity="0"/><stop offset=".5" stop-color="#eaf2ff" stop-opacity=".55"/><stop offset="1" stop-color="#eaf2ff" stop-opacity="0"/></linearGradient>
  <radialGradient id="sheen" cx="60" cy="110" r="260" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#ffe0dc" stop-opacity=".28"/><stop offset=".55" stop-color="#ffe0dc" stop-opacity=".05"/><stop offset="1" stop-color="#ffe0dc" stop-opacity="0"/></radialGradient>
  <linearGradient id="lens" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset="1" stop-color="#9aa6ba"/></linearGradient>
  <linearGradient id="tail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a4a"/><stop offset="1" stop-color="#8a0d10"/></linearGradient>
  <filter id="b2"><feGaussianBlur stdDeviation="2"/></filter><filter id="b4"><feGaussianBlur stdDeviation="4"/></filter>
  <clipPath id="bodyClip"><path d="${BODY_D}"/></clipPath>`;

const WS = `M58 152 L134 152 L144 186 L48 186 Z`;          // windshield
const RW = `M50 262 L142 262 L136 288 L56 288 Z`;          // rear window
const SIDE_L = `M42 162 L50 186 L50 262 L42 280 Z`;         // side glass strip, left
const SIDE_R = `M150 162 L142 186 L142 262 L150 280 Z`;

function wheels() {
    return [[34, 118], [158, 118], [34, 284], [158, 284]].map(([x, y]) =>
        `<rect x="${x - 7}" y="${y - 22}" width="14" height="44" rx="5" fill="#15171d" stroke="${INK}" stroke-width="2"/>`).join('');
}

// roof + glass: the top layer (the hero slips under it)
function roofLayer() {
    return `
    <path d="${WS}" fill="url(#glass)" stroke="${INK}" stroke-width="2"/>
    <path d="M64 154 L84 154 L64 184 L52 184 Z" fill="url(#refl)" opacity=".45"/>
    <path d="M96 154 L104 154 L90 184 L82 184 Z" fill="url(#refl)" opacity=".22"/>
    <path d="M68 182 L92 177 M104 182 L128 177" stroke="#0a0c11" stroke-width="2" stroke-linecap="round"/>
    <path d="${RW}" fill="url(#glass)" stroke="${INK}" stroke-width="2"/>
    ${[268, 274, 280].map(y => `<path d="M62 ${y} L130 ${y}" stroke="#3a1210" stroke-width=".8" opacity=".7"/>`).join('')}
    <path d="${SIDE_R}" fill="#121a2a" stroke="${INK}" stroke-width="1.6"/>
    <rect x="${ROOF.x0 - 4}" y="${ROOF.y0}" width="${ROOF.x1 - ROOF.x0 + 8}" height="${ROOF.y1 - ROOF.y0}" rx="9" fill="url(#roofg)" stroke="${INK}" stroke-width="2"/>
    <rect x="${ROOF.x0 + 4}" y="${ROOF.y0 + 6}" width="${ROOF.x1 - ROOF.x0 - 8}" height="${ROOF.y1 - ROOF.y0 - 12}" rx="6" fill="#ff8c80" opacity=".16"/>
    <ellipse cx="76" cy="206" rx="22" ry="14" fill="#ffe6e2" opacity=".22" filter="url(#b4)"/>
    <path d="M${ROOF.x0} ${ROOF.y0 + 8} L${ROOF.x0} ${ROOF.y1 - 8}" stroke="#ffb0a6" stroke-width="1.4" opacity=".6"/>`;
}

function bodyLayer() {
    return `
  ${wheels()}
  <path d="${BODY_D}" fill="url(#paint)"/>
  <g clip-path="url(#bodyClip)">
    <path d="${BODY_D}" fill="none" stroke="#2a0606" stroke-width="12" opacity=".45" filter="url(#b4)"/>
    <path d="M60 80 Q96 74 132 80" stroke="#5a0e0e" stroke-width="1.4" fill="none" opacity=".7"/>
    <path d="M78 84 Q75 116 77 148" stroke="#ff9a8e" stroke-width="1.6" fill="none" opacity=".5"/>
    <path d="M114 84 Q117 116 115 148" stroke="#5a0e0e" stroke-width="1.4" fill="none" opacity=".6"/>
    <path d="M58 298 L134 298" stroke="#5a0e0e" stroke-width="1.4" opacity=".6"/>
    <!-- the driver's door opening: dark sill, the seat cushion and the floor (the door covers it when shut) -->
    <rect x="${DOOR.x0}" y="${DOOR.y0}" width="${DOOR.x1 - DOOR.x0 + 4}" height="${DOOR.y1 - DOOR.y0}" fill="#160608"/>
    <rect x="${DOOR.x0 + 3}" y="${DOOR.y0 + 4}" width="${DOOR.x1 - DOOR.x0 - 2}" height="${DOOR.y1 - DOOR.y0 - 8}" rx="3" fill="#24262e"/>
    <rect x="${DOOR.x1 - 6}" y="${DOOR.y0 + 18}" width="16" height="44" rx="5" fill="#3b3f4c" stroke="#0c0d11" stroke-width="1.4"/>
    <path d="M${DOOR.x0 + 2} ${DOOR.y0 + 2} L${DOOR.x0 + 2} ${DOOR.y1 - 2}" stroke="#5a0e0e" stroke-width="2"/>
    <path d="M37 ${DOOR.y1 + 2} L52 ${DOOR.y1 + 3} M155 ${DOOR.y1 + 2} L140 ${DOOR.y1 + 3}" stroke="#3a0a0a" stroke-width="1.5"/>
    <path d="${SIDE_L}" fill="none"/>
    <rect width="${SW}" height="${SH}" fill="url(#sheen)"/>
    <path d="M44 100 L62 76 L80 76 L52 126 Z" fill="#fff1ee" opacity=".14" filter="url(#b2)"/>
  </g>
  <path d="${BODY_D}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
  <!-- headlights, taillights, plates, mirrors -->
  <path d="M46 78 L72 70 L74 80 L50 88 Z" fill="url(#lens)" stroke="${INK}" stroke-width="1.6"/>
  <path d="M146 78 L120 70 L118 80 L142 88 Z" fill="url(#lens)" stroke="${INK}" stroke-width="1.6"/>
  <path d="M52 79 L68 74" stroke="#fff" stroke-width="1.6" opacity=".8"/>
  <path d="M44 312 L66 318 L64 330 L48 328 Z" fill="url(#tail)" stroke="${INK}" stroke-width="1.6"/>
  <path d="M148 312 L126 318 L128 330 L144 328 Z" fill="url(#tail)" stroke="${INK}" stroke-width="1.6"/>
  <rect x="80" y="328" width="32" height="7" rx="1.5" fill="#e8ebef" stroke="${INK}" stroke-width="1.2"/>
  <path d="M40 150 L26 152 Q20 158 26 164 L40 164 Z" fill="url(#paint)" stroke="${INK}" stroke-width="1.8"/>
  <path d="M152 150 L166 152 Q172 158 166 164 L152 164 Z" fill="${RED.dark}" stroke="${INK}" stroke-width="1.8"/>`;
}

save('l1f_sedan_body', SW, SH, `<defs>${DEFS}</defs>${bodyLayer()}`);
save('l1f_sedan_roof', SW, SH, `<defs>${DEFS}</defs>${roofLayer()}`);
// the closed car as one picture (for the preview and as a fallback)
save('l1f_sedan_full', SW, SH, `<defs>${DEFS}</defs>${bodyLayer()}
  <g transform="translate(0 0)"><path d="M${DOOR.x0} ${DOOR.y0 + 2} L${DOOR.x0 + 8} ${DOOR.y0} L${DOOR.x0 + 8} ${DOOR.y1} L${DOOR.x0 + 2} ${DOOR.y1 - 2} Z" fill="url(#paint)"/></g>${roofLayer()}`);

// the door: its own canvas, hinge (front-outer corner) at HINGE; drawn closed (vertical), the code turns it
const DW = 28, DH = 80, HINGE = [8, 5];
{
    const ox = DOOR.x0 - HINGE[0] + 2, oy = DOOR.y0 - HINGE[1];   // body px -> door canvas px
    const p = (x, y) => `${f1(x - ox)} ${f1(y - oy)}`;
    save('l1f_sedan_door', DW, DH, `<defs>${DEFS}</defs>
      <path d="M${p(DOOR.x0, DOOR.y0 + 2)} L${p(DOOR.x0 + 8, DOOR.y0)} L${p(DOOR.x0 + 8, DOOR.y1)} L${p(DOOR.x0 + 2, DOOR.y1 - 2)} Z" fill="${RED.base}" stroke="${INK}" stroke-width="2"/>
      <path d="M${p(DOOR.x0 + 8, DOOR.y0 + 2)} L${p(DOOR.x1 - 4, DOOR.y0 + 8)} L${p(DOOR.x1 - 4, DOOR.y1 - 2)} L${p(DOOR.x0 + 8, DOOR.y1)} Z" fill="url(#glass)" stroke="${INK}" stroke-width="1.6"/>
      <path d="M${p(DOOR.x0 + 3, DOOR.y0 + 8)} L${p(DOOR.x0 + 3, DOOR.y1 - 8)}" stroke="${RED.hi}" stroke-width="1.4" opacity=".8"/>
      <rect x="${f1(DOOR.x0 + 1 - ox)}" y="${f1(DOOR.y0 + 40 - oy)}" width="4" height="11" rx="1.5" fill="#d9dde3" stroke="${INK}" stroke-width="1"/>`);
}
save('l1f_sedan_shadow', 96, 200, `<defs><filter id="b"><feGaussianBlur stdDeviation="6"/></filter></defs>
  <rect x="16" y="14" width="64" height="172" rx="22" fill="#000" opacity=".6" filter="url(#b)"/>`);
save('l1f_glow', 64, 64, `<defs><radialGradient id="g"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="64" height="64" fill="url(#g)"/>`);
save('l1f_beam', 128, 256, `<defs><linearGradient id="c" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff4dc" stop-opacity=".8"/><stop offset=".4" stop-color="#fff0d0" stop-opacity=".3"/><stop offset="1" stop-color="#fff0d0" stop-opacity="0"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="6"/></filter></defs>
  <path d="M52 256 L76 256 L124 8 L4 8 Z" fill="url(#c)" filter="url(#b)"/>`);

// ═════════════════════════════════════════════ 2. ZONE, ARROW, PARTICLES ═════════════════════════════════════════════
save('l1f_zone_ring', 160, 160, `<defs><filter id="g"><feGaussianBlur stdDeviation="5"/></filter></defs>
  <circle cx="80" cy="80" r="62" fill="none" stroke="#ffd65a" stroke-width="14" opacity=".55" filter="url(#g)"/>
  <circle cx="80" cy="80" r="62" fill="none" stroke="#fff3b8" stroke-width="5"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return `<path d="M${f1(80 + Math.cos(a) * 50)} ${f1(80 + Math.sin(a) * 50)} L${f1(80 + Math.cos(a) * 44)} ${f1(80 + Math.sin(a) * 44)}" stroke="#fff3b8" stroke-width="4" stroke-linecap="round" opacity=".8"/>`; }).join('')}`);
save('l1f_zone_fill', 128, 128, `<defs><radialGradient id="g"><stop offset="0" stop-color="#ffe680" stop-opacity=".75"/><stop offset=".6" stop-color="#ffc83a" stop-opacity=".3"/><stop offset="1" stop-color="#ffb020" stop-opacity="0"/></radialGradient></defs><circle cx="64" cy="64" r="64" fill="url(#g)"/>`);
save('l1f_arrow', 72, 80, `<defs><filter id="g"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <path d="M14 18 L36 44 L58 18" fill="none" stroke="#ffd65a" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity=".5" filter="url(#g)"/>
  <path d="M14 18 L36 44 L58 18" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M14 18 L36 44 L58 18" fill="none" stroke="#fff1a8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M14 40 L36 66 L58 40" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
  <path d="M14 40 L36 66 L58 40" fill="none" stroke="#ffd65a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`);
save('l1f_dust', 48, 48, `<defs><radialGradient id="g"><stop offset="0" stop-color="#b9b3a8" stop-opacity=".9"/><stop offset=".6" stop-color="#8d877d" stop-opacity=".45"/><stop offset="1" stop-color="#6d675e" stop-opacity="0"/></radialGradient></defs><circle cx="24" cy="24" r="23" fill="url(#g)"/>`);
save('l1f_spark', 24, 24, `<path d="M12 1 L14 10 L23 12 L14 14 L12 23 L10 14 L1 12 L10 10 Z" fill="#fff6c8" stroke="#ffb030" stroke-width="1.2"/>`);

// ═════════════════════════════════════════════ 3. CUTSCENE 2 CABIN (gui) ═════════════════════════════════════════════
const OW = 1024, OH = 508;
const TACHO = [440, 336], SPEEDO = [584, 336], DIAL_R = 60;
const IGN = [706, 404];                          // ignition key slot (right of the column)
const WHEEL_C = [512, 520], WHEEL_R = 250;
const SIDE_WIN = [70, 190];                      // centre of the driver's side window (left)
const MIRROR = [512, 46];

function dial(c, lit, n, red) {
    let s = `<circle cx="${c[0]}" cy="${c[1]}" r="${DIAL_R}" fill="#07090e" stroke="#2c3240" stroke-width="5"/>`;
    for (let i = 0; i <= n; i++) {
        const a = (-220 + i * 260 / n) * Math.PI / 180;
        const r0 = DIAL_R - 8, r1 = DIAL_R - (i % 2 ? 15 : 21);
        const col = red && i >= n - 2 ? '#ff4a3a' : (lit ? '#bff6ff' : '#3a4250');
        s += `<path d="M${f1(c[0] + Math.cos(a) * r0)} ${f1(c[1] + Math.sin(a) * r0)} L${f1(c[0] + Math.cos(a) * r1)} ${f1(c[1] + Math.sin(a) * r1)}" stroke="${col}" stroke-width="${i % 2 ? 2 : 3.4}" stroke-linecap="round"/>`;
    }
    s += `<circle cx="${c[0]}" cy="${c[1]}" r="9" fill="#1b1f28" stroke="#3a4250" stroke-width="2"/>`;
    return s;
}

// cabin: windshield with the night road, side window, pillars, roof liner, dashboard with the cluster (unlit)
save('l1f_cab_bg', OW, OH, `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070f"/><stop offset="1" stop-color="#121a2c"/></linearGradient>
    <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151a24"/><stop offset="1" stop-color="#2a303c"/></linearGradient>
    <linearGradient id="dash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262a33"/><stop offset=".2" stop-color="#16181e"/><stop offset="1" stop-color="#0b0c10"/></linearGradient>
    <linearGradient id="pillar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a1c22"/><stop offset="1" stop-color="#2b2e36"/></linearGradient>
    <filter id="b3"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <rect width="${OW}" height="${OH}" fill="#0a0b10"/>
  <!-- outside: sky, forest walls, the road toward the horizon -->
  <rect x="120" y="20" width="790" height="250" fill="url(#sky)"/>
  <path d="M120 150 L380 140 L420 160 L120 250 Z" fill="#05080a"/><path d="M910 150 L640 140 L600 160 L910 250 Z" fill="#05080a"/>
  ${Array.from({ length: 14 }, (_, i) => `<path d="M${130 + i * 18} ${150 - (i % 3) * 8} l9 -38 l9 38 Z" fill="#06090c"/><path d="M${880 - i * 18} ${150 - (i % 2) * 10} l-9 -36 l-9 36 Z" fill="#06090c"/>`).join('')}
  <path d="M470 150 L554 150 L860 270 L160 270 Z" fill="url(#road)"/>
  ${[0, 1, 2].map(i => `<path d="M${f1(510 - i * 1)} ${152 + i * 38} l${2 + i * 2} 0 l${3 + i * 3} ${20 + i * 8} l${-(7 + i * 7)} 0 Z" fill="#c8ccd2" opacity="${0.5 + i * 0.15}"/>`).join('')}
  <path d="M470 150 L160 270 M554 150 L860 270" stroke="#c8ccd2" stroke-width="3" opacity=".35"/>
  <!-- the driver's side window (left): darkness, a few drops -->
  <path d="M0 70 L96 56 L130 270 L0 300 Z" fill="#070b14" stroke="${INK}" stroke-width="3"/>
  ${Array.from({ length: 10 }, (_, i) => `<circle cx="${18 + (i * 37) % 100}" cy="${90 + (i * 53) % 190}" r="${1 + (i % 3)}" fill="#9fb6d8" opacity=".25"/>`).join('')}
  <!-- pillars, roof liner, windshield frame -->
  <path d="M96 0 L150 0 L200 270 L140 290 Z" fill="url(#pillar)" stroke="${INK}" stroke-width="3"/>
  <path d="M928 0 L874 0 L824 270 L884 290 Z" fill="url(#pillar)" stroke="${INK}" stroke-width="3"/>
  <rect x="0" y="0" width="${OW}" height="22" fill="#24262d"/><path d="M0 22 L${OW} 22" stroke="${INK}" stroke-width="3"/>
  <path d="M1024 70 L928 56 L894 270 L1024 300 Z" fill="#0b0f18" stroke="${INK}" stroke-width="3"/>
  <!-- dashboard -->
  <path d="M0 300 Q140 252 330 262 L694 262 Q884 252 1024 300 L1024 508 L0 508 Z" fill="url(#dash)" stroke="${INK}" stroke-width="3"/>
  <path d="M40 300 Q160 268 330 274 L694 274 Q864 268 984 300" stroke="#3a3e48" stroke-width="2" fill="none"/>
  <!-- cluster hood and dials (unlit) -->
  <path d="M352 286 Q512 250 672 286 L668 410 L356 410 Z" fill="#101218" stroke="${INK}" stroke-width="3"/>
  ${dial(TACHO, false, 8, true)}${dial(SPEEDO, false, 12, false)}
  <rect x="490" y="380" width="44" height="16" rx="3" fill="#0b0d12" stroke="#262a33" stroke-width="2"/>
  <!-- column, ignition barrel -->
  <path d="M470 420 L554 420 L580 508 L444 508 Z" fill="#14161b" stroke="${INK}" stroke-width="3"/>
  <circle cx="${IGN[0]}" cy="${IGN[1]}" r="20" fill="#2a2d35" stroke="${INK}" stroke-width="3"/>
  <circle cx="${IGN[0]}" cy="${IGN[1]}" r="10" fill="#8d939e" stroke="${INK}" stroke-width="2"/>
  <!-- vents, glovebox line -->
  <rect x="190" y="320" width="110" height="38" rx="8" fill="#0d0e12" stroke="#2a2d35" stroke-width="2"/>
  <rect x="740" y="320" width="110" height="38" rx="8" fill="#0d0e12" stroke="#2a2d35" stroke-width="2"/>
  ${[0, 1, 2, 3].map(i => `<path d="M${196 + i * 26} 326 l0 26 M${746 + i * 26} 326 l0 26" stroke="#24272e" stroke-width="3"/>`).join('')}`);

// backlight: the lit marks of the dials + the warning lamps + soft glow (additive over the unlit dash)
save('l1f_dash_lit', OW, OH, `<defs><filter id="b6"><feGaussianBlur stdDeviation="6"/></filter></defs>
  <ellipse cx="512" cy="336" rx="190" ry="80" fill="#3fd8ff" opacity=".22" filter="url(#b6)"/>
  ${dial(TACHO, true, 8, true)}${dial(SPEEDO, true, 12, false)}
  <rect x="492" y="382" width="40" height="12" rx="2" fill="#56f0ff" opacity=".5"/>`);
save('l1f_warn', 120, 40, `<circle cx="20" cy="20" r="11" fill="#ff3a2a"/><rect x="44" y="10" width="26" height="20" rx="3" fill="#ffb21f"/><circle cx="100" cy="20" r="11" fill="#ff3a2a"/>`);
save('l1f_needle', 12, 64, `<path d="M6 2 L9 56 L6 62 L3 56 Z" fill="#ff4a2e" stroke="#2a0a06" stroke-width="1.2"/>`);
// headlights on the road ahead (additive)
save('l1f_cab_beam', 512, 160, `<defs><radialGradient id="g" cx=".5" cy="1" r=".9"><stop offset="0" stop-color="#fff2c8" stop-opacity=".7"/><stop offset=".6" stop-color="#ffe9b0" stop-opacity=".18"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient></defs>
  <path d="M60 160 L220 0 L292 0 L452 160 Z" fill="url(#g)"/>`);

// steering wheel (the lower half is off the canvas: its centre sits at the bottom edge)
{
    const [cx, cy] = WHEEL_C, R = WHEEL_R;
    save('l1f_wheel', 560, 300, `<defs><linearGradient id="w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3d46"/><stop offset="1" stop-color="#0d0e12"/></linearGradient></defs>
      <g transform="translate(${280 - cx} ${0 - (cy - R) + 12})">
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${INK}" stroke-width="40"/>
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#w)" stroke-width="32"/>
        <path d="M${cx - R + 10} ${cy - 30} Q${cx} ${cy - 60} ${cx + R - 10} ${cy - 30}" stroke="${INK}" stroke-width="40" fill="none"/>
        <path d="M${cx - R + 10} ${cy - 30} Q${cx} ${cy - 60} ${cx + R - 10} ${cy - 30}" stroke="#23252c" stroke-width="32" fill="none"/>
        <circle cx="${cx}" cy="${cy - 40}" r="56" fill="#1b1d23" stroke="${INK}" stroke-width="4"/>
        <path d="M${cx - 160} ${cy - R + 14} Q${cx} ${cy - R - 8} ${cx + 160} ${cy - R + 14}" stroke="#7d8494" stroke-width="3" fill="none" opacity=".6"/>
      </g>`);
}

// the hero's hand on the key (canvas 256x256, the key slot at KEY_PX). pose: 0 hold, 1 turned, 2 straining
const HAND_W = 256, KEY_PX = [96, 120];
function hand(pose) {
    const turn = [0, 38, 48][pose], tense = pose === 2;
    const k = `rotate(${turn} ${KEY_PX[0]} ${KEY_PX[1]})`;
    const shake = tense ? 'translate(1.5 -1)' : '';
    return `<g transform="${shake}">
      <!-- sleeve from the lower right -->
      <path d="M150 256 L256 256 L256 176 L196 150 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="4"/>
      <path d="M200 160 L236 256" stroke="${FOLD}" stroke-width="5"/>
      <g transform="${k}">
        <!-- key: head + blade into the slot -->
        <rect x="${KEY_PX[0] - 18}" y="${KEY_PX[1] - 7}" width="36" height="14" rx="4" fill="#c4c9d2" stroke="${INK}" stroke-width="3"/>
        <circle cx="${KEY_PX[0] + 22}" cy="${KEY_PX[1]}" r="14" fill="#2b2f38" stroke="${INK}" stroke-width="3"/>
        <!-- fingers pinching the key head -->
        <path d="M${KEY_PX[0] + 8} ${KEY_PX[1] - 30} q22 -8 38 6 q8 10 -2 22 l-30 6 Z" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>
        <path d="M${KEY_PX[0] + 10} ${KEY_PX[1] + 12} q26 14 44 0 q6 -10 -4 -16 l-34 0 Z" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>
      </g>
      <!-- the back of the hand toward the sleeve -->
      <path d="M${KEY_PX[0] + 34} ${KEY_PX[1] - 24} Q${KEY_PX[0] + 96} ${KEY_PX[1] - 40} 200 150 L170 214 Q${KEY_PX[0] + 70} ${KEY_PX[1] + 50} ${KEY_PX[0] + 40} ${KEY_PX[1] + 16} Z"
            fill="${SKIN}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      ${tense ? `<path d="M${KEY_PX[0] + 70} ${KEY_PX[1] - 6} q12 4 22 0 M${KEY_PX[0] + 74} ${KEY_PX[1] + 8} q12 4 22 0" stroke="#c98a66" stroke-width="3" fill="none"/>
        <path d="M60 70 l-14 -12 M74 58 l-6 -16 M44 92 l-18 -4" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/>` : ''}
      <path d="M${KEY_PX[0] + 60} ${KEY_PX[1] - 26} q30 -4 52 14" stroke="#ffe2c8" stroke-width="3" fill="none" opacity=".7"/>
    </g>`;
}
['hold', 'turn', 'strain'].forEach((n, i) => save('l1f_hand_' + n, HAND_W, HAND_W, hand(i)));

// a burger pressed against the side glass (squashed bun, eyes, two palms)
save('l1f_face', 200, 220, `
  <g>
    <ellipse cx="100" cy="150" rx="88" ry="30" fill="${PATTY}" stroke="${INK}" stroke-width="5"/>
    <path d="M18 138 q20 16 40 0 q20 16 40 0 q20 16 40 0 q20 16 40 0" fill="${LETTUCE}" stroke="${INK}" stroke-width="4"/>
    <path d="M30 128 L170 128 L150 146 L52 146 Z" fill="${CHEESE}" stroke="${INK}" stroke-width="4"/>
    <path d="M12 130 Q14 40 100 34 Q186 40 188 130 Z" fill="${BUN}" stroke="${INK}" stroke-width="5"/>
    ${[[60, 60], [96, 50], [134, 62], [78, 84], [120, 82]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="${SEED}" stroke="${INK}" stroke-width="1.5"/>`).join('')}
    <ellipse cx="74" cy="108" rx="16" ry="18" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="78" cy="112" r="7" fill="${INK}"/>
    <ellipse cx="126" cy="108" rx="16" ry="18" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="122" cy="112" r="7" fill="${INK}"/>
    <path d="M56 86 L88 96 M144 86 L112 96" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="100" cy="150" rx="26" ry="9" fill="#5c1717" stroke="${INK}" stroke-width="3"/>
    <!-- palms flat on the glass -->
    <ellipse cx="22" cy="176" rx="22" ry="26" fill="#7a4a26" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="178" cy="176" rx="22" ry="26" fill="#7a4a26" stroke="${INK}" stroke-width="4"/>
    <!-- smear of breath on the glass -->
    <ellipse cx="100" cy="196" rx="60" ry="14" fill="#cfe0ff" opacity=".18"/>
  </g>`);
// rear-view mirror: two angry buns behind the car
save('l1f_mirror', 240, 76, `<rect x="4" y="6" width="232" height="64" rx="18" fill="#0b0e15" stroke="${INK}" stroke-width="5"/>
  <rect x="14" y="14" width="212" height="48" rx="12" fill="#18202e"/>
  ${[[86, 48], [150, 46]].map(([x, y]) => `<path d="M${x - 26} ${y + 6} Q${x - 24} ${y - 22} ${x} ${y - 24} Q${x + 24} ${y - 22} ${x + 26} ${y + 6} Z" fill="#9a5c22" stroke="${INK}" stroke-width="3"/>
    <path d="M${x - 12} ${y - 8} l8 3 M${x + 12} ${y - 8} l-8 3" stroke="${INK}" stroke-width="3"/>`).join('')}
  <path d="M30 20 L70 20" stroke="#cfe0ff" stroke-width="3" opacity=".3"/>`);

// ═════════════════════════════════════════════ OUTPUT ═════════════════════════════════════════════
const ATLAS_TAIL = 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n';
const img = n => `images {\n  image: "${rel(files[n])}"\n}\n`;
const WORLD = ['l1f_sedan_body', 'l1f_sedan_roof', 'l1f_sedan_full', 'l1f_sedan_door', 'l1f_sedan_shadow', 'l1f_glow', 'l1f_beam',
    'l1f_zone_ring', 'l1f_zone_fill', 'l1f_arrow', 'l1f_dust', 'l1f_spark'];
const GUI = ['l1f_cab_bg', 'l1f_dash_lit', 'l1f_warn', 'l1f_needle', 'l1f_cab_beam', 'l1f_wheel', 'l1f_hand_hold', 'l1f_hand_turn',
    'l1f_hand_strain', 'l1f_face', 'l1f_mirror'];
fs.writeFileSync(path.join(ROOT, 'main', 'level1', 'l1_finale.atlas'), WORLD.map(img).join('') + ATLAS_TAIL);
fs.writeFileSync(path.join(ROOT, 'main', 'level1', 'l1_inset2.atlas'), GUI.map(img).join('') + ATLAS_TAIL);

// GENERATED anchors (art px; "local" = x right, y up from the canvas centre)
const ob = opaque.l1f_sedan_body;
const cab = (p) => `{ ${f1(p[0] - OW / 2)}, ${f1(OH / 2 - p[1])} }`;
const lua = `-- GENERATED by tools/render_level1_finale.js - do not edit by hand (re-run the tool instead).
-- Art px; sedan "local" = x right, y up from the centre of its 192x400 canvas (front up); cabin = gui px from the centre
-- of the 1024x508 cut-in picture.
local M = {}
M.sedan = {
    canvas = { ${SW}, ${SH} },
    opaque = { w = ${ob.w}, h = ${ob.h} },                 -- body size (sets the go scale like a traffic car)
    door_hinge = { ${loc(DOOR.x0 + 2, DOOR.y0)[0]}, ${loc(DOOR.x0 + 2, DOOR.y0)[1]} },    -- the door turns around this point
    door_sprite = { ${f1(DW / 2 - HINGE[0])}, ${f1(HINGE[1] - DH / 2)} },  -- door sprite centre from its hinge
    door_len = ${DOOR.y1 - DOOR.y0},
    door_mid = { ${loc(DOOR.x0, (DOOR.y0 + DOOR.y1) / 2)[0]}, ${loc(DOOR.x0, (DOOR.y0 + DOOR.y1) / 2)[1]} },   -- outside of the door, middle
    seat = { ${loc(SEAT[0], SEAT[1])[0]}, ${loc(SEAT[0], SEAT[1])[1]} },
    head = { { ${loc(60, 76).join(', ')} }, { ${loc(132, 76).join(', ')} } },
    tail = { { ${loc(56, 322).join(', ')} }, { ${loc(136, 322).join(', ')} } },
    roof = { ${loc(96, (ROOF.y0 + ROOF.y1) / 2).join(', ')} },
    hood = { ${loc(96, 110).join(', ')} },
    front = ${f1(SH / 2 - B.y0)}, rear = ${f1(B.y1 - SH / 2)}, half_w = ${f1((B.x1 - B.x0) / 2)},
}
M.cabin = {
    size = { ${OW}, ${OH} },
    tacho = ${cab(TACHO)}, speedo = ${cab(SPEEDO)}, dial_r = ${DIAL_R},
    ignition = ${cab(IGN)}, hand_key = { ${f1(KEY_PX[0] - HAND_W / 2)}, ${f1(HAND_W / 2 - KEY_PX[1])} },
    wheel = { 0, ${f1(OH / 2 - (WHEEL_C[1] - WHEEL_R - 12 + 150))} },     -- centre of the 560x300 wheel picture
    side_window = ${cab(SIDE_WIN)}, mirror = ${cab(MIRROR)},
    beam = { 0, ${f1(OH / 2 - 190)} }, warn = { 0, ${f1(OH / 2 - 404)} },
}
return M
`;
fs.writeFileSync(path.join(ROOT, 'main', 'level1', 'l1_finale_art.lua'), lua);

// preview sheet
const im = (n, x, y, w, h) => `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${dataUri(n)}"/>`;
const pv = `<rect width="1400" height="760" fill="#1d2230"/>
  ${im('l1f_sedan_full', 20, 20, 192, 400)}${im('l1f_sedan_body', 230, 20, 192, 400)}${im('l1f_sedan_roof', 440, 20, 192, 400)}
  ${im('l1f_sedan_door', 650, 20, 56, 160)}${im('l1f_zone_ring', 720, 20, 160, 160)}${im('l1f_arrow', 900, 40, 72, 80)}
  ${im('l1f_face', 1000, 20, 200, 220)}${im('l1f_mirror', 1000, 260, 240, 76)}
  ${im('l1f_cab_bg', 20, 440, 512, 254)}${im('l1f_dash_lit', 20, 440, 512, 254)}${im('l1f_wheel', 20 + (512 - 280) / 2, 440 + 254 - 150, 280, 150)}
  ${im('l1f_hand_hold', 560, 440, 200, 200)}${im('l1f_hand_turn', 770, 440, 200, 200)}${im('l1f_hand_strain', 980, 440, 200, 200)}`;
fs.writeFileSync(path.join(__dirname, 'preview_level1_finale.png'), raster(svgDoc(1400, 760, pv)).asPng());
console.log('sedan body opaque', ob.w, 'x', ob.h, '| wrote', WORLD.length + GUI.length, 'images');
