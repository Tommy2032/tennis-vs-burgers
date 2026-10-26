#!/usr/bin/env node
// tools/render_fries_window.js
// Dev-only: the Level 1 fries that lean out of the open road-side window of a parked car (chase hazard,
// main/level1/l1_fries_hazard.script). Same character as the fries of the boat (render_boat.js: red carton, golden sticks
// with browned tips, skin hands, ink #1c1f2e), drawn for the top-down road: the carton leans out of the side window over
// the asphalt, the crown of sticks and the carton rim are seen from above, the face looks down the road at the hero.
// Toon bands and light as render_sprites.js (highlight / base / cool shadow, light from the top-left of the SCREEN for both
// sides: the two sides are drawn, not mirrored).
//
// Layers in the game (z up), every one its own sprite:
//   car  ->  l1_window_open_<car> (the opened window: dark cabin, lowered glass)  ->  l1_fries_win_shadow (on the asphalt)
//   ->  body frame (cut along the roof edge)  ->  l1_fries_pupil x2 (idle frames: follow the hero)
//   ->  l1_window_frame_<car> (the car's own pixels around the opening: roof edge, pillars, door frame)
//   ->  arms: l1_fries_arm_upper_<side>, l1_fries_arm_elbow, forearm tiles l1_fries_arm_tile_<side>, l1_fries_arm_wrist_<side>,\n//       hands l1_fries_hand_<relaxed|spread|grip|miss>_<side>; soft shadows l1_fries_arm_shadow / l1_fries_hand_shadow
//
// Body frames (suffix _l: leans to the left = car on the RIGHT shoulder; _r: the other way), 1-based numbers:
//   l1_fries_win_idle_01..08        leaning out, swaying (the script loops them; pupils are separate sprites)
//   l1_fries_win_blink_01..08       the same poses with the eyes shut (the script swaps them in for a blink)
//   l1_fries_win_tele_01..06        telegraph: pulls back, arms wound back with claws, sticks stand on end, red glow
//   l1_fries_win_grab_01..04        lunges (the arms are the separate stretching parts, from the shoulder anchors)
//   l1_fries_win_retract_01..08     from the lunge back to the idle pose while the arms come back
//   l1_fries_win_angry_01..04       missed: shakes a fist
//   l1_fries_win_caught_01          caught the hero: smug grin
// Also: the arm parts listed above,
// l1_fries_hand_closed_<side>, l1_fries_pupil, l1_fries_win_shadow, l1_window_open_<car>, l1_window_frame_<car>.
//
// Every frame is drawn at SS x and box-filtered down (clean ink, no stair-steps, no blur). The window overlays are made
// from each car's own sprite (assets/<car>.png) at OV x its art resolution, so the frame matches the car pixel for pixel.
//
// Writes assets/level1/fries_window/*.png, main/level1/l1_fries_hazard.atlas, main/level1/l1_fries_art.lua (GENERATED:
// pivots, eye and shoulder anchors, window geometry per car) and the contact sheets tools/preview_fries_window*.png.
//     node tools/render_fries_window.js      (from the project root; `cd tools && npm install` once)
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'level1', 'fries_window');
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.png')) fs.unlinkSync(path.join(OUT, f));   // no stale frames

// ═══ PARAMETERS ═══════════════════════════════════════════════════════════════════════════════════════════════════
const SS = 4;                         // supersampling of every frame
const OV = 2;                         // window overlays: px per car art px (the script scales them by car_scale / OV)
const INK = '#1c1f2e';                // render_sprites.js OUTLINE_COLOR
const LW = 2.2;                       // ink line width, output px
const LIGHT = norm([-0.6, -0.8]);     // screen direction TO the light (x right, y down): top-left
const HI_MIX = 0.38, SHADOW_MIX = 0.36, SHADOW_TINT = [46, 34, 86];   // render_sprites.js toon bands
const C = {
    red: '#d8302a', redIn: '#7c1712', band: '#ffcf3a',
    fry: '#eeb23a', fryLight: '#ffdc72', fryTip: '#b86f1c', fryEnd: '#ffe9a6',
    skin: '#f1c39d', mouth: '#4a0f12', tongue: '#d4545a', glow: '#ff4a2e',
};
const PHI = 34;                     // deg: idle lean of the body axis from the screen vertical toward the road
const FPS = { idle: 8, tele: 12, grab: 14, retract: 16, angry: 10 };

// ═══ small maths / colours ═══════════════════════════════════════════════════════════════════════════════════════
function norm(v) { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; }
const D2R = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const f2 = v => (Math.round(v * 100) / 100).toString();
const r1 = v => Math.round(v * 10) / 10;
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixRgb = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
const hi = h => rgb(mixRgb(hexRgb(h), [255, 255, 255], HI_MIX));
const sh = h => rgb(mixRgb(hexRgb(h), SHADOW_TINT, SHADOW_MIX));
const mix = (h, h2, t) => rgb(mixRgb(hexRgb(h), hexRgb(h2), t));
const rot2 = (v, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
let gid = 0;
const uid = p => `${p}${gid++}`;

// three toon bands as a radial gradient (userSpaceOnUse, in the coordinates of the element that uses it)
function toon(id, hex, cx, cy, r, lightLocal, o = {}) {
    const k = o.k != null ? o.k : 0.55;
    const fx = cx + lightLocal[0] * r * k, fy = cy + lightLocal[1] * r * k;
    const s1 = o.s1 || 0.30, s2 = o.s2 || 0.72;
    const b = o.base || hex;
    return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f2(fx)}" cy="${f2(fy)}" r="${f2(r * (o.rk || 1.25))}">` +
        `<stop offset="0" stop-color="${hi(hex)}"/><stop offset="${s1}" stop-color="${hi(hex)}"/>` +
        `<stop offset="${s1}" stop-color="${b}"/><stop offset="${s2}" stop-color="${b}"/>` +
        `<stop offset="${s2}" stop-color="${sh(hex)}"/><stop offset="1" stop-color="${sh(hex)}"/></radialGradient>`;
}
let INK_K = 1;                         // ink widths are divided by the scale of the group they are drawn in
const inkA = (w = LW) => `stroke="${INK}" stroke-width="${f2(w * INK_K)}" stroke-linejoin="round" stroke-linecap="round"`;

// ═══ PNG io + supersampling ══════════════════════════════════════════════════════════════════════════════════════
function pngDecode(buf) {
    let p = 8, w, h, ct, idat = [];
    while (p < buf.length) {
        const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), d = buf.slice(p + 8, p + 8 + len);
        if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12]) throw new Error('png: 8 bit, no interlace only'); }
        if (type === 'IDAT') idat.push(d);
        p += 12 + len;
    }
    const bpp = { 6: 4, 2: 3, 4: 2, 0: 1 }[ct];
    const raw = zlib.inflateSync(Buffer.concat(idat)), st = w * bpp;
    const out = Buffer.alloc(w * h * 4), prev = Buffer.alloc(st), cur = Buffer.alloc(st);
    for (let y = 0; y < h; y++) {
        const f = raw[y * (st + 1)];
        raw.copy(cur, 0, y * (st + 1) + 1, y * (st + 1) + 1 + st);
        for (let i = 0; i < st; i++) {
            const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
            let v = cur[i];
            if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
            else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
            cur[i] = v & 255;
        }
        cur.copy(prev);
        for (let x = 0; x < w; x++) {
            const o = (y * w + x) * 4, s = x * bpp;
            if (bpp >= 3) { out[o] = cur[s]; out[o + 1] = cur[s + 1]; out[o + 2] = cur[s + 2]; out[o + 3] = bpp === 4 ? cur[s + 3] : 255; }
            else { out[o] = out[o + 1] = out[o + 2] = cur[s]; out[o + 3] = bpp === 2 ? cur[s + 1] : 255; }
        }
    }
    return { w, h, data: out };
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
}
function pngEncode(im) {
    if (im.w !== Math.round(im.w) || im.h !== Math.round(im.h)) throw new Error(`png: integer size only (${im.w}x${im.h})`);
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(im.w, 0); ihdr.writeUInt32BE(im.h, 4); ihdr[8] = 8; ihdr[9] = 6;
    const raw = Buffer.alloc((im.w * 4 + 1) * im.h);
    for (let y = 0; y < im.h; y++) im.data.copy(raw, y * (im.w * 4 + 1) + 1, y * im.w * 4, (y + 1) * im.w * 4);
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr),
        chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
