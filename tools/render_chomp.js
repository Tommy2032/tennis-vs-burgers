#!/usr/bin/env node
// tools/render_chomp.js
// Dev-only: renders the burger "eat" animation (BURGER EATS THING) and its FX sprites in the same
// SVG toon style as render_sprites.js (same model, ink, light, camera and pixel density).
// Writes only new files:
//   assets/sprites3d/burger_eat/*.png   eat poses, two layers each (back + front, the target is drawn between)
//   assets/sprites3d/chomp_fx/*.png     splinters, dust, shockwave, speed lines, burp, seeds, racket, text...
//   main/burger_eat.atlas, main/chomp_fx.atlas
//   main/burger_eat_timeline.lua        frame -> pose table, motion tracks and events (read by burger.script)
//   tools/burger_eat_timeline.json      the same for tools/preview_chomp.py
//   tools/preview_chomp_sheet.png       contact sheet of all poses
// Run:  cd tools && node render_chomp.js   (then: python preview_chomp.py for the GIFs)
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');
const R = require('./render_sprites.js');
const { OUTLINE_COLOR, OUTLINE_PX, TO_CAM, TAU, D2R, BURGER, B_BASE, add, mul, dot, norm, lerp, rotX, rotY, around,
    Scene, ellipsoid, capsule, stroke3d, poly3d, dot2d, rng, merge, walkPose, buildBurger, render, bbox } = R;

const ROOT = path.resolve(__dirname, '..');

// ═══ PARAMETERS ════════════════════════════════════════════════════════════════
// Eat frames need room for the flipped lid: a taller canvas with the same centre-relative feet,
// shown by separate sprite components offset by EAT_OFFSET_Y (local px) so the feet line up.
const EAT = { canvas: [256, 384], footRow: 340 };
const EAT_OFFSET_Y = (EAT.footRow - EAT.canvas[1] / 2) - (BURGER.footRow - BURGER.canvas[1] / 2);   // 86
const LID_MAX_DEG = 112;          // lid = 1 -> top bun flipped this far around its front hinge
const COLORS = Object.assign({}, BURGER.colors, {
    crumb: '#f4d193', palate: '#7a2430', ridge: '#a2434c', maw: '#5c1717', throat: '#250810',
    tooth: '#fbf4e2', ketchup: '#d8332a', mustard: '#f2b417', groove: '#b8455a',
});
const FX_SCALE = 0.755;           // burger go scale: FX are drawn at on-screen size with the on-screen ink width
const FX_INK = OUTLINE_PX * FX_SCALE;
const WOOD = { light: '#d9a56b', mid: '#c08552', dark: '#8a5a33', grain: '#9c6a3c' };
// ═══════════════════════════════════════════════════════════════════════════════

const E0 = merge(walkPose(0), { lid: 0, tongue: 0, drool: 0, teeth: 'none', bulge: null, crumbs: false, frontLid: false, seedJit: 0 });
const P = (o) => merge(E0, o);
const A = (x, y, z) => [x, y, z];

// Poses (art). Squash/stretch on top of these comes from the code tracks below.
const POSES = {
    antic_a:  P({ sxy: 1.05, sz: 0.94, lid: 0.1, teeth: 'clench', roll: -2, seedJit: 1, armL: A(-0.8, -0.7, -0.5), armR: A(0.8, -0.7, -0.5) }),
    antic_b:  P({ sxy: 1.06, sz: 0.93, lid: 0.06, teeth: 'clench', roll: 2, seedJit: 2, armL: A(-0.9, -0.6, -0.6), armR: A(0.9, -0.6, -0.6) }),
    open_1:   P({ sxy: 1.3, sz: 1.04, lid: 0.55, tongue: 0.3, teeth: 'open', armL: A(-0.7, 0.1, 1.0), armR: A(0.7, 0.1, 1.0) }),
    open_2:   P({ sxy: 1.62, sz: 1.0, lid: 1.12, tongue: 1, drool: 2, teeth: 'open', seedJit: 3, armL: A(-1, 0.2, 0.9), armR: A(1, 0.2, 0.9) }),
    open_3:   P({ sxy: 1.58, sz: 1.0, lid: 1.0, tongue: 1, drool: 1, teeth: 'open', armL: A(-1, 0.6, 0.5), armR: A(1, 0.6, 0.5) }),
    hold_a:   P({ sxy: 1.6, sz: 1.0, lid: 1.0, tongue: 1, drool: 1, teeth: 'open', armL: A(-0.9, 0.9, 0.3), armR: A(0.9, 0.9, 0.3) }),
    hold_b:   P({ sxy: 1.63, sz: 1.0, lid: 0.95, tongue: 0.85, drool: 2, teeth: 'open', armL: A(-0.9, 1, 0.15), armR: A(0.9, 1, 0.15) }),
    close_1:  P({ sxy: 1.45, sz: 0.95, lid: 0.5, tongue: 0.4, teeth: 'open', frontLid: true, armL: A(-1, 0.5, 0), armR: A(1, 0.5, 0) }),
    close_2:  P({ sxy: 1.32, sz: 0.88, lid: 0.12, teeth: 'open', frontLid: true, armL: A(-1, 0.2, -0.2), armR: A(1, 0.2, -0.2) }),
    shut:     P({ sxy: 1.26, sz: 0.85, lid: 0, teeth: 'clench', crumbs: true, armL: A(-1, -0.2, -0.3), armR: A(1, -0.2, -0.3) }),
    burp_1:   P({ sxy: 1.06, sz: 1.06, lid: 0.16, teeth: 'clench', armL: A(-1, 0, 0.35), armR: A(1, 0, 0.35) }),
    burp_2:   P({ sxy: 1.03, sz: 1.02, lid: 0.05, teeth: 'clench', armL: A(-1, 0, -0.1), armR: A(1, 0, -0.1) }),
    settle_a: P({ sxy: 1.02, sz: 0.98 }),
    settle_b: E0,   // == walk frame 0, so the run loop resumes seamlessly
};
// Gulp: a lump the size of the target travels from the mouth (front) to the back, shrinking
for (const [k, r0] of [['c', 0.17], ['p', 0.235]]) {
    POSES[`bulge_${k}1`] = P({ sxy: 1.22 + r0 * 0.2, sz: 0.92, teeth: 'clench', crumbs: true, bulge: { y: 0.2, r: r0 }, armL: A(-0.6, 0.7, 0.2), armR: A(0.6, 0.7, 0.2) });
    POSES[`bulge_${k}2`] = P({ sxy: 1.15 + r0 * 0.15, sz: 1.0, teeth: 'clench', crumbs: true, bulge: { y: 0.0, r: r0 * 0.88 }, armL: A(-0.7, 0.5, -0.1), armR: A(0.7, 0.5, -0.1) });
    POSES[`bulge_${k}3`] = P({ sxy: 1.08, sz: 0.98, crumbs: true, bulge: { y: -0.19, r: r0 * 0.66 }, armL: A(-1, 0.2, -0.4), armR: A(1, 0.2, -0.4) });
}

