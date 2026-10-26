#!/usr/bin/env node
// tools/render_level1.js
// Dev-only: draws the art of the Level 1 opening (main/level1/) as SVG and rasterises it with resvg.
// Same ink colour, toon bands, light direction (cold, from the top-left) and character models as render_sprites.js
// (the hero and the burger are built from its 3D models, so they match the in-game sprites).
//
//   1. the burgers' car, strict top-down, 256x512: body (normal / jacked), trunk lid at 12 angles, wheels (3 tread
//      phases), shadow, head beams, tail / brake / hazard glows, the racket lying on the bumper
//   2. the inset (front view through the windshield): driver and passenger 512x512 (3 expressions + blink each,
//      passenger thumbs-up in 4 frames), the cabin behind them and the windshield overlay (1024x512)
//   3. a burger fixing the rear-left wheel: 32-frame loop 256x256 + jack, lug nut, wrench, 8-frame sparks and dust
//   4. the hero climbing out of the trunk: 120 frames (clips A-D) 256x256, with and without the racket
//
// Writes:
//   assets/level1/{car,inset,repair,fx,climb,climb_noracket}/*.png     frames (atlas images)
//   assets/level1/delivery/*.png                                         composites + sprite sheets (not in the game)
//   main/level1/l1_car.atlas, l1_climb.atlas, l1_climb_noracket.atlas, l1_inset.atlas, l1_inset_frame.atlas
//   main/level1/l1_car.go                                                GENERATED: the car's sprites at their anchors
//   main/level1/l1_art.lua                                               GENERATED anchors, root motion, events
//   tools/preview_level1_*.png                                           contact sheets to eyeball
//
//     node tools/render_level1.js        (from the project root; needs `cd tools && npm install` once)
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');
const S = require('./render_sprites.js');
const {
    OUTLINE_COLOR: INK, OUTLINE_PX, D2R, TAU, TS, TC, LIGHT, TO_CAM,
    add, sub, mul, dot, norm, lerp, rotX, rotY, rotZ, around, project, mixHex, hexRgb, mixRgb, rgb,
    Scene, ellipsoid, capsule, stroke3d, poly3d, dot2d, pathD, merge, blend, PLAYER, PLAYER_POSE, buildPlayer, drawRacket,
} = S;

const ROOT = path.resolve(__dirname, '..');
const A = path.join(ROOT, 'assets', 'level1');
const DIRS = ['car', 'inset', 'repair', 'fx', 'climb', 'climb_noracket', 'delivery'];
for (const d of DIRS) fs.mkdirSync(path.join(A, d), { recursive: true });
const META = JSON.parse(fs.readFileSync(path.join(__dirname, 'sprites3d_meta.json'), 'utf8'));

const f1 = v => (Math.round(v * 10) / 10);
const f2 = v => (Math.round(v * 100) / 100);
const svgDoc = (w, h, body, vb) =>
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="${vb || `0 0 ${w} ${h}`}">${body}</svg>`;
function raster(svg) {
    const r = new Resvg(svg, { fitTo: { mode: 'original' }, font: { loadSystemFonts: false } }).render();
    return { png: r.asPng(), pixels: r.pixels, W: r.width, H: r.height };
}
const files = {};                       // image name -> absolute path
const results = {};                     // image name -> raster (for the crop at the end)
function save(dir, name, svg) {
    const r = raster(svg);
    results[name] = r;
    const f = path.join(A, dir, name + '.png');
    fs.writeFileSync(f, r.png);
    files[name] = f;
    return r;
}
const rel = f => '/' + path.relative(ROOT, f).split(path.sep).join('/');
const dataUri = name => 'data:image/png;base64,' + fs.readFileSync(files[name]).toString('base64');
function lcg(seed) { let s = seed >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);           // smoothstep: slow in, slow out
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const warnings = [];
function edgeCheck(name, r) {
    const b = S.bbox(r);
    if (b.x1 < 0) return;
    const e = [b.x0 <= 0 && 'left', b.y0 <= 0 && 'top', b.x1 >= r.W - 1 && 'right', b.y1 >= r.H - 1 && 'bottom'].filter(Boolean);
    if (e.length) warnings.push(`${name}: touches the canvas edge (${e.join(', ')})`);
}

// ═════════════════════════════════════════════ 1. CAR (strict top-down) ═════════════════════════════════════════════
// Canvas 256x512, the front points UP, centre (128, 256). "art" = canvas px, y down; l1_art.lua gets local
// coordinates (x right, y up from the centre) for the code.
const CW = 256, CH = 512;
const CAR = {
    bodyW: 184,                  // opaque body width (mirrors stick out further) -> level1_config CAR.ART_W
    frontAxle: 100, rearAxle: 404, wheelX: 84, wheel: [36, 76],
    trunk: { x0: 58, x1: 198, y0: 376, y1: 470 },       // opening under the lid
    hingeY: 374, lidLen: 100,
    head: [[70, 34], [186, 34]], tail: [[60, 474], [196, 474]],
    hazard: [[44, 44], [212, 44], [46, 470], [210, 470]],
    racket: [118, 482],          // where the racket lies on the bumper
};
const loc = (x, y) => [x - CW / 2, CH / 2 - y];

const PAINT = { hi: '#4a5870', base: '#232b39', dark: '#141a24', deep: '#0b0f16' };

// body outline: right half as cubic segments from the front centre to the rear centre, mirrored for the left
const RIGHT = [
    [[168, 20], [204, 21], [213, 31]],
    [[219, 38], [221, 52], [221, 68]],
    [[222, 74], [222, 78], [222, 82]],
    [[224, 92], [224, 114], [222, 126]],
    [[220, 140], [218, 152], [218, 170]],
    [[218, 230], [218, 290], [218, 340]],
    [[218, 360], [221, 372], [223, 384]],
    [[225, 400], [225, 420], [222, 434]],
    [[221, 444], [221, 450], [221, 456]],
    [[220, 474], [214, 486], [200, 489]],
    [[178, 493], [150, 492], [128, 492]],
];
function bodyPath() {
    let d = 'M128 20';
    for (const [c1, c2, p] of RIGHT) d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p[0]} ${p[1]}`;
    // left half: the same segments reversed and mirrored
    const pts = [[128, 20], ...RIGHT.map(s => s[2])];
    for (let i = RIGHT.length - 1; i >= 0; i--) {
        const [c1, c2] = RIGHT[i], p0 = pts[i];
        const m = p => `${256 - p[0]} ${p[1]}`;
        d += ` C${m(c2)} ${m(c1)} ${m(p0)}`;
    }
    return d + ' Z';
}
const BODY_D = bodyPath();
const mirrorD = (pts) => 'M' + pts.map(p => `${256 - p[0]} ${p[1]}`).join(' L') + ' Z';
const polyD = (pts) => 'M' + pts.map(p => `${p[0]} ${p[1]}`).join(' L') + ' Z';

function carDefs() {
    return `
    <linearGradient id="paint" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${PAINT.hi}"/><stop offset=".16" stop-color="#2f394a"/><stop offset=".5" stop-color="${PAINT.base}"/>
      <stop offset=".86" stop-color="${PAINT.dark}"/><stop offset="1" stop-color="${PAINT.deep}"/></linearGradient>
    <radialGradient id="sheen" cx="70" cy="120" r="300" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#cfe0ff" stop-opacity=".22"/><stop offset=".5" stop-color="#cfe0ff" stop-opacity=".05"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3a4d6c"/><stop offset=".35" stop-color="#1a2438"/><stop offset="1" stop-color="#070b14"/></linearGradient>
    <linearGradient id="roof" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3d4a60"/><stop offset=".45" stop-color="#252e3d"/><stop offset="1" stop-color="#141a24"/></linearGradient>
    <linearGradient id="refl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#e8f2ff" stop-opacity="0"/><stop offset=".5" stop-color="#e8f2ff" stop-opacity=".5"/><stop offset="1" stop-color="#e8f2ff" stop-opacity="0"/></linearGradient>
    <linearGradient id="lens" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9eef6"/><stop offset="1" stop-color="#8f9bb0"/></linearGradient>
    <linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c1c22"/><stop offset="1" stop-color="#4a070c"/></linearGradient>
    <filter id="dirt" x="0" y="0" width="${CW}" height="${CH}" filterUnits="userSpaceOnUse">
      <feTurbulence type="fractalNoise" baseFrequency=".018 .04" numOctaves="3" seed="17"/>
      <feColorMatrix type="matrix" values="0 0 0 0 .2  0 0 0 0 .18  0 0 0 0 .15  1.8 0 0 0 -.95"/></filter>
    <filter id="grain" x="0" y="0" width="${CW}" height="${CH}" filterUnits="userSpaceOnUse">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="5"/>
      <feColorMatrix type="matrix" values="0 0 0 0 .5  0 0 0 0 .55  0 0 0 0 .65  2 0 0 0 -1.25"/></filter>
    <linearGradient id="dirtMask" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
    <mask id="dm" maskUnits="userSpaceOnUse" x="0" y="0" width="${CW}" height="${CH}"><rect width="${CW}" height="${CH}" fill="url(#dirtMask)"/></mask>
    <filter id="b1"><feGaussianBlur stdDeviation="1"/></filter><filter id="b2"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="b4"><feGaussianBlur stdDeviation="4"/></filter><filter id="b8"><feGaussianBlur stdDeviation="8"/></filter>
    <clipPath id="bodyClip"><path d="${BODY_D}"/></clipPath>`;
}

function trunkCavity() {
    const t = CAR.trunk, cx = 128, cy = 424;
    return `
    <rect x="${t.x0}" y="${t.y0}" width="${t.x1 - t.x0}" height="${t.y1 - t.y0}" rx="9" fill="#020305" stroke="#000" stroke-width="2.4"/>
    <rect x="${t.x0 + 4}" y="${t.y0 + 4}" width="${t.x1 - t.x0 - 8}" height="${t.y1 - t.y0 - 8}" rx="7" fill="#11151c"/>
    <rect x="${t.x0 + 10}" y="${t.y0 + 9}" width="${t.x1 - t.x0 - 20}" height="${t.y1 - t.y0 - 18}" rx="5" fill="#0a0d12"/>
    <rect x="${t.x0 + 10}" y="${t.y0 + 9}" width="${t.x1 - t.x0 - 20}" height="${t.y1 - t.y0 - 18}" rx="5" filter="url(#grain)" opacity=".35"/>
    <path d="M${t.x0 + 6} ${t.y0 + 8} L${t.x1 - 6} ${t.y0 + 8}" stroke="#2a313d" stroke-width="2" opacity=".8"/>
    <path d="M${t.x0 + 6} ${t.y0 + 8} L${t.x0 + 6} ${t.y1 - 8}" stroke="#262c37" stroke-width="2" opacity=".7"/>
    <circle cx="${cx}" cy="${cy}" r="35" fill="#050608" stroke="#000" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="35" fill="none" stroke="#2c333f" stroke-width="2" stroke-dasharray="40 180" stroke-dashoffset="-150" opacity=".9"/>
    <circle cx="${cx}" cy="${cy}" r="26" fill="none" stroke="#0e1117" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="5" fill="#3a414d" stroke="#000" stroke-width="1.4"/><circle cx="${cx - 1.5}" cy="${cy - 1.5}" r="1.6" fill="#7d8796"/>
    <rect x="${cx - 7}" y="${t.y1 - 7}" width="14" height="5" rx="1.5" fill="#5d6573" stroke="#000" stroke-width="1"/>
    <rect x="${t.x0 + 14}" y="${t.y1 - 14}" width="16" height="6" rx="2" fill="#171b22"/><rect x="${t.x1 - 30}" y="${t.y1 - 14}" width="16" height="6" rx="2" fill="#171b22"/>`;
}

