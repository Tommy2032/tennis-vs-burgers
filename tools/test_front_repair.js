'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');
const S = require('./render_sprites.js');

const {
    OUTLINE_COLOR: INK, OUTLINE_PX, D2R, TAU, TS, TC, LIGHT, TO_CAM,
    add, sub, mul, dot, norm, lerp, rotX, rotY, rotZ, around, project, mixHex, hexRgb, mixRgb, rgb,
    Scene, ellipsoid, capsule, stroke3d, poly3d, dot2d, pathD, merge, blend,
} = S;

const META = JSON.parse(fs.readFileSync(path.join(__dirname, 'sprites3d_meta.json'), 'utf8'));

const CW = 256, CH = 512;
const CAR = {
    bodyW: 184,
    frontAxle: 100, rearAxle: 404, wheelX: 84, wheel: [36, 76],
    trunk: { x0: 58, x1: 198, y0: 376, y1: 470 },
    hingeY: 374, lidLen: 100,
    head: [[70, 34], [186, 34]], tail: [[60, 474], [196, 474]],
    hazard: [[44, 44], [212, 44], [46, 470], [210, 470]],
    racket: [118, 482],
};

const f1 = v => (Math.round(v * 10) / 10);
const f2 = v => (Math.round(v * 100) / 100);
const svgDoc = (w, h, body, vb) =>
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="${vb || `0 0 ${w} ${h}`}">${body}</svg>`;

function raster(svg) {
    const r = new Resvg(svg, { fitTo: { mode: 'original' }, font: { loadSystemFonts: false } }).render();
    return { png: r.asPng(), pixels: r.pixels, W: r.width, H: r.height };
}

function lcg(seed) { let s = seed >>> 0 || 1; return () => (s = (s = (Math.imul(s, 1664525) + 1013904223) >>> 0)) / 4294967296; }
const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

const PAINT = { hi: '#4a5870', base: '#232b39', dark: '#141a24', deep: '#0b0f16' };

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

function carBody(o = {}) {
    const R = lcg(o.jacked ? 77 : 41);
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
    const body = `
  <path d="${BODY_D}" fill="url(#paint)"/>
  <g clip-path="url(#bodyClip)">
    <path d="${BODY_D}" fill="none" stroke="#04060a" stroke-width="16" opacity=".55" filter="url(#b4)"/>
    ${[CAR.frontAxle, CAR.rearAxle].map(y => `<ellipse cx="32" cy="${y}" rx="12" ry="44" fill="#05070b" opacity=".6" filter="url(#b4)"/><ellipse cx="224" cy="${y}" rx="12" ry="44" fill="#05070b" opacity=".75" filter="url(#b4)"/>`).join('')}
    <path d="M60 46 Q128 38 196 46" stroke="#05070b" stroke-width="1.6" fill="none" opacity=".8"/>
    <path d="M58 46 L64 148 M198 46 L192 148" stroke="#05070b" stroke-width="1.4" opacity=".75"/>
    <path d="M100 54 Q96 100 98 146" stroke="#6b7a94" stroke-width="2" fill="none" opacity=".6"/><path d="M102 54 Q98 100 100 146" stroke="#0a0d14" stroke-width="1.4" fill="none" opacity=".7"/>
    <path d="M156 54 Q160 100 158 146" stroke="#4b5870" stroke-width="1.6" fill="none" opacity=".45"/><path d="M158 54 Q162 100 160 146" stroke="#06080d" stroke-width="1.6" fill="none" opacity=".8"/>
    <rect x="70" y="140" width="116" height="8" rx="3" fill="#0b0e14"/>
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
    <rect x="54" y="212" width="148" height="128" rx="10" fill="url(#roof)" stroke="#06080c" stroke-width="1.6"/>
    <path d="M60 220 L60 332 M196 220 L196 332" stroke="#0b0e14" stroke-width="3" stroke-linecap="round"/>
    <path d="M59 220 L59 332" stroke="#6d7c96" stroke-width="1" opacity=".7"/>
    <path d="M122 318 Q128 304 134 318 L132 334 L124 334 Z" fill="#0c0f15" stroke="#000" stroke-width="1"/>
    <ellipse cx="96" cy="250" rx="34" ry="22" fill="#d8e6ff" opacity=".12" filter="url(#b8)"/>
    ${[218, 290, 352].map(y => `<path d="M37 ${y} L53 ${y + 2} M219 ${y} L203 ${y + 2}" stroke="#05070b" stroke-width="1.5"/>`).join('')}
    ${[246, 316].map(y => `<rect x="36" y="${y}" width="5" height="14" rx="2" fill="#3c4658" stroke="#05070b" stroke-width="1"/><rect x="215" y="${y}" width="5" height="14" rx="2" fill="#151a23" stroke="#05070b" stroke-width="1"/>`).join('')}
    <path d="M44 476 Q128 486 212 476" stroke="#05070b" stroke-width="1.6" fill="none"/>
    <path d="M48 482 Q128 492 208 482" stroke="#56627a" stroke-width="1" fill="none" opacity=".6"/>
    <path d="M44 32 Q128 24 212 32" stroke="#05070b" stroke-width="1.6" fill="none"/>
    <g mask="url(#dm)"><rect width="${CW}" height="${CH}" filter="url(#dirt)" opacity=".32"/></g>
    ${scratches}
    <rect width="${CW}" height="${CH}" fill="url(#sheen)"/>
    <path d="M30 80 L60 40 L92 40 L46 120 Z" fill="#e6f0ff" opacity=".12" filter="url(#b4)"/>
    <path d="M150 64 L176 50 L120 150 L100 150 Z" fill="#e6f0ff" opacity=".06" filter="url(#b4)"/>
    <path d="M38 230 Q40 300 38 360" stroke="#c9dbff" stroke-width="3" fill="none" opacity=".35" filter="url(#b2)"/>
    ${drops}
  </g>
  <path d="${BODY_D}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M60 24 Q38 30 38 70" stroke="#9fb2d2" stroke-width="1.6" fill="none" opacity=".55"/>
  <path d="M44 38 L90 26 L94 40 L50 52 Z" fill="url(#lens)" stroke="${INK}" stroke-width="1.6"/>
  <path d="${mirrorD([[44, 38], [90, 26], [94, 40], [50, 52]])}" fill="url(#lens)" stroke="${INK}" stroke-width="1.6"/>
  <path d="M52 40 L86 31" stroke="#fff" stroke-width="2" opacity=".8"/><path d="M204 40 L170 31" stroke="#fff" stroke-width="1.4" opacity=".55"/>
  <rect x="112" y="18" width="32" height="5" rx="1" fill="#d6d9de" stroke="${INK}" stroke-width="1"/>
  <path d="M40 458 L76 466 L74 486 L48 484 Z" fill="url(#red)" stroke="${INK}" stroke-width="1.6"/>
  <path d="${mirrorD([[40, 458], [76, 466], [74, 486], [48, 484]])}" fill="url(#red)" stroke="${INK}" stroke-width="1.6"/>
  <path d="M46 464 L70 469" stroke="#ff8a7a" stroke-width="1.4" opacity=".6"/>
  <rect x="110" y="489" width="36" height="5" rx="1" fill="#d6d9de" stroke="${INK}" stroke-width="1"/>
  <path d="M40 160 L22 162 Q16 170 22 178 L40 178 Z" fill="url(#paint)" stroke="${INK}" stroke-width="1.8"/>
  <path d="M216 160 L234 162 Q240 170 234 178 L216 178 Z" fill="${PAINT.dark}" stroke="${INK}" stroke-width="1.8"/>
  <path d="M24 165 L34 164" stroke="#bfd0ec" stroke-width="1.4" opacity=".7"/>`;
    if (!o.jacked) return body;
    // jacked up at FRONT-LEFT corner: that corner rises towards camera/light
    return `<g transform="translate(128 256) rotate(0.9) translate(-128 -256) translate(-1.5 1) scale(1.012)">${body}
      <path d="${BODY_D}" fill="url(#lift)" clip-path="url(#bodyClip)"/></g>`;
}

const LIFT_DEF = `<radialGradient id="lift" cx="40" cy="110" r="190" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#cfe0ff" stop-opacity=".16"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient>`;

