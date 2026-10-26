#!/usr/bin/env node
// tools/render_manhole.js
// Dev-only: draws the sidewalk manhole (shaft, front lip, cast-iron lid, eyes in the slot, glow), the pizza monster
// (emerge / threat / grab / angry / dive frames, hands, arm) and the FX particles as SVG, rasterises them with resvg.
// Same ink colour and line width as render_boat.js. Writes assets/manhole/*.png, main/manhole.atlas and manhole_preview.png.
//     node tools/render_manhole.js   (run from the project root)
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'manhole');
fs.mkdirSync(OUT, { recursive: true });

const INK = '#1c1f2e';
const SW = 2.4;
const svg = (w, h, body, defs = '') =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`;
const stroke = (w = SW) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const ell = (cx, cy, rx, ry, extra) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${extra}/>`;

// ── Hole: 128x112, centre (64,56). Outer rim 60x52, shaft 50x43 ─────────────────────────────────────────
const HW = 128, HH = 112, HCX = 64, HCY = 56, RIM = [60, 52], SHAFT = [50, 43];

function manholeBack() {
    const r = rng(11);
    let chips = '';
    for (let i = 0; i < 26; i++) {
        const a = r() * Math.PI * 2, d = 0.84 + r() * 0.14;
        chips += ell(HCX + Math.cos(a) * RIM[0] * d, HCY + Math.sin(a) * RIM[1] * d, 1 + r() * 2, 0.8 + r() * 1.2, `fill="${r() > 0.5 ? '#a4abbb' : '#4a4f5c'}" opacity=".7"`);
    }
    const rust = ell(30, 80, 9, 4, 'fill="#9a5a34" opacity=".4"') + ell(98, 86, 7, 3, 'fill="#8a4a28" opacity=".35"');
    // far wall of the shaft with ladder rungs, warm light at the bottom
    const wall = `<path d="M14 56 A50 43 0 0 1 114 56 A50 30 0 0 0 14 56 Z" fill="url(#wall)"/>`;
    let rungs = '';
    [[20, 33, 0.9], [27, 38, 0.8], [33, 43, 0.7]].forEach(([y, hw, o]) => {
        rungs += `<rect x="${HCX - hw}" y="${y + 6}" width="${hw * 2}" height="3.6" rx="1.8" fill="#8d94a6" opacity="${o}" ${stroke(1.2)}/>`;
        rungs += `<rect x="${HCX - hw + 1}" y="${y + 6.4}" width="${hw * 2 - 2}" height="1" rx=".5" fill="#d7dbe6" opacity="${o * 0.8}"/>`;
    });
    const defs = `<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#161823"/><stop offset="1" stop-color="#05060a"/></linearGradient>
      <radialGradient id="deep" cx=".5" cy=".62" r=".5"><stop offset="0" stop-color="#ff8a2a" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>
      <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa1b1"/><stop offset=".55" stop-color="#6c7282"/><stop offset="1" stop-color="#4c5160"/></linearGradient>`;
    return svg(HW, HH, `
      ${ell(HCX, HCY, RIM[0], RIM[1], `fill="url(#ring)" ${stroke()}`)}
      ${ell(HCX, HCY, 56, 48, 'fill="none" stroke="#c3c9d6" stroke-width="1.4" opacity=".55"')}
      ${chips}${rust}
      ${ell(HCX, HCY, SHAFT[0] + 2, SHAFT[1] + 2, 'fill="#2b2f3a"')}
      ${ell(HCX, HCY, SHAFT[0], SHAFT[1], `fill="#0b0c12" ${stroke(2)}`)}
      ${wall}${rungs}
      ${ell(HCX, HCY + 8, 44, 34, 'fill="url(#deep)"')}`, defs);
}

