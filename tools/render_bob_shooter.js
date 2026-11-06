#!/usr/bin/env node
// tools/render_sprites.js
// Dev-only sprite renderer (SVG pipeline, Blender was not available). Builds the player and the
// burger as simple 3D models (ellipsoids, capsules, rings), projects them with an orthographic
// camera tilted down from behind, draws every part as a toon-shaded SVG shape with an ink outline
// and rasterises the frames with resvg. Writes the PNG frames, the two .atlas files and two
// contact sheets. Re-run after changing anything below:
//     cd tools && npm install && node render_sprites.js
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

// ═══ PARAMETERS ════════════════════════════════════════════════════════════════
const CAMERA_TILT_DEG = 50;               // camera pitch above the horizon, looking forward-down from behind
const LIGHT_DIR       = [-0.55, 0.25, 0.8]; // world light (x right, y forward = up the screen, z up): top-left
const OUTLINE_COLOR   = '#1c1f2e';
const OUTLINE_PX      = 2.2;              // ink line width in output pixels
const TOON_STOPS      = [0.30, 0.72];     // highlight | base | shadow band edges along each part's gradient
const HI_MIX          = 0.38;             // highlight band: base colour mixed toward white
const SHADOW_MIX      = 0.36;             // shadow band: base colour mixed toward SHADOW_TINT
const SHADOW_TINT     = [46, 34, 86];     // cool shadow colour instead of plain black
const SHEET_BG        = ['#d9dee6', '#c6ccd6'];  // contact sheet checkerboard

// Canvas and fit: same pixel density, canvas and feet row as the old art, so the go scale,
// visual_config.lua and the collision boxes (given in art pixels) stay valid for both sprite sets.
const PLAYER = {
    canvas: [256, 256],
    footRow: 240,          // px from the top to the bottom of the feet (old art: foot = -112)
    bodyPx: 174,           // opaque height of idle frame 0 (old art: 174)
    colors: {
        skin: '#f1c39d', hair: '#5b3a20', band: '#5bb8ee', stripe: '#5bb8ee', digit: '#14161f', shirt: '#f3f1ec', fold: '#c9c3b8',
        shorts: '#2e5a9f', sock: '#ffffff', shoe: '#f7f7f7', sole: '#98a2b6',
        frame: '#d8413a', grip: '#2a2a2e', strings: '#f4f0cf',
        wood: '#743b18', woodHi: '#9c5424', steel: '#323640', steelHi: '#6b7486', gold: '#f5c242', buttPad: '#1a1c22',
    },
    headband: true,
    outDir: 'assets/sprites3d/bob_shooter',
    atlas: 'main/level5/bob_shooter.atlas',
    sheet: 'tools/preview_bob_shooter.png',
    anims: [
        // name (file prefix), atlas id, frames, fps, playback
        { name: 'idle',        id: 'player_idle',        frames: 6, fps: 8,  playback: 'PLAYBACK_LOOP_FORWARD' },
        { name: 'run_up',      id: 'player_run_up',      frames: 8, fps: 14, playback: 'PLAYBACK_LOOP_FORWARD' },
        { name: 'lean_left',   id: 'player_lean_left',   frames: 4, fps: 12, playback: 'PLAYBACK_LOOP_FORWARD' },
        { name: 'lean_right',  id: 'player_lean_right',  frames: 4, fps: 12, playback: 'PLAYBACK_LOOP_FORWARD' },
        { name: 'swing',       id: 'tennis_serve',       frames: 8, fps: 24, playback: 'PLAYBACK_ONCE_FORWARD' },
        { name: 'hit_react',   id: 'player_hit_react',   frames: 6, fps: 20, playback: 'PLAYBACK_ONCE_FORWARD' },
        { name: 'safe_relief', id: 'player_safe_relief', frames: 6, fps: 12, playback: 'PLAYBACK_ONCE_FORWARD' },
    ],
};

const BURGER = {
    canvas: [160, 160],    // old art 128x128; same centre-relative layout, more room for arms and jumps
    footRow: 142,          // old art: foot = -62 from the centre
    bodyPx: 110,           // opaque height of walk frame 0 (old art: 110)
    colors: {
        bun: '#e8952e', bottomBun: '#e19a42', seed: '#fbf0d2', lettuce: '#4fb33c', cheese: '#ffc632',
        patty: '#6e3b1f', bump: '#4e2711', limb: '#7a4a26', shoe: '#55301a', mouth: '#5c1717', tongue: '#e46a78',
    },
    // Variation: bunTint mixes the bun toward a colour (0 = off), extraCheese adds a second slice.
    // Only the first variant is wired into the atlas; others render to <outDir>/<name>/ for review.
    variants: [
        { name: 'default', bunTint: ['#e8952e', 0], extraCheese: false },
        // { name: 'toasty', bunTint: ['#b8641e', 0.35], extraCheese: true },
    ],
    outDir: 'assets/sprites3d/burger',
    atlas: 'main/burger3d.atlas',
    sheet: 'tools/preview_burger.png',
    anims: [
        { name: 'walk',         id: 'burger_run',       frames: 8, fps: 14, playback: 'PLAYBACK_LOOP_FORWARD' },
        { name: 'telegraph',    id: 'burger_telegraph', frames: 6, fps: 12, playback: 'PLAYBACK_LOOP_FORWARD' },
        { name: 'jump',         id: 'burger_jump',      frames: 8, fps: 16, playback: 'PLAYBACK_ONCE_FORWARD' },
        { name: 'land_recover', id: 'burger_land',      frames: 4, fps: 16, playback: 'PLAYBACK_ONCE_FORWARD' },
        { name: 'devour',       id: 'devour',           frames: 6, fps: 12, playback: 'PLAYBACK_ONCE_FORWARD' },
    ],
};
// ═══════════════════════════════════════════════════════════════════════════════

const ROOT = path.resolve(__dirname, '..');
const D2R = Math.PI / 180;
const TS = Math.sin(CAMERA_TILT_DEG * D2R), TC = Math.cos(CAMERA_TILT_DEG * D2R);
const TO_CAM = [0, -TC, TS];

// ── vector helpers ─────────────────────────────────────────────────────────────
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return mul(a, 1 / l); };
const lerp = (a, b, t) => a + (b - a) * t;
const LIGHT = norm(LIGHT_DIR);
const LIGHT_2D = (() => { const x = LIGHT[0], y = LIGHT[1] * TS + LIGHT[2] * TC, l = Math.hypot(x, y); return [x / l, y / l]; })();