function carBody(o = {}) {
    const R = lcg(o.jacked ? 77 : 41);
    // windshield, roof, rear window, side glass
    const ws = [[66, 150], [190, 150], [204, 212], [52, 212]];
    const rw = [[56, 340], [200, 340], [194, 374], [62, 374]];
    const sideL = [[40, 168], [52, 214], [53, 338], [44, 366], [39, 350], [38, 190]];
    let scratches = '';
    for (let i = 0; i < 7; i++) {
        const x = 40 + R() * 10, y = 240 + R() * 80, l = 6 + R() * 14;
        scratches += `<path d="M${f1(x)} ${f1(y)} l${f1(R() * 3)} ${f1(l)}" stroke="#aab6c8" stroke-width=".7" opacity=".55"/>`;
    }
    for (let i = 0; i < 4; i++) {
        const x = 90 + R() * 70, y = 478 + R() * 8;
        scratches += `<path d="M${f1(x)} ${f1(y)} l${f1(6 + R() * 10)} ${f1(R() * 2 - 1)}" stroke="#9aa4b4" stroke-width=".6" opacity=".5"/>`;
    }
    let drops = '';
    for (let i = 0; i < 26; i++) {
        const x = 50 + R() * 156, y = 36 + R() * 430, r = 0.6 + R() * R() * 1.4;
        drops += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f2(r)}" fill="#dfe9ff" opacity="${f2(0.12 + R() * 0.2)}"/>`;
    }
    const trunkLines = o.cavity === false ? '' : trunkCavity();
    const body = `
  <path d="${BODY_D}" fill="url(#paint)"/>
  <g clip-path="url(#bodyClip)">
    <path d="${BODY_D}" fill="none" stroke="#04060a" stroke-width="16" opacity=".55" filter="url(#b4)"/>
    <!-- fender flares over the wheels: darker pockets -->
    ${[CAR.frontAxle, CAR.rearAxle].map(y => `<ellipse cx="32" cy="${y}" rx="12" ry="44" fill="#05070b" opacity=".6" filter="url(#b4)"/><ellipse cx="224" cy="${y}" rx="12" ry="44" fill="#05070b" opacity=".75" filter="url(#b4)"/>`).join('')}
    <!-- hood: seams, two raised creases lit from the left -->
    <path d="M60 46 Q128 38 196 46" stroke="#05070b" stroke-width="1.6" fill="none" opacity=".8"/>
    <path d="M58 46 L64 148 M198 46 L192 148" stroke="#05070b" stroke-width="1.4" opacity=".75"/>
    <path d="M100 54 Q96 100 98 146" stroke="#6b7a94" stroke-width="2" fill="none" opacity=".6"/><path d="M102 54 Q98 100 100 146" stroke="#0a0d14" stroke-width="1.4" fill="none" opacity=".7"/>
    <path d="M156 54 Q160 100 158 146" stroke="#4b5870" stroke-width="1.6" fill="none" opacity=".45"/><path d="M158 54 Q162 100 160 146" stroke="#06080d" stroke-width="1.6" fill="none" opacity=".8"/>
    <rect x="70" y="140" width="116" height="8" rx="3" fill="#0b0e14"/>
    <!-- glass: windshield + wipers, side windows, rear window + defroster -->
    <path d="${polyD(ws)}" fill="url(#glass)" stroke="#05070b" stroke-width="2"/>
    <path d="M72 150 L104 150 L74 212 L54 212 Z" fill="url(#refl)" opacity=".35"/>
    <path d="M128 150 L140 150 L120 212 L108 212 Z" fill="url(#refl)" opacity=".18"/>
    <path d="M78 208 L120 200 M140 208 L182 200" stroke="#0a0c11" stroke-width="2.2" stroke-linecap="round"/>
    <path d="${polyD(sideL)}" fill="url(#glass)" stroke="#05070b" stroke-width="1.6"/>
    <path d="${mirrorD(sideL)}" fill="#0a101c" stroke="#05070b" stroke-width="1.6"/>
    <path d="M40 200 L44 214 L44 300 L41 296 Z" fill="#cfe0ff" opacity=".18"/>
    <path d="${polyD(rw)}" fill="url(#glass)" stroke="#05070b" stroke-width="2"/>
    ${[348, 354, 360, 366].map(y => `<path d="M${66} ${y} L${190} ${y}" stroke="#4b1a12" stroke-width=".7" opacity=".7"/>`).join('')}
    <path d="M64 340 L92 340 L80 374 L66 374 Z" fill="url(#refl)" opacity=".25"/>
    <!-- roof: gradient, rails, antenna -->
    <rect x="54" y="212" width="148" height="128" rx="10" fill="url(#roof)" stroke="#06080c" stroke-width="1.6"/>
    <path d="M60 220 L60 332 M196 220 L196 332" stroke="#0b0e14" stroke-width="3" stroke-linecap="round"/>
    <path d="M59 220 L59 332" stroke="#6d7c96" stroke-width="1" opacity=".7"/>
    <path d="M122 318 Q128 304 134 318 L132 334 L124 334 Z" fill="#0c0f15" stroke="#000" stroke-width="1"/>
    <ellipse cx="96" cy="250" rx="34" ry="22" fill="#d8e6ff" opacity=".12" filter="url(#b8)"/>
    <!-- doors: seams across the shoulder line, handles -->
    ${[218, 290, 352].map(y => `<path d="M37 ${y} L53 ${y + 2} M219 ${y} L203 ${y + 2}" stroke="#05070b" stroke-width="1.5"/>`).join('')}
    ${[246, 316].map(y => `<rect x="36" y="${y}" width="5" height="14" rx="2" fill="#3c4658" stroke="#05070b" stroke-width="1"/><rect x="215" y="${y}" width="5" height="14" rx="2" fill="#151a23" stroke="#05070b" stroke-width="1"/>`).join('')}
    <!-- trunk area, bumpers -->
    ${trunkLines}
    <path d="M44 476 Q128 486 212 476" stroke="#05070b" stroke-width="1.6" fill="none"/>
    <path d="M48 482 Q128 492 208 482" stroke="#56627a" stroke-width="1" fill="none" opacity=".6"/>
    <path d="M44 32 Q128 24 212 32" stroke="#05070b" stroke-width="1.6" fill="none"/>
    <!-- road grime (stronger low on the body and at the rear), scratches -->
    <g mask="url(#dm)"><rect width="${CW}" height="${CH}" filter="url(#dirt)" opacity=".32"/></g>
    ${scratches}
    <!-- wet paint: cold street light from the top-left, reflections, droplets -->
    <rect width="${CW}" height="${CH}" fill="url(#sheen)"/>
    <path d="M30 80 L60 40 L92 40 L46 120 Z" fill="#e6f0ff" opacity=".12" filter="url(#b4)"/>
    <path d="M150 64 L176 50 L120 150 L100 150 Z" fill="#e6f0ff" opacity=".06" filter="url(#b4)"/>
    <path d="M38 230 Q40 300 38 360" stroke="#c9dbff" stroke-width="3" fill="none" opacity=".35" filter="url(#b2)"/>
    ${drops}
  </g>
  <path d="${BODY_D}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M60 24 Q38 30 38 70" stroke="#9fb2d2" stroke-width="1.6" fill="none" opacity=".55"/>
  <!-- headlights (lenses; the glow is a separate sprite) -->
  <path d="M44 38 L90 26 L94 40 L50 52 Z" fill="url(#lens)" stroke="${INK}" stroke-width="1.6"/>
  <path d="${mirrorD([[44, 38], [90, 26], [94, 40], [50, 52]])}" fill="url(#lens)" stroke="${INK}" stroke-width="1.6"/>
  <path d="M52 40 L86 31" stroke="#fff" stroke-width="2" opacity=".8"/><path d="M204 40 L170 31" stroke="#fff" stroke-width="1.4" opacity=".55"/>
  <rect x="112" y="18" width="32" height="5" rx="1" fill="#d6d9de" stroke="${INK}" stroke-width="1"/>
  <!-- taillights -->
  <path d="M40 458 L76 466 L74 486 L48 484 Z" fill="url(#red)" stroke="${INK}" stroke-width="1.6"/>
  <path d="${mirrorD([[40, 458], [76, 466], [74, 486], [48, 484]])}" fill="url(#red)" stroke="${INK}" stroke-width="1.6"/>
  <path d="M46 464 L70 469" stroke="#ff8a7a" stroke-width="1.4" opacity=".6"/>
  <rect x="110" y="489" width="36" height="5" rx="1" fill="#d6d9de" stroke="${INK}" stroke-width="1"/>
  <!-- side mirrors (stick out of the body) -->
  <path d="M40 160 L22 162 Q16 170 22 178 L40 178 Z" fill="url(#paint)" stroke="${INK}" stroke-width="1.8"/>
  <path d="M216 160 L234 162 Q240 170 234 178 L216 178 Z" fill="${PAINT.dark}" stroke="${INK}" stroke-width="1.8"/>
  <path d="M24 165 L34 164" stroke="#bfd0ec" stroke-width="1.4" opacity=".7"/>`;
    if (!o.jacked) return body;
    // jacked up at the front-left: that corner rises toward the light (a bit bigger, lighter), the body rolls a little
    return `<g transform="translate(128 256) rotate(0.9) translate(-128 -256) translate(-1.5 1) scale(1.012)">${body}
      <path d="${BODY_D}" fill="url(#lift)" clip-path="url(#bodyClip)"/></g>`;
}
const LIFT_DEF = `<radialGradient id="lift" cx="40" cy="110" r="190" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#cfe0ff" stop-opacity=".16"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient>`;

save('car', 'l1_car_body', svgDoc(CW, CH, `<defs>${carDefs()}</defs>${carBody()}`));
save('car', 'l1_car_body_jacked', svgDoc(CW, CH, `<defs>${carDefs()}${LIFT_DEF}</defs>${carBody({ jacked: true })}`));

// trunk lid at an angle: hinged at the bottom of the rear window, the rear edge rises toward the camera above.
// Seen from straight above the lid gets shorter (cos) and darker (it turns its face away from the sky).
const LID_ANGLES = [0, 3, 6, 10, 15, 20, 28, 36, 45, 55, 62, 70];
const LID_W = 160, LID_H = 128, LID_HINGE_ROW = 4;
LID_ANGLES.forEach((deg, i) => {
    const a = deg * D2R, len = CAR.lidLen * Math.cos(a), grow = 1 + 0.05 * Math.sin(a);
    const w = 148 * grow, x0 = (LID_W - w) / 2, x1 = x0 + w, y0 = LID_HINGE_ROW, y1 = y0 + len;
    const dark = Math.sin(a) * 0.55;
    const c0 = mixHex(PAINT.hi, '#05070b', dark), c1 = mixHex(PAINT.base, '#05070b', dark), c2 = mixHex(PAINT.deep, '#000000', dark * 0.5);
    const inset = 10 * grow, gap = deg > 0 ? `<path d="M${f1(x0 + 6)} ${f1(y1 + 1.5)} L${f1(x1 - 6)} ${f1(y1 + 1.5)}" stroke="#000" stroke-width="${f1(1.5 + deg * 0.12)}" opacity=".8"/>` : '';
    const body = `
    <defs><linearGradient id="lp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c0}"/><stop offset=".45" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
      <linearGradient id="lr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe9ff" stop-opacity="${f2(0.16 * (1 - dark))}"/><stop offset="1" stop-color="#dfe9ff" stop-opacity="0"/></linearGradient></defs>
    ${gap}
    <path d="M${f1(x0 + 2)} ${y0} L${f1(x1 - 2)} ${y0} Q${f1(x1)} ${f1(y0 + len * 0.5)} ${f1(x1 - 3)} ${f1(y1 - 4)} Q${LID_W / 2} ${f1(y1 + 3)} ${f1(x0 + 3)} ${f1(y1 - 4)} Q${f1(x0)} ${f1(y0 + len * 0.5)} ${f1(x0 + 2)} ${y0} Z"
          fill="url(#lp)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M${f1(x0 + inset)} ${f1(y0 + 3)} L${f1(x1 - inset)} ${f1(y0 + 3)} L${f1(x1 - inset - 2)} ${f1(y0 + len * 0.8)} L${f1(x0 + inset + 2)} ${f1(y0 + len * 0.8)} Z" fill="url(#lr)"/>
    <path d="M${f1(x0 + 8)} ${f1(y1 - 7)} Q${LID_W / 2} ${f1(y1 - 2)} ${f1(x1 - 8)} ${f1(y1 - 7)}" stroke="#05070b" stroke-width="1.4" fill="none"/>
    <rect x="${LID_W / 2 - 9}" y="${f1(y0 + len * 0.62)}" width="18" height="${f1(Math.max(1.5, 5 * Math.cos(a)))}" rx="1.5" fill="#8d97a8" opacity=".85"/>
    <path d="M${f1(x0 + 6)} ${f1(y0 + 2)} L${f1(x0 + 6)} ${f1(y1 - 8)}" stroke="#a9b8d4" stroke-width="1.2" opacity="${f2(0.5 * (1 - dark))}"/>`;
    save('car', `l1_car_lid_${String(i).padStart(2, '0')}`, svgDoc(LID_W, LID_H, body));
});

// wheels: tyre from above, 3 tread phases (rolling), lit from the left
for (let ph = 0; ph < 3; ph++) {
    let tread = '';
    for (let y = -8 + ph * 8 / 3; y < 84; y += 8) tread += `<path d="M5 ${f1(y)} L35 ${f1(y + 3)}" stroke="#2a2e36" stroke-width="2.2"/>`;
    save('car', `l1_car_wheel_${ph}`, svgDoc(40, 80, `
      <defs><clipPath id="t"><rect x="3" y="2" width="34" height="76" rx="9"/></clipPath>
        <linearGradient id="tg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a3f4a"/><stop offset=".3" stop-color="#16181e"/><stop offset="1" stop-color="#08090c"/></linearGradient></defs>
      <rect x="3" y="2" width="34" height="76" rx="9" fill="url(#tg)"/>
      <g clip-path="url(#t)">${tread}</g>
      <rect x="3" y="2" width="34" height="76" rx="9" fill="none" stroke="${INK}" stroke-width="2"/>
      <path d="M7 10 L7 70" stroke="#6f7888" stroke-width="1.4" opacity=".55"/>`));
}

// shadow (soft, under everything; 128x256 drawn at scale 2), glows (additive)
save('car', 'l1_car_shadow', svgDoc(128, 256, `<defs><filter id="b"><feGaussianBlur stdDeviation="7"/></filter></defs>
  <rect x="18" y="14" width="92" height="230" rx="26" fill="#000" opacity=".62" filter="url(#b)"/>`));
save('car', 'l1_glow_soft', svgDoc(64, 64, `<defs><radialGradient id="g"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="64" height="64" fill="url(#g)"/>`));
save('car', 'l1_car_headbeam', svgDoc(128, 256, `<defs><linearGradient id="c" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff4dc" stop-opacity=".85"/><stop offset=".35" stop-color="#fff0d0" stop-opacity=".35"/><stop offset="1" stop-color="#fff0d0" stop-opacity="0"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="6"/></filter></defs>
  <path d="M54 256 L74 256 L124 8 L4 8 Z" fill="url(#c)" filter="url(#b)"/><ellipse cx="64" cy="246" rx="16" ry="9" fill="#fff8e8" opacity=".9" filter="url(#b)"/>`));
const glowBlob = (w, h, inner, outer, a, core) => svgDoc(w, h, `<defs><radialGradient id="g"><stop offset="0" stop-color="${inner}" stop-opacity="${a}"/><stop offset=".4" stop-color="${outer}" stop-opacity="${f2(a * 0.45)}"/><stop offset="1" stop-color="${outer}" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}" fill="url(#g)"/>${core ? `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w * 0.16}" ry="${h * 0.12}" fill="#fff" opacity=".9"/>` : ''}`);
save('car', 'l1_car_tail', glowBlob(64, 48, '#ff5a4a', '#c0101a', 0.8, false));
save('car', 'l1_car_brake', glowBlob(96, 72, '#ff8070', '#ff1020', 1, true));
save('car', 'l1_car_hazard_on', glowBlob(64, 64, '#ffd27a', '#ff9a10', 1, true));
save('car', 'l1_car_hazard_off', glowBlob(64, 64, '#ffb050', '#ff8a10', 0.12, false));

// the racket lying on the bumper, from above (same colours as the hero's)
const PC = PLAYER.colors;
save('car', 'l1_racket_prop', svgDoc(96, 40, `
  <ellipse cx="62" cy="21" rx="30" ry="15" fill="#000" opacity=".3"/>
  <rect x="4" y="16" width="30" height="7" rx="3" fill="${PC.grip}" stroke="${INK}" stroke-width="1.6"/>
  <rect x="26" y="17" width="10" height="5" fill="${PC.frame}" stroke="${INK}" stroke-width="1.2"/>
  <ellipse cx="60" cy="19" rx="27" ry="15" fill="${PC.strings}" fill-opacity=".3" stroke="${INK}" stroke-width="5.4"/>
  <ellipse cx="60" cy="19" rx="27" ry="15" fill="none" stroke="${PC.frame}" stroke-width="3.2"/>
  <g stroke="${PC.strings}" stroke-width=".9" opacity=".9">${[-18, -9, 0, 9, 18].map(d => `<path d="M${60 + d} ${f1(19 - 14 * Math.sqrt(1 - (d / 27) ** 2))} L${60 + d} ${f1(19 + 14 * Math.sqrt(1 - (d / 27) ** 2))}"/>`).join('')}
  ${[-8, 0, 8].map(d => `<path d="M${f1(60 - 26 * Math.sqrt(1 - (d / 15) ** 2))} ${19 + d} L${f1(60 + 26 * Math.sqrt(1 - (d / 15) ** 2))} ${19 + d}"/>`).join('')}</g>
  <path d="M40 12 Q52 5 66 5" stroke="#ff9a90" stroke-width="1.2" fill="none" opacity=".8"/>`));

// ═════════════════════════════════════════════ 2. INSET (front view through the windshield) ═════════════════════════
// 512x512 per character; the face is drawn on the top bun (like the evil burger of the intro), the lettuce seam is the
// mouth line, patty and bottom bun are the jaw and the chest. Night grade: dark cabin, cold street light from the
// top-left, teal dashboard glow from below.
const IW = 512;
const BUN = {
    driver:    { base: '#9e5b27', hi: '#d69a5c', sh: '#3a1c0c', seeds: 44, scar: false, pattyH: 50 },
    passenger: { base: '#8f5022', hi: '#c98a50', sh: '#331709', seeds: 52, scar: true,  pattyH: 44 },
};

function seedField(cx, rnd, n, faceGuard) {
    let s = '';
    for (let k = 0; k < n * 3 && n > 0; k++) {
        const a = -Math.PI * (0.06 + 0.88 * rnd()), rr = 0.25 + rnd() * 0.75;
        const x = cx + Math.cos(a) * rr * 164, y = 162 + Math.sin(a) * rr * 112;
        if (faceGuard(x, y)) continue;
        const rot = (Math.atan2(y - 170, x - cx) * 180 / Math.PI + 90 + (rnd() - 0.5) * 50);
        const sx = 0.75 + rr * 0.35;
        s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${f2(sx)})">` +
            `<ellipse rx="7.4" ry="3.6" cy="2.2" fill="#1a0b04" opacity=".55" filter="url(#sb)"/>` +
            `<ellipse rx="6.6" ry="3.3" fill="url(#seed)"/>` +
            `<ellipse rx="3.2" ry="1.1" cx="-1" cy="-1.2" fill="#fffaf0" opacity=".85"/></g>`;
        n--;
    }
    return s;
}