function manholeFront() {
    const defs = `<linearGradient id="lip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b92a2"/><stop offset="1" stop-color="#555a69"/></linearGradient>`;
    return svg(HW, HH, `
      <path d="M${HCX - RIM[0]} ${HCY} A${RIM[0]} ${RIM[1]} 0 0 0 ${HCX + RIM[0]} ${HCY} L${HCX + SHAFT[0]} ${HCY} A${SHAFT[0]} ${SHAFT[1]} 0 0 1 ${HCX - SHAFT[0]} ${HCY} Z" fill="url(#lip)" ${stroke()}/>
      <path d="M${HCX - SHAFT[0] + 4} ${HCY + 8} A${SHAFT[0] - 4} ${SHAFT[1] - 4} 0 0 0 ${HCX + SHAFT[0] - 4} ${HCY + 8}" fill="none" stroke="#2a2e3a" stroke-width="2" opacity=".7"/>
      <path d="M${HCX - 46} ${HCY + 24} A50 44 0 0 0 ${HCX - 16} ${HCY + 46}" fill="none" stroke="#d3d9e6" stroke-width="2" stroke-linecap="round" opacity=".6"/>
      ${ell(98, 94, 6, 2.6, 'fill="#9a5a34" opacity=".45"')}`, defs);
}

// ── Lid: 108x96, centre (54,46), ellipse 49x42 with 4px edge thickness; vent slot at (54,62) ───────────────
const LW = 108, LH = 96, LCX = 54, LCY = 46;
function lid() {
    const r = rng(7);
    let scuffs = '';
    for (let i = 0; i < 16; i++) {
        const a = r() * Math.PI * 2, d = 0.5 + r() * 0.45, x = LCX + Math.cos(a) * 49 * d, y = LCY + Math.sin(a) * 42 * d, l = 3 + r() * 6, an = r() * Math.PI;
        scuffs += `<path d="M${x} ${y} l${Math.cos(an) * l} ${Math.sin(an) * l}" stroke="${r() > 0.35 ? '#9aa2b3' : '#2f333e'}" stroke-width="${0.8 + r()}" stroke-linecap="round" opacity=".75"/>`;
    }
    let lattice = '';
    for (let k = -70; k <= 70; k += 9) {
        lattice += `<path d="M${LCX + k - 40} ${LCY + 34} L${LCX + k + 40} ${LCY - 34}" stroke="#343947" stroke-width="2.2"/>`;
        lattice += `<path d="M${LCX + k - 40} ${LCY - 34} L${LCX + k + 40} ${LCY + 34}" stroke="#343947" stroke-width="2.2"/>`;
        lattice += `<path d="M${LCX + k - 40} ${LCY + 35} L${LCX + k + 40} ${LCY - 33}" stroke="#7c8497" stroke-width="1" opacity=".8"/>`;
        lattice += `<path d="M${LCX + k - 40} ${LCY - 33} L${LCX + k + 40} ${LCY + 35}" stroke="#7c8497" stroke-width=".9" opacity=".6"/>`;
    }
    const rust = ell(78, 62, 10, 5, 'fill="#9a5a34" opacity=".42"') + ell(30, 66, 7, 3.5, 'fill="#8a4a28" opacity=".38"') + ell(80, 30, 5, 3, 'fill="#9a5a34" opacity=".3"');
    const defs = `<clipPath id="inner"><ellipse cx="${LCX}" cy="${LCY}" rx="37" ry="31"/></clipPath>
      <linearGradient id="top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#707789"/><stop offset=".6" stop-color="#525869"/><stop offset="1" stop-color="#3f4452"/></linearGradient>`;
    return svg(LW, LH, `
      ${ell(LCX, LCY + 4, 49, 42, `fill="#252932" ${stroke()}`)}
      ${ell(LCX, LCY, 49, 42, `fill="url(#top)" ${stroke()}`)}
      ${ell(LCX, LCY, 45, 38.5, 'fill="none" stroke="#868ea1" stroke-width="2" opacity=".85"')}
      ${ell(LCX, LCY, 41, 34.5, 'fill="none" stroke="#2f3340" stroke-width="2.2"')}
      <g clip-path="url(#inner)">${ell(LCX, LCY, 37, 31, 'fill="#4a4f5f"')}${lattice}</g>
      ${ell(LCX, LCY, 37, 31, 'fill="none" stroke="#2f3340" stroke-width="2"')}
      ${ell(LCX, LCY - 3, 13, 10.5, `fill="#555b6c" ${stroke(1.6)}`)}
      ${ell(LCX, LCY - 3, 8.5, 6.8, 'fill="none" stroke="#2f3340" stroke-width="1.6"')}
      <path d="M${LCX - 5} ${LCY - 3} H${LCX + 5} M${LCX} ${LCY - 7} V${LCY + 1}" stroke="#8d94a6" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="31" y="57" width="46" height="11" rx="5.5" fill="#0e0f15" ${stroke(1.8)}/>
      <rect x="34" y="65" width="40" height="1.6" rx=".8" fill="#6a7184" opacity=".8"/>
      ${rust}${scuffs}
      <path d="M12 34 A49 42 0 0 1 44 6" fill="none" stroke="#d9deea" stroke-width="3" stroke-linecap="round" opacity=".85"/>
      <path d="M14 40 A49 42 0 0 1 24 22" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>
      <path d="M88 62 A49 42 0 0 1 60 87" fill="none" stroke="#1d2028" stroke-width="3" stroke-linecap="round" opacity=".6"/>`, defs);
}