// render an SVG of w x h output px at SS x, then average every SS x SS block (premultiplied alpha)
function raster(svg, w, h, ss = SS) {
    const big = pngDecode(new Resvg(svg, { fitTo: { mode: 'width', value: w * ss } }).render().asPng());
    const out = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let r = 0, g = 0, b = 0, a = 0;
        for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) {
            const o = ((y * ss + j) * big.w + x * ss + i) * 4, al = big.data[o + 3];
            r += big.data[o] * al; g += big.data[o + 1] * al; b += big.data[o + 2] * al; a += al;
        }
        const o = (y * w + x) * 4;
        if (a > 0) { out[o] = Math.round(r / a); out[o + 1] = Math.round(g / a); out[o + 2] = Math.round(b / a); }
        out[o + 3] = Math.round(a / (ss * ss));
    }
    return { w, h, data: out };
}
function crop(im, x0, y0, w, h) {
    const out = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const sx = x + x0, sy = y + y0;
        if (sx < 0 || sy < 0 || sx >= im.w || sy >= im.h) continue;
        im.data.copy(out, (y * w + x) * 4, (sy * im.w + sx) * 4, (sy * im.w + sx) * 4 + 4);
    }
    return { w, h, data: out };
}
function bbox(im, thr = 2) {
    let x0 = im.w, y0 = im.h, x1 = -1, y1 = -1;
    for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (im.data[(y * im.w + x) * 4 + 3] > thr) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { x0, y0, x1, y1 };
}
const svgDoc = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

// ═══ THE BODY ════════════════════════════════════════════════════════════════════════════════════════════════════
// Local frame of the carton (output px, SVG y down): the origin is the waist point, the body axis is -y. The carton is the
// boat fries' carton (rim 58 wide, base 66 wide), its rim seen from above as an ellipse with the sticks rising out of it.
// A pose:
//   s      -1 leans left (car on the right shoulder), 1 leans right
//   phi    lean of the body axis from the screen vertical toward the road (deg)
//   out    px the carton is pushed out of the window along its axis
//   sx, sy squash / stretch of the carton (from the waist)
//   spread, grow, jit[]   sticks: fan factor, extra length, per-stick wobble (deg)
//   eyes   'open' (whites only: pupils are sprites) | 'shut' | 'narrow' | 'wide' ; look = baked pupil direction (screen)
//   brow   0 (mean) .. 1 (furious);  mouth 'smirk' | 'teeth' | 'open' | 'grumble' | 'grin'
//   arms   'rest' | 'wind' (k 0..1) | 'none' (arms are parts) | 'fist' (shake phase)
//   glow   0..1 red danger glow behind the body
const CW = 250, CH = 250;                         // working canvas (cropped afterwards)
const PIV = { l: [176, 140], r: [74, 140] };      // pivot (waist point on the roof edge) on the working canvas
const BODY_S = 1.2;                               // the whole body (with its baked arms) around the pivot
const CARTON = { rimY: -34, rimW: 27, rimRy: 7, baseY: 14, baseW: 23 };
const OUT0 = 19;                                  // px the carton is pushed out of the window in the idle pose

const STICKS = [   // base x on the rim, angle (deg, from the axis), length, back row?
    [-16, -15, 25, 1], [-5, -6, 31, 1], [7, 6, 33, 1], [18, 16, 25, 1],
    [-21, -23, 19, 0], [-11, -11, 26, 0], [1, -1, 23, 0], [12, 10, 27, 0], [22, 21, 18, 0],
];

function stick(x, y, ang, len, lightL, o) {
    const w = 8.2, id = uid('st');
    const lg = rot2(lightL, -ang);           // light in the stick's own frame
    const litLeft = lg[0] < 0;
    const sideX = litLeft ? w / 2 - 2.6 : -w / 2 + 0.4;   // shaded side strip
    const hiX = litLeft ? -w / 2 + 1.1 : w / 2 - 3.3;
    const tip = 7 + (o.tipK || 0);
    return `<g transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(ang)})">
      <rect x="${-w / 2}" y="${-len}" width="${w}" height="${len + 6}" rx="2" fill="${C.fry}" ${inkA(1.7)}/>
      <rect x="${f2(sideX)}" y="${-len + 3}" width="2.2" height="${len + 2}" fill="${sh(C.fry)}" opacity=".75"/>
      <rect x="${f2(hiX)}" y="${-len + 3.2}" width="2.2" height="${len - 1}" rx="1" fill="${C.fryLight}"/>
      <path d="M${-w / 2 + 0.85} ${-len + tip} Q0 ${-len + tip + 2.2} ${w / 2 - 0.85} ${-len + tip} L${w / 2 - 0.85} ${-len + 2} Q${w / 2 - 0.85} ${-len + 0.85} ${w / 2 - 2} ${-len + 0.85} L${-w / 2 + 2} ${-len + 0.85} Q${-w / 2 + 0.85} ${-len + 0.85} ${-w / 2 + 0.85} ${-len + 2} Z" fill="${C.fryTip}"/>
      <rect x="${-w / 2 + 1.6}" y="${-len + 1.6}" width="${w - 3.2}" height="2.6" rx="1.2" fill="${mix(C.fryTip, C.fryEnd, 0.55)}"/>
      <rect x="${-w / 2}" y="${-len}" width="${w}" height="${len + 6}" rx="2" fill="none" ${inkA(1.7)}/>
    </g>`;
}

// screen -> local light, for a group rotated by `rot` (deg)
const lightIn = rot => rot2(LIGHT, -rot);