// rotations in degrees: X+ tips the top toward the camera (-y), Y+ tips the top to +x, Z+ turns +x toward +y
function rotX(p, deg) { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; }
function rotY(p, deg) { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; }
function rotZ(p, deg) { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }
function around(p, pivot, fn) { return add(fn(sub(p, pivot)), pivot); }
function rotAxis(v, axis, deg) {   // Rodrigues
    const k = norm(axis), c = Math.cos(deg * D2R), s = Math.sin(deg * D2R);
    return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
}

// screen x, screen y (up), depth (toward the camera)
function project(p) { return { x: p[0], y: p[1] * TS + p[2] * TC, d: -p[1] * TC + p[2] * TS }; }

function convexHull(pts) {
    const p = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y);
    const crossZ = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lo = [], hi = [];
    for (const q of p) { while (lo.length >= 2 && crossZ(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (hi.length >= 2 && crossZ(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
    return lo.slice(0, -1).concat(hi.slice(0, -1));
}

// ── colours ────────────────────────────────────────────────────────────────────
const hexRgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixRgb = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
const mixHex = (a, b, t) => rgb(mixRgb(hexRgb(a), hexRgb(b), t));
const toHex = (c) => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');

function toonGrad(id, hex, f, r) {
    const b = hexRgb(hex), hi = mixRgb(b, [255, 255, 255], HI_MIX), sh = mixRgb(b, SHADOW_TINT, SHADOW_MIX);
    const [s1, s2] = TOON_STOPS;
    return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f[0].toFixed(2)}" cy="${f[1].toFixed(2)}" r="${Math.max(1, r).toFixed(2)}">` +
        `<stop offset="0" stop-color="${rgb(hi)}"/><stop offset="${s1}" stop-color="${rgb(hi)}"/>` +
        `<stop offset="${s1}" stop-color="${rgb(b)}"/><stop offset="${s2}" stop-color="${rgb(b)}"/>` +
        `<stop offset="${s2}" stop-color="${rgb(sh)}"/><stop offset="1" stop-color="${rgb(sh)}"/></radialGradient>`;
}

// ── scene: parts are sorted back to front by depth, then drawn ─────────────────
class Scene {
    constructor(G) { this.G = G || (p => p); this.parts = []; }
    P(p) { return project(this.G(p)); }
    add(depth, build) { this.parts.push({ depth, build, n: this.parts.length }); }
    svg(T) {
        const parts = this.parts.slice().sort((a, b) => a.depth - b.depth || a.n - b.n);
        let defs = '', body = '';
        parts.forEach((pt, i) => { const r = pt.build(T, 'g' + i); defs += r.defs || ''; body += r.body || ''; });
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${T.W}" height="${T.H}" viewBox="0 0 ${T.W} ${T.H}"><defs>${defs}</defs>${body}</svg>`;
    }
}
const pathD = (pp, close = true) => pp.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('') + (close ? 'Z' : '');
const ink = (o) => o.stroke === false ? 'stroke="none"' :
    `stroke="${OUTLINE_COLOR}" stroke-width="${o.strokeW || OUTLINE_PX}" stroke-linejoin="round"`;

function toonPoly(pts, color, focus, o = {}) {
    return (T, id) => {
        const pp = pts.map(T.pt), f = T.pt(focus);
        let r = 0; for (const p of pp) r = Math.max(r, Math.hypot(p[0] - f[0], p[1] - f[1]));
        const fill = o.flat ? color : `url(#${id})`;
        const op = o.opacity != null ? ` opacity="${o.opacity}"` : '';
        return { defs: o.flat ? '' : toonGrad(id, color, f, r * 1.02), body: `<path d="${pathD(pp)}" fill="${fill}" ${ink(o)}${op}/>` };
    };
}

// Ellipsoid (or a band of it: vmin/vmax latitude in degrees). o.xf: local -> model transform.
function ellipsoid(sc, c, r, color, o = {}) {
    const xf = o.xf || (p => p), vmin = o.vmin != null ? o.vmin : -90, vmax = o.vmax != null ? o.vmax : 90;
    const pts = [];
    for (let iu = 0; iu < 28; iu++) for (let iv = 0; iv <= 12; iv++) {
        const u = iu / 28 * 2 * Math.PI, v = (vmin + (vmax - vmin) * iv / 12) * D2R;
        pts.push(sc.P(xf(add(c, [Math.cos(v) * Math.cos(u) * r[0], Math.cos(v) * Math.sin(u) * r[1], Math.sin(v) * r[2]]))));
    }
    const focus = sc.P(xf(add(c, [LIGHT[0] * r[0] * 0.7, LIGHT[1] * r[1] * 0.7, Math.max(LIGHT[2] * r[2] * 0.7, vmin >= 0 ? r[2] * 0.45 : -1)])));
    sc.add(o.depth != null ? o.depth : sc.P(xf(c)).d + (o.bias || 0), toonPoly(convexHull(pts), color, focus, o));
}

// Tapered capsule between two points (spheres project to circles in an orthographic view)
function capsule(sc, a, b, ra, rb, color, o = {}) {
    const xf = o.xf || (p => p), pa = sc.P(xf(a)), pb = sc.P(xf(b)), pts = [];
    for (let k = 0; k < 18; k++) {
        const t = k / 18 * 2 * Math.PI;
        pts.push({ x: pa.x + ra * Math.cos(t), y: pa.y + ra * Math.sin(t) });
        pts.push({ x: pb.x + rb * Math.cos(t), y: pb.y + rb * Math.sin(t) });
    }
    const rm = (ra + rb) * 0.5;
    const focus = { x: (pa.x + pb.x) / 2 + LIGHT_2D[0] * rm * 0.55, y: (pa.y + pb.y) / 2 + LIGHT_2D[1] * rm * 0.55 };
    sc.add(o.depth != null ? o.depth : (pa.d + pb.d) / 2 + (o.bias || 0), toonPoly(convexHull(pts), color, focus, o));
}

// Open stroke through 3D points (folds, headband); o.under draws an ink line beneath it
function stroke3d(sc, pts3, color, width, depth, o = {}) {
    const pts = pts3.map(p => sc.P(p));
    sc.add(depth, (T) => {
        const d = pathD(pts.map(T.pt), false);
        const under = o.under ? `<path d="${d}" fill="none" stroke="${OUTLINE_COLOR}" stroke-width="${width + o.under}" stroke-linecap="round" stroke-linejoin="round"/>` : '';
        return { body: under + `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${o.opacity != null ? ` opacity="${o.opacity}"` : ''}/>` };
    });
}

// Flat closed polygon through 3D points in order (lettuce, cheese)
function poly3d(sc, pts3, color, depth, focus3, o = {}) {
    sc.add(depth, toonPoly(pts3.map(p => sc.P(p)), color, sc.P(focus3), o));
}

// Small screen-space ellipse (seeds, gloss, bumps)
function dot2d(sc, p3, rx, ry, rotDeg, color, depth, o = {}) {
    const p = sc.P(p3);
    sc.add(depth, (T) => {
        const q = T.pt(p);
        return { body: `<ellipse cx="${q[0].toFixed(2)}" cy="${q[1].toFixed(2)}" rx="${(rx * T.s).toFixed(2)}" ry="${(ry * T.s).toFixed(2)}" transform="rotate(${rotDeg} ${q[0].toFixed(2)} ${q[1].toFixed(2)})" fill="${color}" ${o.stroke ? `stroke="${OUTLINE_COLOR}" stroke-width="${o.stroke}"` : ''}${o.opacity != null ? ` opacity="${o.opacity}"` : ''}/>` };
    });
}

// ── pose helpers ───────────────────────────────────────────────────────────────
function blend(a, b, t) {
    if (typeof a === 'number') return lerp(a, b, t);
    if (Array.isArray(a)) return a.map((v, i) => blend(v, b[i], t));
    if (a && typeof a === 'object') { const r = {}; for (const k in a) r[k] = (k in b) ? blend(a[k], b[k], t) : a[k]; return r; }
    return t < 0.5 ? a : b;
}
function merge(base, over) {
    const r = JSON.parse(JSON.stringify(base));
    (function m(dst, src) { for (const k in src) { if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k])) { dst[k] = dst[k] || {}; m(dst[k], src[k]); } else dst[k] = src[k]; } })(r, over);
    return r;
}
const TAU = Math.PI * 2;