function eyes() {
    const defs = `<radialGradient id="eg"><stop offset="0" stop-color="#ffd94a" stop-opacity=".95"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>`;
    const eye = (x, rot) => `${ell(x, 12, 11, 8, 'fill="url(#eg)"')}<g transform="rotate(${rot} ${x} 12)">${ell(x, 12, 5.2, 3.2, 'fill="#fff4a8" stroke="#ff8a2a" stroke-width=".8"')}${ell(x + (rot > 0 ? -0.8 : 0.8), 12.4, 1.6, 2.4, `fill="${INK}"`)}</g>`;
    return svg(64, 24, `${eye(21, 18)}${eye(43, -18)}`, defs);
}

function glow() {
    const defs = `<radialGradient id="g"><stop offset="0" stop-color="#ffe0a0" stop-opacity="1"/><stop offset=".3" stop-color="#ffa340" stop-opacity=".6"/><stop offset=".7" stop-color="#ff6a1a" stop-opacity=".16"/><stop offset="1" stop-color="#ff6a1a" stop-opacity="0"/></radialGradient>`;
    return svg(192, 192, `<circle cx="96" cy="96" r="96" fill="url(#g)"/>`, defs);
}

// ── Pizza monster: canvas 192x176, hole centre (96,128); the visible part is clipped to "above the hole's
// baseline + the lower half of the shaft", so a rising pizza really comes out of the opening ───────────────────
const PW = 192, PH = 176, PCX = 96, PCY = 128, R = 60;
const CLIP = `<clipPath id="hole"><path d="M0 0 H${PW} V${PCY} H${PCX + SHAFT[0]} A${SHAFT[0]} ${SHAFT[1]} 0 0 1 ${PCX - SHAFT[0]} ${PCY} H0 Z"/></clipPath>`;