function face(o, lightL) {
    // feature group (local coords of the carton), counter-rotated a bit toward upright so the face reads at a glance
    const fx = (o.s || -1) * 6, fy = -12;   // a little toward the road side: the car side of the carton is cut
    const ang = o.anger != null ? o.anger : 0.6;
    const ex = 10.5, ey = -1, erx = 6.6, ery = 7.6;
    let eyes = '';
    const eyeDefs = [];
    for (const k of [-1, 1]) {
        const cx = k * ex, cy = ey;
        if (o.eyes === 'shut') {
            eyes += `<path d="M${cx - 6} ${cy + 0.5} Q${cx} ${cy + 4.2} ${cx + 6} ${cy + 0.5}" fill="none" ${inkA(2.3)}/>`;
            continue;
        }
        const ry = o.eyes === 'narrow' ? ery * 0.62 : o.eyes === 'wide' ? ery * 1.12 : ery;
        const rx = o.eyes === 'wide' ? erx * 1.1 : erx;
        const cyy = o.eyes === 'narrow' ? cy + 1.2 : cy;
        const cid = uid('eye');
        eyeDefs.push(`<clipPath id="${cid}"><ellipse cx="${f2(cx)}" cy="${f2(cyy)}" rx="${f2(rx)}" ry="${f2(ry)}"/></clipPath>`);
        // white with a soft cool shade at the bottom
        eyes += `<ellipse cx="${f2(cx)}" cy="${f2(cyy)}" rx="${f2(rx)}" ry="${f2(ry)}" fill="#fff"/>`;
        eyes += `<g clip-path="url(#${cid})"><ellipse cx="${f2(cx + 1)}" cy="${f2(cyy + ry * 0.9)}" rx="${f2(rx * 1.2)}" ry="${f2(ry * 0.55)}" fill="#d6dbea"/>`;
        if (o.look) {   // baked pupil (tele / grab / angry / caught)
            const pr = o.eyes === 'narrow' ? 2.9 : 3.3;
            const px = cx + o.look[0] * 2.4, py = cyy + o.look[1] * 2.0;
            eyes += `<circle cx="${f2(px)}" cy="${f2(py)}" r="${pr}" fill="${o.pupil || INK}"/>` +
                `<circle cx="${f2(px - 1.1)}" cy="${f2(py - 1.2)}" r="1.1" fill="#fff"/>`;
        }
        // upper lid: a red wedge from the brow down toward the nose (the mean squint), ink on its edge
        const lidIn = (o.eyes === 'wide' ? -ry * 0.9 : -ry * 0.25) + ang * 1.8;   // inner end of the lid line
        const lidOut = (o.eyes === 'wide' ? -ry * 1.1 : -ry * 0.75) + ang * 0.4;
        const xi = cx - k * rx * 1.05, xo = cx + k * rx * 1.05;    // k = -1: left eye, inner side is +x
        eyes += `<path d="M${f2(xo)} ${f2(cyy - ry - 3)} L${f2(xo)} ${f2(cyy + lidOut)} L${f2(xi)} ${f2(cyy + lidIn)} L${f2(xi)} ${f2(cyy - ry - 3)} Z" fill="${C.red}"/>`;
        eyes += `</g>`;
        eyes += `<ellipse cx="${f2(cx)}" cy="${f2(cyy)}" rx="${f2(rx)}" ry="${f2(ry)}" fill="none" ${inkA(1.6)}/>`;
        eyes += `<path d="M${f2(xo + k * 0.5)} ${f2(cyy + lidOut)} L${f2(xi)} ${f2(cyy + lidIn)}" fill="none" ${inkA(1.9)}/>`;
    }
    // brows: thick ink wedges, inner ends low (angry), set over the lids
    let brows = '';
    for (const k of [-1, 1]) {
        const xo = k * (ex + 7.5), xi = k * 3.2;
        const yo = ey - 11.5 - ang * 0.8, yi = ey - 5.2 + ang * 1.6;
        brows += `<path d="M${f2(xo)} ${f2(yo)} Q${f2(k * (ex + 1))} ${f2(yo - 1.6)} ${f2(xi)} ${f2(yi)} L${f2(xi + k * 0.6)} ${f2(yi - 3.4)} Q${f2(k * (ex + 1))} ${f2(yo - 4.8)} ${f2(xo - k * 0.4)} ${f2(yo - 2.6)} Z" fill="${INK}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>`;
    }
    // mouth (below the eyes)
    const my = 11.5;
    let mouth = '';
    switch (o.mouth) {
        case 'teeth':   // clenched grin with a row of teeth
            mouth = `<path d="M-11 ${my - 2} Q0 ${my + 5} 12 ${my - 3.5} Q11 ${my + 4.5} 0 ${my + 6} Q-9 ${my + 5} -11 ${my - 2} Z" fill="${C.mouth}" ${inkA(1.7)}/>
              <path d="M-9 ${my - 0.6} L-6.5 ${my + 2.6} L-4 ${my + 0.6} L-1.5 ${my + 3} L1 ${my + 0.8} L3.5 ${my + 2.8} L6 ${my + 0.2} L8.5 ${my + 2.2} L10.5 ${my - 1.8} Q0 ${my + 2.4} -9 ${my - 0.6} Z" fill="#fff"/>`;
            break;
        case 'open':    // wide open, fangs
            mouth = `<path d="M-11 ${my - 3} Q0 ${my - 1} 11 ${my - 3.5} Q10 ${my + 9} 0 ${my + 10} Q-10 ${my + 9} -11 ${my - 3} Z" fill="${C.mouth}" ${inkA(1.7)}/>
              <ellipse cx="1" cy="${my + 6.5}" rx="5.2" ry="2.6" fill="${C.tongue}"/>
              <path d="M-8.5 ${my - 2.3} L-6.5 ${my + 2} L-4.5 ${my - 2} Z M4 ${my - 2.4} L6 ${my + 1.8} L8 ${my - 2.6} Z" fill="#fff"/>`;
            break;
        case 'grumble': // wavy frown
            mouth = `<path d="M-9 ${my + 3} Q-6 ${my - 1} -3 ${my + 2} Q0 ${my - 1} 3 ${my + 2} Q6 ${my - 1} 9 ${my + 2.5}" fill="none" ${inkA(2.1)}/>`;
            break;
        case 'grin':    // smug, wide
            mouth = `<path d="M-12 ${my - 3} Q0 ${my + 9} 13 ${my - 4.5} Q2 ${my + 1} -12 ${my - 3} Z" fill="${C.mouth}" ${inkA(1.7)}/>
              <path d="M-9 ${my - 1.4} Q0 ${my + 2.6} 10.5 ${my - 2.8}" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/>`;
            break;
        default:        // 'smirk': one corner up, a fang showing
            mouth = `<path d="M-9 ${my + 0.5} Q-1 ${my + 5.5} 9.5 ${my - 3.5} Q8 ${my + 3.8} 0 ${my + 5.2} Q-7 ${my + 4.6} -9 ${my + 0.5} Z" fill="${C.mouth}" ${inkA(1.6)}/>
              <path d="M4.5 ${my + 0.4} L6.2 ${my + 3.4} L7.6 ${my - 0.8} Z" fill="#fff"/>
              <path d="M10.4 ${my - 5} Q11.4 ${my - 3.6} 10.6 ${my - 2.2}" fill="none" ${inkA(1.3)}/>`;
    }
    const tilt = o.faceTilt || 0;
    return { defs: eyeDefs.join(''), body: `<g transform="translate(${fx} ${fy}) rotate(${f2(tilt)})">${eyes}${brows}${mouth}</g>`,
        eyes: [[fx + rot2([-ex, ey], tilt)[0], fy + rot2([-ex, ey], tilt)[1]], [fx + rot2([ex, ey], tilt)[0], fy + rot2([ex, ey], tilt)[1]]] };
}

// local -> canvas
function toCanvas(p, P, pose) {
    const q = [p[0] * pose.sx, p[1] * pose.sy];
    const r = rot2(q, pose.rot);
    return [P[0] + r[0], P[1] + r[1]];
}

// ═══ ARM ANATOMY ═════════════════════════════════════════════════════════════════════════════════════════════════════
// Shared by the arms baked into the body frames (screen coords, inside the BODY_S group) and by the sprites of the
// stretching arm (tiles, upper arm, wrist taper, elbow, hands). Skin like the baked hands of the boat fries and the body
// frames: it is the only warm "flesh" tone next to the red carton and the golden sticks, so the arms read as the
// character's own limbs; white gloves would clash with the hero's bare racket hand and with the baked idle pose.
const ARM = { W: 16, ELBOW: 19.5, WRIST: 11.5, SHOULDER: 17.5, TL: 24, UL: 26, WL: 20 };   // output px, ink included
const gauss = (t, c, s) => Math.exp(-(((t - c) / s) ** 2));

// a tube along the centre line P ([x, y] list) with total widths Wt (ink included): ink, skin, light band, shade band and
// a thin highlight. light = unit direction TO the light, in the same coordinates. o.inside = svg drawn inside the clip
function tube(P, Wt, light, o = {}) {
    const n = P.length, id = uid('tb');
    const nor = P.map((p, i) => {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], t = norm([b[0] - a[0], b[1] - a[1]]);
        return [-t[1], t[0]];
    });
    const mean = nor.reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
    const lit = (mean[0] * light[0] + mean[1] * light[1]) >= 0 ? 1 : -1;
    const side = (f, sg) => P.map((p, i) => { const h = (Wt[i] - 2 * LW * INK_K) / 2 * f * sg; return [p[0] + nor[i][0] * h, p[1] + nor[i][1] * h]; });
    const pt = p => `${f2(p[0])} ${f2(p[1])}`;
    const poly = (A, B) => `M${A.map(pt).join(' L')} L${B.slice().reverse().map(pt).join(' L')} Z`;
    const outline = poly(side(1, 1), side(1, -1));
    return `<clipPath id="${id}"><path d="${outline}"/></clipPath>
      <path d="${outline}" fill="${INK}" stroke="${INK}" stroke-width="${f2(LW * 2 * INK_K)}" stroke-linejoin="round"/>
      <path d="${outline}" fill="${C.skin}"/>
      <g clip-path="url(#${id})">
        <path d="${poly(side(0.36, -lit), side(1.1, -lit))}" fill="${sh(C.skin)}" opacity=".9"/>
        <path d="${poly(side(0.30, lit), side(0.70, lit))}" fill="${hi(C.skin)}"/>
        <path d="${poly(side(0.40, lit), side(0.52, lit))}" fill="#fff" opacity=".55"/>
        ${o.inside || ''}
      </g>`;
}