// ═══ TIMELINE (60 fps frames) ══════════════════════════════════════════════════
// Beats: anticipation 0-5, snap open 6-8, lunge 9-13, chomp 14-16 (+3 frames hit-stop), gulp 17-28, burp 29-40
const SEQ = (k) => [
    ['antic_a', 1], ['antic_b', 1], ['antic_a', 1], ['antic_b', 1], ['antic_a', 1], ['antic_b', 1],
    ['open_1', 1], ['open_2', 1], ['open_3', 1],
    ['hold_a', 1], ['hold_b', 1], ['hold_a', 1], ['hold_b', 1], ['hold_a', 1],
    ['close_1', 1], ['close_2', 1], ['shut', 1],
    [`bulge_${k}1`, 3], [`bulge_${k}2`, 4], [`bulge_${k}3`, 5],
    ['burp_1', 3], ['burp_2', 3], ['settle_a', 3], ['settle_b', 3],
];
const CHOMP_FRAME = 16;
const HITSTOP_FRAMES = 3;
const EVENTS = [[0, 'antic'], [7, 'snap'], [13, 'pre_chomp'], [CHOMP_FRAME, 'chomp'], [18, 'gulp'], [29, 'burp']];
// [frame, value, easing into this key]
const TRACKS = {
    sx:      [[0, 1], [5, 1.1, 'outQuad'], [6, 0.94, 'outQuad'], [7, 0.88, 'outQuad'], [9, 0.97, 'outQuad'], [13, 1.0, 'inOutSine'],
              [15, 1.02], [16, 1.2, 'outBack'], [19, 0.96, 'outQuad'], [22, 1.05, 'inOutSine'], [25, 0.98, 'inOutSine'],
              [29, 1.02, 'inOutSine'], [33, 0.99, 'inOutSine'], [40, 1.0, 'outQuad']],
    sy:      [[0, 1], [5, 0.85, 'outQuad'], [6, 1.08, 'outQuad'], [7, 1.2, 'outQuad'], [9, 1.1, 'outQuad'], [13, 1.02, 'inOutSine'],
              [15, 0.96], [16, 0.82, 'outBack'], [19, 1.08, 'outQuad'], [22, 0.95, 'inOutSine'], [25, 1.04, 'inOutSine'],
              [29, 0.97, 'inOutSine'], [33, 1.02, 'inOutSine'], [40, 1.0, 'outQuad']],
    lunge:   [[0, 0], [5, -0.12, 'outQuad'], [8, 0.15, 'outQuad'], [13, 1.0, 'inQuad'], [16, 1.0], [22, 0.35, 'inOutSine'], [32, 0, 'inOutSine']],
    rot:     [[0, 0], [3, -3, 'outQuad'], [5, 2.5, 'inOutSine'], [7, -2, 'outQuad'], [9, 0, 'outQuad'], [16, 0], [19, -3, 'outQuad'],
              [23, 2.5, 'inOutSine'], [27, -1.5, 'inOutSine'], [32, 0.8, 'inOutSine'], [40, 0, 'inOutSine']],
    aim:     [[0, 0], [8, 0], [12, 1, 'inQuad'], [16, 1], [22, 0, 'inOutSine']],
    tremble: [[0, 1.6], [5, 1.6], [6, 0]],
    pull:    [[0, 0], [8, 0], [14, 1, 'inQuad']],
    tscale:  [[0, 1], [8, 1.04, 'outQuad'], [14, 0.65, 'inQuad']],
    trot:    [[0, 0], [8, 0], [14, 1, 'inQuad']],
    tjit:    [[0, 0], [6, 2.5], [8, 2.5], [9, 0]],
    flash:   [[0, 0], [6, 0], [7, 0.8], [9, 0], [15, 0], [16, 1], [18, 0]],
};

// ═══ EAT MODEL ═════════════════════════════════════════════════════════════════
const TB_C = [0, 0, 0.40], TB_R = [0.45, 0.45, 0.24], RIM_Z = 0.334;
const HINGE_F = [0, -0.40, 0.37];   // hinge at the back (camera side): the mouth opens toward the target
const rim = (u, r, z) => [Math.cos(u) * r, Math.sin(u) * r, z];