function insetBurger(o) {
    const C = BUN[o.who], cx = 256 + (o.shift || 0), fx = cx + (o.faceShift || 0);
    const rnd = lcg(o.who === 'driver' ? 11 : 23);
    const eyeDx = o.eyeDx || 0, close = o.close || 0, brow = o.brow || 0, mouth = o.mouth || 0;
    const gid = o.who[0];
    // ── arms (behind the body parts that cover their roots) ──
    const limb = (pts, w) => `<path d="M${pts.map(p => p.join(' ')).join(' L')}" stroke="#1d0d05" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
        `<path d="M${pts.map(p => p.join(' ')).join(' L')}" stroke="url(#limb${gid})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
        `<path d="M${pts.map(p => (p[0] - 4) + ' ' + (p[1] - 3)).join(' L')}" stroke="#c48a5a" stroke-width="3" stroke-linecap="round" fill="none" opacity=".35"/>`;
    const fist = (x, y, mirror, thumb) => {
        const m = mirror ? -1 : 1;
        const k = thumb ? 1.3 : 1;
        let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${m * k} ${k})">` +
            `<rect x="-20" y="-16" width="40" height="34" rx="12" fill="url(#hand${gid})" stroke="#1d0d05" stroke-width="2.6"/>` +
            [-8, 2, 12].map(yy => `<path d="M-18 ${yy} Q-6 ${yy + 3} 16 ${yy}" stroke="#2a1408" stroke-width="1.6" fill="none" opacity=".7"/>`).join('');
        if (thumb) s += `<path d="M2 -14 L2 -40 Q2 -50 10 -50 Q18 -50 18 -40 L18 -12 Z" fill="url(#hand${gid})" stroke="#1d0d05" stroke-width="2.6"/>` +
            `<path d="M6 -44 Q10 -48 14 -44" stroke="#e8c09a" stroke-width="2" fill="none" opacity=".7"/>`;
        else s += `<path d="M-20 -6 Q-30 -2 -24 8 Q-16 10 -12 2" fill="url(#hand${gid})" stroke="#1d0d05" stroke-width="2.2"/>`;
        return s + `<path d="M-14 -12 Q0 -16 14 -12" stroke="#f0caa0" stroke-width="2" fill="none" opacity=".45"/></g>`;
    };
    let arms = '', armsFront = '';
    if (o.who === 'driver') {
        // both hands on the wheel at ten-to-two; the wheel itself is drawn after the body
        arms = limb([[cx - 168, 318], [cx - 178, 372], [cx - 136, 418]], 26) + limb([[cx + 168, 318], [cx + 178, 372], [cx + 136, 418]], 26);
        armsFront = fist(cx - 134, 420, false, false) + fist(cx + 134, 420, true, false);
    } else {
        arms = limb([[cx - 166, 320], [cx - 182, 400], [cx - 170, 480]], 26);
        // thumb-up sequence: 0 idle (hand low), 1 raising, 2 hold, 3 lowering
        const ph = o.thumb == null ? 0 : o.thumb;
        const HAND = [[cx + 170, 486], [cx + 200, 352], [cx + 214, 236], [cx + 204, 312]][ph];
        const ELB = [[cx + 182, 404], [cx + 220, 392], [cx + 240, 340], [cx + 232, 380]][ph];
        arms += limb([[cx + 166, 320], ELB, HAND], 26);
        armsFront = ph === 0 ? '' : fist(HAND[0], HAND[1], true, ph === 2 || ph === 3);
        if (ph === 1) armsFront = fist(HAND[0], HAND[1], true, false);
    }
    // ── eyes ──
    const eye = (side) => {
        const ex = fx + side * 62 + eyeDx * 0.35, ey = 197 + brow * 2, w = 50, h = 15 * (1 - close);
        const lid = `M${ex - w / 2} ${ey} Q${ex} ${ey - 9 - brow * 2} ${ex + w / 2} ${ey - 1}`;
        if (close > 0.8) {
            return `<path d="M${ex - w / 2} ${ey} Q${ex} ${ey + 5} ${ex + w / 2} ${ey - 1}" stroke="#1a0b05" stroke-width="3.4" fill="none" stroke-linecap="round"/>` +
                `<path d="M${ex - w / 2 + 4} ${ey + 3} Q${ex} ${ey + 8} ${ex + w / 2 - 4} ${ey + 2}" stroke="#d29a62" stroke-width="1.4" fill="none" opacity=".5"/>`;
        }
        const ix = ex + eyeDx, iy = ey + 1;
        return `<clipPath id="eye${gid}${side}"><path d="${lid} Q${ex} ${ey + h} ${ex - w / 2} ${ey} Z"/></clipPath>` +
            `<path d="${lid} Q${ex} ${ey + h} ${ex - w / 2} ${ey} Z" fill="url(#scl)"/>` +
            `<g clip-path="url(#eye${gid}${side})">` +
            `<circle cx="${f1(ix)}" cy="${iy}" r="9.5" fill="url(#iris)"/><circle cx="${f1(ix)}" cy="${iy}" r="9.5" fill="none" stroke="#141a22" stroke-width="1.6"/>` +
            `<circle cx="${f1(ix)}" cy="${iy}" r="4.4" fill="#05070a"/><circle cx="${f1(ix - 3)}" cy="${iy - 3}" r="1.7" fill="#eaf4ff"/>` +
            `<path d="${lid} L${ex + w / 2} ${ey - 20} L${ex - w / 2} ${ey - 20} Z" fill="#000" opacity=".35" transform="translate(0 6)" filter="url(#sb)"/></g>` +
            `<path d="${lid}" stroke="#140803" stroke-width="3.6" fill="none" stroke-linecap="round"/>` +
            `<path d="M${ex - w / 2 + 3} ${ey + 1} Q${ex} ${ey + h * 0.9} ${ex + w / 2 - 3} ${ey}" stroke="#4a2410" stroke-width="1.6" fill="none"/>` +
            `<path d="M${ex - w / 2 + 2} ${ey + 9} Q${ex} ${ey + 18} ${ex + w / 2 - 2} ${ey + 8}" stroke="#4a220c" stroke-width="2.2" fill="none" opacity=".55"/>`;
    };
    // heavy brow ridges (dough folds) pulled down toward the centre; tension pulls them lower and closer
    const browRidge = (side) => {
        const ox = fx + side * 118, ix = fx + side * (24 - brow * 4), oy = 166, iy = 178 + brow * 6;
        const top = `M${ox} ${oy + 4} Q${fx + side * 70} ${150 + brow * 3} ${ix} ${iy - 8}`;
        return `<path d="${top} L${ix} ${iy + 4} Q${fx + side * 70} ${168 + brow * 4} ${ox} ${oy + 12} Z" fill="url(#brow${gid})" stroke="#1d0c04" stroke-width="2"/>` +
            `<path d="${top}" stroke="${C.hi}" stroke-width="2.4" fill="none" opacity=".75"/>` +
            `<path d="M${ox} ${oy + 14} Q${fx + side * 70} ${172 + brow * 4} ${ix} ${iy + 6}" stroke="#120602" stroke-width="5" fill="none" opacity=".45" filter="url(#sb)"/>`;
    };
    const face = `
      <ellipse cx="${fx - 62}" cy="198" rx="40" ry="20" fill="#1c0b04" opacity=".55" filter="url(#mb)"/>
      <ellipse cx="${fx + 62}" cy="198" rx="40" ry="20" fill="#1c0b04" opacity=".55" filter="url(#mb)"/>
      ${eye(-1)}${eye(1)}
      ${browRidge(-1)}${browRidge(1)}
      <path d="M${fx - 9} ${168 + brow * 4} L${fx - 6} ${192}" stroke="#2a1206" stroke-width="2.2" opacity="${f2(0.45 + brow * 0.4)}"/>
      <path d="M${fx + 8} ${167 + brow * 4} L${fx + 6} ${190}" stroke="#2a1206" stroke-width="2" opacity="${f2(0.4 + brow * 0.4)}"/>
      <path d="M${fx - 3} ${176} L${fx - 2} ${186}" stroke="#2a1206" stroke-width="1.4" opacity=".4"/>
      ${C.scar ? `<path d="M${fx + 86} 150 L${fx + 104} 176 M${fx + 90} 158 l6 -3 M${fx + 96} 166 l6 -3" stroke="#3a1608" stroke-width="2.4" stroke-linecap="round"/><path d="M${fx + 88} 150 L${fx + 106} 176" stroke="#e0a86e" stroke-width="1" opacity=".5"/>` : ''}
      <path d="M${fx - 150} 214 Q${fx - 136} 236 ${fx - 112} 246" stroke="#2a1206" stroke-width="5" fill="none" opacity=".35" filter="url(#sb)"/>
      <path d="M${fx + 150} 214 Q${fx + 136} 236 ${fx + 112} 246" stroke="#2a1206" stroke-width="5" fill="none" opacity=".45" filter="url(#sb)"/>
      ${mouth > 0.05
        ? `<path d="M${fx - 40} 238 Q${fx} ${236 - mouth * 2} ${fx + 40} 239 Q${fx} ${240 + mouth * 12} ${fx - 40} 238 Z" fill="#170703" stroke="#120502" stroke-width="2"/>
           <path d="M${fx - 24} ${240 + mouth * 3} L${fx + 22} ${240 + mouth * 3}" stroke="#d8cfbc" stroke-width="${f1(1 + mouth * 2)}" opacity=".7"/>`
        : `<path d="M${fx - 44} 241 Q${fx - 20} 236 ${fx} 237 Q${fx + 20} 236 ${fx + 44} 241" stroke="#140602" stroke-width="3.4" fill="none" stroke-linecap="round"/>`}
      <path d="M${fx - 40} 247 Q${fx} 252 ${fx + 40} 247" stroke="#d08a4e" stroke-width="2" fill="none" opacity=".45"/>
      <path d="M${fx - 48} 243 l-4 4 M${fx + 48} 243 l4 4" stroke="#1a0904" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;

    // lettuce frill, cheese with drips, patty, bottom bun
    let frill = `M${cx - 194} 262`;
    for (let i = 0; i <= 28; i++) { const x = cx - 194 + i * 388 / 28, y = 268 + (i % 2 ? 14 : 0) + Math.sin(i * 1.7) * 3; frill += ` Q${f1(x - 7)} ${f1(y + 10)} ${f1(x)} ${f1(y)}`; }
    frill += ` L${cx + 194} 250 Q${cx} 238 ${cx - 194} 250 Z`;
    const drip = (x, len) => `<path d="M${x - 11} 284 Q${x - 11} ${284 + len * 0.8} ${x} ${284 + len} Q${x + 11} ${284 + len * 0.8} ${x + 11} 284 Z" fill="url(#cheese)" stroke="#6a3604" stroke-width="1.4"/><path d="M${x - 5} 290 Q${x - 6} ${284 + len * 0.6} ${x - 1} ${284 + len * 0.86}" stroke="#fff3b0" stroke-width="1.6" fill="none" opacity=".7"/>`;
    const PH = C.pattyH, py0 = 286, py1 = py0 + PH;
    const pattyD = `M${cx - 186} ${py0 + 6} Q${cx} ${py0 - 8} ${cx + 186} ${py0 + 6} Q${cx + 196} ${(py0 + py1) / 2} ${cx + 184} ${py1} Q${cx} ${py1 + 12} ${cx - 184} ${py1} Q${cx - 196} ${(py0 + py1) / 2} ${cx - 186} ${py0 + 6} Z`;
    let grill = '';
    for (let i = -3; i <= 3; i++) grill += `<path d="M${cx + i * 50 - 14} ${py0 + 4} L${cx + i * 50 + 10} ${py1 - 2}" stroke="#0d0502" stroke-width="5" opacity=".55" stroke-linecap="round"/>`;
    const bunD = `M${cx - 176} 252 C${cx - 184} 168 ${cx - 120} 48 ${cx} 44 C${cx + 120} 48 ${cx + 184} 168 ${cx + 176} 252 C${cx + 120} 266 ${cx - 120} 266 ${cx - 176} 252 Z`;
    const guard = (x, y) => (Math.abs(x - fx) < 150 && y > 132) || y > 236;
    const seeds = seedField(cx, rnd, C.seeds, guard);
    const defs = `
      <radialGradient id="bun${gid}" cx="${cx - 70}" cy="96" r="260" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="${C.hi}"/><stop offset=".35" stop-color="${C.base}"/><stop offset=".78" stop-color="${mixHex(C.base, C.sh, 0.6)}"/><stop offset="1" stop-color="${C.sh}"/></radialGradient>
      <linearGradient id="bunLow${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sh}" stop-opacity="0"/><stop offset="1" stop-color="${C.sh}" stop-opacity=".85"/></linearGradient>
      <linearGradient id="brow${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mixHex(C.base, C.hi, 0.35)}"/><stop offset="1" stop-color="${mixHex(C.base, C.sh, 0.45)}"/></linearGradient>
      <linearGradient id="botBun${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mixHex(C.base, C.hi, 0.25)}"/><stop offset=".5" stop-color="${C.base}"/><stop offset="1" stop-color="${C.sh}"/></linearGradient>
      <linearGradient id="limb${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5530"/><stop offset=".5" stop-color="#6a3c1e"/><stop offset="1" stop-color="#3e200e"/></linearGradient>
      <radialGradient id="hand${gid}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#9c6638"/><stop offset=".6" stop-color="#6e3f1e"/><stop offset="1" stop-color="#3a1d0c"/></radialGradient>
      <linearGradient id="patty" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c3218"/><stop offset=".45" stop-color="#341a0b"/><stop offset="1" stop-color="#160904"/></linearGradient>
      <linearGradient id="cheese" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd24a"/><stop offset="1" stop-color="#d77b0c"/></linearGradient>
      <linearGradient id="lettuce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc84a"/><stop offset=".6" stop-color="#3f8424"/><stop offset="1" stop-color="#1d4a10"/></linearGradient>
      <radialGradient id="seed" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fbf1d6"/><stop offset=".7" stop-color="#e6cf98"/><stop offset="1" stop-color="#b8975a"/></radialGradient>
      <linearGradient id="scl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f877a"/><stop offset=".5" stop-color="#d6d0c2"/><stop offset="1" stop-color="#c2bba9"/></linearGradient>
      <radialGradient id="iris" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#7b8b9c"/><stop offset=".6" stop-color="#465564"/><stop offset="1" stop-color="#1f2a35"/></radialGradient>
      <linearGradient id="teal" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3fe0d0" stop-opacity=".55"/><stop offset="1" stop-color="#3fe0d0" stop-opacity="0"/></linearGradient>
      <filter id="char" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="4" seed="${o.who === 'driver' ? 9 : 4}"/>
        <feColorMatrix type="matrix" values="0 0 0 0 .04  0 0 0 0 .02  0 0 0 0 .01  2.6 0 0 0 -1.15"/></filter>
      <filter id="crumb" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="3"/>
        <feColorMatrix type="matrix" values="0 0 0 0 .2  0 0 0 0 .09  0 0 0 0 .03  2.2 0 0 0 -1.25"/></filter>
      <filter id="sb"><feGaussianBlur stdDeviation="1.4"/></filter><filter id="mb"><feGaussianBlur stdDeviation="6"/></filter><filter id="lb"><feGaussianBlur stdDeviation="12"/></filter>
      <clipPath id="bunC${gid}"><path d="${bunD}"/></clipPath><clipPath id="pattyC${gid}"><path d="${pattyD}"/></clipPath>`;

    let wheel = '';
    if (o.who === 'driver') {
        wheel = `<ellipse cx="${cx}" cy="452" rx="150" ry="62" fill="none" stroke="#06070a" stroke-width="30"/>
          <ellipse cx="${cx}" cy="452" rx="150" ry="62" fill="none" stroke="#1a1d24" stroke-width="22"/>
          <path d="M${cx - 140} 438 Q${cx - 80} 392 ${cx} 390" stroke="#5c6880" stroke-width="3" fill="none" opacity=".6"/>
          <path d="M${cx - 60} 472 L${cx - 140} 466 M${cx + 60} 472 L${cx + 140} 466" stroke="#121419" stroke-width="16" stroke-linecap="round"/>
          <ellipse cx="${cx}" cy="480" rx="56" ry="28" fill="#111318" stroke="#06070a" stroke-width="3"/>
          <path d="M${cx - 50} 474 Q${cx} 456 ${cx + 50} 474" stroke="#3fe0d0" stroke-width="2" fill="none" opacity=".35"/>`;
    }
    return svgDoc(IW, IW, `<defs>${defs}</defs>
      ${arms}
      <!-- bottom bun = chest -->
      <path d="M${cx - 178} 330 Q${cx} 318 ${cx + 178} 330 Q${cx + 196} 420 ${cx + 172} 530 L${cx - 172} 530 Q${cx - 196} 420 ${cx - 178} 330 Z" fill="url(#botBun${gid})" stroke="#140802" stroke-width="2.4"/>
      <rect x="${cx - 190}" y="320" width="380" height="220" filter="url(#crumb)" opacity=".4" clip-path="url(#pattyC${gid})"/>
      <path d="M${cx - 160} 352 Q${cx - 60} 342 ${cx + 20} 346" stroke="${C.hi}" stroke-width="3" fill="none" opacity=".35"/>
      <!-- patty = jaw: char, grill marks, juice gloss -->
      <path d="${pattyD}" fill="url(#patty)" stroke="#0b0402" stroke-width="2.4"/>
      <g clip-path="url(#pattyC${gid})"><rect x="${cx - 200}" y="${py0 - 12}" width="400" height="${PH + 30}" filter="url(#char)"/>${grill}</g>
      <g fill="#ffe8d0" opacity=".6">${Array.from({ length: 14 }, (_, i) => `<ellipse cx="${f1(cx - 160 + rnd() * 320)}" cy="${f1(py0 + 8 + rnd() * (PH - 14))}" rx="${f1(1.2 + rnd() * 2.4)}" ry="${f1(0.8 + rnd())}"/>`).join('')}</g>
      <path d="M${cx - 150} ${py0 + 10} Q${cx - 80} ${py0 + 2} ${cx - 10} ${py0 + 6}" stroke="#c88a62" stroke-width="2.4" fill="none" opacity=".55"/>
      <!-- cheese with melted drips -->
      <path d="M${cx - 184} 276 L${cx + 184} 276 L${cx + 190} 290 Q${cx} 296 ${cx - 190} 290 Z" fill="url(#cheese)" stroke="#6a3604" stroke-width="1.6"/>
      ${drip(cx - 128, 30)}${drip(cx - 40, 44)}${drip(cx + 70, 24)}${drip(cx + 146, 36)}
      <path d="M${cx - 170} 280 Q${cx - 60} 276 ${cx + 30} 279" stroke="#fff6c0" stroke-width="2" fill="none" opacity=".75"/>
      <!-- lettuce -->
      <path d="${frill}" fill="url(#lettuce)" stroke="#0f2a06" stroke-width="1.8"/>
      ${[-150, -86, -20, 50, 120].map(x => `<path d="M${cx + x} 254 q8 10 4 22" stroke="#c4ef8a" stroke-width="1.4" fill="none" opacity=".6"/>`).join('')}
      <!-- top bun = head -->
      <path d="${bunD}" fill="url(#bun${gid})" stroke="#130802" stroke-width="2.6"/>
      <g clip-path="url(#bunC${gid})">
        <rect x="${cx - 190}" y="40" width="380" height="230" filter="url(#crumb)" opacity=".5"/>
        <rect x="${cx - 190}" y="200" width="380" height="70" fill="url(#bunLow${gid})"/>
        <ellipse cx="${cx - 80}" cy="98" rx="70" ry="30" fill="#ffe2bc" opacity=".22" filter="url(#mb)"/>
        ${seeds}
        ${face}
        <path d="M${cx - 170} 210 Q${cx - 176} 120 ${cx - 90} 66" stroke="#cfe2ff" stroke-width="7" fill="none" opacity=".28" filter="url(#mb)"/>
      </g>
      <path d="M${cx - 168} 200 Q${cx - 170} 120 ${cx - 96} 64" stroke="#dbe9ff" stroke-width="2.2" fill="none" opacity=".45"/>
      <!-- teal dashboard glow from below on every lower edge -->
      <path d="M${cx - 176} 250 Q${cx} 270 ${cx + 176} 250" stroke="url(#teal)" stroke-width="10" fill="none" opacity=".7" filter="url(#sb)"/>
      <path d="M${cx - 184} ${py1} Q${cx} ${py1 + 12} ${cx + 184} ${py1}" stroke="#3fe0d0" stroke-width="5" fill="none" opacity=".35" filter="url(#sb)"/>
      ${wheel}
      ${armsFront}`);
}

const INSET_FRAMES = [];
function insetFrame(name, o) { save('inset', name, insetBurger(o)); INSET_FRAMES.push(name); }
insetFrame('l1_burger_driver_serious_01', { who: 'driver' });                                       // neutral stare
insetFrame('l1_burger_driver_serious_02', { who: 'driver', eyeDx: -9, faceShift: -4, brow: 0.2 }); // side glance
insetFrame('l1_burger_driver_serious_03', { who: 'driver', brow: 1, mouth: 0.6 });                 // speaking
insetFrame('l1_burger_driver_blink', { who: 'driver', close: 1 });
insetFrame('l1_burger_passenger_serious_01', { who: 'passenger' });
insetFrame('l1_burger_passenger_serious_02', { who: 'passenger', eyeDx: 9, faceShift: 4, brow: 0.2 });
insetFrame('l1_burger_passenger_serious_03', { who: 'passenger', brow: 1, mouth: 0.5 });
insetFrame('l1_burger_passenger_blink', { who: 'passenger', close: 1 });
for (let i = 0; i < 4; i++) insetFrame(`l1_burger_passenger_thumb_0${i + 1}`, { who: 'passenger', thumb: i, brow: i === 2 ? 0.3 : 0 });

// cabin behind them and the windshield overlay (1024x512, art px = inset units; the glass is see-through)
const OW = 1024, OH = 508;           // 2 x (508 + 2 x 2 extrude) = 1024: cabin + windshield fit one 2048x1024 page
// where the two characters sit on the windshield art (px of the overlay, y down) and their scale
const SEATS = { passenger: [300, 252], driver: [724, 252], scale: 0.86 };
const WS = { top: 40, bot: 394, tl: 158, tr: 866, bl: 52, br: 972 };
const wsPath = `M${WS.tl + 24} ${WS.top} L${WS.tr - 24} ${WS.top} Q${WS.tr} ${WS.top} ${WS.tr + 6} ${WS.top + 20} L${WS.br} ${WS.bot - 10} Q${WS.br} ${WS.bot} ${WS.br - 16} ${WS.bot} L${WS.bl + 16} ${WS.bot} Q${WS.bl} ${WS.bot} ${WS.bl} ${WS.bot - 10} L${WS.tl - 6} ${WS.top + 20} Q${WS.tl} ${WS.top} ${WS.tl + 24} ${WS.top} Z`;
save('inset', 'l1_inset_cabin', svgDoc(OW, OH, `
  <defs><linearGradient id="ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030408"/><stop offset="1" stop-color="#0b0f17"/></linearGradient>
    <linearGradient id="rear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2230"/><stop offset="1" stop-color="#173843"/></linearGradient>
    <linearGradient id="seat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#262a33"/><stop offset=".5" stop-color="#14171d"/><stop offset="1" stop-color="#0a0b0f"/></linearGradient>
    <filter id="b6"><feGaussianBlur stdDeviation="6"/></filter><filter id="b20"><feGaussianBlur stdDeviation="20"/></filter></defs>
  <rect width="${OW}" height="${OH}" fill="url(#ceil)"/>
  <path d="M250 120 L774 120 L820 262 L204 262 Z" fill="url(#rear)" stroke="#000" stroke-width="3"/>
  <ellipse cx="380" cy="170" rx="60" ry="26" fill="#9fd8ff" opacity=".22" filter="url(#b20)"/>
  <ellipse cx="660" cy="200" rx="90" ry="20" fill="#5fb0c8" opacity=".15" filter="url(#b20)"/>
  <path d="M250 120 L204 262 L150 262 L210 110 Z M774 120 L820 262 L874 262 L814 110 Z" fill="#05070b"/>
  ${[300, 724].map(x => `<rect x="${x - 92}" y="150" width="184" height="150" rx="40" fill="url(#seat)" stroke="#000" stroke-width="3"/>
     <path d="M${x - 70} 168 Q${x} 156 ${x + 60} 168" stroke="#4a5262" stroke-width="3" fill="none" opacity=".6"/>
     <rect x="${x - 160}" y="290" width="320" height="260" rx="60" fill="url(#seat)" stroke="#000" stroke-width="3"/>`).join('')}
  <rect width="${OW}" height="${OH}" fill="#000" opacity=".25"/>`));

let rain = '';
{
    const R = lcg(91);
    for (let i = 0; i < 90; i++) {
        const x = 70 + R() * 880, y = 50 + R() * 330, r = 1 + R() * R() * 4.5;
        rain += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#dfeeff" fill-opacity=".12" stroke="#000" stroke-opacity=".25" stroke-width=".6"/><circle cx="${f1(x - r * 0.35)}" cy="${f1(y - r * 0.4)}" r="${f1(Math.max(0.5, r * 0.3))}" fill="#fff" opacity=".6"/>`;
        if (R() < 0.18) rain += `<path d="M${f1(x)} ${f1(y)} q${f1(R() * 4 - 2)} ${f1(20 + R() * 30)} ${f1(R() * 2 - 1)} ${f1(40 + R() * 40)}" stroke="#cfe2ff" stroke-width="${f1(r * 0.6)}" opacity=".12" fill="none"/>`;
    }
}
save('inset', 'l1_windshield_overlay', svgDoc(OW, OH, `
  <defs>
    <linearGradient id="body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3c475b"/><stop offset=".3" stop-color="#1e2532"/><stop offset=".7" stop-color="#151b25"/><stop offset="1" stop-color="#0b0f15"/></linearGradient>
    <linearGradient id="hood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3344"/><stop offset=".25" stop-color="#1a212c"/><stop offset="1" stop-color="#0c1017"/></linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f9ec8" stop-opacity=".22"/><stop offset="1" stop-color="#7f9ec8" stop-opacity="0"/></linearGradient>
    <linearGradient id="dash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#181c24"/><stop offset=".3" stop-color="#0b0d12"/><stop offset="1" stop-color="#040507"/></linearGradient>
    <radialGradient id="gauge" cx="0" cy="0" r="1"><stop offset="0" stop-color="#5ff0e0" stop-opacity=".55"/><stop offset="1" stop-color="#5ff0e0" stop-opacity="0"/></radialGradient>
    <filter id="b3"><feGaussianBlur stdDeviation="3"/></filter><filter id="b10"><feGaussianBlur stdDeviation="10"/></filter>
    <clipPath id="glass"><path d="${wsPath}"/></clipPath>
  </defs>
  <path d="M0 0 L${OW} 0 L${OW} ${OH} L0 ${OH} Z ${wsPath}" fill="url(#body)" fill-rule="evenodd"/>
  <path d="M0 0 L${OW} 0 L${OW} ${OH} L0 ${OH} Z ${wsPath}" fill="none" stroke="#04060a" stroke-width="2"/>
  <path d="M${WS.tl} 22 L${WS.tr} 22" stroke="#7d8eaa" stroke-width="3" opacity=".5"/>
  <path d="M${WS.tl - 40} 34 L${WS.bl - 40} ${WS.bot}" stroke="#93a6c6" stroke-width="4" opacity=".35"/>
  <!-- hood -->
  <path d="M0 ${WS.bot + 14} Q${OW / 2} ${WS.bot - 2} ${OW} ${WS.bot + 14} L${OW} ${OH} L0 ${OH} Z" fill="url(#hood)" stroke="#04060a" stroke-width="2"/>
  <path d="M${OW / 2 - 120} ${WS.bot + 30} Q${OW / 2} ${WS.bot + 22} ${OW / 2 + 120} ${WS.bot + 30}" stroke="#56647e" stroke-width="2" fill="none" opacity=".6"/>
  <path d="M60 ${WS.bot + 60} L300 ${WS.bot + 24} L340 ${WS.bot + 24} L120 ${WS.bot + 80} Z" fill="#dce8ff" opacity=".08" filter="url(#b3)"/>
  <rect x="${WS.bl + 20}" y="${WS.bot - 2}" width="${WS.br - WS.bl - 40}" height="14" rx="5" fill="#07090d"/>
  <path d="M260 ${WS.bot + 4} L520 ${WS.bot - 8} M560 ${WS.bot + 4} L820 ${WS.bot - 8}" stroke="#0a0c10" stroke-width="5" stroke-linecap="round"/>
  <path d="M262 ${WS.bot + 2} L520 ${WS.bot - 10}" stroke="#4a566c" stroke-width="1.2" opacity=".6"/>
  <!-- inside, seen through the glass: the dashboard, gauge glow on the driver's side, vents -->
  <g clip-path="url(#glass)">
    <path d="M0 ${WS.bot - 60} Q${OW / 2} ${WS.bot - 84} ${OW} ${WS.bot - 60} L${OW} ${OH} L0 ${OH} Z" fill="url(#dash)"/>
    <path d="M0 ${WS.bot - 60} Q${OW / 2} ${WS.bot - 84} ${OW} ${WS.bot - 60}" stroke="#3a4352" stroke-width="2" fill="none"/>
    <ellipse cx="724" cy="${WS.bot - 46}" rx="120" ry="34" fill="url(#gauge)"/>
    <path d="M640 ${WS.bot - 44} Q724 ${WS.bot - 64} 808 ${WS.bot - 44}" stroke="#5ff0e0" stroke-width="1.6" fill="none" opacity=".5"/>
    ${[420, 450, 574, 604].map(x => `<rect x="${x}" y="${WS.bot - 54}" width="22" height="10" rx="2" fill="#020304" stroke="#1d222b" stroke-width="1"/>`).join('')}
    <rect x="${WS.bl}" y="${WS.top}" width="${WS.br - WS.bl}" height="90" fill="url(#sky)"/>
    <path d="M180 40 L330 40 L120 394 L-40 394 Z" fill="#e6f0ff" opacity=".06" filter="url(#b10)"/>
    <path d="M420 40 L470 40 L330 394 L280 394 Z" fill="#e6f0ff" opacity=".045" filter="url(#b3)"/>
    <path d="M760 40 L830 40 L760 394 L700 394 Z" fill="#e6f0ff" opacity=".04" filter="url(#b10)"/>
    <ellipse cx="300" cy="70" rx="160" ry="20" fill="#b8d6ff" opacity=".07" filter="url(#b10)"/>
    ${rain}
  </g>
  <path d="${wsPath}" fill="none" stroke="#020304" stroke-width="5"/>
  <path d="${wsPath}" fill="none" stroke="#56627a" stroke-width="1.2" opacity=".5" transform="translate(-1.5 -1.5)"/>
  <!-- rear-view mirror -->
  <path d="M506 ${WS.top} L518 ${WS.top} L516 66 L508 66 Z" fill="#0b0d12" stroke="#000" stroke-width="1.4"/>
  <rect x="440" y="62" width="144" height="38" rx="12" fill="#13161c" stroke="#000" stroke-width="2.6"/>
  <rect x="448" y="68" width="128" height="26" rx="8" fill="#26344a"/>
  <path d="M456 72 L500 72 L486 90 L452 90 Z" fill="#9fc0e8" opacity=".25"/>
  <path d="M446 66 Q512 58 578 66" stroke="#55627a" stroke-width="1.6" fill="none" opacity=".7"/>`));