// ═══ PLAYER MODEL ═══════════════════════════════════════════════════════════════
const P_BASE = {
    bob: 0, roll: 0, pitch: -5, yaw: 0, breath: 1, headTilt: 0, headRoll: 0, footShift: 0,
    legL: { a: 2, k: 8 }, legR: { a: -2, k: 8 },
    armL: { up: [-0.28, 0.05, -1], fore: [-0.12, 0.45, -1] },
    armR: { up: [0.32, 0.05, -1], fore: [0.22, 0.6, -0.9], racket: [0.45, 0.7, -0.4], face: 0 },
};

function buildPlayer(pose, C) {
    // Legs first: the lowest ankle sets the body height so a foot always touches the ground
    const leg = (side, L) => {
        const hip = [side * 0.09 + pose.footShift, 0, 0.40];
        const a = L.a * D2R, k = (L.a - L.k) * D2R;
        const knee = add(hip, [0, Math.sin(a) * 0.17, -Math.cos(a) * 0.17]);
        const ankle = add(knee, [side * 0.004, Math.sin(k) * 0.17, -Math.cos(k) * 0.17]);
        return { side, hip, knee, ankle, shin: L.a - L.k, thigh: L.a };
    };
    const legs = [leg(-1, pose.legL), leg(1, pose.legR)];
    const lift = 0.062 - Math.min(legs[0].ankle[2], legs[1].ankle[2]) + pose.bob;
    const sc = new Scene(p => rotY(rotX(add(p, [0, 0, lift]), pose.pitch), pose.roll));

    const PELVIS = 0.42;
    const UB = p => rotZ([p[0], p[1], PELVIS + (p[2] - PELVIS) * pose.breath], pose.yaw);
    const NECK = [0, 0, 0.72];
    const HD = p => UB(around(p, NECK, q => rotY(rotX(q, pose.headTilt), pose.headRoll)));

    for (const L of legs) {
        capsule(sc, L.hip, L.knee, 0.065, 0.054, C.skin);
        capsule(sc, L.knee, L.ankle, 0.054, 0.042, C.skin);
        capsule(sc, L.ankle, add(L.ankle, [0, 0, 0.045]), 0.036, 0.036, C.sock, { bias: 0.001 });
        const shoeRot = p => around(p, L.ankle, q => rotX(q, -L.shin * 0.5));
        ellipsoid(sc, add(L.ankle, [0, 0.03, -0.042]), [0.051, 0.093, 0.022], C.sole, { xf: shoeRot, bias: 0.002 });
        ellipsoid(sc, add(L.ankle, [0, 0.03, -0.028]), [0.048, 0.088, 0.04], C.shoe, { xf: shoeRot, bias: 0.003 });
        // shorts leg tube
        const dir = norm(sub(L.knee, L.hip));
        capsule(sc, add(L.hip, [0, 0, 0.01]), add(L.hip, mul(dir, 0.085)), 0.086, 0.078, C.shorts, { bias: 0.004 });
    }
    ellipsoid(sc, [0, 0, 0.415], [0.215, 0.158, 0.072], C.shorts, { xf: UB, bias: 0.005 });

    // Torso: round belly (waist) + soft chest, folds on the back, collar
    const WAIST_C = [0, 0, 0.485], WAIST_R = [0.222, 0.165, 0.098];
    ellipsoid(sc, WAIST_C, WAIST_R, C.shirt, { xf: UB, bias: 0.01 });
    const CHEST_C = [0, 0, 0.60], CHEST_R = [0.235, 0.15, 0.14];
    ellipsoid(sc, CHEST_C, CHEST_R, C.shirt, { xf: UB, bias: 0.012 });
    const surf = (u, v, k = 1.01) => UB(add(CHEST_C, [Math.cos(v * D2R) * Math.cos(u * D2R) * CHEST_R[0] * k,
        Math.cos(v * D2R) * Math.sin(u * D2R) * CHEST_R[1] * k, Math.sin(v * D2R) * CHEST_R[2] * k]));
    const fold = (u0, v0, u1, v1, bend) => {
        const pts = [];
        for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(surf(lerp(u0, u1, t) + Math.sin(t * Math.PI) * bend, lerp(v0, v1, t))); }
        return pts;
    };
    const chestD = sc.P(UB(CHEST_C)).d + 0.0125;
    stroke3d(sc, fold(-58, 38, -76, -12, 6), C.fold, 1.6, chestD);
    stroke3d(sc, fold(-122, 38, -104, -14, -6), C.fold, 1.6, chestD);
    stroke3d(sc, fold(-70, -42, -112, -46, -4), C.fold, 1.5, chestD);
    stroke3d(sc, fold(-90, 52, -90, 6, 0), C.fold, 1.3, chestD, { opacity: 0.7 });
    // Back print: black "7" on the chest and one light-blue stripe running down from it to the hem.
    // Both follow the torso (UB), so they move with the body on every frame.
    const U0 = -90;   // back centre
    const sevenPts = [];
    for (const [a, b] of [[[-24, 50], [24, 50]], [[24, 50], [-6, -26]]]) for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        sevenPts.push(surf(U0 + lerp(a[0], b[0], t), lerp(a[1], b[1], t), 1.012));
    }
    stroke3d(sc, sevenPts, C.digit, 7.5, chestD + 0.002);
    // Horizontal band right under the 7, side to side around the back of the belly
    const BAND_Z = 0.492, bq = (BAND_Z - WAIST_C[2]) / WAIST_R[2], bs = Math.sqrt(1 - bq * bq) * 1.012, stripe = [];
    for (let i = 0; i <= 24; i++) {
        const u = (U0 - 72 + 144 * i / 24) * D2R;
        stripe.push(UB([Math.cos(u) * WAIST_R[0] * bs, Math.sin(u) * WAIST_R[1] * bs, BAND_Z]));
    }
    stroke3d(sc, stripe, C.stripe, 9, chestD + 0.001, { under: 0 });
    const collar = [];
    for (let i = 0; i <= 16; i++) { const u = (190 + i * 160 / 16) * D2R; collar.push(UB([Math.cos(u) * 0.078, Math.sin(u) * 0.068, 0.712])); }
    stroke3d(sc, collar, C.shirt, 2.8, chestD + 0.02, { under: 2.2 });
    capsule(sc, [0, 0, 0.69], [0, 0, 0.765], 0.05, 0.05, C.skin, { xf: UB, bias: 0.0 });

    // Arms & Shotgun
    if (pose.noShotgun) {
        const arm = (side, A) => {
            const sh = [side * 0.225, 0, 0.665];
            const elbow = add(sh, mul(norm(A.up), 0.13));
            const hand = add(elbow, mul(norm(A.fore), 0.12));
            capsule(sc, sh, elbow, 0.055, 0.046, C.skin, { xf: UB });
            capsule(sc, sh, add(sh, mul(norm(A.up), 0.07)), 0.075, 0.067, C.shirt, { xf: UB, bias: 0.002 });
            capsule(sc, elbow, hand, 0.046, 0.04, C.skin, { xf: UB, bias: 0.001 });
            ellipsoid(sc, hand, [0.045, 0.045, 0.045], C.skin, { xf: UB, bias: 0.003 });
        };
        arm(-1, pose.armL);
        arm(1, pose.armR);
    } else {
        drawShotgunAndArms(sc, UB, C, pose);
    }

    // Head: skin, ears, hair volume (we see the back and the top), headband
    const HC = [0, 0, 0.86];
    ellipsoid(sc, HC, [0.158, 0.152, 0.15], C.skin, { xf: HD });
    const HAIR_C = [0, -0.015, 0.878], HAIR_R = [0.168, 0.161, 0.148];
    ellipsoid(sc, HAIR_C, HAIR_R, C.hair, { xf: HD, bias: 0.01 });
    for (const s of [-1, 1]) ellipsoid(sc, [s * 0.152, 0.012, 0.832], [0.022, 0.03, 0.036], C.skin, { xf: HD, bias: 0.03 });
    const tufts = [[0, -0.6, 0.8], [0.45, -0.5, 0.72], [-0.45, -0.5, 0.72], [0.22, -0.88, 0.38], [-0.22, -0.88, 0.38],
        [0.0, -0.95, 0.15], [0.3, 0.1, 0.95], [-0.3, 0.05, 0.95], [0, 0.45, 0.9]];
    tufts.forEach((d, i) => {
        const n = norm(d), c = add(HAIR_C, [n[0] * HAIR_R[0] * 0.86, n[1] * HAIR_R[1] * 0.86, n[2] * HAIR_R[2] * 0.86]);
        // flat clumps with a thin ink line: volume without dark toon spots on the hair
        ellipsoid(sc, c, [0.058, 0.054, 0.04], mixHex(C.hair, '#ffffff', 0.06 + (i % 3) * 0.04),
            { xf: p => HD(around(p, c, q => rotX(rotZ(q, i * 37), -n[1] * 50))), bias: 0.012 + i * 0.0001, flat: true, strokeW: 1.3 });
    });
    if (PLAYER.headband) {
        const band = [], bz = 0.905;
        const rr = Math.sqrt(1 - Math.pow((bz - HAIR_C[2]) / HAIR_R[2], 2));
        for (let i = 0; i <= 20; i++) { const u = (180 + i * 180 / 20) * D2R; band.push(HD([Math.cos(u) * HAIR_R[0] * rr * 1.03, HAIR_C[1] + Math.sin(u) * HAIR_R[1] * rr * 1.03, bz])); }
        stroke3d(sc, band, C.band, 5.2, sc.P(HD(HAIR_C)).d + 0.2, { under: 2.4 });
    }
    return sc;
}