function buildEat(pose, C) {
    const sc = new Scene(p => { const q = rotY([p[0] * pose.sxy, p[1] * pose.sxy, p[2] * pose.sz], pose.roll); q[2] += pose.bob; return q; });
    const last = () => sc.parts[sc.parts.length - 1];
    const layer = (lv, front) => { const p = last(); p.depth = lv; if (front) p.front = true; };
    const ang = pose.lid * LID_MAX_DEG;
    const lidXf = p => around(p, HINGE_F, q => rotX(q, ang));
    const innerN = rotX([0, 0, -1], ang);
    const innerVisible = dot(innerN, TO_CAM) > 0.04;
    const open = innerVisible && pose.lid > 0.4;
    const mouth = pose.lid > 0.025;
    const fl = pose.frontLid;

    // legs, shoes, bottom bun, patty, cheese, lettuce: as in render_sprites.js
    for (const [side, lg] of [[-1, pose.legL], [1, pose.legR]]) {
        const hip = [side * 0.15, -0.34, 0.22], foot = [side * 0.16, -0.42 + lg.y, 0.035 + lg.z];
        capsule(sc, hip, foot, 0.03, 0.028, C.limb); layer(0);
        ellipsoid(sc, add(foot, [0, 0.022, 0]), [0.05, 0.075, 0.038], C.shoe); layer(1);
    }
    ellipsoid(sc, [0, 0, 0.19], [0.41, 0.41, 0.075], C.bottomBun); layer(2);
    ellipsoid(sc, [0, 0, 0.255], [0.435, 0.435, 0.055], C.patty); layer(3);
    for (let i = 0; i < 22; i++) {
        const u = (i / 22) * TAU, n = [Math.cos(u), Math.sin(u), 0];
        if (dot(n, TO_CAM) < 0.1) continue;
        dot2d(sc, [Math.cos(u) * 0.42, Math.sin(u) * 0.42, 0.25 + (i % 3) * 0.012], 0.018, 0.012, i * 40, C.bump, 3.5, { opacity: 0.8 });
    }
    {
        const pts = [], a = 0.36, corners = [[a, a], [-a, a], [-a, -a], [a, -a]], rd = 12 * D2R;
        for (let e = 0; e < 4; e++) for (let k = 0; k < 12; k++) {
            const p0 = corners[e], p1 = corners[(e + 1) % 4], t = k / 12;
            let x = lerp(p0[0], p1[0], t), y = lerp(p0[1], p1[1], t);
            [x, y] = [x * Math.cos(rd) - y * Math.sin(rd), x * Math.sin(rd) + y * Math.cos(rd)];
            const over = Math.max(0, Math.hypot(x, y) - 0.38), grow = 1 + over * 0.3;
            pts.push([x * grow, y * grow, 0.305 - 1.3 * Math.pow(over, 1.25)]);
        }
        poly3d(sc, pts, C.cheese, 4, [-0.15, 0.1, 0.305]);
    }
    const frill = (u) => 0.475 + 0.028 * Math.sin(u * 11) + 0.01 * Math.sin(u * 23 + 1);
    const let_ = [];
    for (let i = 0; i < 120; i++) { const u = i / 120 * TAU, rr = frill(u); let_.push([Math.cos(u) * rr, Math.sin(u) * rr, 0.335 + 0.016 * Math.sin(u * 11 + 1.3)]); }
    poly3d(sc, let_, C.lettuce, 5, [-0.2, 0.15, 0.34]);

    // ── the maw: dark cavity on the lower jaw, throat at the hinge, fat tongue ──────────
    if (mouth) {
        ellipsoid(sc, [0, -0.02, 0.345], [0.405, 0.385, 0.012], C.maw); layer(5.5);
        ellipsoid(sc, [0, -0.21, 0.35], [0.27, 0.13, 0.008], C.throat, { stroke: false, flat: true }); layer(5.55);
        if (pose.tongue > 0) {
            const t = pose.tongue;
            ellipsoid(sc, [0.02, 0.06 + 0.12 * t, 0.365], [0.14 + 0.02 * t, 0.17 + 0.12 * t, 0.04], C.tongue); layer(5.7);
            stroke3d(sc, [[0.02, -0.06, 0.41], [0.02, 0.06 + 0.06 * t, 0.415], [0.015, 0.14 + 0.12 * t, 0.405]], C.groove, 1.8, 5.71);
            dot2d(sc, [-0.07, 0.05 + 0.08 * t, 0.415], 0.05, 0.022, -20, '#ffffff', 5.72, { opacity: 0.55 });
        }
        // lower teeth along the front rim (target side), then the lettuce lip in front of their roots
        const rnd = rng(31);
        const N = 7;
        for (let i = 0; i < N; i++) {
            const u = -(198 + (i + 0.5) * (144 / N) + (rnd() - 0.5) * 6) * D2R, w = (8.5 + rnd() * 3) * D2R;
            const h = (0.075 + rnd() * 0.03) * (pose.teeth === 'open' ? 1.7 : 1), r = 0.395;
            const b1 = rim(u - w, r, 0.345), b2 = rim(u + w, r, 0.345);
            const t1 = add(rim(u + w * 0.8, r * 0.97, 0.345), [0, 0, h * 0.85]);
            const tip = add(rim(u, r * 0.95, 0.345), [0, 0, h]);
            const t0 = add(rim(u - w * 0.8, r * 0.97, 0.345), [0, 0, h * 0.8]);
            poly3d(sc, [b1, b2, t1, tip, t0], C.tooth, 7.55, add(tip, [-0.02, 0.0, 0.0])); layer(7.55, true);
        }
        const lip = [];
        for (let i = 0; i <= 40; i++) { const u = i / 40 * Math.PI, rr = frill(u); lip.push([Math.cos(u) * rr, Math.sin(u) * rr, 0.335 + 0.016 * Math.sin(u * 11 + 1.3)]); }
        for (let i = 40; i >= 0; i--) { const u = i / 40 * Math.PI; lip.push(rim(u, 0.405, 0.345)); }
        poly3d(sc, lip, C.lettuce, 7.6, [-0.2, 0.3, 0.34]); layer(7.6, true);
    }

    // ── top bun (upper jaw) ──────────────────────────────────────────────────────
    const lidDepth = open ? 1.5 : 7;
    ellipsoid(sc, TB_C, TB_R, C.bun, { vmin: -16, vmax: 90, xf: lidXf }); layer(lidDepth, fl);
    const rs = rng(7), rj = rng(100 + pose.seedJit * 17);
    for (let i = 0; i < 26; i++) {
        // same random sequence as render_sprites.js (the rotation is drawn only for visible seeds)
        let u = rs() * TAU, v = (12 + rs() * 70) * D2R;
        const loc0 = [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)];
        const n = rotX(norm([loc0[0] / TB_R[0], loc0[1] / TB_R[1], loc0[2] / TB_R[2]]), ang);
        if (dot(n, TO_CAM) < 0.2) continue;
        const rot = Math.round(rs() * 180);
        if (pose.seedJit) { u += (rj() - 0.5) * 0.12; v += (rj() - 0.5) * 0.1; }   // seeds bounce on the trembling lid
        const loc = [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)];
        dot2d(sc, lidXf(add(TB_C, [loc[0] * TB_R[0], loc[1] * TB_R[1], loc[2] * TB_R[2]])), 0.026, 0.014, rot, C.seed, lidDepth + 0.1 + i * 0.001, { stroke: 0.9 }); layer(lidDepth + 0.1 + i * 0.001, fl);
    }
    if (!open) {
        dot2d(sc, lidXf(add(TB_C, [-0.17, 0.02, 0.27])), 0.10, 0.045, -28, '#ffffff', 9, { opacity: 0.45 }); layer(9, fl);
        dot2d(sc, lidXf(add(TB_C, [-0.26, -0.02, 0.19])), 0.035, 0.02, -40, '#ffffff', 9.01, { opacity: 0.6 }); layer(9.01, fl);
    }
    // inside of the lid: crumb cross-section, dark palate with ridges
    if (innerVisible && mouth) {
        const d = open ? 1.8 : 7.02;
        ellipsoid(sc, [0, 0, RIM_Z], [0.43, 0.43, 0.008], C.crumb, { xf: lidXf }); layer(d, fl);
        ellipsoid(sc, [0, -0.03, RIM_Z - 0.004], [0.335, 0.31, 0.006], C.palate, { xf: lidXf }); layer(d + 0.02, fl);
        for (const rr of [0.12, 0.21]) {
            const arc = [];
            for (let i = 0; i <= 10; i++) { const u = -(215 + i * 11) * D2R; arc.push(lidXf(rim(u, rr, RIM_Z - 0.012))); }
            stroke3d(sc, arc, C.ridge, 1.6, d + 0.03); layer(d + 0.03, fl);
        }
    }
    // upper teeth hang from the lid's back rim (the edge that swings open)
    if (pose.teeth !== 'none' && pose.lid <= 0.4) {   // a flipped-back lid shows its dome, not its teeth
        const rnd = rng(53), N = 7, d = open ? 1.9 : pose.lid > 0.4 ? 6.9 : 7.05;   // flipped-back lid hides them
        const hk = pose.teeth === 'clench' ? 0.75 : 1.6;   // seen edge-on when open: longer to read as fangs
        for (let i = 0; i < N; i++) {
            const u = -(198 + (i + 0.5) * (144 / N) + (rnd() - 0.5) * 6) * D2R, w = (9.5 + rnd() * 3) * D2R;
            const h = (0.08 + rnd() * 0.035) * hk, r = 0.4;
            const b1 = rim(u - w, r, RIM_Z + 0.004), b2 = rim(u + w, r, RIM_Z + 0.004);
            const t1 = add(rim(u + w * 0.8, r * 0.97, RIM_Z), [0, 0, -h * 0.85]);
            const tip = add(rim(u, r * 0.95, RIM_Z), [0, 0, -h]);
            const t0 = add(rim(u - w * 0.8, r * 0.97, RIM_Z), [0, 0, -h * 0.8]);
            poly3d(sc, [b1, b2, t1, tip, t0].map(lidXf), C.tooth, d, lidXf(add(tip, [-0.02, 0, 0.02]))); layer(d + i * 0.001, fl);
        }
    }
    // ketchup / mustard "saliva" strings at the corners of the mouth, sagging outward, plus a drip
    if (pose.drool && innerVisible) {
        const st = pose.drool === 2 ? 1.35 : 1;
        const curve = (top, mid, bot) => {
            const pts = [];
            for (let k = 0; k <= 12; k++) {
                const t = k / 12, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t;
                pts.push(add(add(mul(top, a), mul(mid, b)), mul(bot, c)));
            }
            return pts;
        };
        for (const [ua, col, side] of [[148, C.ketchup, -1], [32, C.mustard, 1]]) {
            const u = ua * D2R;
            const top = lidXf(rim(u, 0.36, RIM_Z - 0.01)), bot = rim(u - side * 0.08, 0.37, 0.352);
            const mid = add(mul(add(top, bot), 0.5), [side * 0.07 * st, 0.05 * st, -0.03 * st]);
            const pts = curve(top, mid, bot);
            stroke3d(sc, pts, col, pose.drool === 2 ? 1.7 : 2.8, 7.4, { under: 1.5 }); layer(7.4, true);
            if (pose.drool === 2) { dot2d(sc, pts[7], 0.024, 0.032, 0, col, 7.41, { stroke: 1.1 }); layer(7.41, true); }
        }
        // a drip hanging from an upper tooth
        const u = 74 * D2R, top = lidXf(rim(u, 0.33, RIM_Z - 0.09));
        const len = pose.drool === 2 ? 0.2 : 0.12;
        const bot = add(top, [0, len * 0.55, -len]);
        stroke3d(sc, curve(top, add(mul(add(top, bot), 0.5), [0.01, 0, 0]), bot), C.ketchup, 2.2, 7.42, { under: 1.4 }); layer(7.42, true);
        dot2d(sc, bot, 0.03, 0.036, 0, C.ketchup, 7.43, { stroke: 1.1 }); layer(7.43, true);
    }
    // gulp lump under the top bun
    if (pose.bulge) {
        const { y, r } = pose.bulge;
        const z = TB_C[2] + TB_R[2] * Math.sqrt(Math.max(0, 1 - (y / TB_R[1]) ** 2)) - r * 0.3;
        ellipsoid(sc, [0, y, z], [r, r * 0.92, r * 0.62], C.bun); layer(7.5);
        dot2d(sc, [-r * 0.35, y + r * 0.1, z + r * 0.5], r * 0.32, r * 0.14, -25, '#ffffff', 7.51, { opacity: 0.4 });
    }
    if (pose.crumbs) {
        for (const [ua, rr, s] of [[128, 0.47, 0.022], [105, 0.48, 0.016], [68, 0.47, 0.02], [48, 0.46, 0.014]]) {
            dot2d(sc, rim(ua * D2R, rr, 0.35), s, s * 0.8, ua, C.crumb, 9.5, { stroke: 0.9 });
        }
    }
    // little arms
    for (const [side, v] of [[-1, pose.armL], [1, pose.armR]]) {
        const sh = [side * 0.40, -0.08, 0.27], hand = add(sh, mul(norm(v), 0.12));
        const lv = hand[1] < -0.16 || hand[2] > 0.5 ? 10 : 6;
        capsule(sc, sh, hand, 0.026, 0.024, C.limb); layer(lv);
        ellipsoid(sc, hand, [0.045, 0.045, 0.042], C.limb); layer(lv + 0.01);
    }
    return sc;
}