save('inset', 'l1_inset_streak', svgDoc(64, 256, `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="5"/></filter></defs><rect x="14" y="0" width="36" height="256" fill="url(#g)" filter="url(#b)"/>`));

// ═════════════════════════════════════════════ 3. WHEEL REPAIR (burger, jack, wrench) ═════════════════════════════════
// The in-game burger model (render_sprites.js) at its own px per unit, crouched by the rear-left wheel. 3/4 view: the
// scene is turned VIEW_YAW so the face of the wheel (lug nuts) is visible. 32 frames @ 24 fps, seamless loop.
const BK = META.burger.pxPerUnit;
const VIEW_YAW = 35;
const RW = 256;
const RV = p => rotZ(p, VIEW_YAW);
const WHEEL = { x: 0.0, y: 0.06, z: 0.31, R: 0.28, W: 0.15 };       // wheel face plane x = WHEEL.x (faces -x)
const NUTS = 5, NUT_R = 0.38;                                        // lug circle (fraction of R)
const BC = S.BURGER.colors;
// the wheel centre sits REP_DX right of the frame centre (the burger needs the room on the left)
const REP_DX = 18;
// the frames are drawn at the burger's scale on the car's game object: component scale = BURGER_SCALE / car scale
// (visual_config: BURGER_H = 0.55 LANE_W over 110 art px; level1_config: car width = 0.6 LANE_W * SIZE_MUL 1.25 over 184)
const REP_K = (0.55 / META.burger.h) / (0.6 * 1.25 / CAR.bodyW);
const REP_ORIGIN = (() => { const p = project(RV([WHEEL.x, WHEEL.y, WHEEL.z])); return [RW / 2 + REP_DX - p.x * BK, RW / 2 + p.y * BK]; })();
const tR = { W: RW, H: RW, s: BK, pt: q => [REP_ORIGIN[0] + q.x * BK, REP_ORIGIN[1] - q.y * BK] };

function nutPos(i, rot) {
    const a = (i / NUTS) * TAU + rot * D2R + Math.PI / 2;
    return [WHEEL.x - 0.012, WHEEL.y + Math.cos(a) * WHEEL.R * NUT_R, WHEEL.z + Math.sin(a) * WHEEL.R * NUT_R];
}

// toon disc in the y-z plane (wheel parts), returns a scene part
function disc(sc, c, r, color, depth, o = {}) {
    const pts = [];
    for (let i = 0; i < 36; i++) { const t = i / 36 * TAU; pts.push(sc.P([c[0], c[1] + Math.cos(t) * r, c[2] + Math.sin(t) * r])); }
    const focus = sc.P([c[0], c[1] - r * 0.35, c[2] + r * 0.4]);
    sc.add(depth, S.toonPoly(pts, color, focus, o));
}