function face(cx, cy, mode) {
    const e = (dx, o) => {
        const x = cx + dx * R, y = cy - 0.1 * R;
        if (mode === 'squint') return `<path d="M${x - 9} ${y + 2 * -o} L${x + 9} ${y + 2 * o}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
        if (mode === 'ouch') return `<path d="M${x - 6 * -o} ${y - 6} L${x + 6 * -o} ${y} L${x - 6 * -o} ${y + 6}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
        const big = mode === 'glare' ? 1.18 : 1;
        const pup = mode === 'furious' ? '#7a0d0d' : INK;
        return `${ell(x, y, 10 * big, 12 * big, `fill="#fff" ${stroke(2)}`)}${ell(x - o * 1.8, y + 3, 4.6 * big, 5.8 * big, `fill="${pup}"`)}${ell(x - o * 3, y + 1, 1.5, 1.7, 'fill="#fff"')}`;
    };
    const browY = cy - 0.1 * R - (mode === 'glare' ? 17 : 15);
    const tilt = mode === 'furious' ? 13 : mode === 'glare' ? 10 : mode === 'angry' ? 8 : 4;
    const brow = (dx, sgn) => {
        const x = cx + dx * R;
        return `<path d="M${x - 11 * sgn} ${browY + tilt * 0.9} L${x + 11 * sgn} ${browY - tilt * 0.9}" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>`;
    };
    const my = cy + 0.34 * R;
    let mouth;
    if (mode === 'ouch') mouth = `${ell(cx, my + 2, 7, 8, `fill="#3a0f12" ${stroke(2)}`)}`;
    else if (mode === 'squint') mouth = `<path d="M${cx - 15} ${my} Q${cx} ${my + 8} ${cx + 15} ${my}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`;
    else {
        const w = mode === 'glare' || mode === 'furious' ? 24 : 20, h = mode === 'glare' ? 18 : mode === 'furious' ? 8 : 13;
        let teeth = '';
        const n = 6;
        for (let i = 0; i < n; i++) {
            const x0 = cx - w + (2 * w * i) / n, x1 = cx - w + (2 * w * (i + 1)) / n;
            teeth += `<path d="M${x0} ${my - h * 0.3} L${(x0 + x1) / 2} ${my + h * (mode === 'furious' ? 0.35 : 0.55)} L${x1} ${my - h * 0.3} Z" fill="#fff" ${stroke(1.2)}/>`;
        }
        if (mode === 'furious') {
            mouth = `<rect x="${cx - w}" y="${my - h * 0.5}" width="${w * 2}" height="${h}" rx="4" fill="#fff" ${stroke(2.2)}/>`
                + [1, 2, 3, 4, 5].map(i => `<path d="M${cx - w + (2 * w * i) / 6} ${my - h * 0.5} V${my + h * 0.5}" stroke="${INK}" stroke-width="1.4"/>`).join('');
        } else {
            mouth = `<path d="M${cx - w} ${my - h * 0.3} Q${cx} ${my + h * 1.6} ${cx + w} ${my - h * 0.3} Q${cx} ${my - h * 0.9} ${cx - w} ${my - h * 0.3} Z" fill="#3a0f12" ${stroke(2.2)}/>`
                + `<g clip-path="url(#mouth_${mode})">${teeth}${ell(cx, my + h * 0.7, w * 0.45, h * 0.35, 'fill="#e0453a"')}</g>`;
        }
    }
    const mouthClip = `<clipPath id="mouth_${mode}"><path d="M${cx - 24} ${my - 4} Q${cx} ${my + 30} ${cx + 24} ${my - 4} Q${cx} ${my - 14} ${cx - 24} ${my - 4} Z"/></clipPath>`;
    const blush = mode === 'furious' ? ell(cx - 0.45 * R, cy + 0.12 * R, 9, 6, 'fill="#ff2a1a" opacity=".55"') + ell(cx + 0.45 * R, cy + 0.12 * R, 9, 6, 'fill="#ff2a1a" opacity=".55"') : '';
    return { svg: `${blush}${e(-0.3, -1)}${e(0.3, 1)}${brow(-0.3, -1)}${brow(0.3, 1)}${mouth}`, defs: mouthClip };
}

function pizza(cy, mode, o = {}) {
    const sx = o.sx || 1, sy = o.sy || 1, r = rng(5);
    const rx = R * sx, ry = R * sy;
    let blist = '';
    for (let i = 0; i < 16; i++) {
        const a = r() * Math.PI * 2, d = 0.9 + r() * 0.07;
        blist += ell(PCX + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, 2 + r() * 3.2, 1.6 + r() * 2.2, 'fill="#9a5a1c" opacity=".7"');
    }
    let flour = `<path d="M${PCX - rx * 0.8} ${cy - ry * 0.45} A${rx} ${ry} 0 0 1 ${PCX - rx * 0.1} ${cy - ry * 0.98}" fill="none" stroke="#fbe0a0" stroke-width="3.6" stroke-linecap="round" opacity=".9"/>`;
    const pep = [[-0.5, -0.52, 0.2], [0.52, -0.46, 0.18], [-0.66, 0.1, 0.15], [0.66, 0.16, 0.17], [-0.3, 0.66, 0.16], [0.34, 0.68, 0.18], [0, -0.78, 0.13]];
    const peps = pep.map(([px, py, pr]) => {
        const X = PCX + px * rx, Y = cy + py * ry, rr = pr * R;
        return `${ell(X, Y, rr, rr * 0.92, `fill="#c4302b" ${stroke(2)}`)}${ell(X, Y, rr * 0.62, rr * 0.55, 'fill="#9d2020" opacity=".6"')}${ell(X - rr * 0.35, Y - rr * 0.35, rr * 0.28, rr * 0.2, 'fill="#ff8a7a" opacity=".85"')}${ell(X + rr * 0.3, Y + rr * 0.2, 1.4, 1.2, 'fill="#5a1010"')}`;
    }).join('');
    const f = face(PCX, cy, mode);
    // melting cheese strings hanging off the crust
    const drip = (x, len) => `<path d="M${x} ${cy + ry * 0.7} q-2 ${len * 0.5} 1 ${len} q4 -${len * 0.4} 3 -${len}" fill="#ffd04d" ${stroke(1.6)}/>${ell(x + 1.4, cy + ry * 0.7 + len, 3.4, 4, `fill="#ffd04d" ${stroke(1.6)}`)}`;
    const drips = o.drips ? drip(PCX - rx * 0.62, o.drips) + drip(PCX + rx * 0.55, o.drips * 0.7) : '';
    const body = `
      ${ell(PCX, cy, rx, ry, `fill="#d4953f" ${stroke(2.6)}`)}
      ${ell(PCX + 2, cy + 3, rx * 0.97, ry * 0.97, 'fill="none" stroke="#8d5518" stroke-width="3" opacity=".5"')}
      ${blist}${flour}
      ${ell(PCX, cy, rx * 0.84, ry * 0.84, `fill="#d6402e" ${stroke(1.8)}`)}
      ${ell(PCX, cy + 1, rx * 0.77, ry * 0.77, 'fill="#ffd04d"')}
      ${ell(PCX - rx * 0.28, cy - ry * 0.32, rx * 0.36, ry * 0.22, 'fill="#ffe79a" opacity=".85"')}
      ${ell(PCX + rx * 0.3, cy + ry * 0.4, rx * 0.4, ry * 0.2, 'fill="#e3a52a" opacity=".7"')}
      ${peps}${f.svg}${drips}`;
    const hands = '';
    return svg(PW, PH, `<g clip-path="url(#hole)">${body}</g>${hands}`, CLIP + f.defs);
}