function sceneLayer(sc, front) {
    const s = new Scene(sc.G);
    s.parts = sc.parts.filter(p => !!p.front === front);
    return s;
}
const opaque = (r) => { for (let i = 3; i < r.pixels.length; i += 4) if (r.pixels[i] > 8) return true; return false; };

// ═══ FX SPRITES (plain 2D SVG, on-screen size, on-screen ink width) ══════════════
const inkA = (w = FX_INK) => `stroke="${OUTLINE_COLOR}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const poly = (pts) => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z';
function fxSvg(W, H, body) { return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`; }
function woodGrad(id, a, b) { return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="0.45" stop-color="${a}"/><stop offset="0.45" stop-color="${b}"/><stop offset="1" stop-color="${b}"/></linearGradient>`; }

// A jagged wooden shard along x: length L, thickness T, centred in a W x H canvas
function shard(L, T, seed, opts = {}) {
    const r = rng(seed), W = Math.ceil(L + 8), H = Math.ceil(T * 2 + 8), cx = W / 2, cy = H / 2;
    const top = [], bot = [];
    const n = 6;
    for (let i = 0; i <= n; i++) {
        const x = -L / 2 + L * i / n;
        const taper = opts.plank ? 1 : Math.sin(Math.PI * Math.min(1, 0.15 + i / n * 0.85)) * 0.9 + 0.1;
        top.push([cx + x, cy - T / 2 * taper - (r() - 0.5) * T * 0.25]);
        bot.push([cx + x + (r() - 0.5) * 2, cy + T / 2 * taper + (r() - 0.5) * T * 0.25]);
    }
    // splintered ends: a couple of sharp spikes
    const endR = [cx + L / 2 + 3, cy + (r() - 0.5) * T * 0.6], endL = [cx - L / 2 - 2, cy + (r() - 0.5) * T * 0.5];
    const pts = [endL, ...top, endR, ...bot.reverse()];
    const face = opts.paint ? '#ffffff' : WOOD.light, side = opts.paint ? '#d6d6d6' : WOOD.mid;
    let body = `<defs>${woodGrad('w', face, side)}</defs><path d="${poly(pts)}" fill="url(#w)" ${inkA()}/>`;
    const gr = opts.paint ? '#bdbdbd' : WOOD.grain;
    for (let g = 0; g < (opts.plank ? 2 : 1); g++) {
        const y = cy + (g ? T * 0.18 : -T * 0.12);
        body += `<path d="M${(cx - L * 0.35).toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${(y + 1.5).toFixed(1)} ${(cx + L * 0.3).toFixed(1)} ${(y - 0.5).toFixed(1)}" fill="none" stroke="${gr}" stroke-width="1" opacity="0.8"/>`;
    }
    return fxSvg(W, H, body);
}
function chip(seed, s) {
    const r = rng(seed), W = Math.ceil(s * 2 + 6), c = W / 2, pts = [];
    const n = 5 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.5, rr = s * (0.6 + r() * 0.45); pts.push([c + Math.cos(a) * rr, c + Math.sin(a) * rr * 0.75]); }
    return fxSvg(W, W, `<defs>${woodGrad('w', WOOD.light, WOOD.dark)}</defs><path d="${poly(pts)}" fill="url(#w)" ${inkA()}/>`);
}
function puff(W, col, shade, lobes, seed, ink = true) {
    const r = rng(seed), c = W / 2;
    let a = '', b = '';
    for (let i = 0; i < lobes.length; i++) {
        const [dx, dy, rr] = lobes[i];
        a += `<circle cx="${(c + dx * W).toFixed(1)}" cy="${(c + dy * W).toFixed(1)}" r="${(rr * W).toFixed(1)}" fill="${col}" ${ink ? inkA() : ''}/>`;
        b += `<circle cx="${(c + dx * W).toFixed(1)}" cy="${(c + dy * W).toFixed(1)}" r="${(rr * W - (ink ? FX_INK * 0.5 : 0)).toFixed(1)}" fill="${col}"/>`;
        b += `<circle cx="${(c + dx * W + rr * W * 0.25).toFixed(1)}" cy="${(c + dy * W + rr * W * 0.3).toFixed(1)}" r="${(rr * W * 0.55).toFixed(1)}" fill="${shade}" opacity="0.55"/>`;
    }
    r();
    return fxSvg(W, W, a + b);   // outlines first, then fills: one merged cloud silhouette
}
const PUFF_LOBES = [[-0.18, 0.06, 0.2], [0.02, -0.08, 0.24], [0.2, 0.05, 0.19], [0.0, 0.14, 0.17]];
const FX = {
    fx_splinter_long_1: shard(46, 9, 3),
    fx_splinter_long_2: shard(38, 7, 4),
    fx_splinter_thin:   shard(30, 5, 5),
    fx_plank_1:         shard(40, 13, 6, { plank: true, paint: true }),
    fx_plank_2:         shard(30, 12, 7, { plank: true, paint: true }),
    fx_splinter_paint:  shard(34, 8, 8, { paint: true }),
    fx_chip_1:          chip(9, 6),
    fx_chip_2:          chip(10, 4.5),
    fx_sawdust:         puff(30, '#c99a64', '#8a5a33', PUFF_LOBES, 1),
    fx_dust:            puff(40, '#efe6d2', '#b8ab92', PUFF_LOBES, 2),
    fx_burp:            puff(52, '#eef7d8', '#a9cf7c', [[-0.2, 0.08, 0.19], [0.0, -0.1, 0.23], [0.21, 0.02, 0.2], [0.02, 0.15, 0.16]], 3),
    fx_ring:            fxSvg(96, 96, `<circle cx="48" cy="48" r="40" fill="none" stroke="#ffffff" stroke-width="7" opacity="0.95"/><circle cx="48" cy="48" r="40" fill="none" stroke="#fff6c8" stroke-width="2.5"/>`),
    fx_lines:           (() => {
        let s = '';
        const r = rng(12);
        for (let i = 0; i < 12; i++) {
            const a = i / 12 * TAU + (r() - 0.5) * 0.25, r0 = 38 + r() * 6, r1 = r0 + 14 + r() * 10;
            const p0 = [64 + Math.cos(a) * r0, 64 + Math.sin(a) * r0], p1 = [64 + Math.cos(a) * r1, 64 + Math.sin(a) * r1];
            s += `<path d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" stroke="${OUTLINE_COLOR}" stroke-width="${(4.2 + FX_INK).toFixed(1)}" stroke-linecap="round"/>`;
            s += `<path d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round"/>`;
        }
        return fxSvg(128, 128, s);
    })(),
    fx_seed:            fxSvg(14, 10, `<ellipse cx="7" cy="5" rx="4.6" ry="2.6" fill="${COLORS.seed}" ${inkA(0.9)}/>`),
    fx_crumb:           fxSvg(12, 12, `<path d="${poly([[2, 5], [6, 2], [10, 4], [9, 9], [4, 10]])}" fill="${COLORS.crumb}" ${inkA(1)}/>`),
    fx_racket:          (() => {
        // top-down tennis racket (player palette: red frame, cream strings, dark grip), head up
        const W = 30, H = 64, cx = 15, hy = 17;
        let s = `<path d="M${cx - 2.2} 36 L${cx - 2.6} 60 Q${cx} 62.5 ${cx + 2.6} 60 L${cx + 2.2} 36 Z" fill="#2a2a2e" ${inkA()}/>`;
        s += `<path d="M${cx - 3} 31 L${cx} 37 L${cx + 3} 31" fill="none" stroke="${OUTLINE_COLOR}" stroke-width="${FX_INK + 2.6}" stroke-linecap="round"/>`;
        s += `<path d="M${cx - 3} 31 L${cx} 37 L${cx + 3} 31" fill="none" stroke="#d8413a" stroke-width="2.6" stroke-linecap="round"/>`;
        s += `<ellipse cx="${cx}" cy="${hy}" rx="11.5" ry="15" fill="#f4f0cf" ${inkA()}/>`;
        let g = '';
        for (let x = -8; x <= 8; x += 3.2) g += `<line x1="${cx + x}" y1="${hy - 15}" x2="${cx + x}" y2="${hy + 15}" stroke="#cfc79a" stroke-width="0.8"/>`;
        for (let y = -12; y <= 12; y += 3.2) g += `<line x1="${cx - 12}" y1="${hy + y}" x2="${cx + 12}" y2="${hy + y}" stroke="#cfc79a" stroke-width="0.8"/>`;
        s += `<clipPath id="h"><ellipse cx="${cx}" cy="${hy}" rx="10.5" ry="14"/></clipPath><g clip-path="url(#h)">${g}</g>`;
        s += `<ellipse cx="${cx}" cy="${hy}" rx="11.5" ry="15" fill="none" stroke="${OUTLINE_COLOR}" stroke-width="${FX_INK + 3.4}"/>`;
        s += `<ellipse cx="${cx}" cy="${hy}" rx="11.5" ry="15" fill="none" stroke="#d8413a" stroke-width="3.4"/>`;
        s += `<path d="M${cx - 8} ${hy - 9} Q${cx - 10} ${hy} ${cx - 7} ${hy + 8}" fill="none" stroke="#f08a80" stroke-width="1.2"/>`;
        return fxSvg(W, H, s);
    })(),
    fx_ball:            fxSvg(18, 18, `<circle cx="9" cy="9" r="6.6" fill="#d9ea3a" ${inkA()}/><path d="M4.6 4.8 Q9 9 4.8 13.4 M13.4 4.6 Q9 9 13.2 13.4" fill="none" stroke="#ffffff" stroke-width="1.3"/><ellipse cx="7" cy="6.5" rx="2" ry="1.2" fill="#ffffff" opacity="0.5"/>`),
    fx_chomp_text:      fxSvg(150, 60,
        `<defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff07a"/><stop offset="0.55" stop-color="#ffc632"/><stop offset="0.56" stop-color="#f28a1c"/><stop offset="1" stop-color="#e8952e"/></linearGradient></defs>` +
        `<text x="75" y="44" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="38" fill="${OUTLINE_COLOR}" stroke="${OUTLINE_COLOR}" stroke-width="9" stroke-linejoin="round">CHOMP!</text>` +
        `<text x="75" y="41" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="38" fill="url(#t)" stroke="#fff7d6" stroke-width="1.2">CHOMP!</text>`),
    fx_flash:           fxSvg(16, 16, `<rect width="16" height="16" fill="#ffffff"/>`),
};