function drawWheel(sc, rot, shake) {
    const W = WHEEL, dz = shake;
    // tread: hull of both tyre faces
    const hull = [];
    for (const x of [W.x, W.x + W.W]) for (let i = 0; i < 36; i++) { const t = i / 36 * TAU; hull.push(sc.P([x, W.y + Math.cos(t) * W.R, W.z + dz + Math.sin(t) * W.R])); }
    sc.add(-10, S.toonPoly(S.convexHull(hull), '#1b1d23', sc.P([W.x, W.y - 0.1, W.z + 0.2])));
    disc(sc, [W.x, W.y, W.z + dz], W.R, '#22252c', -9.9);
    disc(sc, [W.x - 0.004, W.y, W.z + dz], W.R * 0.74, '#8d96a5', -9.8);
    disc(sc, [W.x - 0.006, W.y, W.z + dz], W.R * 0.62, '#5a6270', -9.7, { strokeW: 1.2 });
    // spokes (rotate with the wheel)
    for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU + rot * D2R + Math.PI / 2 + Math.PI / 5;
        const p0 = [W.x - 0.008, W.y + Math.cos(a) * W.R * 0.2, W.z + dz + Math.sin(a) * W.R * 0.2];
        const p1 = [W.x - 0.008, W.y + Math.cos(a) * W.R * 0.6, W.z + dz + Math.sin(a) * W.R * 0.6];
        stroke3d(sc, [p0, p1], '#aab3c2', 5, -9.6, { under: 1.6 });
    }
    disc(sc, [W.x - 0.01, W.y, W.z + dz], W.R * 0.2, '#9aa3b2', -9.5);
    for (let i = 0; i < NUTS; i++) {
        const n = nutPos(i, rot); n[2] += dz;
        dot2d(sc, n, 0.026, 0.024, 0, '#c9d1dc', -9.4, { stroke: 1.2 });
    }
    disc(sc, [W.x - 0.012, W.y, W.z + dz], W.R * 0.07, '#3a404b', -9.35);
    // valve stem, sidewall lettering hint
    const va = rot * D2R + 0.4;
    dot2d(sc, [W.x - 0.006, W.y + Math.cos(va) * W.R * 0.8, W.z + dz + Math.sin(va) * W.R * 0.8], 0.012, 0.012, 0, '#0c0d10', -9.3);
    const arc = [];
    for (let i = 0; i <= 8; i++) { const t = (1.1 + i * 0.1) * Math.PI; arc.push([W.x - 0.002, W.y + Math.cos(t) * W.R * 0.86, W.z + dz + Math.sin(t) * W.R * 0.86]); }
    stroke3d(sc, arc, '#3a3e47', 2.2, -9.25, { opacity: 0.8 });
}

// scissor jack under the sill behind the front wheel; sq < 1 = compressed under load
function drawJack(sc, sq, depthBase = -12) {
    const x = -0.08, y = -0.20, top = 0.30 * sq, mid = top / 2, half = 0.13;
    const P = (yy, zz) => [x, y + yy, zz];
    const base = [P(-0.17, 0.0), P(0.17, 0.0), P(0.17, 0.03), P(-0.17, 0.03)].map(p => [p[0] - 0.05, p[1], p[2]]);
    poly3d(sc, base, '#2b2f37', depthBase, P(0, 0.03));
    const lj = P(-half, mid), rj = P(half, mid), bot = P(0, 0.03), tp = P(0, top);
    for (const [a, b] of [[bot, lj], [bot, rj], [lj, tp], [rj, tp]]) capsule(sc, a, b, 0.016, 0.016, '#b43a28', { bias: 0 });
    for (const pt of sc.parts.slice(-4)) pt.depth = depthBase + 0.1;
    capsule(sc, P(-half - 0.04, mid), P(half + 0.12, mid), 0.008, 0.008, '#c9d0da'); sc.parts[sc.parts.length - 1].depth = depthBase + 0.2;
    capsule(sc, P(half + 0.12, mid), P(half + 0.14, mid + 0.06), 0.009, 0.009, '#8a919c'); sc.parts[sc.parts.length - 1].depth = depthBase + 0.21;
    poly3d(sc, [P(-0.05, top), P(0.05, top), P(0.05, top + 0.03), P(-0.05, top + 0.03)], '#3a3f48', depthBase + 0.3, P(0, top + 0.03));
}

// four-way lug wrench: centre on a nut, arms in the y-z plane, `ang` degrees; out = pulled off the nut toward -x
function wrenchPts(center, ang, out) {
    const c = [center[0] - 0.05 - out, center[1], center[2]];
    const arms = [];
    for (let k = 0; k < 4; k++) {
        const a = (ang + k * 90) * D2R;
        arms.push([c[0], c[1] + Math.cos(a) * 0.17, c[2] + Math.sin(a) * 0.17]);
    }
    return { c, arms };
}
function drawWrench(sc, w, depth) {
    for (const end of w.arms) {
        stroke3d(sc, [w.c, end], '#2a2e36', 6.4, depth, { under: 0 });
        stroke3d(sc, [w.c, end], '#9aa3b2', 3.4, depth + 0.01);
        dot2d(sc, end, 0.02, 0.02, 0, '#5a6270', depth + 0.02, { stroke: 1.2 });
    }
    stroke3d(sc, [[w.c[0] + 0.05, w.c[1], w.c[2]], w.c], '#4a505b', 7, depth - 0.02, { under: 1.6 });
}

// burger crouched at the wheel (in-game model: same parts, colours and seed field, plus crouch / lean / yaw)
function drawRepairBurger(sc, pose) {
    const yaw = -95 + (pose.turn || 0);                          // kneels on the shoulder beside the front-left wheel
    const base = [WHEEL.x - 0.52 + (pose.dx || 0), WHEEL.y + 0.04, 0];
    const X = p => {
        let q = [p[0] * pose.sxy, p[1] * pose.sxy, p[2] * pose.sz];
        q = rotX(q, pose.lean || 0);                             // lean toward the wheel (forward)
        q = rotY(q, pose.roll || 0);
        q = rotZ(q, yaw);
        return add(q, [base[0], base[1], base[2] + (pose.bob || 0)]);
    };
    const Lr = { legs: 0, shoes: 1, bottom: 2, patty: 3, bumps: 3.5, cheese: 4, lettuce: 5, armsBack: 6, top: 7, seeds: 8, gloss: 9, sweat: 9.5 };
    const layer = lv => { sc.parts[sc.parts.length - 1].depth = lv; };
    const camLocal = rotZ(rotZ(TO_CAM, -VIEW_YAW), -yaw);       // camera direction in burger coordinates (seeds)
    // legs: crouched (feet forward, knees out)
    for (const side of [-1, 1]) {
        const hip = [side * 0.17, -0.2, 0.2], knee = [side * 0.26, 0.02, 0.14], foot = [side * 0.2, 0.08, 0.035];
        capsule(sc, hip, knee, 0.03, 0.03, BC.limb, { xf: X }); layer(Lr.legs);
        capsule(sc, knee, foot, 0.03, 0.028, BC.limb, { xf: X }); layer(Lr.legs);
        ellipsoid(sc, add(foot, [0, 0.03, 0]), [0.05, 0.075, 0.038], BC.shoe, { xf: X }); layer(Lr.shoes);
    }
    const FL = 1;
    ellipsoid(sc, [0, 0, 0.19], [0.41 * FL, 0.41 * FL, 0.075], BC.bottomBun, { xf: X }); layer(Lr.bottom);
    ellipsoid(sc, [0, 0, 0.255], [0.435 * FL, 0.435 * FL, 0.055], BC.patty, { xf: X }); layer(Lr.patty);
    for (let i = 0; i < 22; i++) {
        const u = (i / 22) * TAU, n = [Math.cos(u), Math.sin(u), 0];
        if (dot(n, camLocal) < 0.1) continue;
        dot2d(sc, X([Math.cos(u) * 0.42, Math.sin(u) * 0.42, 0.25 + (i % 3) * 0.012]), 0.018, 0.012, i * 40, BC.bump, Lr.bumps, { opacity: 0.8 });
    }
    const cheese = [], a = 0.36;
    const corners = [[a, a], [-a, a], [-a, -a], [a, -a]];
    for (let e = 0; e < 4; e++) for (let k = 0; k < 12; k++) {
        const p0 = corners[e], p1 = corners[(e + 1) % 4], t = k / 12, rd = 12 * D2R;
        let x = lerp(p0[0], p1[0], t), y = lerp(p0[1], p1[1], t);
        [x, y] = [x * Math.cos(rd) - y * Math.sin(rd), x * Math.sin(rd) + y * Math.cos(rd)];
        const over = Math.max(0, Math.hypot(x, y) - 0.38), grow = 1 + over * 0.3;
        cheese.push(X([x * grow, y * grow, 0.305 - 1.3 * (pose.droop || 1) * Math.pow(over, 1.25)]));
    }
    poly3d(sc, cheese, BC.cheese, Lr.cheese, X([-0.15, 0.1, 0.305]));
    const let_ = [];
    for (let i = 0; i < 120; i++) {
        const u = i / 120 * TAU, rr = 0.475 + 0.028 * Math.sin(u * 11) + 0.01 * Math.sin(u * 23 + 1);
        let_.push(X([Math.cos(u) * rr, Math.sin(u) * rr, 0.335 + 0.016 * Math.sin(u * 11 + 1.3)]));
    }
    poly3d(sc, let_, BC.lettuce, Lr.lettuce, X([-0.2, 0.15, 0.34]));
    const lidXf = p => X([p[0] * (pose.lidW || 1), p[1] * (pose.lidW || 1), 0.40 + (p[2] - 0.40) * (pose.lidSq || 1)]);
    const TB_C = [0, 0, 0.40], TB_R = [0.45, 0.45, 0.24];
    ellipsoid(sc, TB_C, TB_R, BC.bun, { vmin: -16, vmax: 90, xf: lidXf }); layer(Lr.top);
    let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;     // the same seed field as the in-game burger
    for (let i = 0; i < 26; i++) {
        const u = rnd() * TAU, v = (12 + rnd() * 70) * D2R;
        const l = [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)];
        if (dot(norm([l[0] / TB_R[0], l[1] / TB_R[1], l[2] / TB_R[2]]), camLocal) < 0.2) continue;
        dot2d(sc, lidXf(add(TB_C, [l[0] * TB_R[0], l[1] * TB_R[1], l[2] * TB_R[2]])), 0.026, 0.014, Math.round(rnd() * 180), BC.seed, Lr.seeds + i * 0.001, { stroke: 0.9 });
    }
    dot2d(sc, lidXf(add(TB_C, [-0.17, 0.02, 0.27])), 0.10, 0.045, -28, '#ffffff', Lr.gloss, { opacity: 0.45 });
    dot2d(sc, lidXf(add(TB_C, [-0.26, -0.02, 0.19])), 0.035, 0.02, -40, '#ffffff', Lr.gloss + 0.01, { opacity: 0.6 });
    if (pose.sweat != null) {
        const sp = lidXf([-0.2, -0.36, 0.42 - pose.sweat * 0.14]);
        dot2d(sc, sp, 0.026, 0.036, 0, '#bfe4ff', Lr.sweat, { stroke: 1 });
        dot2d(sc, add(sp, [0, 0, 0.008]), 0.008, 0.012, 0, '#ffffff', Lr.sweat + 0.01);
    }
    // arms reach the given world targets (hands); the far one goes behind the body
    const shoulder = side => X([side * 0.40, 0.02, 0.27]);
    const arm = (side, target, front) => {
        const sh = shoulder(side), lv = front ? 20 : Lr.armsBack;
        capsule(sc, sh, target, 0.028, 0.026, BC.limb); layer(lv);
        ellipsoid(sc, target, [0.046, 0.046, 0.042], BC.limb); layer(lv + 0.01);
    };
    arm(1, pose.handNear, true);            // burger's right side = toward the camera after the yaw
    arm(-1, pose.handFar, false);
}

function repairFrame(f) {
    // beats (0-based): 0-3 grip, 4-11 pull 1, 12-15 reposition, 16-27 pull 2 (+wheel nudge, dust, glint), 28-31 breathe
    const pull = (k) => ease(k);
    let ang = 120, out = 0, nut = 0, rot = 0, lean = 14, sz = 1, sxy = 1, lidSq = 1, shake = 0, bob = 0, jack = 1, sweat = null;
    if (f <= 3) { const k = f / 3; lean = 12 + 4 * k; sz = 1 - 0.02 * Math.sin(k * Math.PI); bob = -0.006 * k; }
    else if (f <= 11) { const k = pull((f - 4) / 7); ang = 120 - 42 * k; lean = 16 + 10 * k; sz = 1 - 0.09 * Math.sin(k * Math.PI * 0.5 + 0.2); sxy = 1 + 0.04 * k; lidSq = 1 - 0.1 * k; shake = 0.006 * Math.sin(f * 2.7); jack = 1 - 0.04 * k; sweat = (f - 6) / 8; if (f < 6) sweat = null; }
    else if (f <= 15) { const k = (f - 12) / 3; ang = lerp(78, 120, ease(k)); out = 0.05 * Math.sin(k * Math.PI); nut = k < 0.5 ? 0 : 1; lean = lerp(26, 14, ease(k)); sz = lerp(0.92, 1.0, k); sxy = lerp(1.04, 1, k); lidSq = lerp(0.9, 1, k); jack = lerp(0.96, 1, k); sweat = f < 14 ? 0.75 + k * 0.4 : null; }
    else if (f <= 27) { const k = pull((f - 16) / 11); nut = 1; ang = 120 - 48 * k; rot = 7 * k; lean = 16 + 12 * k; sz = 1 - 0.1 * Math.sin(k * Math.PI * 0.6 + 0.15); sxy = 1 + 0.045 * k; lidSq = 1 - 0.12 * k; shake = 0.007 * Math.sin(f * 2.3); jack = 1 - 0.05 * k; }
    else { const k = (f - 28) / 4; nut = k < 0.5 ? 1 : 0; ang = lerp(72, 120, ease(k)); out = 0.05 * Math.sin(Math.min(1, k * 1.3) * Math.PI); rot = lerp(7, 0, ease(k)); lean = lerp(28, 12, ease(k)); sz = 1 + 0.03 * Math.sin(k * Math.PI); sxy = 1 - 0.01 * Math.sin(k * Math.PI); lidSq = lerp(0.88, 1, ease(k)); jack = lerp(0.95, 1, ease(k)); bob = 0.008 * Math.sin(k * Math.PI); }
    const n = nutPos(nut, rot); n[2] += shake;
    const w = wrenchPts(n, ang, out);
    // the near hand holds the upper-left arm of the cross, the far hand steadies the tyre on top
    const grip = w.arms.reduce((b, e) => (e[2] - e[1] * 0.4 > b[2] - b[1] * 0.4 ? e : b), w.arms[0]);
    const handNear = [grip[0] - 0.03, grip[1], grip[2]];
    const handFar = [WHEEL.x + 0.03, WHEEL.y + 0.05, WHEEL.z + WHEEL.R + 0.02 + shake];
    const sc = new Scene(RV);
    drawJack(sc, jack);
    drawWheel(sc, rot, shake);
    drawWrench(sc, w, -5);
    drawRepairBurger(sc, { lean, sz, sxy, lidSq, bob, handNear, handFar, sweat, droop: 1 + (1 - sz) * 3 });
    // dust from the nut and a metal glint during the second pull
    if (f >= 18 && f <= 25) {
        const k = (f - 18) / 7, R = lcg(5);
        for (let i = 0; i < 7; i++) {
            const a = R() * TAU, d = 0.03 + k * (0.06 + R() * 0.08);
            const p = [n[0] - 0.03 - k * 0.05, n[1] + Math.cos(a) * d, n[2] + Math.sin(a) * d - k * k * 0.06];
            dot2d(sc, p, 0.01 + R() * 0.008, 0.01, 0, '#b9a98a', 30, { opacity: f2(0.75 * (1 - k)) });
        }
    }
    if (f >= 20 && f <= 23) {
        const p = sc.P([n[0] - 0.02, n[1], n[2]]), g = [0.6, 1, 0.8, 0.4][f - 20];
        sc.add(31, T => { const q = T.pt(p), L = 9 * g; return { body: `<path d="M${q[0] - L} ${q[1]} L${q[0] + L} ${q[1]} M${q[0]} ${q[1] - L} L${q[0]} ${q[1] + L}" stroke="#f4fbff" stroke-width="1.6" stroke-linecap="round"/><circle cx="${q[0]}" cy="${q[1]}" r="${f1(2.4 * g)}" fill="#fff"/>` }; });
    }
    return sc;
}