// Repair frame logic
const BK = META.burger.pxPerUnit;
const VIEW_YAW = 35;
const RW = 256;
const RV = p => rotZ(p, VIEW_YAW);
const WHEEL = { x: 0.0, y: 0.06, z: 0.31, R: 0.28, W: 0.15 };
const NUTS = 5, NUT_R = 0.38;
const BC = S.BURGER.colors;
const REP_DX = 18;
const REP_ORIGIN = (() => { const p = project(RV([WHEEL.x, WHEEL.y, WHEEL.z])); return [RW / 2 + REP_DX - p.x * BK, RW / 2 + p.y * BK]; })();
const tR = { W: RW, H: RW, s: BK, pt: q => [REP_ORIGIN[0] + q.x * BK, REP_ORIGIN[1] - q.y * BK] };

function nutPos(i, rot) {
    const a = (i / NUTS) * TAU + rot * D2R + Math.PI / 2;
    return [WHEEL.x - 0.012, WHEEL.y + Math.cos(a) * WHEEL.R * NUT_R, WHEEL.z + Math.sin(a) * WHEEL.R * NUT_R];
}

function disc(sc, c, r, color, depth, o = {}) {
    const pts = [];
    for (let i = 0; i < 36; i++) { const t = i / 36 * TAU; pts.push(sc.P([c[0], c[1] + Math.cos(t) * r, c[2] + Math.sin(t) * r])); }
    const focus = sc.P([c[0], c[1] - r * 0.35, c[2] + r * 0.4]);
    sc.add(depth, S.toonPoly(pts, color, focus, o));
}