function drawShotgunAndArms(sc, UB, C, pose) {
    const sBob   = pose.gunBob || 0;
    const sPitch = pose.gunPitch || 0;
    const sYaw   = pose.gunYaw || 0;
    const sSway  = pose.gunSway || 0;

    // Shotgun is planted firmly in the right shoulder pocket:
    // Shoulder is at x = 0.225. Head radius is 0.168.
    // Shotgun axis is at x = 0.22 .. 0.18, completely clearing the head on the right!
    let stockStart  = [ 0.220 + sSway,  0.070, 0.585 + sBob];
    let gripPos     = [ 0.210 + sSway,  0.195, 0.580 + sBob];
    let receiverEnd = [ 0.200 + sSway,  0.335, 0.575 + sBob];
    let forendPos   = [ 0.188 + sSway,  0.490, 0.570 + sBob];
    let muzzlePos   = [ 0.175 + sSway,  0.820, 0.565 + sBob];

    // Apply gun rotation around stock pivot if any
    if (sPitch !== 0 || sYaw !== 0) {
        const xfGun = p => around(p, stockStart, q => rotZ(rotX(q, sPitch), sYaw));
        gripPos     = xfGun(gripPos);
        receiverEnd = xfGun(receiverEnd);
        forendPos   = xfGun(forendPos);
        muzzlePos   = xfGun(muzzlePos);
    }

    const sDir = norm(sub(muzzlePos, stockStart));
    const sWidth = norm([sDir[1], -sDir[0], 0]); // perpendicular vector in horizontal plane

    // ── STRICT PERSPECTIVE DEPTH SORTING ──
    // When viewed from behind (camera tilt 50 deg), Bob's back (y < 0) and head (high z)
    // are strictly closer to the camera than his chest, arms, and gun (y > 0).
    // Using true geometric depths ensures Bob's back, shirt (#7), and head cleanly overlap the arms!

    // 1. Recoil Pad (Dark Rubber) - tucked into front pocket of right shoulder
    capsule(sc, sub(stockStart, mul(sDir, 0.040)), stockStart, 0.036, 0.032, C.buttPad, { xf: UB, bias: 0.001 });

    // 2. Buttstock (Warm walnut wood)
    capsule(sc, stockStart, gripPos, 0.034, 0.024, C.wood, { xf: UB, bias: 0.002 });
    // Upper stock comb / cheek contour
    capsule(sc, add(stockStart, [0, 0.035, 0.015]), add(gripPos, [0, -0.015, 0.012]), 0.021, 0.016, C.woodHi, { xf: UB, bias: 0.003 });

    // 3. Steel Receiver / Breech Block
    capsule(sc, gripPos, receiverEnd, 0.028, 0.026, C.steel, { xf: UB, bias: 0.003 });
    // Top break-action lever & external hammers
    capsule(sc, add(gripPos, [0, 0.020, 0.015]), add(receiverEnd, [0, -0.010, 0.015]), 0.016, 0.014, C.steelHi, { xf: UB, bias: 0.004 });

    // 4. Wooden Fore-end (Support grip under barrels)
    capsule(sc, receiverEnd, add(forendPos, mul(sDir, 0.06)), 0.026, 0.022, C.wood, { xf: UB, bias: 0.004 });

    // 5. Twin Side-by-Side Steel Barrels (Massive double barrels)
    const bSep = 0.024;
    const lStart = sub(receiverEnd, mul(sWidth, bSep * 0.5));
    const rStart = add(receiverEnd, mul(sWidth, bSep * 0.5));
    const lEnd   = sub(muzzlePos, mul(sWidth, bSep * 0.5));
    const rEnd   = add(muzzlePos, mul(sWidth, bSep * 0.5));

    // Left barrel
    capsule(sc, lStart, lEnd, 0.017, 0.015, C.steel, { xf: UB, bias: 0.004 });
    // Right barrel
    capsule(sc, rStart, rEnd, 0.017, 0.015, C.steel, { xf: UB, bias: 0.004 });

    // Raised barrel top rib with metallic highlight
    const ribEnd = sc.P(UB(add(muzzlePos, [0, 0, 0.015]))).d;
    stroke3d(sc, [UB(add(receiverEnd, [0, 0, 0.016])), UB(add(muzzlePos, [0, 0, 0.015]))], C.steelHi, 3.0, ribEnd + 0.005);

    // Twin black muzzle apertures
    ellipsoid(sc, add(lEnd, mul(sDir, 0.010)), [0.010, 0.007, 0.010], '#121418', { xf: UB, bias: 0.005 });
    ellipsoid(sc, add(rEnd, mul(sDir, 0.010)), [0.010, 0.007, 0.010], '#121418', { xf: UB, bias: 0.005 });

    // Brass front bead sight
    ellipsoid(sc, add(muzzlePos, [0, 0, 0.019]), [0.008, 0.008, 0.008], C.gold, { xf: UB, bias: 0.006 });

    // 6. Right Arm (Shoulder -> Elbow -> Grip)
    const shR = [0.225, 0.0, 0.665];
    const elbowR = [0.275 + sSway * 0.5, 0.085, 0.540 + sBob * 0.5];
    // Upper arm
    capsule(sc, shR, elbowR, 0.054, 0.046, C.skin, { xf: UB, bias: -0.001 });
    // Shirt sleeve over right shoulder cap: sits on top of shoulder, covers arm root
    capsule(sc, shR, add(shR, [0.015, 0.035, -0.06]), 0.076, 0.066, C.shirt, { xf: UB, bias: 0.002 });
    // Forearm from elbow forward to grip
    capsule(sc, elbowR, gripPos, 0.046, 0.040, C.skin, { xf: UB, bias: 0.001 });
    // Right hand firmly holding stock grip
    ellipsoid(sc, gripPos, [0.044, 0.046, 0.038], C.skin, { xf: UB, bias: 0.005 });

    // 7. Left Arm (Shoulder -> Across Chest -> Fore-end)
    const shL = [-0.225, 0.0, 0.665];
    const elbowL = [-0.120 + sSway * 0.5, 0.200, 0.525 + sBob * 0.5];
    const leftHandPos = add(forendPos, mul(sDir, 0.02)); // supports wooden fore-end
    // Upper arm
    capsule(sc, shL, elbowL, 0.054, 0.046, C.skin, { xf: UB, bias: -0.001 });
    // Shirt sleeve over left shoulder cap
    capsule(sc, shL, add(shL, [-0.015, 0.035, -0.06]), 0.076, 0.066, C.shirt, { xf: UB, bias: 0.002 });
    // Forearm forward across to fore-end
    capsule(sc, elbowL, leftHandPos, 0.046, 0.040, C.skin, { xf: UB, bias: 0.001 });
    // Left hand cupping and wrapping around the wooden fore-end
    ellipsoid(sc, leftHandPos, [0.046, 0.048, 0.040], C.skin, { xf: UB, bias: 0.005 });
}