const REPAIR_FRAMES = [];
for (let f = 0; f < 32; f++) {
    const name = `l1_wheel_repair_${String(f + 1).padStart(2, '0')}`;
    const r = save('repair', name, repairFrame(f).svg(tR));
    edgeCheck(name, r);
    REPAIR_FRAMES.push(name);
}
// contact shadow (separate layer), loose parts
save('repair', 'l1_repair_shadow', svgDoc(RW, RW, `<defs><filter id="b"><feGaussianBlur stdDeviation="6"/></filter></defs>` +
    (() => { const c1 = tR.pt(project(RV([WHEEL.x - 0.52, WHEEL.y + 0.04, 0]))), c2 = tR.pt(project(RV([WHEEL.x + 0.07, WHEEL.y, 0]))), c3 = tR.pt(project(RV([-0.08, -0.20, 0])));
        return `<ellipse cx="${f1(c1[0])}" cy="${f1(c1[1])}" rx="52" ry="20" fill="#000" opacity=".5" filter="url(#b)"/><ellipse cx="${f1(c2[0])}" cy="${f1(c2[1])}" rx="22" ry="10" fill="#000" opacity=".35" filter="url(#b)"/><ellipse cx="${f1(c3[0])}" cy="${f1(c3[1])}" rx="26" ry="9" fill="#000" opacity=".4" filter="url(#b)"/>`; })()));
{
    const sc = new Scene(RV); drawJack(sc, 1);
    save('repair', 'l1_jack', sc.svg(tR));
    save('repair', 'l1_lug_nut', svgDoc(32, 32, `<path d="M16 4 L26 10 L26 22 L16 28 L6 22 L6 10 Z" fill="#b8c0cc" stroke="${INK}" stroke-width="2"/><circle cx="16" cy="16" r="5" fill="#5a6270" stroke="${INK}" stroke-width="1.4"/><path d="M9 11 L16 7" stroke="#fff" stroke-width="1.4" opacity=".8"/>`));
    const ws = new Scene(RV); drawWrench(ws, wrenchPts([0, 0, 0.3], 30, 0), 0);
    const tW = { W: 128, H: 128, s: BK * 1.6, pt: q => [64 + q.x * BK * 1.6, 64 - (q.y - 0.19) * BK * 1.6] };
    save('repair', 'l1_wrench', ws.svg(tW));
}
// 8-frame strips: sparks (metal) and a soft dust puff (the hero's foot on the asphalt)
for (let f = 0; f < 8; f++) {
    const k = f / 7, R = lcg(13);
    let sp = '', du = '';
    for (let i = 0; i < 9; i++) {
        const a = -Math.PI * (0.1 + R() * 0.8), d = 4 + k * (14 + R() * 14), L = 3 + 6 * (1 - k);
        const x = 32 + Math.cos(a) * d, y = 40 + Math.sin(a) * d + k * k * 10;
        sp += `<path d="M${f1(x)} ${f1(y)} l${f1(Math.cos(a) * L)} ${f1(Math.sin(a) * L)}" stroke="${i % 3 ? '#ffd27a' : '#fff6d8'}" stroke-width="1.8" stroke-linecap="round" opacity="${f2(1 - k * 0.85)}"/>`;
    }
    for (let i = 0; i < 6; i++) {
        const a = Math.PI * (0.9 + i * 0.24), d = 6 + k * 18;
        const x = 32 + Math.cos(a) * d * 1.4, y = 42 + Math.sin(a) * d * 0.5 - k * 6, r = 5 + k * 7;
        du += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#a69b88" opacity="${f2(0.55 * (1 - k))}"/>`;
    }
    save('fx', `l1_sparks_${String(f + 1).padStart(2, '0')}`, svgDoc(64, 64, sp + (f < 3 ? `<circle cx="32" cy="40" r="${4 - f}" fill="#fff" opacity=".9"/>` : '')));
    save('fx', `l1_dust_${String(f + 1).padStart(2, '0')}`, svgDoc(64, 64, `<defs><filter id="b"><feGaussianBlur stdDeviation="${f1(1.5 + k * 2)}"/></filter></defs><g filter="url(#b)">${du}</g>`));
}

// ═════════════════════════════════════════════ 4. HERO CLIMBS OUT OF THE TRUNK ═════════════════════════════════════════
// The hero model of render_sprites.js with joint targets (two-bone IK) instead of fixed angles, root motion, a bent
// spine, a turning head and clipping by the trunk: parts inside the trunk are only visible between the bumper rim and
// the edge of the lid (he is hidden under the closed lid). 120 frames @ 24 fps, clips A-D; every frame is drawn around
// its root (no cropping), the root motion goes to l1_art.lua.
const HK = META.player.pxPerUnit;
const CLIMB_W = 256, CLIMB_FOOT = 214;                     // canvas, feet row of the standing pose
// trunk in model units (x right, y toward the car, z up); origin = where the hero ends up standing
const TRUNK = { rimY: 0.20, rimZ: 0.36, hingeY: 0.64, hingeZ: 0.42, lidLen: 0.45, halfW: 0.36 };
const lidEdge = deg => [0, TRUNK.hingeY - TRUNK.lidLen * Math.cos(deg * D2R), TRUNK.hingeZ + TRUNK.lidLen * Math.sin(deg * D2R)];

class ClipScene extends Scene {
    add(depth, build) { this.parts.push({ depth, build, n: this.parts.length, inside: !!this.inside }); }
    svg(T) {
        const parts = this.parts.slice().sort((a, b) => a.depth - b.depth || a.n - b.n);
        let defs = this.clipDef ? this.clipDef(T) : '', body = '';
        parts.forEach((pt, i) => {
            const r = pt.build(T, 'g' + i); defs += r.defs || '';
            body += (pt.inside && this.clipDef) ? `<g clip-path="url(#trunkClip)">${r.body || ''}</g>` : (r.body || '');
        });
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${T.W}" height="${T.H}" viewBox="0 0 ${T.W} ${T.H}"><defs>${defs}</defs>${body}</svg>`;
    }
}

function ik(a, target, l1, l2, hint) {
    const d = sub(target, a), dist = Math.min(Math.hypot(...d), (l1 + l2) * 0.999), dir = norm(d);
    const end = add(a, mul(dir, dist));
    const along = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    let perp = sub(hint, mul(dir, dot(hint, dir)));
    perp = Math.hypot(...perp) < 1e-6 ? [0, 1, 0] : norm(perp);
    return { mid: add(add(a, mul(dir, along)), mul(perp, h)), end };
}

// joint targets of an original render_sprites pose (FK), so the standing keys match the in-game idle exactly
function fkTargets(pose) {
    const leg = (side, L) => {
        const hip = [side * 0.075 + pose.footShift, 0, 0.40];
        const a = L.a * D2R, k = (L.a - L.k) * D2R;
        const knee = add(hip, [0, Math.sin(a) * 0.17, -Math.cos(a) * 0.17]);
        const ankle = add(knee, [side * 0.004, Math.sin(k) * 0.17, -Math.cos(k) * 0.17]);
        return { knee, ankle };
    };
    const legs = [leg(-1, pose.legL), leg(1, pose.legR)];
    const lift = 0.062 - Math.min(legs[0].ankle[2], legs[1].ankle[2]) + pose.bob;
    const PELVIS = 0.42;
    const UB = p => add(rotZ([p[0], p[1], PELVIS + (p[2] - PELVIS) * pose.breath], pose.yaw), [0, 0, lift]);
    const arm = (side, A) => {
        const sh = [side * 0.195, 0, 0.665], elbow = add(sh, mul(norm(A.up), 0.15)), hand = add(elbow, mul(norm(A.fore), 0.14));
        return { elbow: UB(elbow), hand: UB(hand), racket: A.racket ? sub(UB(add(hand, norm(A.racket))), UB(hand)) : null };
    };
    const aL = arm(-1, pose.armL), aR = arm(1, pose.armR);
    const lifted = p => add(p, [0, 0, lift]);
    return {
        root: [0, 0, lift], pitch: pose.pitch, roll: pose.roll, bend: 0, yaw: pose.yaw, breath: pose.breath,
        headTilt: pose.headTilt, headRoll: pose.headRoll, headYaw: 0,
        ankL: lifted(legs[0].ankle), ankR: lifted(legs[1].ankle), kneeL: [0, 1, 0.1], kneeR: [0, 1, 0.1],
        handL: aL.hand, handR: aR.hand, elbL: [-0.6, 0.1, -0.3], elbR: [0.6, 0.1, -0.3],
        racket: aR.racket, face: pose.armR.face,
    };
}

function buildHero(p, C, clip) {
    const sc = new ClipScene(q => rotY(rotX(q, p.pitch), p.roll));
    const R = p.root, PELVIS = 0.42;
    const UBl = q => rotZ([q[0], q[1], PELVIS + (q[2] - PELVIS) * p.breath], p.yaw);
    const UB = q => add(around(UBl(q), [0, 0, PELVIS], v => rotX(v, p.bend)), R);
    const NECK = [0, 0, 0.72];
    const HD = q => UB(around(q, NECK, v => rotZ(rotY(rotX(v, p.headTilt), p.headRoll), p.headYaw)));
    const inside = pt => !!clip && pt[1] > TRUNK.rimY - 0.005 && pt[2] < TRUNK.hingeZ + 0.7;
    const mark = pt => { sc.inside = inside(pt); };

    // legs
    for (const [side, ank, hint] of [[-1, p.ankL, p.kneeL], [1, p.ankR, p.kneeR]]) {
        const hip = add(R, [side * 0.075, 0, 0.40]);
        const { mid: knee, end: ankle } = ik(hip, ank, 0.17, 0.17, hint);
        const sd = sub(ankle, knee), shin = Math.atan2(sd[1], -sd[2]) / D2R;
        mark(knee);
        capsule(sc, hip, knee, 0.05, 0.043, C.skin);
        mark(ankle);
        capsule(sc, knee, ankle, 0.043, 0.033, C.skin);
        capsule(sc, ankle, add(ankle, [0, 0, 0.045]), 0.036, 0.036, C.sock, { bias: 0.001 });
        const shoeRot = q => around(q, ankle, v => rotX(v, -shin * 0.5));
        ellipsoid(sc, add(ankle, [0, 0.03, -0.042]), [0.051, 0.093, 0.022], C.sole, { xf: shoeRot, bias: 0.002 });
        ellipsoid(sc, add(ankle, [0, 0.03, -0.028]), [0.048, 0.088, 0.04], C.shoe, { xf: shoeRot, bias: 0.003 });
        mark(hip);
        const dir = norm(sub(knee, hip));
        capsule(sc, add(hip, [0, 0, 0.01]), add(hip, mul(dir, 0.085)), 0.066, 0.06, C.shorts, { bias: 0.004 });
    }
    mark(UB([0, 0, 0.42]));
    ellipsoid(sc, [0, 0, 0.415], [0.162, 0.116, 0.07], C.shorts, { xf: UB, bias: 0.005 });
    // torso with folds that stretch with the bend (secondary motion of the shirt)
    mark(UB([0, 0, 0.55]));
    ellipsoid(sc, [0, 0, 0.49], [0.158, 0.112, 0.085], C.shirt, { xf: UB, bias: 0.01 });
    const CHEST_C = [0, 0, 0.60], CHEST_R = [0.19, 0.122, 0.13];
    ellipsoid(sc, CHEST_C, CHEST_R, C.shirt, { xf: UB, bias: 0.012 });
    const surf = (u, v, k = 1.01) => UB(add(CHEST_C, [Math.cos(v * D2R) * Math.cos(u * D2R) * CHEST_R[0] * k,
        Math.cos(v * D2R) * Math.sin(u * D2R) * CHEST_R[1] * k, Math.sin(v * D2R) * CHEST_R[2] * k]));
    const fold = (u0, v0, u1, v1, bend) => {
        const pts = [];
        for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(surf(lerp(u0, u1, t) + Math.sin(t * Math.PI) * bend, lerp(v0, v1, t))); }
        return pts;
    };
    const chestD = sc.P(UB(CHEST_C)).d + 0.0125, crease = clamp(-p.bend / 30, 0, 1);
    stroke3d(sc, fold(-58, 38, -76, -12, 6 + crease * 6), C.fold, 1.6, chestD);
    stroke3d(sc, fold(-122, 38, -104, -14, -6 - crease * 6), C.fold, 1.6, chestD);
    stroke3d(sc, fold(-70, -42 + crease * 10, -112, -46 + crease * 10, -4), C.fold, 1.5 + crease, chestD);
    stroke3d(sc, fold(-90, 52, -90, 6, 0), C.fold, 1.3, chestD, { opacity: 0.7 });
    if (crease > 0.2) stroke3d(sc, fold(-80, -20, -100, -22, 2), C.fold, 1.4, chestD, { opacity: crease });
    const collar = [];
    for (let i = 0; i <= 16; i++) { const u = (190 + i * 160 / 16) * D2R; collar.push(UB([Math.cos(u) * 0.078, Math.sin(u) * 0.068, 0.712])); }
    stroke3d(sc, collar, C.shirt, 2.8, chestD + 0.02, { under: 2.2 });
    capsule(sc, [0, 0, 0.69], [0, 0, 0.765], 0.05, 0.05, C.skin, { xf: UB, bias: 0.0 });

    // arms (IK to the hand targets)
    const arm = (side, hand, hint, racket) => {
        const sh = UB([side * 0.195, 0, 0.665]);
        const { mid: elbow, end: h } = ik(sh, hand, 0.15, 0.14, hint);
        mark(h);
        capsule(sc, sh, elbow, 0.042, 0.036, C.skin);
        capsule(sc, sh, add(sh, mul(norm(sub(elbow, sh)), 0.075)), 0.058, 0.052, C.shirt, { bias: 0.002 });
        capsule(sc, elbow, h, 0.036, 0.031, C.skin, { bias: 0.001 });
        ellipsoid(sc, h, [0.036, 0.036, 0.036], C.skin, { bias: 0.003 });
        if (racket) drawRacket(sc, h, add(h, norm(racket)), p.face, C);
    };
    arm(-1, p.handL, p.elbL, null);
    arm(1, p.handR, p.elbR, p.racket);

    // head: hair volume with tufts that lag a little behind fast moves (p.hairLag)
    mark(HD([0, 0, 0.86]));
    const HC = [0, 0, 0.86];
    ellipsoid(sc, HC, [0.15, 0.148, 0.15], C.skin, { xf: HD });
    const HAIR_C = [0, -0.015, 0.878], HAIR_R = [0.16, 0.157, 0.148];
    ellipsoid(sc, HAIR_C, HAIR_R, C.hair, { xf: HD, bias: 0.01 });
    for (const s of [-1, 1]) ellipsoid(sc, [s * 0.152, 0.012, 0.832], [0.022, 0.03, 0.036], C.skin, { xf: HD, bias: 0.03 });
    const tufts = [[0, -0.6, 0.8], [0.45, -0.5, 0.72], [-0.45, -0.5, 0.72], [0.22, -0.88, 0.38], [-0.22, -0.88, 0.38],
        [0.0, -0.95, 0.15], [0.3, 0.1, 0.95], [-0.3, 0.05, 0.95], [0, 0.45, 0.9]];
    const lag = p.hairLag || [0, 0, 0];
    tufts.forEach((d, i) => {
        const n = norm(d), c = add(add(HAIR_C, [n[0] * HAIR_R[0] * 0.86, n[1] * HAIR_R[1] * 0.86, n[2] * HAIR_R[2] * 0.86]), mul(lag, 0.25 + n[2] * 0.4));
        ellipsoid(sc, c, [0.058, 0.054, 0.04], mixHex(C.hair, '#ffffff', 0.06 + (i % 3) * 0.04),
            { xf: q => HD(around(q, c, v => rotX(rotZ(v, i * 37), -n[1] * 50))), bias: 0.012 + i * 0.0001, flat: true, strokeW: 1.3 });
    });
    sc.inside = false;
    return sc;
}