// the arm baked into a body frame: shoulder S -> (control point E) -> wrist H; tapers toward the wrist, bulges at the elbow
function arm3(S, E, H) {
    const q = 1 / BODY_S, P = [], Wt = [];
    for (let i = 0; i <= 14; i++) {
        const t = i / 14, u = 1 - t;
        P.push([u * u * S[0] + 2 * u * t * E[0] + t * t * H[0], u * u * S[1] + 2 * u * t * E[1] + t * t * H[1]]);
        Wt.push((lerp(ARM.SHOULDER, ARM.WRIST, Math.min(1, t * 1.15)) + (ARM.ELBOW - ARM.W) * gauss(t, 0.5, 0.13)) * q);
    }
    return tube(P, Wt, LIGHT);
}

// finger sets: a = angle of each finger from the hand axis (deg, + toward +x), l = length, c = curl of the tip joint
// (bends toward the axis), th = thumb [angle, length, curl]. Order: -x side ... +x side (the thumb is on +x).
const FING = {
    relaxed: { a: [-17, -6, 5, 16], l: [9.5, 12, 11.5, 9], c: [16, 18, 18, 20], th: [50, 9.5, 10] },
    spread:  { a: [-36, -13, 10, 33], l: [9.5, 12.5, 13, 10.5], c: [4, 3, 3, 5], th: [74, 10.5, 2] },
    miss:    { a: [-10, -3.5, 3, 9.5], l: [10, 12, 12, 9.5], c: [30, 34, 34, 36], th: [28, 9, 34] },
    claw:    { a: [-48, -17, 14, 45], l: [10, 13, 13, 10.5], c: [36, 42, 42, 36], th: [78, 9.5, 36] },
    rest:    { a: [-12, -4, 4, 12], l: [9, 11, 10.5, 8.5], c: [34, 38, 38, 40], th: [42, 8.5, 24] },
};
const PALM = { rx: 10.2, ry: 9.6 };

// a hand in its own frame: origin = palm centre, fingers toward -y, thumb on +x. q = size factor (1 for sprites, 1/BODY_S
// inside the body group), lightL = direction TO the light in that frame. kinds: relaxed | spread | miss | claw | rest | grip | fist
function handG(kind, q, lightL, o = {}) {
    const id = uid('hd'), wig = o.wig || 0;
    const fw = 5.1 * q, ik = LW * 2 * INK_K;
    const pt = p => `${f2(p[0])} ${f2(p[1])}`;
    const ln = (pts, w, col, extra = '') => `<path d="M${pts.map(pt).join(' L')}" fill="none" stroke="${col}" stroke-width="${f2(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
    const vec = a => [Math.sin(a * D2R), -Math.cos(a * D2R)];
    const shift = (k, w) => `transform="translate(${f2(lightL[0] * w * k)} ${f2(lightL[1] * w * k)})"`;
    // a finger / thumb: root, angle, length, curl (tip joint bends by `curl` toward the axis, sg = -1 on the -x side)
    const digit = (root, a, len, curl, w, sg) => {
        const m = [root[0] + vec(a)[0] * len * 0.52 * q, root[1] + vec(a)[1] * len * 0.52 * q];
        const a2 = a - sg * curl, v2 = vec(a2);
        const tip = [m[0] + v2[0] * len * 0.48 * q, m[1] + v2[1] * len * 0.48 * q];
        const P = [root, m, tip];
        return ln(P, w + ik, INK) + ln(P, w, C.skin) + ln(P, w * 0.40, sh(C.skin), shift(-0.30, w) + ' opacity=".6"') +
            ln(P, w * 0.30, hi(C.skin), shift(0.20, w)) +
            (o.joints !== false ? `<path d="M${f2(m[0] - v2[0] * 0)} ${f2(m[1])} l${f2(-v2[1] * w * 0.28)} ${f2(v2[0] * w * 0.28)}" stroke="${INK}" stroke-width="${f2(0.9 * INK_K)}" opacity=".45" stroke-linecap="round"/>` : '');
    };
    const palm = (cx, cy, rx, ry) => `<defs>${toon(id, C.skin, cx, cy, Math.max(rx, ry), lightL)}</defs>
      <ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(rx)}" ry="${f2(ry)}" fill="url(#${id})" ${inkA(2.2)}/>`;
    if (kind === 'grip' || kind === 'fist') {
        // a fist seen from the back: four folded fingers in a row, the thumb across them
        let s = '';
        for (const x of [-7, -2.4, 2.4, 7]) s += ln([[x * q, -3.5 * q], [x * q, -8.4 * q]], 5.4 * q + ik, INK) + ln([[x * q, -3.5 * q], [x * q, -8.4 * q]], 5.4 * q, C.skin);
        s += palm(0, 1.5 * q, 10.6 * q, 10 * q);
        for (const x of [-7, -2.4, 2.4, 7]) {
            s += ln([[x * q, -3.5 * q], [x * q, -8.4 * q]], 5.4 * q * 0.3, hi(C.skin), shift(0.2, 5.4 * q));
            s += `<path d="M${f2((x - 2.2) * q)} ${f2(-8.8 * q)} q${f2(2.2 * q)} ${f2(-1.2 * q)} ${f2(4.4 * q)} 0" fill="none" stroke="${INK}" stroke-width="${f2(0.9 * INK_K)}" opacity=".5"/>`;
        }
        const T = [[9.6 * q, 2 * q], [8.2 * q, -5.4 * q], [1.4 * q, -7.6 * q]];
        s += ln(T, 5.8 * q + ik, INK) + ln(T, 5.8 * q, C.skin) + ln(T, 5.8 * q * 0.3, hi(C.skin), shift(0.2, 5.8 * q));
        return `<g>${s}</g>`;
    }
    const F = FING[kind] || FING.relaxed;
    let s = '';
    // thumb first (its root is under the palm)
    s += digit([8.2 * q, 0.5 * q], F.th[0], F.th[1] * 1.0, F.th[2] + 8 * Math.sin(wig * 6.283 + 2) * (kind === 'rest' ? 1 : 0), fw * 1.15, 1);
    const xs = [-6.4, -2.2, 2.1, 6.2];
    for (let i = 0; i < 4; i++) {
        const wob = kind === 'rest' || kind === 'relaxed' ? 9 * Math.sin(wig * 6.283 + i * 0.95) : 0;
        const root = [xs[i] * q, (-5.4 + Math.abs(xs[i]) * 0.16) * q];
        s += digit(root, F.a[i], F.l[i], F.c[i] + wob, fw, i < 2 ? -1 : 1);
    }
    s += palm(0, 0, PALM.rx * q, PALM.ry * q);
    // knuckles on the back of the hand
    if (kind !== 'claw') for (const x of xs) s += `<circle cx="${f2(x * q + lightL[0] * 0.5)}" cy="${f2((-5.2 + Math.abs(x) * 0.16) * q + lightL[1] * 0.5)}" r="${f2(1.05 * q)}" fill="${hi(C.skin)}" opacity=".85"/>`;
    s += `<path d="M${f2(-5 * q)} ${f2(5.6 * q)} Q0 ${f2(8.2 * q)} ${f2(5 * q)} ${f2(5.6 * q)}" fill="none" stroke="${sh(C.skin)}" stroke-width="${f2(1.6 * q)}" stroke-linecap="round" opacity=".8"/>`;
    return `<g>${s}</g>`;
}