// ── player animations ──────────────────────────────────────────────────────────
function runPose(t, roll = 0, footShift = 0) {
    const s = Math.sin(t * TAU), c = Math.cos(t * TAU);
    const strideBob = -Math.abs(s) * 0.015;
    return merge(P_BASE, {
        pitch: -10, roll: roll + 2 * s, footShift, yaw: -5 * s,
        bob: strideBob,
        legL: { a: 22 * s, k: 12 + 42 * Math.max(0, c) },
        legR: { a: -22 * s, k: 12 + 42 * Math.max(0, -c) },
        gunBob: -0.007 * Math.abs(c),
        gunSway: 0.008 * s,
        gunPitch: 1.6 * s,
        headTilt: -3,
    });
}

const SHOOT_RECOIL_KEYS = [
    { pitch: -8,  gunPitch: 8,  gunBob: -0.018, bob: -0.008, legL: { a: 3, k: 12 }, legR: { a: -3, k: 12 } },
    { pitch: -12, gunPitch: 15, gunBob: -0.030, bob: -0.015, headTilt: 5, legL: { a: 4, k: 16 }, legR: { a: -4, k: 16 } },
    { pitch: -9,  gunPitch: 10, gunBob: -0.020, bob: -0.010, legL: { a: 4, k: 14 }, legR: { a: -4, k: 14 } },
    { pitch: -6,  gunPitch: 5,  gunBob: -0.010, bob: -0.005, legL: { a: 3, k: 12 }, legR: { a: -3, k: 12 } },
    { pitch: -3,  gunPitch: 2,  gunBob: -0.004, legL: { a: 2, k: 10 }, legR: { a: -2, k: 10 } },
    { pitch: 0,   gunPitch: 0,  gunBob: 0,      legL: { a: 1, k: 8 },  legR: { a: -1, k: 8 } },
    { pitch: 0,   gunPitch: 0,  gunBob: 0,      legL: { a: 0, k: 6 },  legR: { a: 0, k: 6 } },
    { pitch: 0,   gunPitch: 0,  gunBob: 0,      legL: { a: 0, k: 6 },  legR: { a: 0, k: 6 } },
];