// ── keyframes ──
const IDLE = fkTargets(PLAYER_POSE.idle(0, 6));
const V = (x, y, z) => [x, y, z];
const lidAt = []; // per frame
const KEYS = [];        // { f, pose overrides, nr: overrides for the racket-less version }
function key(f, o, nr) { KEYS.push({ f, o, nr }); }
// relative helpers
const rel3 = (R, d) => add(R, d);
// A "listen" (0-23): deep in the trunk, only the top of the head and a hand show in the gap under the lid
const RA0 = V(0, 0.30, -0.70), RA1 = V(0, 0.30, -0.58);
const crouchLegs = R => ({ ankL: rel3(R, [-0.1, 0.08, 0.1]), ankR: rel3(R, [0.1, 0.08, 0.1]), kneeL: [0, 1, 0.6], kneeR: [0, 1, 0.6] });
const lidHand = (deg, x) => add(lidEdge(deg), [x, 0.04, -0.04]);
key(0, { root: RA0, bend: -10, headYaw: 0, headTilt: 8, ...crouchLegs(RA0), handL: rel3(RA0, [-0.2, 0.15, 0.5]), handR: lidHand(0, 0.16), elbL: [-1, 0, -0.3], elbR: [0.8, 0, -0.5], racket: [0.2, 0.3, 1], face: 70, lid: 0 });
key(5, { lid: 5 });
key(7, { lid: 3, root: V(0, 0.30, -0.64), ...crouchLegs(V(0, 0.30, -0.64)) });
key(10, { lid: 12, root: RA1, ...crouchLegs(RA1), handR: lidHand(12, 0.16), headTilt: 4 });
key(12, { lid: 10, headYaw: 0 });
key(15, { lid: 18, headYaw: 38, handR: lidHand(18, 0.16) });
key(18, { lid: 20, headYaw: 38 });
key(21, { lid: 24, headYaw: -38, handR: lidHand(24, 0.15) });
key(23, { lid: 28, headYaw: -20, handR: lidHand(28, 0.14) });
// B "emerge" (24-55): the lid goes all the way up, head and shoulders rise, the racket goes out first onto the bumper
const RB0 = V(0, 0.34, -0.50), RB1 = V(0, 0.36, -0.28);
const BUMPER_RACKET = V(-0.02, 0.10, 0.40);
key(26, { headYaw: 0, root: V(0, 0.32, -0.56), ...crouchLegs(V(0, 0.32, -0.56)) });
key(32, { lid: 70, root: RB0, ...crouchLegs(RB0), handR: lidHand(70, 0.12), headTilt: 10 });
key(38, { root: V(0, 0.35, -0.38), ...crouchLegs(V(0, 0.35, -0.38)), bend: -16, handR: V(0.16, 0.28, 0.40), racket: [-0.5, -0.7, 0.05], face: 40, handL: V(-0.2, 0.24, 0.38) },
    { handR: V(0.22, 0.22, 0.40) });
key(44, { root: RB1, ...crouchLegs(RB1), handR: V(0.08, 0.14, 0.52), racket: [-1, -0.1, 0.05], face: 0, headTilt: 14 },
    { handR: V(0.22, 0.22, 0.40), headTilt: 14 });
key(48, { handR: add(BUMPER_RACKET, [0.06, 0.0, 0.05]), racket: [-1, 0, 0], face: 0 }, { handR: V(0.22, 0.22, 0.40) });
key(49, { racket: null });
key(55, { handL: V(-0.22, 0.23, 0.39), handR: V(0.22, 0.23, 0.39), elbL: [-1, -0.3, 0], elbR: [1, -0.3, 0], headTilt: 6, bend: -18 }, { handR: V(0.22, 0.23, 0.39) });
// C "climb" (56-95): sit on the rim, the right leg over the bumper, a soft step on the asphalt, the left leg follows
const RC1 = V(0.02, 0.28, -0.05), RC2 = V(0.03, 0.22, 0.02);
key(62, { root: V(0.01, 0.33, -0.16), ...crouchLegs(V(0.01, 0.33, -0.16)), bend: -22 });
key(68, { root: RC1, ankL: rel3(RC1, [-0.1, 0.12, -0.2]), kneeL: [0, 1, 0.3], ankR: V(0.13, 0.22, 0.46), kneeR: [0.2, 0.4, 1], bend: -26 });
key(74, { root: RC2, ankR: V(0.13, 0.06, 0.18), kneeR: [0.2, 0.6, 0.6], ankL: rel3(RC2, [-0.1, 0.12, -0.22]), bend: -28, headTilt: 4 });
key(79, { ankR: V(0.12, -0.02, 0.062), kneeR: [0, 1, 0.2], root: V(0.04, 0.16, -0.02), bend: -30 });
key(84, { root: V(0.05, 0.12, -0.04), ankL: V(-0.12, 0.22, 0.48), kneeL: [-0.2, 0.4, 1], bend: -30 });
key(89, { root: V(0.02, 0.06, -0.08), ankL: V(-0.09, -0.01, 0.062), kneeL: [0, 1, 0.2], ankR: V(0.10, -0.03, 0.062), bend: -28,
    handL: V(-0.2, 0.16, 0.37), handR: V(0.2, 0.16, 0.37) });
key(95, { root: V(0.0, 0.02, -0.07), ankL: V(-0.08, 0.0, 0.062), ankR: V(0.08, -0.02, 0.062), kneeL: [0, 1, 0.1], kneeR: [0, 1, 0.1], bend: -24,
    handL: V(-0.18, 0.12, 0.30), handR: V(0.18, 0.12, 0.30), elbL: [-0.8, 0, -0.4], elbR: [0.8, 0, -0.4], headTilt: 0 });
// D "ready" (96-119): stands up, takes the racket, lowers the lid halfway, glances at the burgers, settles into idle
key(100, { root: V(0, 0, 0.0), bend: -8, ankL: IDLE.ankL, ankR: IDLE.ankR, handL: V(-0.2, 0.04, 0.38), handR: V(0.2, 0.06, 0.40) });
key(103, { handR: add(BUMPER_RACKET, [0.06, 0.0, 0.05]), elbR: [0.8, -0.3, 0], bend: -14 }, { handR: V(0.24, 0.06, 0.38), bend: -8 });
key(104, { racket: [-0.9, 0.3, 0.2], face: 0 }, {});
key(106, { handL: lidHand(70, -0.14), elbL: [-1, -0.2, 0.2], handR: IDLE.handR, racket: IDLE.racket, face: IDLE.face, bend: -10, lid: 70 });
key(110, { handL: lidHand(35, -0.14), lid: 35, bend: -6 });
key(112, { handL: IDLE.handL, elbL: IDLE.elbL, headYaw: 42, bend: -2 });
key(115, { headYaw: 42 });
key(118, { headYaw: 0 });
key(119, { ...IDLE, lid: 35 });

function poseAt(f, noRacket) {
    // carry every field forward from earlier keys, then blend the two keys around f (ease in/out)
    const states = [];
    let cur = { ...IDLE, bend: 0, headYaw: 0, lid: 0, hairLag: [0, 0, 0] };
    for (const k of KEYS) {
        cur = { ...cur, ...k.o, ...(noRacket ? (k.nr || {}) : {}) };
        if (noRacket) cur.racket = null;
        states.push({ f: k.f, s: cur });
    }
    let i = 0;
    while (i < states.length - 1 && states[i + 1].f <= f) i++;
    const a = states[i], b = states[Math.min(i + 1, states.length - 1)];
    if (b.f === a.f || f <= a.f) return { ...a.s };
    const t = ease((f - a.f) / (b.f - a.f));
    const out = blend(a.s, b.s, t);
    out.racket = (a.s.racket && b.s.racket) ? blend(a.s.racket, b.s.racket, t) : (t < 0.5 ? a.s.racket : b.s.racket);
    return out;
}

// render both versions
const tH = (shift) => ({ W: CLIMB_W, H: CLIMB_W, s: HK, pt: q => [CLIMB_W / 2 + (q.x - shift.x) * HK, CLIMB_FOOT - (q.y - shift.y) * HK] });
// calibrate: the original idle frame drawn with this mapping must put the feet bottom on CLIMB_FOOT
let FOOT_FIX = 0;
{
    const r = raster(buildPlayer(PLAYER_POSE.idle(0, 6), PC).svg(tH({ x: 0, y: 0 })));
    FOOT_FIX = (S.bbox(r).y1 + 1) - CLIMB_FOOT;           // px to move up
}
const CLIMB = { root: [], lid: [], clip: [] };
const climbFrames = { racket: [], noracket: [] };
for (const variant of ['racket', 'noracket']) {
    const noR = variant === 'noracket';
    for (let f = 0; f < 120; f++) {
        const p = poseAt(f, noR);
        // follow-through: the hair lags behind the root velocity
        const nextP = poseAt(Math.min(119, f + 1), noR);
        const vel = sub(nextP.root, p.root);
        p.hairLag = mul(vel, -2.2);
        const inTrunk = f < 96;
        const G = q => rotY(rotX(q, p.pitch), p.roll);
        const rootProj = project(G(p.root));
        const shift = { x: rootProj.x, y: rootProj.y - FOOT_FIX / HK };
        let sc;
        if (f === 119) sc = buildPlayer({ ...PLAYER_POSE.idle(0, 6), noRacket: noR }, PC);
        else sc = buildHero(p, PC, inTrunk);
        if (inTrunk && f !== 119) {
            const rim = project(G([0, TRUNK.rimY, TRUNK.rimZ])), le = project(G(lidEdge(p.lid)));
            sc.clipDef = T => {
                const y0 = T.pt(le)[1], y1 = T.pt(rim)[1];
                return `<clipPath id="trunkClip"><rect x="-10" y="${f2(Math.min(y0, y1))}" width="${CLIMB_W + 20}" height="${f2(Math.max(0, y1 - y0))}"/></clipPath>`;
            };
        }
        for (const [f0, ank] of [[79, p.ankR], [89, p.ankL]]) {
            const k = (f - f0) / 8;
            if (k < 0 || k > 1 || f === 119) continue;
            const foot = project(G(add(ank, [0, 0.03, -0.06])));
            sc.add(50, T => {
                const q = T.pt(foot); let b = '';
                for (let i = 0; i < 6; i++) {
                    const a = Math.PI * (0.85 + i * 0.26), d = 4 + k * 16;
                    b += `<circle cx="${f1(q[0] + Math.cos(a) * d * 1.5)}" cy="${f1(q[1] + Math.sin(a) * d * 0.45 - k * 4)}" r="${f1(3.5 + k * 5)}" fill="#a69b88" opacity="${f2(0.45 * (1 - k))}"/>`;
                }
                return { body: `<g filter="url(#dustb)">${b}</g>`, defs: `<filter id="dustb"><feGaussianBlur stdDeviation="1.6"/></filter>` };
            });
        }
        const T = f === 119 ? tH({ x: 0, y: -FOOT_FIX / HK }) : tH(shift);
        const name = `l1_climb_out_${'ABCD'[f < 24 ? 0 : f < 56 ? 1 : f < 96 ? 2 : 3]}_${String(f < 24 ? f + 1 : f < 56 ? f - 23 : f < 96 ? f - 55 : f - 95).padStart(2, '0')}${noR ? '_noracket' : ''}`;
        const r = save(noR ? 'climb_noracket' : 'climb', name, sc.svg(T));
        edgeCheck(name, r);
        climbFrames[variant].push(name);
        if (!noR) {
            CLIMB.root.push(f === 119 ? [0, 0] : [f1(rootProj.x * HK), f1(rootProj.y * HK)]);
            CLIMB.lid.push(f1(p.lid));
        }
    }
}
const G0 = q => rotY(rotX(q, IDLE.pitch), IDLE.roll);
const RIM_PX = (() => { const r = project(G0([0, TRUNK.rimY, TRUNK.rimZ])); return [f1(r.x * HK), f1(r.y * HK)]; })();
const BUMPER_RACKET_PX = (() => { const r = project(G0(BUMPER_RACKET)); return [f1(r.x * HK), f1(r.y * HK)]; })();

// ═════════════════════════════════════════════ ATLASES, LUA, PREVIEWS ═════════════════════════════════════════════
// The game gets every animation frame cropped to its opaque box (Defold packs the whole image rect, and empty space
// would make the atlases 4x bigger). Frames of one looping flipbook share one box (the sprite pivot stays put); the
// climb frames are placed by the code, so each has its own box and its offset goes to l1_art.lua. The previews and
// the delivery sheets above use the full canvases; the files are cropped last.
const CROP = {};
function boxOf(names, pad = 2) {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, W = 0, H = 0;
    for (const n of names) {
        const r = results[n], b = S.bbox(r); W = r.W; H = r.H;
        if (b.x1 < 0) continue;
        x0 = Math.min(x0, b.x0); y0 = Math.min(y0, b.y0); x1 = Math.max(x1, b.x1); y1 = Math.max(y1, b.y1);
    }
    if (x1 < 0) return { x0: W / 2 - 1, y0: H / 2 - 1, x1: W / 2, y1: H / 2, W, H };
    return { x0: Math.max(0, x0 - pad), y0: Math.max(0, y0 - pad), x1: Math.min(W - 1, x1 + pad), y1: Math.min(H - 1, y1 + pad), W, H };
}
const cropOff = b => [f1((b.x0 + b.x1 + 1) / 2 - b.W / 2), f1(b.H / 2 - (b.y0 + b.y1 + 1) / 2)];   // x right, y up
function cropAll(names, own) {
    if (own) { for (const n of names) CROP[n] = boxOf([n]); return null; }
    const b = boxOf(names); for (const n of names) CROP[n] = b; return cropOff(b);
}
const REP_OFF = cropAll(REPAIR_FRAMES);
const REP_SH_OFF = cropAll(['l1_repair_shadow']);
const DRV_OFF = cropAll(INSET_FRAMES.filter(n => n.includes('driver')));
const PAS_OFF = cropAll(INSET_FRAMES.filter(n => n.includes('passenger')));
cropAll(climbFrames.racket, true); cropAll(climbFrames.noracket, true);
for (const n of ['l1_jack', 'l1_wrench']) cropAll([n]);
const climbOff = names => names.map(n => cropOff(CROP[n]));

const img = (name) => `images {\n  image: "${rel(files[name])}"\n}\n`;
const anim = (id, names, fps, playback, trim) => `animations {\n  id: "${id}"\n` +
    names.map(n => `  images {\n    image: "${rel(files[n])}"\n  }\n`).join('') +
    `  playback: ${playback}\n  fps: ${fps}\n  flip_horizontal: 0\n  flip_vertical: 0\n}\n`;
const ATLAS_TAIL = 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n';
const pad2 = i => String(i).padStart(2, '0');

// car + repair + fx (one atlas, loaded with the car's dynamic factory)
let carAtlas = '';
for (const n of ['l1_car_body', 'l1_car_body_jacked', 'l1_car_shadow', 'l1_glow_soft', 'l1_car_headbeam', 'l1_car_tail', 'l1_car_brake', 'l1_racket_prop', 'l1_repair_shadow', 'l1_jack', 'l1_lug_nut', 'l1_wrench'])
    carAtlas += img(n, n === 'l1_jack' || n === 'l1_wrench');
LID_ANGLES.forEach((_, i) => { carAtlas += img(`l1_car_lid_${pad2(i)}`); });
carAtlas += anim('l1_car_wheel', ['l1_car_wheel_0', 'l1_car_wheel_1', 'l1_car_wheel_2'], 30, 'PLAYBACK_LOOP_FORWARD');
carAtlas += anim('l1_car_wheel_still', ['l1_car_wheel_0'], 1, 'PLAYBACK_NONE');
carAtlas += anim('l1_car_hazard', ['l1_car_hazard_on', 'l1_car_hazard_off'], 3, 'PLAYBACK_LOOP_FORWARD');
carAtlas += anim('l1_wheel_repair', REPAIR_FRAMES, 24, 'PLAYBACK_LOOP_FORWARD', true);
carAtlas += anim('l1_sparks', Array.from({ length: 8 }, (_, i) => `l1_sparks_${pad2(i + 1)}`), 24, 'PLAYBACK_ONCE_FORWARD');
carAtlas += anim('l1_dust', Array.from({ length: 8 }, (_, i) => `l1_dust_${pad2(i + 1)}`), 20, 'PLAYBACK_ONCE_FORWARD');
fs.writeFileSync(path.join(ROOT, 'main', 'level1', 'l1_car.atlas'), carAtlas + ATLAS_TAIL);