// ═══ OUTPUT ═════════════════════════════════════════════════════════════════════
function fitScale() {
    // same fit as render_sprites.js renderCharacter: walk frame 0 is bodyPx tall with the feet on footRow
    const ref = buildBurger(walkPose(0), BURGER.colors, BURGER.variants[0]);
    const big = { canvas: [BURGER.canvas[0] * 4, BURGER.canvas[1] * 4], footRow: BURGER.canvas[1] * 3 };
    let b = bbox(render(ref, big, 100, 0));
    let scale = 100 * BURGER.bodyPx / b.h;
    b = bbox(render(ref, big, scale, 0));
    scale *= BURGER.bodyPx / b.h;
    b = bbox(render(ref, big, scale, 0));
    return { scale, offY: -((b.y1 + 1) - big.footRow) };
}

const rel = (f) => '/' + path.relative(ROOT, f).split(path.sep).join('/');
const TRIM = '  sprite_trim_mode: SPRITE_TRIM_MODE_8\n';

function luaValue(v, ind = '') {
    if (v === null || v === undefined) return 'nil';
    if (typeof v === 'boolean') return v ? 'true' : 'false';
    if (typeof v === 'number') return (+v.toFixed(4)).toString();
    if (typeof v === 'string') return JSON.stringify(v);
    if (Array.isArray(v)) return '{ ' + v.map(x => luaValue(x, ind)).join(', ') + ' }';
    const n = ind + '    ';
    return '{\n' + Object.entries(v).map(([k, x]) => `${n}${/^[a-z_][a-z0-9_]*$/i.test(k) ? k : `[${JSON.stringify(k)}]`} = ${luaValue(x, n)},`).join('\n') + `\n${ind}}`;
}