const PLAYER_POSE = {
    idle: (f, n) => {
        const t = f / n, s = Math.sin(t * TAU);
        return merge(P_BASE, {
            breath: 1 + 0.025 * s, bob: 0.005 * s, headTilt: 2 * s,
            gunBob: 0.004 * s, gunPitch: 0.6 * s,
        });
    },
    run_up: (f, n) => runPose(f / n),
    lean_left: (f, n) => {
        const p = runPose(f / n, -10, -0.025);
        p.gunSway = (p.gunSway || 0) - 0.012;
        p.gunYaw = -4;
        return p;
    },
    lean_right: (f, n) => {
        const p = runPose(f / n, 10, 0.025);
        p.gunSway = (p.gunSway || 0) + 0.012;
        p.gunYaw = 4;
        return p;
    },
    swing: (f) => f < 8 ? merge(P_BASE, SHOOT_RECOIL_KEYS[f]) : P_BASE,
    hit_react: (f) => {
        const jolt = merge(P_BASE, {
            noShotgun: true,
            pitch: 8, roll: 7, headTilt: 16, headRoll: 10, bob: -0.015,
            armL: { up: [-0.75, -0.1, 0.4], fore: [-0.35, 0.1, 0.9] },
            armR: { up: [0.65, -0.1, 0.4], fore: [0.25, 0.1, 0.9] },
            legL: { a: 4, k: 22 }, legR: { a: -4, k: 24 },
        });
        const rebound = merge(P_BASE, { noShotgun: true, pitch: -8, roll: -3, headTilt: -6 });
        return [jolt, blend(jolt, P_BASE, 0.15), blend(jolt, P_BASE, 0.45), rebound, blend(rebound, P_BASE, 0.6), P_BASE][f];
    },
    safe_relief: (f) => {
        const up = merge(P_BASE, {
            bob: 0.01, headTilt: 12, breath: 1.04,
            gunPitch: -16, gunBob: -0.025,
        });
        const slump = merge(P_BASE, {
            bob: -0.01, headTilt: -8, breath: 0.96, pitch: -8,
            gunPitch: -22, gunBob: -0.035,
        });
        return [blend(P_BASE, up, 0.45), up, blend(up, slump, 0.5), slump, blend(slump, P_BASE, 0.5), P_BASE][f];
    },
};

// ═══ BURGER MODEL ═══════════════════════════════════════════════════════════════
const B_BASE = {
    sxy: 1, sz: 1, roll: 0, bob: 0, lid: 0,
    legL: { y: 0, z: 0 }, legR: { y: 0, z: 0 },
    armL: [-1, 0, -0.55], armR: [1, 0, -0.55],
};

// seeded random so every frame shows the same seeds
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function buildBurger(pose, C, V) {
    const sc = new Scene(p => { const q = rotY([p[0] * pose.sxy, p[1] * pose.sxy, p[2] * pose.sz], pose.roll); q[2] += pose.bob; return q; });
    const bun = V.bunTint[1] > 0 ? toHex(mixRgb(hexRgb(C.bun), hexRgb(V.bunTint[0]), V.bunTint[1])) : C.bun;
    const L = { legs: 0, shoes: 1, bottom: 2, patty: 3, bumps: 3.5, cheese: 4, cheese2: 4.2, lettuce: 5, mouth: 5.5, armsBack: 6, top: 7, seeds: 8, gloss: 9, armsFront: 10 };

    // legs sit near the back edge (camera side), otherwise the bun hides them from this angle
    for (const [side, lg] of [[-1, pose.legL], [1, pose.legR]]) {
        const hip = [side * 0.15, -0.34, 0.22], foot = [side * 0.16, -0.42 + lg.y, 0.035 + lg.z];
        capsule(sc, hip, foot, 0.03, 0.028, C.limb, { bias: 0 }); sc.parts[sc.parts.length - 1].depth = L.legs;
        ellipsoid(sc, add(foot, [0, 0.022, 0]), [0.05, 0.075, 0.038], C.shoe); sc.parts[sc.parts.length - 1].depth = L.shoes;
    }
    const layer = (lv) => { sc.parts[sc.parts.length - 1].depth = lv; };

    ellipsoid(sc, [0, 0, 0.19], [0.41, 0.41, 0.075], C.bottomBun); layer(L.bottom);
    ellipsoid(sc, [0, 0, 0.255], [0.435, 0.435, 0.055], C.patty); layer(L.patty);
    for (let i = 0; i < 22; i++) {   // patty texture bumps on the visible rim
        const u = (i / 22) * TAU, n = [Math.cos(u), Math.sin(u), 0];
        if (dot(n, TO_CAM) < 0.1) continue;
        dot2d(sc, [Math.cos(u) * 0.42, Math.sin(u) * 0.42, 0.25 + (i % 3) * 0.012], 0.018, 0.012, i * 40, C.bump, L.bumps, { opacity: 0.8 });
    }

    // cheese slice with drooping corners
    const cheese = (rotDeg, z, lv) => {
        const pts = [], a = 0.36;
        const corners = [[a, a], [-a, a], [-a, -a], [a, -a]];
        for (let e = 0; e < 4; e++) for (let k = 0; k < 12; k++) {
            const p0 = corners[e], p1 = corners[(e + 1) % 4], t = k / 12;
            let x = lerp(p0[0], p1[0], t), y = lerp(p0[1], p1[1], t);
            [x, y] = [x * Math.cos(rotDeg * D2R) - y * Math.sin(rotDeg * D2R), x * Math.sin(rotDeg * D2R) + y * Math.cos(rotDeg * D2R)];
            const rad = Math.hypot(x, y), over = Math.max(0, rad - 0.38);
            const grow = 1 + over * 0.3;
            pts.push([x * grow, y * grow, z - 1.3 * Math.pow(over, 1.25)]);
        }
        poly3d(sc, pts, C.cheese, lv, [-0.15, 0.1, z]);
    };
    cheese(12, 0.305, L.cheese);
    if (V.extraCheese) cheese(52, 0.295, L.cheese2);

    // lettuce: wavy frill ring
    const let_ = [];
    for (let i = 0; i < 120; i++) {
        const u = i / 120 * TAU, rr = 0.475 + 0.028 * Math.sin(u * 11) + 0.01 * Math.sin(u * 23 + 1);
        let_.push([Math.cos(u) * rr, Math.sin(u) * rr, 0.335 + 0.016 * Math.sin(u * 11 + 1.3)]);
    }
    poly3d(sc, let_, C.lettuce, L.lettuce, [-0.2, 0.15, 0.34]);

    // top bun (lid) with seeds and gloss; lid > 0 opens it (devour)
    const HINGE = [0, -0.42, 0.40];
    const lidXf = p => around(add(p, [0, 0, pose.lid * 0.6]), HINGE, q => rotX(q, pose.lid * 140));
    if (pose.lid > 0.01) {
        ellipsoid(sc, [0, 0.02, 0.36], [0.34, 0.32, 0.03], C.mouth, { stroke: false }); layer(L.mouth);
        ellipsoid(sc, [0.02, -0.08, 0.38], [0.14, 0.12, 0.025], C.tongue); layer(L.mouth + 0.1);
    }
    const TB_C = [0, 0, 0.40], TB_R = [0.45, 0.45, 0.24];
    ellipsoid(sc, TB_C, TB_R, bun, { vmin: -16, vmax: 90, xf: lidXf }); layer(L.top);
    const rnd = rng(7);
    for (let i = 0; i < 26; i++) {
        const u = rnd() * TAU, v = (12 + rnd() * 70) * D2R;
        const loc = [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)];
        if (dot(norm([loc[0] / TB_R[0], loc[1] / TB_R[1], loc[2] / TB_R[2]]), TO_CAM) < 0.2) continue;
        const p = lidXf(add(TB_C, [loc[0] * TB_R[0], loc[1] * TB_R[1], loc[2] * TB_R[2]]));
        dot2d(sc, p, 0.026, 0.014, Math.round(rnd() * 180), C.seed, L.seeds + i * 0.001, { stroke: 0.9 });
    }
    dot2d(sc, lidXf(add(TB_C, [-0.17, 0.02, 0.27])), 0.10, 0.045, -28, '#ffffff', L.gloss, { opacity: 0.45 });
    dot2d(sc, lidXf(add(TB_C, [-0.26, -0.02, 0.19])), 0.035, 0.02, -40, '#ffffff', L.gloss + 0.01, { opacity: 0.6 });

    // little arms on the sides
    for (const [side, v] of [[-1, pose.armL], [1, pose.armR]]) {
        const sh = [side * 0.40, -0.08, 0.27], hand = add(sh, mul(norm(v), 0.12));
        const lv = hand[1] < -0.16 || hand[2] > 0.5 ? L.armsFront : L.armsBack;
        capsule(sc, sh, hand, 0.026, 0.024, C.limb); layer(lv);
        ellipsoid(sc, hand, [0.045, 0.045, 0.042], C.limb); layer(lv + 0.01);
    }
    return sc;
}