// climb: one atlas per version (the director loads only the one it needs); one animation per clip + the whole take
for (const variant of ['racket', 'noracket']) {
    const fr = climbFrames[variant], sfx = variant === 'noracket' ? '_noracket' : '';
    let s = '';
    const clips = { A: [0, 24], B: [24, 56], C: [56, 96], D: [96, 120] };
    for (const [c, [a, b]] of Object.entries(clips)) s += anim(`l1_climb_out_${c}${sfx}`, fr.slice(a, b), 24, 'PLAYBACK_ONCE_FORWARD', true);
    fs.writeFileSync(path.join(ROOT, 'main', 'level1', `l1_climb${sfx}.atlas`), s + ATLAS_TAIL);
}
// inset: the characters, and the big cabin / windshield pair
fs.writeFileSync(path.join(ROOT, 'main', 'level1', 'l1_inset.atlas'), INSET_FRAMES.map(n => img(n)).join('') + ATLAS_TAIL);
fs.writeFileSync(path.join(ROOT, 'main', 'level1', 'l1_inset_frame.atlas'), ['l1_inset_cabin', 'l1_windshield_overlay', 'l1_inset_streak'].map(n => img(n)).join('') + ATLAS_TAIL);

// l1_car.go: the components cannot move at runtime, so their places come from the anchors above
{
    const comp = (id, anim, x, y, z, o = {}) => `embedded_components {
  id: "${id}"
  type: "sprite"
  data: "default_animation: \\"${anim}\\"\\n"
  "material: \\"/builtins/materials/sprite.material\\"\\n"
${o.add ? '  "blend_mode: BLEND_MODE_ADD\\n"\n' : ''}  "textures {\\n"
  "  sampler: \\"texture_sampler\\"\\n"
  "  texture: \\"/main/level1/l1_car.atlas\\"\\n"
  "}\\n"
  ""
  position {
    x: ${f1(x)}
    y: ${f1(y)}
    z: ${z}
  }
${o.scale ? `  scale {\n    x: ${o.scale[0]}\n    y: ${o.scale[1]}\n    z: 1.0\n  }\n` : ''}}
`;
    const P = (pt) => loc(pt[0], pt[1]);
    const [hx, hy] = P([128, CAR.hingeY]);
    const [tx, ty] = P([128, (CAR.trunk.y0 + CAR.trunk.y1) / 2]);
    const [rx, ry] = P(CAR.racket);
    const wheels = { fl: [128 - CAR.wheelX, CAR.frontAxle], fr: [128 + CAR.wheelX, CAR.frontAxle], rl: [128 - CAR.wheelX, CAR.rearAxle], rr: [128 + CAR.wheelX, CAR.rearAxle] };
    const [wlx, wly] = P(wheels.fl);
    let go = comp('shadow', 'l1_car_shadow', 4, -6, -0.05, { scale: [2.0, 2.0] });
    for (const [k, w] of Object.entries(wheels)) { const [x, y] = P(w); go += comp('wheel_' + k, 'l1_car_wheel', x, y, -0.02); }
    go += comp('repair_shadow', 'l1_repair_shadow', wlx - 6 + (REP_SH_OFF[0] - REP_DX) * REP_K, wly + REP_SH_OFF[1] * REP_K, -0.03, { scale: [f2(REP_K), f2(REP_K)] });
    go += comp('repair', 'l1_wheel_repair', wlx - 6 + (REP_OFF[0] - REP_DX) * REP_K, wly + REP_OFF[1] * REP_K, -0.01, { scale: [f2(REP_K), f2(REP_K)] });
    go += comp('body', 'l1_car_body', 0, 0, 0);
    go += comp('trunk_glow', 'l1_glow_soft', tx, ty, 0.004, { add: true, scale: [2.2, 1.5] });
    go += comp('lid', 'l1_car_lid_00', hx, hy - (LID_H / 2 - LID_HINGE_ROW), 0.01);
    go += comp('racket', 'l1_racket_prop', rx, ry, 0.012);
    CAR.head.forEach((h, i) => { const [x, y] = P(h); go += comp(['head_l', 'head_r'][i], 'l1_car_headbeam', x, y + 118, 0.05, { add: true }); });
    CAR.tail.forEach((h, i) => { const [x, y] = P(h); go += comp(['tail_l', 'tail_r'][i], 'l1_car_tail', x, y, 0.05, { add: true }); go += comp(['brake_l', 'brake_r'][i], 'l1_car_brake', x, y, 0.051, { add: true }); });
    CAR.hazard.forEach((h, i) => { const [x, y] = P(h); go += comp('haz_' + (i + 1), 'l1_car_hazard', x, y, 0.052, { add: true }); });
    fs.writeFileSync(path.join(ROOT, 'main', 'level1', 'l1_car.go'), go);
}

// l1_art.lua: anchors the code needs (car local px: x right, y up from the sprite centre)
const L = (pt) => { const [x, y] = loc(pt[0], pt[1]); return `{ ${f1(x)}, ${f1(y)} }`; };
const repairWheelPx = (() => { const q = tR.pt(project(RV([WHEEL.x, WHEEL.y, WHEEL.z]))); return [f1(q[0] - RW / 2), f1(RW / 2 - q[1])]; })();
const repairBurgerPx = (() => { const q = tR.pt(project(RV([WHEEL.x - 0.52, WHEEL.y + 0.04, 0]))); return [f1(q[0] - RW / 2), f1(RW / 2 - q[1])]; })();
const repairNutPx = (() => { const q = tR.pt(project(RV(nutPos(1, 4)))); return [f1(q[0] - RW / 2), f1(RW / 2 - q[1])]; })();
const lua = `-- GENERATED by tools/render_level1.js - do not edit by hand (re-run the tool instead).
-- Art anchors of the Level 1 opening. Car: local px of l1_car_body (x right, y up from the sprite centre, the front
-- points up). Climb: root motion of the hero in px of his frames (x right, y up), relative to the last frame.
return {
    car = {
        canvas = { ${CW}, ${CH} }, body_w = ${CAR.bodyW},
        wheels = { fl = ${L([128 - CAR.wheelX, CAR.frontAxle])}, fr = ${L([128 + CAR.wheelX, CAR.frontAxle])}, rl = ${L([128 - CAR.wheelX, CAR.rearAxle])}, rr = ${L([128 + CAR.wheelX, CAR.rearAxle])} },
        head = { ${CAR.head.map(L).join(', ')} },
        tail = { ${CAR.tail.map(L).join(', ')} },
        hazard = { ${CAR.hazard.map(L).join(', ')} },
        hinge = ${L([128, CAR.hingeY])},            -- trunk lid hinge
        rim = ${L([128, CAR.trunk.y1])},              -- rear edge of the trunk opening (bumper rim)
        trunk = ${L([128, (CAR.trunk.y0 + CAR.trunk.y1) / 2])},
        racket = ${L(CAR.racket)},
        lid = { w = ${LID_W}, h = ${LID_H}, hinge_row = ${LID_HINGE_ROW}, angles = { ${LID_ANGLES.join(', ')} } },
    },
    inset = { art = { ${OW}, ${OH} }, frame = ${IW}, scale = ${SEATS.scale},   -- seats: centre of each character frame
              passenger = { ${f1(SEATS.passenger[0] - OW / 2 + PAS_OFF[0] * SEATS.scale)}, ${f1(OH / 2 - SEATS.passenger[1] + PAS_OFF[1] * SEATS.scale)} },
              driver = { ${f1(SEATS.driver[0] - OW / 2 + DRV_OFF[0] * SEATS.scale)}, ${f1(OH / 2 - SEATS.driver[1] + DRV_OFF[1] * SEATS.scale)} } },
    repair = { frames = 32, fps = 24, wheel_px = { ${repairWheelPx.join(', ')} }, nut_px = { ${repairNutPx.join(', ')} }, burger_px = { ${repairBurgerPx.join(', ')} },
               pulls = { { 5, 12 }, { 17, 28 } }, dust = { 19, 26 }, px_per_unit = ${f2(BK)},
               scale = ${f2(REP_K)},                   -- component scale on the car (frames are burger-sized)
               pos = { ${f1(loc(128 - CAR.wheelX, CAR.frontAxle)[0] - 6 - REP_DX * REP_K)}, ${f1(loc(128 - CAR.wheelX, CAR.frontAxle)[1])} } },  -- component position (car local)
    climb = {
        frames = 120, fps = 24, canvas = ${CLIMB_W}, foot_row = ${CLIMB_FOOT},
        clips = { { id = "A", from = 1, to = 24 }, { id = "B", from = 25, to = 56 }, { id = "C", from = 57, to = 96 }, { id = "D", from = 97, to = 120 } },
        rim_px = { ${RIM_PX.join(', ')} },            -- bumper rim seen from the hero's camera, from his final feet
        racket_px = { ${BUMPER_RACKET_PX.join(', ')} }, -- where he lays the racket (same space)
        racket_down = 49, racket_up = 104,           -- frames: racket on the bumper / back in his hand
        steps = { 80, 90 },                          -- frames: a foot touches the asphalt (dust)
        hidden_until = 96,                           -- frames before this are clipped by the trunk (draw over the car)
        root = { ${CLIMB.root.map(r => `{ ${r[0]}, ${r[1]} }`).join(', ')} },
        lid = { ${CLIMB.lid.join(', ')} },
        -- each frame is cropped to its opaque box: offset of the box centre from the 256x256 canvas centre (px, y up)
        off = { ${climbOff(climbFrames.racket).map(o => `{ ${o[0]}, ${o[1]} }`).join(', ')} },
        off_noracket = { ${climbOff(climbFrames.noracket).map(o => `{ ${o[0]}, ${o[1]} }`).join(', ')} },
    },
}
`;
fs.writeFileSync(path.join(ROOT, 'main', 'level1', 'l1_art.lua'), lua);

// delivery: composites of the car states and contact sheets
const im = (name, x, y, w, h, extra = '') => `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${dataUri(name)}" ${extra}/>`;
function carComposite(state) {
    let s = im('l1_car_shadow', 0, 0, 256, 512, 'transform="translate(6 8)"');
    const wpos = { fl: [128 - CAR.wheelX, CAR.frontAxle], fr: [128 + CAR.wheelX, CAR.frontAxle], rl: [128 - CAR.wheelX, CAR.rearAxle], rr: [128 + CAR.wheelX, CAR.rearAxle] };
    for (const [k, [x, y]] of Object.entries(wpos)) if (!(state === 'jack' && k === 'fl')) s += im('l1_car_wheel_0', x - 20, y - 40, 40, 80);
    if (state === 'jack') s += im(REPAIR_FRAMES[6], 128 - CAR.wheelX - RW / 2 - (repairWheelPx[0] + 4), CAR.frontAxle - RW / 2 + repairWheelPx[1], RW, RW);
    s += im(state === 'jack' ? 'l1_car_body_jacked' : 'l1_car_body', 0, 0, 256, 512);
    const lidI = state === 'trunk_open' ? LID_ANGLES.length - 1 : 0;
    s += im(`l1_car_lid_${pad2(lidI)}`, 128 - LID_W / 2, CAR.hingeY - LID_HINGE_ROW, LID_W, LID_H);
    const add_ = 'style="mix-blend-mode:screen"';
    if (state === 'normal' || state === 'braking') for (const [x, y] of CAR.head) s += im('l1_car_headbeam', x - 64, y - 250, 128, 256, add_);
    for (const [x, y] of CAR.tail) s += im(state === 'braking' ? 'l1_car_brake' : 'l1_car_tail', x - (state === 'braking' ? 48 : 32), y - (state === 'braking' ? 36 : 24), state === 'braking' ? 96 : 64, state === 'braking' ? 72 : 48, add_);
    if (state.startsWith('hazard')) for (const [x, y] of CAR.hazard) s += im(state === 'hazard_01' ? 'l1_car_hazard_on' : 'l1_car_hazard_off', x - 32, y - 32, 64, 64, add_);
    return svgDoc(256 + 60, 512, `<rect width="316" height="512" fill="#1c2430"/><g transform="translate(30 0)">${s}</g>`);
}
for (const st of ['normal', 'braking', 'hazard_01', 'hazard_02', 'trunk_open', 'jack'])
    fs.writeFileSync(path.join(A, 'delivery', `l1_car_topdown_${st}.png`), raster(carComposite(st)).png);

function sheet(names, cols, cw, ch, scale, file, bg = '#2a3140') {
    const rows = Math.ceil(names.length / cols), W = cols * cw * scale, H = rows * ch * scale;
    let b = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
    names.forEach((n, i) => { b += im(n, (i % cols) * cw * scale, Math.floor(i / cols) * ch * scale, cw * scale, ch * scale); });
    fs.writeFileSync(file, raster(svgDoc(W, H, b)).png);
}
sheet(INSET_FRAMES, 4, 512, 512, 0.5, path.join(__dirname, 'preview_level1_inset.png'), '#0b1018');
sheet(REPAIR_FRAMES, 8, 256, 256, 0.75, path.join(__dirname, 'preview_level1_repair.png'), '#39404c');
sheet(climbFrames.racket, 12, 256, 256, 0.5, path.join(__dirname, 'preview_level1_climb.png'), '#39404c');
sheet(climbFrames.noracket, 12, 256, 256, 0.5, path.join(A, 'delivery', 'l1_climb_out_noracket_sheet.png'), '#39404c');
sheet(REPAIR_FRAMES, 8, 256, 256, 1, path.join(A, 'delivery', 'l1_wheel_repair_sheet.png'), '#00000000');
for (const c of ['A', 'B', 'C', 'D']) {
    const ns = climbFrames.racket.filter(n => n.includes(`_${c}_`));
    sheet(ns, 8, 256, 256, 1, path.join(A, 'delivery', `l1_climb_out_${c}_sheet.png`), '#00000000');
}
// overview: the car states + the inset composed as in the game
{
    let b = '<rect width="1400" height="700" fill="#0d121a"/>';
    ['normal', 'braking', 'hazard_01', 'trunk_open', 'jack'].forEach((st, i) => { b += `<image x="${i * 280}" y="0" width="${316 * 0.82}" height="${512 * 0.82}" href="data:image/png;base64,${fs.readFileSync(path.join(A, 'delivery', `l1_car_topdown_${st}.png`)).toString('base64')}"/>`; });
    const g = 'transform="translate(30 430) scale(0.5)"';
    const seat = (n, who) => { const [x, y] = SEATS[who], w = 512 * SEATS.scale; return im(n, x - w / 2, y - w / 2, w, w); };
    b += `<g ${g}>${im('l1_inset_cabin', 0, 0, 1024, 512)}${seat('l1_burger_passenger_thumb_03', 'passenger')}${seat('l1_burger_driver_serious_03', 'driver')}${im('l1_windshield_overlay', 0, 0, 1024, 512)}</g>`;
    b += `<g transform="translate(600 430) scale(0.5)">${im('l1_inset_cabin', 0, 0, 1024, 512)}${seat('l1_burger_passenger_serious_01', 'passenger')}${seat('l1_burger_driver_serious_02', 'driver')}${im('l1_windshield_overlay', 0, 0, 1024, 512)}</g>`;
    fs.writeFileSync(path.join(__dirname, 'preview_level1_overview.png'), raster(svgDoc(1400, 700, b)).png);
}

console.log(`car: ${Object.keys(files).filter(n => n.startsWith('l1_car') || n.startsWith('l1_glow') || n.startsWith('l1_racket')).length} images; lid angles ${LID_ANGLES.join(',')}`);
console.log(`inset: ${INSET_FRAMES.length} frames 512x512 + cabin / windshield 1024x${OH}`);
console.log(`repair: ${REPAIR_FRAMES.length} frames 256x256, wheel at ${repairWheelPx}; climb: 2 x 120 frames 256x256, foot fix ${FOOT_FIX}px`);
// crop the game files (last: the previews above need the full canvases)
let before = 0, after = 0;
for (const [n, b] of Object.entries(CROP)) {
    const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
    before += b.W * b.H; after += w * h;
    fs.writeFileSync(files[n], raster(svgDoc(w, h, `<image x="${-b.x0}" y="${-b.y0}" width="${b.W}" height="${b.H}" href="${dataUri(n)}"/>`)).png);
}
console.log(`cropped ${Object.keys(CROP).length} frames: ${(before / 1e6).toFixed(2)} -> ${(after / 1e6).toFixed(2)} Mpx`);
for (const w of warnings) console.log('  WARN ' + w);