// ── Hands & arm (fingers point up; script rotates and stretches them) ───────────────────────────────────
function hand(kind) {
    const dough = '#ebb860', tip = '#c98a3c';
    let s = '';
    if (kind === 'open') {
        [-52, -26, 0, 26, 52].forEach((a, i) => {
            const len = [17, 22, 24, 21, 15][i];
            s += `<g transform="rotate(${a} 32 42)"><rect x="${32 - 4.6}" y="${42 - 12 - len}" width="9.2" height="${len + 6}" rx="4.6" fill="${dough}" ${stroke(2)}/><ellipse cx="32" cy="${42 - 12 - len + 3.6}" rx="3.6" ry="3" fill="${tip}"/></g>`;
        });
        s += `${ell(32, 44, 17, 14, `fill="${dough}" ${stroke()}`)}${ell(27, 40, 7, 4, 'fill="#fff0c0" opacity=".7"')}`;
        s += `<path d="M26 56 q-1 6 1 8 q3 -3 2 -8 Z" fill="#ffd04d" ${stroke(1.4)}/>`;
    } else {
        s += `${ell(32, 44, 18, 16, `fill="${dough}" ${stroke()}`)}`;
        [-12, -4, 4, 12].forEach((dx, i) => { s += `${ell(32 + dx, 29 + Math.abs(dx) * 0.2, 6.4, 7, `fill="${dough}" ${stroke(2)}`)}${ell(32 + dx, 26 + Math.abs(dx) * 0.2, 3.4, 2.4, `fill="${tip}"`)}`; });
        s += `${ell(18, 40, 5.6, 8, `fill="${dough}" ${stroke(2)}`)}${ell(27, 43, 6, 3.4, 'fill="#fff0c0" opacity=".7"')}`;
    }
    return svg(64, 72, s);
}
function arm() {
    return svg(26, 64, `<rect x="3" y="2" width="20" height="60" rx="10" fill="#ebb860" ${stroke()}/>
      <rect x="6.5" y="6" width="5" height="52" rx="2.5" fill="#fff0c0" opacity=".65"/>
      ${ell(17, 18, 2.4, 1.8, 'fill="#9a5a1c" opacity=".7"')}${ell(16, 40, 2, 1.6, 'fill="#9a5a1c" opacity=".7"')}${ell(18, 54, 2.4, 1.8, 'fill="#9a5a1c" opacity=".7"')}`);
}