function walkPose(t) {
    const s = Math.sin(t * TAU), c = Math.cos(t * TAU);
    return merge(B_BASE, {
        bob: 0.014 * Math.abs(c), roll: 3 * s,
        legL: { y: 0.085 * s, z: 0.05 * Math.max(0, c) }, legR: { y: -0.085 * s, z: 0.05 * Math.max(0, -c) },
        armL: [-1, -0.45 * s, -0.55], armR: [1, 0.45 * s, -0.55],
    });
}

const BURGER_POSE = {
    walk: (f, n) => walkPose(f / n),
    telegraph: (f, n) => {
        const t = f / n, ph = t * TAU, w = walkPose(t);
        const arm = (side) => [side * 0.55, -Math.cos(ph) * 0.9, -0.15 + Math.sin(ph) * 1.0];
        return merge(w, { sz: 0.95 + 0.03 * Math.sin(ph * 2), sxy: 1.02, roll: 4 * Math.sin(ph), armL: arm(-1), armR: arm(1) });
    },
    jump: (f) => {
        const tuck = { y: 0.03, z: 0.15 }, ext = { y: 0, z: 0 };
        const K = [
            { sz: 0.82, sxy: 1.1, legL: ext, legR: ext, armL: [-0.8, -0.6, -0.4], armR: [0.8, -0.6, -0.4] },
            { sz: 1.16, sxy: 0.92, legL: { y: -0.02, z: 0 }, legR: { y: -0.02, z: 0 }, armL: [-0.5, 0.2, 1], armR: [0.5, 0.2, 1] },
            { sz: 1.06, sxy: 0.97, legL: { y: 0.01, z: 0.08 }, legR: { y: 0.01, z: 0.08 }, armL: [-0.6, 0.1, 1], armR: [0.6, 0.1, 1] },
            { sz: 0.97, sxy: 1.03, legL: tuck, legR: tuck, armL: [-1, 0, 0.6], armR: [1, 0, 0.6] },
            { sz: 0.97, sxy: 1.03, legL: tuck, legR: tuck, armL: [-1, 0, 0.4], armR: [1, 0, 0.4] },
            { sz: 1.02, sxy: 1.0, legL: { y: 0.01, z: 0.07 }, legR: { y: 0.01, z: 0.07 }, armL: [-1, 0, 0.1], armR: [1, 0, 0.1] },
            { sz: 1.08, sxy: 0.96, legL: ext, legR: ext, armL: [-1, 0, -0.2], armR: [1, 0, -0.2] },
            { sz: 0.8, sxy: 1.12, legL: ext, legR: ext, armL: [-1, 0.1, -0.7], armR: [1, 0.1, -0.7] },
        ];
        return merge(B_BASE, K[f]);
    },
    land_recover: (f) => merge(B_BASE, [{ sz: 0.84, sxy: 1.09 }, { sz: 1.07, sxy: 0.96 }, { sz: 0.97, sxy: 1.02 }, { sz: 1, sxy: 1 }][f]),
    devour: (f) => {
        const lid = [0.05, 0.16, 0.22, 0.2, 0.06, 0][f];
        return merge(B_BASE, { lid, sxy: 1 + lid * 0.25, sz: 1 - lid * 0.15, armL: [-1, 0.2, 0.2 + lid * 2], armR: [1, 0.2, 0.2 + lid * 2] });
    },
};

// ═══ RENDERING ══════════════════════════════════════════════════════════════════
function render(scene, cfg, scale, offY) {
    const [W, H] = cfg.canvas, originRow = cfg.footRow + offY;
    const T = { W, H, s: scale, pt: (q) => [W / 2 + q.x * scale, originRow - q.y * scale] };
    const img = new Resvg(scene.svg(T), { fitTo: { mode: 'original' } }).render();
    return { png: img.asPng(), pixels: img.pixels, W: img.width, H: img.height };
}