function drawWheel(sc, rot, shake) {
    const W = WHEEL, dz = shake;
    const hull = [];
    for (const x of [W.x, W.x + W.W]) for (let i = 0; i < 36; i++) { const t = i / 36 * TAU; hull.push(sc.P([x, W.y + Math.cos(t) * W.R, W.z + dz + Math.sin(t) * W.R])); }
    sc.add(-10, S.toonPoly(S.convexHull(hull), '#1b1d23', sc.P([W.x, W.y - 0.1, W.z + 0.2])));
    disc(sc, [W.x, W.y, W.z + dz], W.R, '#22252c', -9.9);
    disc(sc, [W.x - 0.004, W.y, W.z + dz], W.R * 0.74, '#8d96a5', -9.8);
    disc(sc, [W.x - 0.006, W.y, W.z + dz], W.R * 0.62, '#5a6270', -9.7, { strokeW: 1.2 });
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
    const va = rot * D2R + 0.4;
    dot2d(sc, [W.x - 0.006, W.y + Math.cos(va) * W.R * 0.8, W.z + dz + Math.sin(va) * W.R * 0.8], 0.012, 0.012, 0, '#0c0d10', -9.3);
    const arc = [];
    for (let i = 0; i <= 8; i++) { const t = (1.1 + i * 0.1) * Math.PI; arc.push([W.x - 0.002, W.y + Math.cos(t) * W.R * 0.86, W.z + dz + Math.sin(t) * W.R * 0.86]); }
    stroke3d(sc, arc, '#3a3e47', 2.2, -9.25, { opacity: 0.8 });
}

// scissor jack under sill behind the front wheel (y = -0.25, x = 0.06)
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

function drawRepairBurger(sc, pose) {
    const yaw = -95 + (pose.turn || 0);
    const base = [WHEEL.x - 0.52 + (pose.dx || 0), WHEEL.y + 0.04, 0];
    const X = p => {
        let q = [p[0] * pose.sxy, p[1] * pose.sxy, p[2] * pose.sz];
        q = rotX(q, pose.lean || 0);
        q = rotY(q, pose.roll || 0);
        q = rotZ(q, yaw);
        return add(q, [base[0], base[1], base[2] + (pose.bob || 0)]);
    };
    const Lr = { legs: 0, shoes: 1, bottom: 2, patty: 3, bumps: 3.5, cheese: 4, lettuce: 5, armsBack: 6, top: 7, seeds: 8, gloss: 9, sweat: 9.5 };
    const layer = lv => { sc.parts[sc.parts.length - 1].depth = lv; };
    const camLocal = rotZ(rotZ(TO_CAM, -VIEW_YAW), -yaw);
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
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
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
    const shoulder = side => X([side * 0.40, 0.02, 0.27]);
    const arm = (side, target, front) => {
        const sh = shoulder(side), lv = front ? 20 : Lr.armsBack;
        capsule(sc, sh, target, 0.028, 0.026, BC.limb); layer(lv);
        ellipsoid(sc, target, [0.046, 0.046, 0.042], BC.limb); layer(lv + 0.01);
    };
    arm(1, pose.handNear, true);
    arm(-1, pose.handFar, false);
}