// a hand baked into a body frame at (x, y), fingers along dir (screen)
function hand(x, y, kind, dir, o = {}) {
    const ang = Math.atan2(dir[1], dir[0]) / D2R + 90;
    return `<g transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(ang)})">${handG(kind, 1 / BODY_S, rot2(LIGHT, -ang), o)}</g>`;
}

function body(side, pose) {
    INK_K = 1 / BODY_S;
    const s = side === 'l' ? -1 : 1;
    const P = PIV[side];
    const p = Object.assign({ phi: PHI, out: 0, sx: 1, sy: 1, spread: 1, grow: 0, jit: [], eyes: 'open', anger: 0.6, mouth: 'smirk', arms: 'rest', glow: 0 }, pose);
    const rot = s * p.phi;
    const T = { rot, sx: p.sx, sy: p.sy };
    const lightL = lightIn(rot);
    const K = CARTON, oy = -p.out - OUT0;
    // sticks (back row first), rising from inside the rim
    let back = '', front = '';
    STICKS.forEach(([x, a, l, row], i) => {
        const ang = a * p.spread + (p.jit[i] || 0);
        const svg = stick(x * (1 + (p.spread - 1) * 0.35), K.rimY + oy + 3 + (row ? -2.5 : 1.5), ang, l + p.grow * (0.7 + 0.3 * ((i * 7) % 3)), lightL, p);
        if (row) back += svg; else front += svg;
    });
    const gC = uid('cart'), gS = uid('side');
    const rimY = K.rimY + oy, baseY = K.baseY + oy;
    const cart = `M${-K.rimW} ${rimY} A${K.rimW} ${K.rimRy} 0 0 0 ${K.rimW} ${rimY} L${K.baseW} ${baseY} Q0 ${baseY + 5} ${-K.baseW} ${baseY} Z`;
    // carton front panel, shading bands, the yellow band, rim
    const panel = `<defs>${toon(gC, C.red, -6, rimY + 14, 44, lightL, { k: 0.7, s1: 0.22, s2: 0.78 })}</defs>
      <path d="${cart}" fill="url(#${gC})"/>
      <path d="M${-K.rimW + 3} ${rimY + 6} Q${-K.rimW + 7} ${rimY + 24} ${-K.baseW + 5} ${baseY - 2}" fill="none" stroke="${hi(C.red)}" stroke-width="2.6" stroke-linecap="round" opacity="${lightL[0] < 0 ? 0.8 : 0.35}"/>
      <path d="M${K.rimW - 3} ${rimY + 6} Q${K.rimW - 6} ${rimY + 24} ${K.baseW - 5} ${baseY - 2}" fill="none" stroke="${hi(C.red)}" stroke-width="2.6" stroke-linecap="round" opacity="${lightL[0] < 0 ? 0.35 : 0.8}"/>
      <path d="M${-K.baseW + 1} ${baseY - 9} Q0 ${baseY - 3} ${K.baseW - 1} ${baseY - 9} L${K.baseW} ${baseY - 1} Q0 ${baseY + 5} ${-K.baseW} ${baseY - 1} Z" fill="${C.band}"/>
      <path d="M${-K.baseW + 1} ${baseY - 9} Q0 ${baseY - 3} ${K.baseW - 1} ${baseY - 9}" fill="none" stroke="${sh(C.band)}" stroke-width="1.2" opacity=".7"/>
      <path d="${cart}" fill="none" ${inkA(2.3)}/>
      <path d="M${-K.rimW + 2} ${rimY + 1.5} A${K.rimW - 2} ${K.rimRy - 1.5} 0 0 0 ${K.rimW - 2} ${rimY + 1.5}" fill="none" stroke="${hi(C.red)}" stroke-width="1.8" opacity=".85"/>`;
    // inside of the carton seen over the rim (behind the sticks)
    const inside = `<ellipse cx="0" cy="${rimY}" rx="${K.rimW}" ry="${K.rimRy}" fill="${C.redIn}" ${inkA(2.1)}/>
      <path d="M${-K.rimW + 2} ${rimY - 0.5} A${K.rimW - 2} ${K.rimRy - 2} 0 0 1 ${K.rimW - 2} ${rimY - 0.5}" fill="none" stroke="${sh(C.red)}" stroke-width="3" opacity=".9"/>`;
    const fc = face(Object.assign({}, p, { s, faceTilt: -rot * 0.25 }), lightL);
    const glow = p.glow > 0 ? `<g opacity="${f2(p.glow)}"><ellipse cx="0" cy="${rimY - 4}" rx="48" ry="44" fill="url(#glow)"/></g>` : '';
    const inner = `${glow}${inside}${back}${front}${panel}<g transform="translate(0 ${oy})">${fc.body}</g>`;
    const defs = `<radialGradient id="glow"><stop offset="0" stop-color="${C.glow}" stop-opacity=".9"/><stop offset=".55" stop-color="${C.glow}" stop-opacity=".45"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>${fc.defs}`;
    // anchors on the canvas
    const eyesC = fc.eyes.map(e => toCanvas([e[0], e[1] + oy], P, T));
    const SHY = p.arms === 'none' ? 29 : 16;           // the reaching arms start low, away from the face
    const shw = lerp(K.rimW, K.baseW, SHY / (K.baseY - K.rimY)) - 1;
    const nearSh = toCanvas([s < 0 ? -shw : shw, rimY + SHY], P, T);       // the road-side shoulder
    // far shoulder: where the other carton side crosses the window opening (just outside the cut)
    let farSh = null;
    for (let t = 0; t <= 1.0001; t += 0.01) {
        const lx = s < 0 ? lerp(K.rimW, K.baseW, t) : lerp(-K.rimW, -K.baseW, t);
        const c = toCanvas([lx, lerp(rimY, baseY, t)], P, T);
        if ((c[0] - P[0]) * s > 4) { farSh = c; break; }
    }
    if (!farSh) farSh = toCanvas([s < 0 ? K.rimW : -K.rimW, rimY + 10], P, T);
    // arms and hands baked into the frame (screen coords)
    let arms = '';
    const out = s;   // screen x direction of the road
    // the road-side hand rests on the top of the door below the body; the other arm stays in the car
    const restHand = () => {
        const h1 = [P[0] + out * 17, P[1] + 19 + (p.handDy || 0)];
        const e1 = [lerp(nearSh[0], h1[0], 0.5) + out * 5, lerp(nearSh[1], h1[1], 0.5) + 2];
        return arm3(nearSh, e1, h1) + hand(h1[0], h1[1], 'rest', [-out * 0.9, 0.45], { wig: p.wig });
    };
    if (p.arms === 'rest') {
        arms += restHand();
    } else if (p.arms === 'wind') {
        // wound back: claws raised beside the carton, pulled back toward the car
        const k = p.wind;
        const h1 = [nearSh[0] + out * lerp(6, -1, k), nearSh[1] + lerp(16, 20, k)];
        arms += arm3(nearSh, [lerp(nearSh[0], h1[0], 0.5) + out * 7, lerp(nearSh[1], h1[1], 0.5)], h1) + hand(h1[0], h1[1], 'claw', [out * 0.5, 1]);
        const h2 = [farSh[0] + out * lerp(15, 11, k), farSh[1] - lerp(16, 23, k)];
        arms += arm3(farSh, [lerp(farSh[0], h2[0], 0.5) - out * 6, lerp(farSh[1], h2[1], 0.5)], h2) + hand(h2[0], h2[1], 'claw', [-out * 0.3, -1]);
    } else if (p.arms === 'fist') {
        // shakes the road-side fist over its head
        const ph = p.shake || 0;
        const h1 = [nearSh[0] + out * (12 + 3 * Math.sin(ph)), nearSh[1] - 14 - 4 * Math.cos(ph)];
        arms += arm3(nearSh, [lerp(nearSh[0], h1[0], 0.5) + out * 6, lerp(nearSh[1], h1[1], 0.5) + 3], h1) + hand(h1[0], h1[1], 'fist', [out * 0.5, -1]);
    }
    // cut along the roof edge: nothing of the body on the car side of the pivot line
    const cut = s < 0 ? `<rect x="0" y="0" width="${P[0] + 1.5}" height="${CH}"/>` : `<rect x="${P[0] - 1.5}" y="0" width="${CW}" height="${CH}"/>`;
    const svg = svgDoc(CW, CH, `<defs>${defs}<clipPath id="cut">${cut}</clipPath></defs>
      <g transform="translate(${P[0]} ${P[1]}) scale(${BODY_S}) translate(${-P[0]} ${-P[1]})">
      <g clip-path="url(#cut)"><g transform="translate(${P[0]} ${P[1]}) rotate(${f2(rot)}) scale(${p.sx} ${p.sy})">${inner}</g>${arms}</g></g>`);
    INK_K = 1;
    const S = c => [P[0] + (c[0] - P[0]) * BODY_S, P[1] + (c[1] - P[1]) * BODY_S];
    return { svg, anchors: { eyes: eyesC.map(S), near: S(nearSh), far: S(farSh) } };
}

