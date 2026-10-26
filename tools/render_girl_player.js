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
        skin: '#f1c39d', hair: '#a8743c', band: '#ec7fa6', shirt: '#ec7fa6', fold: '#c25f86',
        shorts: '#f29bb9', sock: '#f7f5f0', shoe: '#d9648f', sole: '#f3f1ec',
        frame: '#ec7fa6', grip: '#c25f86', strings: '#f4f0cf',
    },
    headband: false,
    outDir: 'assets/sprites3d/girl_player',
    atlas: 'main/girl_player3d.atlas',
    sheet: 'tools/preview_girl_player.png',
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
    sc.add(sc.P(xf(c)).d + (o.bias || 0), toonPoly(convexHull(pts), color, focus, o));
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
    sc.add((pa.d + pb.d) / 2 + (o.bias || 0), toonPoly(convexHull(pts), color, focus, o));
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
        const hip = [side * 0.075 + pose.footShift, 0, 0.40];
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
        capsule(sc, L.hip, L.knee, 0.05, 0.043, C.skin);
        capsule(sc, L.knee, L.ankle, 0.043, 0.033, C.skin);
        capsule(sc, L.ankle, add(L.ankle, [0, 0, 0.075]), 0.037, 0.037, C.sock, { bias: 0.001 });
        const shoeRot = p => around(p, L.ankle, q => rotX(q, -L.shin * 0.5));
        ellipsoid(sc, add(L.ankle, [0, 0.03, -0.042]), [0.051, 0.093, 0.022], C.sole, { xf: shoeRot, bias: 0.002 });
        ellipsoid(sc, add(L.ankle, [0, 0.03, -0.028]), [0.048, 0.088, 0.04], C.shoe, { xf: shoeRot, bias: 0.003 });
    }
    // Flared pleated skirt: yoke, flared hem that lags behind the body, pleat lines
    const clampK = (v, m) => Math.max(-m, Math.min(m, v));
    const sway = clampK(-pose.yaw * 0.0006 - pose.roll * 0.0006, 0.008);   // ~1 px at most
    const HEM = p => UB([p[0] + sway * (0.4 + 0.6 * Math.max(0, (0.43 - p[2]) / 0.08)), p[1], p[2]]);
    ellipsoid(sc, [0, 0, 0.43], [0.125, 0.092, 0.045], C.shorts, { xf: UB, bias: 0.005 });
    ellipsoid(sc, [0, 0, 0.335], [0.165, 0.12, 0.05], toHex(mixRgb(hexRgb(C.shorts), [255, 255, 255], 0.1)), { xf: HEM, bias: 0.006 });
    const sd = sc.P(HEM([0, -0.12, 0.34])).d + 0.02, plt = mixHex(C.shorts, '#7a2f4c', 0.3);
    const waist = [];
    for (let i = 0; i <= 10; i++) { const u = (195 + i * 150 / 10) * D2R; waist.push(HEM([Math.cos(u) * 0.128, Math.sin(u) * 0.094, 0.425])); }
    stroke3d(sc, waist, plt, 2.2, sd, { opacity: 0.55 });   // shadow under the waistband
    for (const a of [225, 270, 315]) {
        const u = a * D2R;
        stroke3d(sc, [HEM([Math.cos(u) * 0.125, Math.sin(u) * 0.092, 0.422]), HEM([Math.cos(u) * 0.163, Math.sin(u) * 0.119, 0.30])],
            plt, 1.3, sd, { opacity: 0.8 });
    }

    // Torso: slim waist (bare midriff) + small crop-top chest, folds on the back, collar
    ellipsoid(sc, [0, 0, 0.49], [0.118, 0.088, 0.075], C.skin, { xf: UB, bias: 0.01 });
    const CHEST_C = [0, 0, 0.60], CHEST_R = [0.15, 0.104, 0.1];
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
    const collar = [];
    for (let i = 0; i <= 16; i++) { const u = (190 + i * 160 / 16) * D2R; collar.push(UB([Math.cos(u) * 0.078, Math.sin(u) * 0.068, 0.712])); }
    stroke3d(sc, collar, C.shirt, 2.8, chestD + 0.02, { under: 2.2 });
    capsule(sc, [0, 0, 0.69], [0, 0, 0.765], 0.05, 0.05, C.skin, { xf: UB, bias: 0.0 });

    // Arms
    const arm = (side, A, racket) => {
        const sh = [side * 0.16, 0, 0.665];
        const elbow = add(sh, mul(norm(A.up), 0.15));
        const hand = add(elbow, mul(norm(A.fore), 0.14));
        capsule(sc, sh, elbow, 0.042, 0.036, C.skin, { xf: UB });
        capsule(sc, sh, add(sh, mul(norm(A.up), 0.075)), 0.046, 0.042, C.skin, { xf: UB, bias: 0.002 });
        capsule(sc, elbow, hand, 0.036, 0.031, C.skin, { xf: UB, bias: 0.001 });
        ellipsoid(sc, hand, [0.036, 0.036, 0.036], C.skin, { xf: UB, bias: 0.003 });
        if (racket) drawRacket(sc, UB(hand), UB(add(hand, norm(A.racket))), A.face, C);
    };
    arm(-1, pose.armL, false);
    arm(1, pose.armR, true);

    // Head: skin, ears, hair volume (we see the back and the top), headband
    const HC = [0, 0, 0.86];
    ellipsoid(sc, HC, [0.15, 0.148, 0.15], C.skin, { xf: HD });
    const HAIR_C = [0, -0.015, 0.878], HAIR_R = [0.16, 0.157, 0.148];
    ellipsoid(sc, HAIR_C, HAIR_R, C.hair, { xf: HD, bias: 0.01 });
    // Hair: smooth crown (parting, rays, one arc highlight) + 4 S-shaped locks with curls only at the tips
    const clampH = (v, m) => Math.max(-m, Math.min(m, v));
    const hs = clampH(-pose.yaw * 0.0006 - pose.roll * 0.0006, 0.009);
    const mh = (a, b, k) => toHex(mixRgb(hexRgb(a), hexRgb(b), k));
    const hairMid = mh(C.hair, '#ffffff', 0.06), hairHi = mh(C.hair, '#ffffff', 0.42), hairDark = mh(C.hair, '#2a1608', 0.35);
    const hd = sc.P(HD(HAIR_C)).d;
    const crown = (u, v) => HD([HAIR_C[0] + HAIR_R[0] * 1.01 * Math.sin(v) * Math.cos(u * D2R), HAIR_C[1] + HAIR_R[1] * 1.01 * Math.sin(v) * Math.sin(u * D2R), HAIR_C[2] + HAIR_R[2] * 1.01 * Math.cos(v)]);
    const arc = (u0, u1, v0, v1, n = 8) => { const p = []; for (let i = 0; i <= n; i++) { const k = i / n; p.push(crown(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k)); } return p; };
    for (const u of [205, 240, 300, 335, 150, 30]) stroke3d(sc, arc(u, u, 0.2, 1.05), hairDark, 1.0, hd + 0.3, { opacity: 0.45 });
    stroke3d(sc, arc(90, 90, 0.0, 1.0), hairDark, 1.5, hd + 0.31, { opacity: 0.9 });     // parting, front
    stroke3d(sc, arc(270, 270, 0.0, 1.0), hairDark, 1.5, hd + 0.31, { opacity: 0.9 });   // parting, back
    stroke3d(sc, arc(185, 300, 0.55, 0.62, 12), hairHi, 4.2, hd + 0.32, { opacity: 0.6 });   // one wide arc highlight
    // dark mass under the nape: shows through the gaps between locks
    capsule(sc, [0, -0.11, 0.80], [0, -0.14, 0.60], 0.075, 0.07, hairDark, { xf: UB, bias: 0.0105 });
    // x at the crown, r, end z, S offset
    [[-0.105, 0.036, 0.655, 1], [-0.04, 0.056, 0.545, -1], [0.04, 0.05, 0.585, 1], [0.105, 0.036, 0.665, -1]].forEach(([x0, r, zEnd, w], i) => {
        const o = 0.02 * w, bias = 0.013 + i * 0.0003, col = i % 2 ? hairMid : C.hair;
        const P0 = [x0 * 0.5, -0.125, 0.80], P1 = [x0 * 0.95 + o, -0.165, 0.71], P2 = [x0 * 1.0 - o + hs * 0.4, -0.172, (0.71 + zEnd) / 2], P3 = [x0 + o * 0.5 + hs, -0.168, zEnd];
        capsule(sc, P0, P1, r * 0.85, r, col, { xf: UB, bias });
        capsule(sc, P1, P2, r, r * 0.95, col, { xf: UB, bias: bias + 0.0001 });
        capsule(sc, P2, P3, r * 0.95, r * 0.7, col, { xf: UB, bias: bias + 0.0002 });
        const curl = (cx, cz, rr, bi) => {
            ellipsoid(sc, [cx, -0.168, cz], [rr, rr * 0.85, rr], mh(col, '#ffffff', 0.05), { xf: UB, bias: bi });
            const sp = [];
            for (let k = 0; k <= 10; k++) { const u = (-50 + k * 260 / 10) * D2R, q = rr * (0.8 - k * 0.04); sp.push(UB([cx + Math.cos(u) * q, -0.168 - rr, cz + Math.sin(u) * q])); }
            stroke3d(sc, sp, hairDark, 1.2, sc.P(UB([cx, -0.168, cz])).d + 0.06, { opacity: 0.85 });
        };
        curl(P3[0] + o * 0.3, zEnd - 0.012, r * 0.85, bias + 0.0003);
        if (i === 1) curl(P3[0] - 0.035, zEnd + 0.005, r * 0.6, bias + 0.0004);   // centre lock: second curl
        // dark gap beside the lock and a light streak on the bend
        stroke3d(sc, [UB([x0 * 0.5 + 0.03 * Math.sign(x0 || 1), -0.19, 0.77]), UB([P1[0] + 0.03 * Math.sign(x0 || 1), -0.205, 0.71]), UB([P2[0] + 0.03 * Math.sign(x0 || 1), -0.21, P2[2]])],
            hairDark, 1.3, sc.P(UB(P1)).d + 0.05, { opacity: 0.55 });
        stroke3d(sc, [UB([P1[0] - 0.012, -0.2, 0.74]), UB([P1[0] - 0.012 + o * 0.5, -0.21, 0.69])], hairHi, 1.5, sc.P(UB(P1)).d + 0.055, { opacity: 0.65 });
    });    for (const s of [-1, 1]) ellipsoid(sc, [s * 0.152, 0.012, 0.832], [0.022, 0.03, 0.036], C.skin, { xf: HD, bias: 0.03 });
    const tufts = [[0, -0.6, 0.8], [0.45, -0.5, 0.72], [-0.45, -0.5, 0.72], [0.22, -0.88, 0.38], [-0.22, -0.88, 0.38],
        [0.0, -0.95, 0.15], [0.3, 0.1, 0.95], [-0.3, 0.05, 0.95], [0, 0.45, 0.9]];
    [].forEach((d, i) => {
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

function drawRacket(sc, hand, tip, face, C) {
    // hand/tip are model-space points after the upper-body transform
    const dir = norm(sub(tip, hand));
    const ref = Math.abs(dir[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1];
    const w = rotAxis(norm(cross(dir, ref)), dir, face);
    capsule(sc, add(hand, mul(dir, -0.04)), add(hand, mul(dir, 0.05)), 0.018, 0.017, C.grip, { bias: 0.004 });
    capsule(sc, add(hand, mul(dir, 0.05)), add(hand, mul(dir, 0.125)), 0.011, 0.011, C.frame, { bias: 0.004 });
    const hc = add(hand, mul(dir, 0.24)), A = 0.115, B = 0.088;
    const ring = [];
    for (let i = 0; i < 36; i++) { const t = i / 36 * TAU; ring.push(sc.P(add(hc, add(mul(dir, A * Math.cos(t)), mul(w, B * Math.sin(t)))))); }
    const strings = [];
    for (const s of [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75]) {
        const h1 = A * Math.sqrt(1 - s * s), o1 = add(hc, mul(w, s * B));
        strings.push([sc.P(sub(o1, mul(dir, h1))), sc.P(add(o1, mul(dir, h1)))]);
        const h2 = B * Math.sqrt(1 - s * s), o2 = add(hc, mul(dir, s * A));
        strings.push([sc.P(sub(o2, mul(w, h2))), sc.P(add(o2, mul(w, h2)))]);
    }
    sc.add(sc.P(hc).d + 0.006, (T) => {
        const d = pathD(ring.map(T.pt));
        const sd = strings.map(([a, b]) => { const p = T.pt(a), q = T.pt(b); return `M${p[0].toFixed(2)} ${p[1].toFixed(2)}L${q[0].toFixed(2)} ${q[1].toFixed(2)}`; }).join('');
        return {
            body: `<path d="${d}" fill="${C.strings}" fill-opacity="0.28"/>` +
                `<path d="${sd}" stroke="${C.strings}" stroke-width="0.9" opacity="0.9"/>` +
                `<path d="${d}" fill="none" stroke="${OUTLINE_COLOR}" stroke-width="${OUTLINE_PX + 3.4}" stroke-linejoin="round"/>` +
                `<path d="${d}" fill="none" stroke="${C.frame}" stroke-width="3.2" stroke-linejoin="round"/>` +
                `<path d="${d}" fill="none" stroke="${mixHex(C.frame, '#ffffff', 0.45)}" stroke-width="1.1" stroke-dasharray="6 30" stroke-dashoffset="-4"/>`,
        };
    });
}

// ── player animations ──────────────────────────────────────────────────────────
function runPose(t, roll = 0, footShift = 0) {
    const s = Math.sin(t * TAU), c = Math.cos(t * TAU);
    return merge(P_BASE, {
        pitch: -10, roll: roll + 2 * s, footShift, yaw: -6 * s,
        legL: { a: 20 * s, k: 12 + 40 * Math.max(0, c) },
        legR: { a: -20 * s, k: 12 + 40 * Math.max(0, -c) },
        armL: { up: [-0.3, -0.75 * s, -1], fore: [-0.12, 0.95, -0.25 - 0.35 * s] },
        armR: { up: [0.32, 0.75 * s, -1], fore: [0.14, 0.95, -0.25 + 0.35 * s], racket: [0.4, 0.85, -0.15 + 0.3 * s], face: 70 },
        headTilt: -3,
    });
}

const SWING_KEYS = [
    { armR: { up: [0.4, -0.1, -1], fore: [0.3, 0.25, -1], racket: [0.45, 0.2, -1], face: 80 }, armL: { up: [-0.25, 0.45, -0.6], fore: [-0.1, 0.8, 0.2] }, legL: { a: 6, k: 14 }, legR: { a: -6, k: 14 } },
    { yaw: -18, armR: { up: [1, -0.2, 0.15], fore: [0.2, -0.3, 1], racket: [-0.1, -0.45, 1], face: 90 }, armL: { up: [-0.3, 0.4, 1], fore: [-0.1, 0.3, 1] }, legL: { a: 8, k: 26 }, legR: { a: -8, k: 26 } },
    { yaw: -24, bob: -0.012, armR: { up: [0.8, -0.25, 0.6], fore: [-0.15, -0.45, 0.9], racket: [0.1, -0.6, -0.8], face: 90 }, armL: { up: [-0.4, 0.6, 0.6], fore: [-0.1, 0.6, 0.6] }, legL: { a: 8, k: 36 }, legR: { a: -8, k: 36 } },
    { yaw: -6, bob: 0.02, armR: { up: [0.4, 0.05, 1], fore: [0.2, 0.15, 1], racket: [0.12, -0.25, 1], face: 90 }, armL: { up: [-0.55, 0.5, 0.1], fore: [-0.3, 0.6, -0.2] }, legL: { a: 4, k: 6 }, legR: { a: -4, k: 6 } },
    { yaw: 8, bob: 0.01, headTilt: 10, armR: { up: [0.22, 0.5, 1], fore: [0.12, 0.95, 0.7], racket: [0.08, 1.0, 0.1], face: 0 }, armL: { up: [-0.4, 0.3, -0.6], fore: [-0.2, 0.5, -0.4] }, legL: { a: 4, k: 4 }, legR: { a: -4, k: 4 } },
    { yaw: 18, pitch: -12, armR: { up: [0.2, 0.9, 0.1], fore: [-0.1, 1, -0.3], racket: [-0.3, 0.8, -0.6], face: 20 }, armL: { up: [-0.4, -0.2, -0.8], fore: [-0.3, 0.2, -0.8] }, legL: { a: 8, k: 16 }, legR: { a: -8, k: 16 } },
    { yaw: 26, pitch: -10, armR: { up: [-0.3, 0.8, -0.5], fore: [-0.75, 0.3, -0.6], racket: [-0.6, -0.2, -0.8], face: 40 }, armL: { up: [-0.4, -0.4, -0.8], fore: [-0.2, -0.2, -1] }, legL: { a: 6, k: 14 }, legR: { a: -6, k: 14 } },
];

const PLAYER_POSE = {
    idle: (f, n) => {
        const t = f / n, s = Math.sin(t * TAU);
        return merge(P_BASE, {
            breath: 1 + 0.025 * s, bob: 0.006 * s, headTilt: 2 * s,
            armL: { up: [-0.28, 0.05 + 0.04 * s, -1] }, armR: { up: [0.32, 0.05 - 0.04 * s, -1], racket: [0.45, 0.7, -0.4 + 0.08 * s] },
        });
    },
    run_up: (f, n) => runPose(f / n),
    lean_left: (f, n) => runPose(f / n, -9, -0.025),
    lean_right: (f, n) => runPose(f / n, 9, 0.025),
    swing: (f) => f < 7 ? merge(P_BASE, SWING_KEYS[f]) : blend(merge(P_BASE, SWING_KEYS[6]), P_BASE, 0.6),
    hit_react: (f) => {
        const jolt = merge(P_BASE, {
            pitch: 6, roll: 6, headTilt: 14, headRoll: 8, bob: -0.01,
            armL: { up: [-0.7, 0, 0.3], fore: [-0.3, 0.1, 0.9] },
            armR: { up: [0.5, 0, 0.3], fore: [0.15, 0.1, 0.9], racket: [-0.05, 0.4, 1], face: 60 },
            legL: { a: 2, k: 22 }, legR: { a: -2, k: 24 },
        });
        const rebound = merge(P_BASE, { pitch: -8, roll: -3, headTilt: -6 });
        return [jolt, blend(jolt, P_BASE, 0.15), blend(jolt, P_BASE, 0.45), rebound, blend(rebound, P_BASE, 0.6), P_BASE][f];
    },
    safe_relief: (f) => {
        const up = merge(P_BASE, {
            bob: 0.012, headTilt: 14, breath: 1.03,
            armL: { up: [-0.6, 0, -0.2], fore: [-0.25, 0.1, 0.8] },
            armR: { up: [0.6, 0, -0.2], fore: [0.25, 0.1, 0.8], racket: [0.05, 0.3, 1], face: 70 },
        });
        const slump = merge(P_BASE, { bob: -0.012, headTilt: -10, breath: 0.96, pitch: -9, armL: { up: [-0.15, 0.1, -1], fore: [-0.1, 0.2, -1] }, armR: { up: [0.18, 0.1, -1], fore: [0.12, 0.25, -1], racket: [0.3, 0.3, -1] } });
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
        ['girl_player', PLAYER, (p) => buildPlayer(p, PLAYER.colors), PLAYER_POSE, [{ name: 'default' }]],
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
    fs.writeFileSync(path.join(__dirname, 'sprites3d_meta_girl.json'), JSON.stringify(meta, null, 2));
    if (!allOk) process.exit(1);
}

// render_chomp.js reuses the burger model and the drawing helpers without re-rendering these frames
module.exports = {
    OUTLINE_COLOR, OUTLINE_PX, LIGHT, TO_CAM, TAU, D2R, BURGER, B_BASE,
    add, sub, mul, dot, norm, lerp, rotX, rotY, rotZ, around, project, mixHex, hexRgb, mixRgb, toHex, rgb,
    Scene, toonPoly, ellipsoid, capsule, stroke3d, poly3d, dot2d, pathD, ink, rng, merge, blend,
    buildBurger, walkPose, render, bbox,
};
if (require.main === module) main();