// ── Particles ──────────────────────────────────────────────────────────────────────────────────────────
const spark = () => svg(24, 24, `<path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="#fff6c0" stroke="#ffb02e" stroke-width="1.4" stroke-linejoin="round"/>`);
function steam() {
    const defs = `<radialGradient id="s"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".6" stop-color="#f1f4f8" stop-opacity=".5"/><stop offset="1" stop-color="#e2e8f0" stop-opacity="0"/></radialGradient>`;
    return svg(64, 64, [[32, 34, 24], [22, 40, 16], [43, 38, 16], [30, 22, 14], [40, 24, 11]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#s)"/>`).join(''), defs);
}
function dust() {
    const defs = `<radialGradient id="d"><stop offset="0" stop-color="#d9d1c4" stop-opacity=".9"/><stop offset=".65" stop-color="#bdb4a6" stop-opacity=".5"/><stop offset="1" stop-color="#a39a8c" stop-opacity="0"/></radialGradient>`;
    return svg(64, 64, [[32, 36, 22], [20, 42, 14], [45, 42, 15], [32, 26, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#d)"/>`).join(''), defs);
}
const sauce = () => svg(24, 28, `<path d="M12 2 C16 10 21 15 21 19 A9 9 0 0 1 3 19 C3 15 8 10 12 2 Z" fill="#d6302a" ${stroke(1.6)}/><ellipse cx="8.4" cy="17" rx="2" ry="3.2" fill="#ff9a8a" opacity=".85" transform="rotate(20 8.4 17)"/>`);
const crumb = () => svg(16, 16, `<path d="M3 5 L9 2 L14 6 L12 12 L5 14 L2 10 Z" fill="#d4953f" ${stroke(1.4)}/><path d="M5 6 L9 4" stroke="#fbe0a0" stroke-width="1.4" stroke-linecap="round"/>`);
const cheese = () => svg(20, 20, `<path d="M10 2 C15 2 18 6 17 11 C16 16 12 18 8 17 C3 16 2 11 4 7 C5 4 7 2 10 2 Z" fill="#ffd04d" ${stroke(1.6)}/><ellipse cx="7.5" cy="6.5" rx="2.6" ry="1.8" fill="#fff2b0"/>`);
const ring = () => svg(96, 96, `<ellipse cx="48" cy="48" rx="44" ry="44" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="48" cy="48" rx="36" ry="36" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>`);

// ── Output ─────────────────────────────────────────────────────────────────────────────────────────────
const frames = {};
const add = (name, s, w, h) => { frames[name] = { svg: s, w, h }; };
add('manhole_back', manholeBack(), HW, HH);
add('manhole_front', manholeFront(), HW, HH);
add('manhole_lid', lid(), LW, LH);
add('manhole_eyes', eyes(), 64, 24);
add('manhole_glow', glow(), 192, 192);
add('pizza_emerge_0', pizza(PCY + 56, 'squint', { sx: 0.96, sy: 1.1 }), PW, PH);
add('pizza_emerge_1', pizza(PCY + 30, 'squint', { sx: 0.9, sy: 1.18 }), PW, PH);
add('pizza_emerge_2', pizza(PCY + 4, 'angry', { sx: 0.93, sy: 1.12, drips: 14 }), PW, PH);
add('pizza_idle', pizza(PCY - 22, 'angry', { drips: 20 }), PW, PH);
add('pizza_grab', pizza(PCY - 34, 'glare', { sx: 1.04, sy: 1.0, drips: 26 }), PW, PH);
add('pizza_miss', pizza(PCY - 24, 'furious', { sx: 1.03, sy: 0.98, drips: 16 }), PW, PH);
add('pizza_dive', pizza(PCY + 6, 'ouch', { sx: 0.92, sy: 1.1 }), PW, PH);
add('pizza_hand_open', hand('open'), 64, 72);
add('pizza_hand_fist', hand('fist'), 64, 72);
add('pizza_arm', arm(), 26, 64);
add('fx_spark', spark(), 24, 24);
add('fx_steam', steam(), 64, 64);
add('fx_dust', dust(), 64, 64);
add('fx_sauce', sauce(), 24, 28);
add('fx_crumb', crumb(), 16, 16);
add('fx_cheese', cheese(), 20, 20);
add('fx_ring', ring(), 96, 96);

const png = {};
for (const [name, fr] of Object.entries(frames)) {
    const buf = new Resvg(fr.svg).render().asPng();
    png[name] = buf;
    fs.writeFileSync(path.join(OUT, name + '.png'), buf);
}

let atlas = '';
for (const name of Object.keys(frames)) {
    atlas += `animations {\n  id: "${name}"\n  images {\n    image: "/assets/manhole/${name}.png"\n  }\n  playback: PLAYBACK_NONE\n  fps: 1\n  flip_horizontal: 0\n  flip_vertical: 0\n}\n`;
}
atlas += 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n';
fs.writeFileSync(path.join(ROOT, 'main', 'manhole.atlas'), atlas);

// ── One preview sheet: x1 row of everything, x4 rows of key frames, on the real sidewalk ──────────────────────
const bgPng = fs.readFileSync(path.join(ROOT, 'assets', 'coastal_bg.png')).toString('base64');
const W = 2000;
const b64 = n => png[n].toString('base64');
let x = 16, y = 40, rowH = 0, body = '';
const label = (t, ly) => `<text x="16" y="${ly}" font-family="Arial" font-size="20" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke" font-weight="bold">${t}</text>`;
function place(name, k, glowAdd) {
    const fr = frames[name], w = fr.w * k, h = fr.h * k;
    if (x + w > W - 16) { x = 16; y += rowH + 14; rowH = 0; }
    body += `<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/png;base64,${b64(name)}"/>`;
    x += w + 14; rowH = Math.max(rowH, h);
}
body += label('x1', 26);
Object.keys(frames).forEach(n => { if (n !== 'manhole_glow') place(n, 1); });
y += rowH + 44; x = 16; rowH = 0;
body += label('x4 key frames', y - 14);
['manhole_back', 'manhole_front', 'manhole_lid', 'pizza_emerge_1', 'pizza_idle', 'pizza_grab', 'pizza_miss', 'pizza_dive', 'pizza_hand_open', 'pizza_hand_fist', 'pizza_arm'].forEach(n => place(n, 4));
const H = y + rowH + 20;
// the closed manhole (back + lid) and the open one with the pizza, as the game draws them
const comp = (cx, cy, k, parts) => parts.map(([n, dx, dy]) => `<image x="${cx + (dx - frames[n].w / 2) * k}" y="${cy + (dy - frames[n].h / 2) * k}" width="${frames[n].w * k}" height="${frames[n].h * k}" href="data:image/png;base64,${b64(n)}"/>`).join('');
const gl = (cx, cy, k) => `<image x="${cx - 96 * k}" y="${cy - 96 * k}" width="${192 * k}" height="${192 * k}" style="mix-blend-mode:screen" href="data:image/png;base64,${b64('manhole_glow')}"/>`;
const yy = H + 20;
body += label('in game: closed / alert / open + pizza (x3)', yy);
const cyc = yy + 230;
body += comp(220, cyc, 3, [['manhole_back', 0, 0], ['manhole_front', 0, 0], ['manhole_lid', 0, 2]]);
body += comp(620, cyc, 3, [['manhole_back', 0, 0], ['manhole_lid', 3, 2], ['manhole_front', 0, 0], ['manhole_eyes', 0, 16]]);
body += gl(1020, cyc, 3) + comp(1020, cyc, 3, [['manhole_back', 0, 0], ['pizza_idle', 0, -40], ['manhole_front', 0, 0]]);
body += gl(1420, cyc, 3) + comp(1420, cyc, 3, [['manhole_back', 0, 0], ['pizza_miss', 0, -40], ['manhole_front', 0, 0]]);
const total = yy + 480;
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${total}" viewBox="0 0 ${W} ${total}">
  <defs><pattern id="bg" width="240" height="240" patternUnits="userSpaceOnUse"><rect width="240" height="240" fill="#8a8686"/><path d="M0 0H240M0 0V240" stroke="#a3a0a0" stroke-width="5"/><path d="M0 120H240M120 0V120" stroke="#777373" stroke-width="3"/></pattern></defs>
  <rect width="${W}" height="${total}" fill="url(#bg)"/>${body}</svg>`;
fs.writeFileSync(path.join(ROOT, 'manhole_preview.png'), new Resvg(sheet).render().asPng());
console.log('manhole sprites:', Object.keys(frames).length);