// ═══ FRAMES ══════════════════════════════════════════════════════════════════════════════════════════════════════
const seq = [];   // { name, side, pose }
const look = (side, k = 1) => norm([side === 'l' ? -0.55 * k : 0.55 * k, 0.85]);   // toward the hero: down the road, to the road side
const wob = (t, amp) => STICKS.map((_, i) => amp * Math.sin(2 * Math.PI * t + i * 1.7));
const idlePose = (t, extra = {}) => Object.assign({
    phi: PHI + 2.5 * Math.sin(2 * Math.PI * t), out: 1.2 * Math.sin(2 * Math.PI * t + 0.8),
    sx: 1 + 0.018 * Math.sin(4 * Math.PI * t), sy: 1 - 0.018 * Math.sin(4 * Math.PI * t), jit: wob(t, 2.2),
    handDy: 1.2 * Math.sin(2 * Math.PI * t), wig: t,
}, extra);
const grabPose = (k, side, t = 0) => ({
    phi: PHI + 9 * k, out: 7 * k, sx: 1 - 0.04 * k, sy: 1 + 0.07 * k, spread: 1 + 0.12 * k, grow: 3 * k, jit: wob(t, 2.5),
    eyes: 'wide', look: look(side, 1.2), anger: 0.9, mouth: 'open', arms: 'none',
});
const nn = i => String(i).padStart(2, '0');
for (const side of ['l', 'r']) {
    for (let i = 0; i < 8; i++) {
        seq.push({ name: `l1_fries_win_idle_${nn(i + 1)}`, side, pose: idlePose(i / 8) });
        seq.push({ name: `l1_fries_win_blink_${nn(i + 1)}`, side, pose: idlePose(i / 8, { eyes: 'shut' }) });
    }
    for (let i = 0; i < 6; i++) {
        const k = Math.min(1, i / 3.5);   // winds up over the first 4 frames, then holds and shivers
        const sv = i % 2 ? -1 : 1;
        seq.push({ name: `l1_fries_win_tele_${nn(i + 1)}`, side, pose: {
            phi: PHI - 9 * k + sv * 1.2 * k, out: -3 * k, sx: 1 + 0.06 * k, sy: 1 - 0.06 * k,
            spread: 1 + 0.45 * k, grow: 7 * k, jit: STICKS.map((_, j) => k * 2.4 * Math.sin(i * 2.3 + j * 1.9)),
            eyes: 'narrow', look: look(side, 1.1), pupil: '#7a0a10', anger: 0.6 + 0.4 * k, mouth: 'teeth',
            arms: 'wind', wind: k, glow: 0.12 + 0.28 * k,
        } });
    }
    for (let i = 0; i < 4; i++) {
        const k = [0.55, 1, 1, 1][i];
        seq.push({ name: `l1_fries_win_grab_${nn(i + 1)}`, side, pose: Object.assign(grabPose(k, side, i / 4), i >= 2 ? { sy: 1.07 + 0.02 * (i - 2) } : {}) });
    }
    for (let i = 0; i < 8; i++) {
        const k = 1 - (i + 1) / 8, e = k * k * (3 - 2 * k);
        const g = grabPose(e, side, i / 8), id = idlePose(0);
        seq.push({ name: `l1_fries_win_retract_${nn(i + 1)}`, side, pose: Object.assign({}, g, {
            phi: lerp(id.phi, g.phi, e), out: lerp(id.out, g.out, e), eyes: e > 0.4 ? 'wide' : 'open',
            look: look(side, 1), mouth: e > 0.45 ? 'open' : 'grumble', anger: 0.8, arms: 'none',
        }) });
    }
    for (let i = 0; i < 4; i++) {
        seq.push({ name: `l1_fries_win_angry_${nn(i + 1)}`, side, pose: idlePose(i / 4, {
            eyes: 'narrow', look: look(side, 1), anger: 1, mouth: 'grumble', arms: 'fist', shake: i * Math.PI / 2,
            jit: wob(i / 4, 4),
        }) });
    }
    seq.push({ name: `l1_fries_win_caught_01`, side, pose: { eyes: 'narrow', look: look(side, 0.6), anger: 0.3, mouth: 'grin', arms: 'none', phi: PHI + 4 } });
}

// render all body frames on the working canvas, then crop every side to one common box (constant pivot offset)
const rendered = {};
for (const f of seq) {
    const b = body(f.side, f.pose);
    rendered[f.name + '_' + f.side] = { im: raster(b.svg, CW, CH), anchors: b.anchors, side: f.side, name: f.name };
}
const boxes = { l: null, r: null };
for (const k of Object.keys(rendered)) {
    const r = rendered[k], b = bbox(r.im);
    const B = boxes[r.side] || { x0: 1e9, y0: 1e9, x1: -1, y1: -1 };
    boxes[r.side] = { x0: Math.min(B.x0, b.x0), y0: Math.min(B.y0, b.y0), x1: Math.max(B.x1, b.x1), y1: Math.max(B.y1, b.y1) };
}
const frames = {};      // name -> png buffer
const images = {};      // name -> decoded image (for the previews)
function addImage(name, im) { images[name] = im; frames[name] = pngEncode(im); fs.writeFileSync(path.join(OUT, name + '.png'), frames[name]); }
const art = { body: {}, eyes: {}, shoulders: {} };
for (const side of ['l', 'r']) {
    const B = boxes[side];
    // even sizes: the sprite centre falls on a pixel corner
    let w = B.x1 - B.x0 + 3, h = B.y1 - B.y0 + 3; w += w % 2; h += h % 2;
    const x0 = B.x0 - 1, y0 = B.y0 - 1;
    const P = PIV[side];
    art.body[side] = { w, h, dx: x0 + w / 2 - P[0], dy: P[1] - (y0 + h / 2) };   // sprite centre from the pivot, y up
    for (const k of Object.keys(rendered)) {
        const r = rendered[k];
        if (r.side !== side) continue;
        addImage(k, crop(r.im, x0, y0, w, h));
        const up = c => [r1(c[0] - P[0]), r1(P[1] - c[1])];
        if (/idle_|blink_/.test(r.name)) art.eyes[k] = r.anchors.eyes.map(up);
        if (/grab_|retract_|caught_/.test(r.name)) art.shoulders[k] = { near: up(r.anchors.near), far: up(r.anchors.far) };
    }
}