function main() {
    const { scale, offY } = fitScale();
    const eatDir = path.join(ROOT, 'assets/sprites3d/burger_eat');
    const fxDir = path.join(ROOT, 'assets/sprites3d/chomp_fx');
    fs.mkdirSync(eatDir, { recursive: true });
    fs.mkdirSync(fxDir, { recursive: true });
    const warnings = [];

    // poses -> back/front PNGs
    const files = {};
    let throat = null;
    for (const [name, pose] of Object.entries(POSES)) {
        const sc = buildEat(pose, COLORS);
        files[name] = {};
        for (const front of [false, true]) {
            const r = render(sceneLayer(sc, front), EAT, scale, offY);
            if (front && !opaque(r)) continue;
            const b = bbox(r);
            if (b.x0 <= 0 || b.y0 <= 0 || b.x1 >= r.W - 1 || b.y1 >= r.H - 1) warnings.push(`${name}${front ? '_front' : ''} touches the canvas edge`);
            const f = path.join(eatDir, `eat_${name}${front ? '_front' : ''}.png`);
            fs.writeFileSync(f, r.png);
            files[name][front ? 'front' : 'back'] = f;
        }
        if (name === 'hold_a') {
            // maw centre in go-local px (origin = centre of the 160 px run frames)
            const q = sc.P([0, 0.04, 0.36]), px = EAT.canvas[0] / 2 + q.x * scale, py = EAT.footRow + offY - q.y * scale;
            throat = { x: +(px - EAT.canvas[0] / 2).toFixed(1), y: +(EAT_OFFSET_Y + EAT.canvas[1] / 2 - py).toFixed(1) };
        }
    }
    // a blank frame for the front-layer flipbooks
    const blank = path.join(eatDir, 'eat_blank.png');
    fs.writeFileSync(blank, new Resvg(fxSvg(4, 4, '')).render().asPng());

    // seamless check: settle_b must be walk frame 0 pixel for pixel (cropped to the 160 px canvas)
    {
        const a = render(buildBurger(walkPose(0), BURGER.colors, BURGER.variants[0]), BURGER, scale, offY);
        const e = render(sceneLayer(buildEat(POSES.settle_b, COLORS), false), EAT, scale, offY);
        const dx = (EAT.canvas[0] - BURGER.canvas[0]) / 2, dy = EAT.footRow - BURGER.footRow;
        let diff = 0;
        for (let y = 0; y < a.H; y++) for (let x = 0; x < a.W; x++) {
            const i = (y * a.W + x) * 4, j = ((y + dy) * e.W + x + dx) * 4;
            for (let c = 0; c < 4; c++) diff = Math.max(diff, Math.abs(a.pixels[i + c] - e.pixels[j + c]));
        }
        console.log(`settle_b vs walk_00: max channel diff ${diff}${diff > 2 ? '  <-- NOT SEAMLESS' : ' (seamless)'}`);
    }

    // FX PNGs
    const fxFiles = {};
    for (const [name, svg] of Object.entries(FX)) {
        const f = path.join(fxDir, `${name}.png`);
        fs.writeFileSync(f, new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng());
        fxFiles[name] = f;
    }

    // timeline per kind
    const kinds = { crate: 'c', player: 'p' };
    const timeline = { fps: 60, chomp_frame: CHOMP_FRAME, hitstop_frames: HITSTOP_FRAMES, offset_y: EAT_OFFSET_Y, throat, events: EVENTS, tracks: TRACKS, frames: {} };
    for (const [kind, k] of Object.entries(kinds)) {
        const fr = [];
        for (const [pose, n] of SEQ(k)) for (let i = 0; i < n; i++) fr.push(pose);
        timeline.frames[kind] = fr;
    }
    timeline.length = timeline.frames.crate.length;

    // burger_eat.atlas: every pose as its own animation (back + front) and the two 60 fps flipbooks
    let atlas = '';
    for (const [name, f] of Object.entries(files)) {
        for (const l of ['back', 'front']) if (f[l]) atlas += `images {\n  image: "${rel(f[l])}"\n${TRIM}}\n`;
    }
    for (const kind of Object.keys(kinds)) {
        for (const l of ['back', 'front']) {
            atlas += `animations {\n  id: "eat_${kind}${l === 'front' ? '_front' : ''}"\n`;
            const seq = timeline.frames[kind].slice();
            seq.splice(CHOMP_FRAME + 1, 0, ...Array(HITSTOP_FRAMES).fill(seq[CHOMP_FRAME]));   // hit-stop baked in for editor previews
            for (const pose of seq) atlas += `  images {\n    image: "${rel(files[pose][l] || blank)}"\n${files[pose][l] ? '  ' + TRIM : ''}  }\n`;
            atlas += `  playback: PLAYBACK_ONCE_FORWARD\n  fps: 60\n  flip_horizontal: 0\n  flip_vertical: 0\n}\n`;
        }
    }
    atlas += 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n';
    fs.writeFileSync(path.join(ROOT, 'main/burger_eat.atlas'), atlas);

    let fxAtlas = '';
    for (const [name, f] of Object.entries(fxFiles)) fxAtlas += `images {\n  image: "${rel(f)}"\n${name === 'fx_flash' ? '' : TRIM}}\n`;
    fxAtlas += 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n';
    fs.writeFileSync(path.join(ROOT, 'main/chomp_fx.atlas'), fxAtlas);

    // Lua timeline: pose names -> animation ids (front = false when the layer is empty)
    const lua = { fps: 60, length: timeline.length, chomp_frame: CHOMP_FRAME, hitstop_frames: HITSTOP_FRAMES, offset_y: EAT_OFFSET_Y, throat, tracks: TRACKS, events: {}, frames: {} };
    for (const [f, e] of EVENTS) lua.events[e] = f;
    for (const kind of Object.keys(kinds)) {
        lua.frames[kind] = timeline.frames[kind].map(p => ({ back: `eat_${p}`, front: files[p].front ? `eat_${p}_front` : false }));
    }
    let src = '-- burger_eat_timeline.lua  (GENERATED by tools/render_chomp.js, do not edit by hand)\n';
    src += '-- 60 fps timeline of the burger eat animation: pose per frame, code motion tracks, events.\n';
    src += '-- tracks: { frame, value, easing into this key }; events: name -> frame.\n';
    src += 'return ' + luaValue(lua) + '\n';
    fs.writeFileSync(path.join(ROOT, 'main/burger_eat_timeline.lua'), src);
    fs.writeFileSync(path.join(__dirname, 'burger_eat_timeline.json'), JSON.stringify(Object.assign({}, timeline, {
        files: Object.fromEntries(Object.entries(files).map(([k, v]) => [k, { back: rel(v.back), front: v.front ? rel(v.front) : null }])),
        fx: Object.fromEntries(Object.entries(fxFiles).map(([k, v]) => [k, rel(v)])),
        eat_canvas: EAT.canvas, eat_foot_row: EAT.footRow,
    }), null, 1));

    // contact sheet: every pose (back + front composited) with the throat marked
    const names = Object.keys(POSES), cols = 7, [W, H] = EAT.canvas, LABEL = 16;
    let body = `<defs><pattern id="ck" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#d9dee6"/><rect width="8" height="8" fill="#c6ccd6"/><rect x="8" y="8" width="8" height="8" fill="#c6ccd6"/></pattern></defs>`;
    const rows = Math.ceil(names.length / cols);
    body += `<rect width="${cols * W}" height="${rows * (H + LABEL)}" fill="url(#ck)"/>`;
    names.forEach((n, i) => {
        const x = (i % cols) * W, y = Math.floor(i / cols) * (H + LABEL);
        body += `<rect x="${x}" y="${y}" width="${W}" height="${LABEL}" fill="#30364a"/><text x="${x + 5}" y="${y + 12}" font-family="Arial" font-size="11" fill="#fff">${n}</text>`;
        for (const l of ['back', 'front']) if (files[n][l]) body += `<image x="${x}" y="${y + LABEL}" width="${W}" height="${H}" href="data:image/png;base64,${fs.readFileSync(files[n][l]).toString('base64')}"/>`;
        body += `<line x1="${x}" y1="${y + LABEL + EAT.footRow}" x2="${x + W}" y2="${y + LABEL + EAT.footRow}" stroke="#e04060" opacity="0.6"/>`;
        const tx = x + W / 2 + throat.x, ty = y + LABEL + EAT.canvas[1] / 2 + EAT_OFFSET_Y - throat.y;
        body += `<circle cx="${tx}" cy="${ty}" r="3" fill="none" stroke="#00b0ff" stroke-width="1.2"/>`;
    });
    // FX strip
    const fxY = rows * (H + LABEL);
    let fx = '', fxX = 4;
    for (const f of Object.values(fxFiles)) {
        const [w, h] = [fs.readFileSync(f).readUInt32BE(16), fs.readFileSync(f).readUInt32BE(20)];
        const s = Math.min(2, 120 / Math.max(w, h));
        fx += `<image x="${fxX}" y="${fxY + 10}" width="${w * s}" height="${h * s}" href="data:image/png;base64,${fs.readFileSync(f).toString('base64')}"/>`;
        fxX += w * s + 10;
    }
    const SW = Math.max(cols * W, fxX), SH = fxY + 150;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}"><rect width="${SW}" height="${SH}" fill="#8f9bb0"/>${body}${fx}</svg>`;
    fs.writeFileSync(path.join(__dirname, 'preview_chomp_sheet.png'), new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng());

    console.log(`eat: ${names.length} poses -> ${path.relative(ROOT, eatDir)}, ${Object.keys(FX).length} fx -> ${path.relative(ROOT, fxDir)}`);
    console.log(`timeline ${timeline.length} frames (+${HITSTOP_FRAMES} hit-stop), throat ${JSON.stringify(throat)}, offset_y ${EAT_OFFSET_Y}`);
    for (const w of warnings) console.log('  WARN ' + w);
}

main();