function repairFrame(f) {
    const pull = (k) => ease(k);
    let ang = 120, out = 0, nut = 0, rot = 0, lean = 14, sz = 1, sxy = 1, lidSq = 1, shake = 0, bob = 0, jack = 1, sweat = null;
    if (f <= 3) { const k = f / 3; lean = 12 + 4 * k; sz = 1 - 0.02 * Math.sin(k * Math.PI); bob = -0.006 * k; }
    else if (f <= 11) { const k = pull((f - 4) / 7); ang = 120 - 42 * k; lean = 16 + 10 * k; sz = 1 - 0.09 * Math.sin(k * Math.PI * 0.5 + 0.2); sxy = 1 + 0.04 * k; lidSq = 1 - 0.1 * k; shake = 0.006 * Math.sin(f * 2.7); jack = 1 - 0.04 * k; sweat = (f - 6) / 8; if (f < 6) sweat = null; }
    else if (f <= 15) { const k = (f - 12) / 3; ang = lerp(78, 120, ease(k)); out = 0.05 * Math.sin(k * Math.PI); nut = k < 0.5 ? 0 : 1; lean = lerp(26, 14, ease(k)); sz = lerp(0.92, 1.0, k); sxy = lerp(1.04, 1, k); lidSq = lerp(0.9, 1, k); jack = lerp(0.96, 1, k); sweat = f < 14 ? 0.75 + k * 0.4 : null; }
    else if (f <= 27) { const k = pull((f - 16) / 11); nut = 1; ang = 120 - 48 * k; rot = 7 * k; lean = 16 + 12 * k; sz = 1 - 0.1 * Math.sin(k * Math.PI * 0.6 + 0.15); sxy = 1 + 0.045 * k; lidSq = 1 - 0.12 * k; shake = 0.007 * Math.sin(f * 2.3); jack = 1 - 0.05 * k; }
    else { const k = (f - 28) / 4; nut = k < 0.5 ? 1 : 0; ang = lerp(72, 120, ease(k)); out = 0.05 * Math.sin(Math.min(1, k * 1.3) * Math.PI); rot = lerp(7, 0, ease(k)); lean = lerp(28, 12, ease(k)); sz = 1 + 0.03 * Math.sin(k * Math.PI); sxy = 1 - 0.01 * Math.sin(k * Math.PI); lidSq = lerp(0.88, 1, ease(k)); jack = lerp(0.95, 1, ease(k)); bob = 0.008 * Math.sin(k * Math.PI); }
    const n = nutPos(nut, rot); n[2] += shake;
    const w = wrenchPts(n, ang, out);
    const grip = w.arms.reduce((b, e) => (e[2] - e[1] * 0.4 > b[2] - b[1] * 0.4 ? e : b), w.arms[0]);
    const handNear = [grip[0] - 0.03, grip[1], grip[2]];
    const handFar = [WHEEL.x + 0.03, WHEEL.y + 0.05, WHEEL.z + WHEEL.R + 0.02 + shake];
    const sc = new Scene(RV);
    drawJack(sc, jack);
    drawWheel(sc, rot, shake);
    drawWrench(sc, w, -5);
    drawRepairBurger(sc, { lean, sz, sxy, lidSq, bob, handNear, handFar, sweat, droop: 1 + (1 - sz) * 3 });
    return sc;
}

const repairWheelPx = (() => { const q = tR.pt(project(RV([WHEEL.x, WHEEL.y, WHEEL.z]))); return [f1(q[0] - RW / 2), f1(RW / 2 - q[1])]; })();

// Render test composite:
// 1. car body jacked SVG
const bodySvg = svgDoc(CW, CH, `<defs>${carDefs()}${LIFT_DEF}</defs>${carBody({ jacked: true })}`);
const bodyR = raster(bodySvg);
fs.writeFileSync(path.join(__dirname, 'test_body_jacked.png'), bodyR.png);

// 2. repair frame f=6 (pull 1)
const frameSvg = svgDoc(RW, RW, repairFrame(6).svg(tR));
const frameR = raster(frameSvg);
fs.writeFileSync(path.join(__dirname, 'test_repair_frame.png'), frameR.png);

// 3. Composite with Z-order where repair is UNDER car body:
const b64Body = 'data:image/png;base64,' + bodyR.png.toString('base64');
const b64Frame = 'data:image/png;base64,' + frameR.png.toString('base64');

// Car wheel_fl is at (128 - CAR.wheelX, CAR.frontAxle) = (44, 100)
const rx = 128 - CAR.wheelX - RW / 2 - (repairWheelPx[0] + 4);
const ry = CAR.frontAxle - RW / 2 + repairWheelPx[1];

const compSvg = svgDoc(316, 512, `
  <rect width="316" height="512" fill="#1c2430"/>
  <g transform="translate(30 0)">
    <image x="${rx}" y="${ry}" width="${RW}" height="${RW}" href="${b64Frame}"/>
    <image x="0" y="0" width="${CW}" height="${CH}" href="${b64Body}"/>
  </g>
`);
const compR = raster(compSvg);
fs.writeFileSync(path.join(__dirname, 'test_front_repair_comp.png'), compR.png);

console.log('Saved test images successfully! Wheel at frontAxle:', CAR.frontAxle, 'repairWheelPx:', repairWheelPx, 'rx:', rx, 'ry:', ry);