// ═══ ARMS, HANDS, PUPIL, SHADOW ══════════════════════════════════════════════════════════════════════════════════════
// The arm is built, not stretched: fixed upper arm (shoulder cap with a soft armpit shade) -> elbow bulge -> forearm made of
// repeating TILES (24 px each, the script scales every tile by only 0.7-1.4 along its length, so thickness and the fold
// stay put at any reach) -> wrist taper -> hand. Sprites are drawn "up" = toward the hand, for the arm pointing LEFT
// (_l: turned +90 deg in the game, the lit edge is the sprite's +x); the _r sprites are the mirror image.
const LIGHT_L = [0.8, -0.6];   // direction TO the light in the _l sprite frame (see the turn above)
const mirrored = (side, w, inner) => side === 'l' ? inner : `<g transform="translate(${w} 0) scale(-1 1)">${inner}</g>`;
for (const side of ['l', 'r']) {
    {   // forearm tile: a fold across the shade side, repeats seamlessly
        const W = 20, H = ARM.TL, cx = W / 2, y = H * 0.5;
        const fold = `<path d="M${cx - 6.5} ${y - 1.6} Q${cx - 3} ${y + 3.4} ${cx + 1.6} ${y + 1.6}" fill="none" stroke="${INK}" stroke-width="1.15" stroke-linecap="round" opacity=".55"/>
          <path d="M${cx - 5.8} ${y + 0.3} Q${cx - 2.6} ${y + 4.8} ${cx + 2.2} ${y + 3.1}" fill="none" stroke="${hi(C.skin)}" stroke-width=".9" stroke-linecap="round" opacity=".6"/>`;
        addImage(`l1_fries_arm_tile_${side}`, raster(svgDoc(W, H, mirrored(side, W, tube([[cx, -3], [cx, H + 3]], [ARM.W, ARM.W], LIGHT_L, { inside: fold }))), W, H));
    }
    {   // upper arm: shoulder at the bottom (soft armpit shade), elbow at the top
        const W = 22, H = ARM.UL, cx = W / 2, id = uid('ao');
        const ao = `<defs><linearGradient id="${id}" x1="0" y1="${H - 11}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2a1f4a" stop-opacity="0"/><stop offset="1" stop-color="#2a1f4a" stop-opacity=".5"/></linearGradient></defs>
          <rect x="0" y="${H - 11}" width="${W}" height="14" fill="url(#${id})"/>`;
        addImage(`l1_fries_arm_upper_${side}`, raster(svgDoc(W, H, mirrored(side, W, tube([[cx, -3], [cx, H + 3]], [ARM.W - 0.3, ARM.SHOULDER + 0.5], LIGHT_L, { inside: ao }))), W, H));
    }
    {   // wrist taper: the hand end (top) is ARM.WRIST wide, the elbow end ARM.W
        const W = 20, H = ARM.WL, cx = W / 2;
        addImage(`l1_fries_arm_wrist_${side}`, raster(svgDoc(W, H, mirrored(side, W, tube([[cx, -3], [cx, H + 3]], [ARM.WRIST - 0.6, ARM.W + 0.5], LIGHT_L))), W, H));
    }
    // hands 52 x 56, the palm centre at the sprite centre, fingers up; the wrist stub runs off the bottom edge
    for (const kind of ['relaxed', 'spread', 'grip', 'miss']) {
        const W = 52, H = 56, cx = 26, cy = 28;
        const inner = `${tube([[cx, cy + 2], [cx, H + 3]], [ARM.WRIST, ARM.WRIST], LIGHT_L)}<g transform="translate(${cx} ${cy})">${handG(kind, 1, LIGHT_L)}</g>`;
        addImage(`l1_fries_hand_${kind}_${side}`, raster(svgDoc(W, H, mirrored(side, W, inner)), W, H));
    }
}
{   // elbow: a round bulge, lit from the screen's top-left (never rotated); a small dimple on the inside of the bend
    const W = 22, id = uid('el');
    addImage('l1_fries_arm_elbow', raster(svgDoc(W, W, `<defs>${toon(id, C.skin, 11, 11, 8.6, LIGHT)}</defs>
      <circle cx="11" cy="11" r="${ARM.ELBOW / 2 - LW * 0.6}" fill="url(#${id})" stroke="${INK}" stroke-width="${LW}"/>
      <path d="M7.6 13.6 Q10.5 16.2 14.4 13.8" fill="none" stroke="${sh(C.skin)}" stroke-width="1.2" stroke-linecap="round" opacity=".85"/>`), W, W));
}
// soft shadows on the asphalt: the arm's is stretched along its length (uniform along y, soft sides only), the hand's is a blob
addImage('l1_fries_arm_shadow', raster(svgDoc(24, 8, `<defs><linearGradient id="as" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/>
  <stop offset=".3" stop-color="#000" stop-opacity=".26"/><stop offset=".7" stop-color="#000" stop-opacity=".26"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>
  <rect x="0" y="0" width="24" height="8" fill="url(#as)"/>`), 24, 8));
addImage('l1_fries_hand_shadow', raster(svgDoc(56, 48, `<defs><radialGradient id="hs"><stop offset="0" stop-color="#000" stop-opacity=".32"/>
  <stop offset=".6" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="28" cy="24" rx="26" ry="22" fill="url(#hs)"/>`), 56, 48));
addImage('l1_fries_pupil', raster(svgDoc(8, 8, `<circle cx="4" cy="4" r="3.3" fill="${INK}"/><circle cx="2.9" cy="2.8" r="1.15" fill="#fff"/>`), 8, 8));
addImage('l1_fries_win_shadow', raster(svgDoc(96, 64, `<defs><radialGradient id="s"><stop offset="0" stop-color="#000" stop-opacity=".42"/>
  <stop offset=".6" stop-color="#000" stop-opacity=".26"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="48" cy="32" rx="46" ry="30" fill="url(#s)"/>`), 96, 64));