function bbox(r) {
    let x0 = r.W, y0 = r.H, x1 = -1, y1 = -1;
    for (let y = 0; y < r.H; y++) for (let x = 0; x < r.W; x++) {
        if (r.pixels[(y * r.W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

function pngSize(buf) { return [buf.readUInt32BE(16), buf.readUInt32BE(20)]; }

function renderCharacter(cfg, build, poses, variant) {
    // fit: scale so the reference frame (first frame of the first animation) is bodyPx tall,
    // then shift it so its feet end exactly at footRow
    // (measured on a big scratch canvas so nothing is clipped while fitting)
    const ref = build(poses[cfg.anims[0].name](0, cfg.anims[0].frames), variant);
    const big = { canvas: [cfg.canvas[0] * 4, cfg.canvas[1] * 4], footRow: cfg.canvas[1] * 3 };
    let b = bbox(render(ref, big, 100, 0));
    let scale = 100 * cfg.bodyPx / b.h;
    b = bbox(render(ref, big, scale, 0));
    scale *= cfg.bodyPx / b.h;   // second pass: the ink width does not scale
    b = bbox(render(ref, big, scale, 0));
    const offY = -((b.y1 + 1) - big.footRow);
    b = bbox(render(ref, cfg, scale, offY));

    const dir = path.join(ROOT, cfg.outDir, variant.name === 'default' ? '' : variant.name);
    fs.mkdirSync(dir, { recursive: true });
    const out = { scale, ref: b, anims: [], warnings: [] };
    for (const a of cfg.anims) {
        const files = [];
        for (let f = 0; f < a.frames; f++) {
            const fr = render(build(poses[a.name](f, a.frames), variant), cfg, scale, offY);
            const fb = bbox(fr);
            const edges = [fb.x0 <= 0 && 'left', fb.y0 <= 0 && 'top', fb.x1 >= fr.W - 1 && 'right', fb.y1 >= fr.H - 1 && 'bottom'].filter(Boolean);
            if (edges.length) out.warnings.push(`${a.name}_${f}: touches the canvas edge (${edges.join(', ')}), clipped`);
            const file = path.join(dir, `${a.name}_${String(f).padStart(2, '0')}.png`);
            fs.writeFileSync(file, fr.png);
            files.push(file);
        }
        out.anims.push({ ...a, files });
    }
    return out;
}

function writeAtlas(cfg, res) {
    let s = '';
    for (const a of res.anims) {
        s += 'animations {\n  id: "' + a.id + '"\n';
        for (const f of a.files) s += '  images {\n    image: "/' + path.relative(ROOT, f).split(path.sep).join('/') + '"\n  }\n';
        s += `  playback: ${a.playback}\n  fps: ${a.fps}\n  flip_horizontal: 0\n  flip_vertical: 0\n}\n`;
    }
    s += 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n';
    fs.writeFileSync(path.join(ROOT, cfg.atlas), s);
}

function writeSheet(cfg, res) {
    const [W, H] = cfg.canvas, LABEL = 18, cols = Math.max(...res.anims.map(a => a.frames));
    const SW = cols * W, SH = res.anims.length * (H + LABEL);
    let body = `<defs><pattern id="ck" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${SHEET_BG[0]}"/><rect width="8" height="8" fill="${SHEET_BG[1]}"/><rect x="8" y="8" width="8" height="8" fill="${SHEET_BG[1]}"/></pattern></defs>`;
    body += `<rect width="${SW}" height="${SH}" fill="url(#ck)"/>`;
    res.anims.forEach((a, row) => {
        const y = row * (H + LABEL);
        body += `<rect x="0" y="${y}" width="${SW}" height="${LABEL}" fill="#30364a"/>`;
        body += `<text x="6" y="${y + 13}" font-family="Arial, sans-serif" font-size="12" fill="#ffffff">${a.name}  (${a.id}, ${a.frames} fr @ ${a.fps} fps)</text>`;
        a.files.forEach((f, col) => {
            const b64 = fs.readFileSync(f).toString('base64');
            body += `<image x="${col * W}" y="${y + LABEL}" width="${W}" height="${H}" href="data:image/png;base64,${b64}"/>`;
            body += `<line x1="${col * W}" y1="${y + LABEL + cfg.footRow}" x2="${col * W + W}" y2="${y + LABEL + cfg.footRow}" stroke="#e04060" stroke-width="1" opacity="0.6"/>`;
        });
    });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}">${body}</svg>`;
    fs.writeFileSync(path.join(ROOT, cfg.sheet), new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng());
}

function verify(cfg, res) {
    let ok = true;
    for (const a of res.anims) for (const f of a.files) {
        const [w, h] = pngSize(fs.readFileSync(f));
        if (w !== cfg.canvas[0] || h !== cfg.canvas[1]) { ok = false; console.log('  BAD SIZE', f, w, h); }
    }
    return ok;
}

function main() {
    const meta = {};
    const jobs = [
        ['bob_shooter', PLAYER, (p) => buildPlayer(p, PLAYER.colors), PLAYER_POSE, [{ name: 'default' }]],
    ];
    let allOk = true;
    for (const [name, cfg, build, poses, variants] of jobs) {
        variants.forEach((v, vi) => {
            const res = renderCharacter(cfg, build, poses, v);
            const okSize = verify(cfg, res);
            allOk = allOk && okSize;
            if (vi > 0) return;   // only the first variant goes into the atlas and the preview
            writeAtlas(cfg, res);
            writeSheet(cfg, res);
            const [W, H] = cfg.canvas, b = res.ref;
            // ART entry for visual_config.lua: opaque size and offsets (y up) from the image centre
            meta[name] = { w: b.w, h: b.h, foot: -(b.y1 + 1 - H / 2), centerX: (b.x0 + b.x1 + 1) / 2 - W / 2, canvas: cfg.canvas, pxPerUnit: +res.scale.toFixed(2) };
            const count = res.anims.reduce((n, a) => n + a.files.length, 0);
            console.log(`${name}: ${count} frames ${W}x${H} -> ${cfg.outDir}, atlas ${cfg.atlas}, sheet ${cfg.sheet}, sizes ${okSize ? 'ok' : 'WRONG'}`);
            console.log(`  ART ${name} = { w = ${b.w}, h = ${b.h}, foot = ${meta[name].foot} }  (opaque centre x ${meta[name].centerX})`);
            for (const w of res.warnings) console.log('  WARN ' + w);
        });
    }
    fs.writeFileSync(path.join(__dirname, 'sprites3d_meta_bob_shooter.json'), JSON.stringify(meta, null, 2));
    if (!allOk) process.exit(1);
}

main();