// ═══ WINDOW OVERLAYS PER CAR ═════════════════════════════════════════════════════════════════════════════════════
// Window opening in the car's art px (96x200 sprites): x0..x1 across (x0 = the outer edge of the side glass, x1 = the roof
// edge, for a car whose road side is the left; mirrored for the right), y0..y1 along the car: both side windows of the
// road side are wound down, from the windscreen to the rear glass. road: -1 left, 1 right.
const CARS = {
    sedan_normal:         { road: -1, x0: 21.0, x1: 28.5, y0: 88, y1: 116 },
    lancer_normal:        { road: -1, x0: 21.0, x1: 28.0, y0: 87, y1: 119 },
    hatchback_normal:     { road: -1, x0: 21.0, x1: 27.5, y0: 89, y1: 121 },
    ignis_brown_damaged:  { road: -1, x0: 21.5, x1: 28.0, y0: 84, y1: 124 },
    sedan_oncoming:       { road: 1, x0: 75.0, x1: 67.5, y0: 80, y1: 107 },
    lancer_oncoming:      { road: 1, x0: 75.0, x1: 68.0, y0: 77, y1: 106 },
    hatchback_oncoming:   { road: 1, x0: 75.0, x1: 68.5, y0: 79, y1: 109 },
    ignis_brown_oncoming: { road: 1, x0: 74.5, x1: 68.0, y0: 76, y1: 111 },
};
const CAR_W = 96, CAR_H = 200;
const PIVOT_K = 0.72;    // the waist point along the opening (0 = its top on the screen): the body rises up the screen from it
art.cars = {};
for (const [car, g] of Object.entries(CARS)) {
    const carFile = path.join(ROOT, 'assets', car + '.png');
    const href = `data:image/png;base64,${fs.readFileSync(carFile).toString('base64')}`;
    const xa = Math.min(g.x0, g.x1), xb = Math.max(g.x0, g.x1);
    // Overlay crop: the side-glass strip (outer edge .. a little past the roof edge), 30 / 12 px beyond the ends of the
    // opening. The FRAME (over the fries) is only what really is above a body leaning out: the pillars at both ends of the
    // opening and the lip of the roof edge (it hides the cut of the body). The door below the window line stays under it.
    const roofX = g.x1, inward = -g.road;            // +1: toward the car's centre
    const lipW = 2.6;
    const sx0 = g.road < 0 ? xa : xa - lipW, sx1 = g.road < 0 ? xb + lipW : xb;   // strip with the roof lip
    const cx0 = Math.floor(sx0) - 1, cx1 = Math.ceil(sx1) + 1;
    const cy0 = Math.floor(g.y0) - 30, cy1 = Math.ceil(g.y1) + 12;
    const cw = cx1 - cx0, ch = cy1 - cy0;
    const W = cw * OV, H = ch * OV;
    const hole = `M${xa} ${g.y0 + 2.4} Q${xa} ${g.y0} ${xa + 2.4} ${g.y0} L${xb - 2} ${g.y0} Q${xb} ${g.y0} ${xb} ${g.y0 + 2} L${xb} ${g.y1 - 2} Q${xb} ${g.y1} ${xb - 2} ${g.y1} L${xa + 2.4} ${g.y1} Q${xa} ${g.y1} ${xa} ${g.y1 - 2.4} Z`;
    const vb = `viewBox="${cx0} ${cy0} ${cw} ${ch}"`;
    const doc = b => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" ${vb}>${b}</svg>`;
    // frame: the car's own pixels in the strip, minus the opening (it lies exactly on the car, so its edges are invisible);
    // a thin lit lip on the roof edge (light from the top-left)
    const lipX = roofX + inward * 0.45;
    const lit = g.road < 0;   // the roof edge of a left-side opening faces the light
    const frameSvg = doc(`<defs><mask id="m" maskUnits="userSpaceOnUse" x="${cx0}" y="${cy0}" width="${cw}" height="${ch}">
        <rect x="${sx0}" y="${cy0}" width="${sx1 - sx0}" height="${ch}" fill="#fff"/><path d="${hole}" fill="#000"/></mask></defs>
      <g mask="url(#m)"><image x="0" y="0" width="${CAR_W}" height="${CAR_H}" href="${href}"/></g>
      <path d="M${lipX} ${g.y0 + 1.6} L${lipX} ${g.y1 - 1.6}" stroke="${lit ? '#ffffff' : '#000000'}" stroke-width="0.55" opacity="${lit ? 0.32 : 0.35}" stroke-linecap="round"/>`);
    // the opened window (under the fries): the cabin seen from above - the door card along the outer edge, the lowered
    // glass in its slot, the dark footwell / seat behind it, a rubber seal around the opening
    const front = g.road < 0 ? g.y0 : g.y1, rear = g.road < 0 ? g.y1 : g.y0, dirR = rear > front ? 1 : -1;
    const ox = g.x0, ix = g.x1, mid = (g.y0 + g.y1) / 2;
    const seatY = mid + dirR * 1;                  // the front seat back: just behind the middle of the opening
    const openSvg = doc(`<defs><linearGradient id="cab" x1="${ox}" y1="0" x2="${ix}" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#3a4254"/><stop offset=".3" stop-color="#232a38"/><stop offset="1" stop-color="#0d1018"/></linearGradient>
        <linearGradient id="seat" x1="0" y1="${seatY - 3}" x2="0" y2="${seatY + 3}" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#4b5163"/><stop offset="1" stop-color="#2a2e3a"/></linearGradient>
        <clipPath id="h"><path d="${hole}"/></clipPath></defs>
      <g clip-path="url(#h)">
        <rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" fill="url(#cab)"/>
        <rect x="${Math.min(ox, ix) - 1}" y="${seatY - 2.6}" width="${Math.abs(ix - ox) + 2}" height="5.2" rx="1.6" fill="url(#seat)"/>
        <path d="M${Math.min(ox, ix)} ${seatY - 2.6} L${Math.max(ox, ix)} ${seatY - 2.6}" stroke="#6b7387" stroke-width="0.5"/>
        <rect x="${ox + inward * 1.2 - 0.55}" y="${g.y0}" width="1.1" height="${g.y1 - g.y0}" fill="#8fb4d8" opacity=".8"/>
        <rect x="${ox + inward * 2.1 - 0.35}" y="${g.y0}" width="0.7" height="${g.y1 - g.y0}" fill="#10131b" opacity=".9"/>
      </g>
      <path d="${hole}" fill="none" stroke="#0b0d14" stroke-width="0.8"/>`);
    addImage(`l1_window_frame_${car}`, raster(frameSvg, W, H));
    addImage(`l1_window_open_${car}`, raster(openSvg, W, H));
    // geometry for the script, in car art px from the car sprite centre, y up: the pivot (roof edge, middle of the
    // opening) and the overlay centre
    art.cars[car] = {
        road: g.road,
        pivot: [r1(roofX - CAR_W / 2), r1(CAR_H / 2 - lerp(g.y0, g.y1, PIVOT_K))],
        overlay: [r1((cx0 + cx1) / 2 - CAR_W / 2), r1(CAR_H / 2 - (cy0 + cy1) / 2)],
    };
}

// ═══ ATLAS ═══════════════════════════════════════════════════════════════════════════════════════════════════════
let atlas = '';
for (const name of Object.keys(frames).sort()) {
    atlas += `animations {\n  id: "${name}"\n  images {\n    image: "/assets/level1/fries_window/${name}.png"\n  }\n  playback: PLAYBACK_NONE\n  fps: 1\n  flip_horizontal: 0\n  flip_vertical: 0\n}\n`;
}
atlas += 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n';
fs.writeFileSync(path.join(ROOT, 'main', 'level1', 'l1_fries_hazard.atlas'), atlas);

// ═══ l1_fries_art.lua ════════════════════════════════════════════════════════════════════════════════════════════
const luaV = v => `{ ${v[0]}, ${v[1]} }`;
let lua = `-- l1_fries_art.lua: GENERATED by tools/render_fries_window.js - do not edit by hand.
-- Output px, x right, y up. Every anchor of a body frame is given from the PIVOT: the waist point of the fries, on the car's
-- roof edge in the middle of the opened window (the body is cut along the vertical line through it).
local M = {}
M.ARM = { TILE = ${ARM.TL}, UPPER = ${ARM.UL}, WRIST = ${ARM.WL}, WRIST_BACK = 6, TILES_MAX = 10 }   -- px: part lengths (the forearm repeats TILE, scaled 0.7-1.4)
M.OV = ${OV}                   -- window overlays: px per car art px (part scale = car scale / OV)
M.FPS = { idle = ${FPS.idle}, tele = ${FPS.tele}, grab = ${FPS.grab}, retract = ${FPS.retract}, angry = ${FPS.angry} }
M.FRAMES = { idle = 8, tele = 6, grab = 4, retract = 8, angry = 4 }
-- body sprite centre from the pivot, per side (l: leans left, r: leans right)
M.body = { l = ${luaV([r1(art.body.l.dx), r1(art.body.l.dy)])}, r = ${luaV([r1(art.body.r.dx), r1(art.body.r.dy)])} }
-- eye centres of the idle / blink frames (the pupils follow the hero from here)
M.eyes = {
`;
for (const [k, v] of Object.entries(art.eyes)) lua += `    ${k} = { ${luaV(v[0])}, ${luaV(v[1])} },\n`;
lua += `}
-- shoulders of the grab / retract / caught frames: near = road side, far = the one that comes out of the window
M.shoulders = {
`;
for (const [k, v] of Object.entries(art.shoulders)) lua += `    ${k} = { near = ${luaV(v.near)}, far = ${luaV(v.far)} },\n`;
lua += `}
-- per car model (anim id): road = side of the window (-1 left, 1 right); in car art px from the car sprite centre, y up:
-- pivot (the fries' waist point) and the centre of l1_window_open_<car> / l1_window_frame_<car>
M.cars = {
`;
for (const [k, v] of Object.entries(art.cars)) lua += `    ${k} = { road = ${v.road}, pivot = ${luaV(v.pivot)}, overlay = ${luaV(v.overlay)} },\n`;
lua += `}
return M
`;
fs.writeFileSync(path.join(ROOT, 'main', 'level1', 'l1_fries_art.lua'), lua);

art.arm = { tile: ARM.TL, upper: ARM.UL, wrist: ARM.WL, wristBack: 6, TILES_MAX: 10 };
module.exports = { images, art, CARS, raster, pngEncode, pngDecode, svgDoc };
console.log('fries window: %d images, body boxes l %dx%d r %dx%d', Object.keys(frames).length,
    art.body.l.w, art.body.l.h, art.body.r.w, art.body.r.h);
if (require.main === module) require('./preview_fries_window.js');
