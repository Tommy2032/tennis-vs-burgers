#!/usr/bin/env node
// tools/render_intro.js
// Dev-only: draws the layered art of the intro cutscene (Tom's room at night + the evil burger) as SVG and rasterises it
// with resvg. These are PLACEHOLDER layers with final names: replace any PNG in assets/intro/ with real art of the same
// name and size, or edit the box in main/intro/intro_art.lua if the size changes.
//
// Writes:
//   assets/intro/*.png                 layers + small generic sprites
//   main/intro/intro.atlas             everything except the room
//   main/intro/intro_room.atlas        the 720x1680 room (own atlas: it is big)
//   main/intro/intro_art.lua           GENERATED layout: design-canvas box + texture resolution of every layer, anchor points
//   tools/preview_intro.png            static composite of the scene, to eyeball the composition
//
//     node tools/render_intro.js      (from the project root; needs `cd tools && npm install` once)
//
// Design canvas: 720 x 1680 units, y DOWN (SVG). 9:16 shows the middle 720x1280 (y 200..1480), 9:21 shows all of it.
// Every scene layer is drawn in canvas coordinates; the layer's PNG is the crop of its box at `res` px per unit.
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'intro');
const LUA_DIR = path.join(ROOT, 'main', 'intro');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(LUA_DIR, { recursive: true });

const CW = 720, CH = 1680;
const INK = '#16120f';

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f1 = v => Math.round(v * 10) / 10;

// ── Anchor points (canvas units) shared by the art and the code ────────────────────────────────────────────────────
const WIN = { x: 360, y: 230, w: 300, h: 410 };          // window opening
const P = {
    window: WIN,
    lamp_pivot: [170, 0],                                 // cord attachment (lamp swings around it)
    lamp_bulb: [170, 452],
    desk_light: [320, 980],                               // centre of the warm light pool on the desk
    head_pivot: [330, 812],                               // neck: the head turns / nods around it
    eye_l: [296, 724], eye_r: [364, 724],
    brow_l: [296, 692], brow_r: [364, 692],
    mouth: [330, 786],
    sweat: [400, 676],
    shoulder_l: [205, 860], shoulder_r: [455, 860],
    burger: [510, 470],
    burger_eye_l: [466, 428], burger_eye_r: [554, 428],
    clock: [118, 340],                                    // left of the window, just behind the lamp shade
    papers: [[190, 984, -14], [246, 978, 9], [446, 990, -6]],   // x, y, rotation (deg)
    ring: [522, 984],
};

const layers = {};          // name -> { box:[x,y,w,h], res, svg(body) }
function layer(name, box, res, body) { layers[name] = { box, res, body }; }
// generic sprites: drawn in their own 0..w,0..h space
const sprites = {};
function sprite(name, w, h, res, body) { sprites[name] = { w, h, res, body }; }

const svgDoc = (vb, pw, ph, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${vb.join(' ')}">${body}</svg>`;

// ═════════════════════════════════════════════ ROOM ═════════════════════════════════════════════
function roomBody() {
    const R = rng(7);
    const W = WIN;
    // floor planks converge to a vanishing point behind Tom
    const VP = [360, 760], FY = 1186;
    let planks = '';
    for (let i = -12; i <= 12; i++) {
        const xb = 360 + i * 74, xt = VP[0] + (xb - VP[0]) * (FY - VP[1]) / (CH - VP[1]);
        if (Math.max(xt, xb) < 0 || Math.min(xt, xb) > CW) continue;      // fully outside: resvg panics on it under a mask
        planks += `<path d="M${f1(xt)} ${FY} L${f1(xb)} ${CH}" stroke="#140c07" stroke-width="2.2" opacity=".8"/>`;
        planks += `<path d="M${f1(xt + 2)} ${FY} L${f1(xb + 3)} ${CH}" stroke="#6b5038" stroke-width="1" opacity=".35"/>`;
    }
    for (let k = 0; k < 26; k++) {                       // plank ends
        const y = FY + 20 + R() * (CH - FY - 30), i = Math.floor(R() * 24) - 12;
        const t = (y - VP[1]) / (CH - VP[1]);
        const xa = VP[0] + i * 74 * t, xb2 = VP[0] + (i + 1) * 74 * t;
        if (xb2 < 0 || xa > CW) continue;
        planks += `<path d="M${f1(xa)} ${f1(y)} L${f1(xb2)} ${f1(y + 0.8)}" stroke="#140c07" stroke-width="1.6" opacity=".7"/>`;
    }
    // cracks
    const crack = (pts, w = 2) => {
        const d = 'M' + pts.map(p => p.join(' ')).join(' L');
        return `<path d="${d}" stroke="#0e1210" stroke-width="${w}" fill="none" stroke-linejoin="round"/>` +
            `<path d="${d}" stroke="#9aa89c" stroke-width="1" fill="none" opacity=".25" transform="translate(1.2 1.2)"/>`;
    };
    // peeling paint: torn edge with a curled flap
    const peel = (pts, flap) => {
        const d = 'M' + pts.map(p => p.join(' ')).join(' L') + ' Z';
        return `<path d="${d}" fill="#9a8e78"/>` +
            `<path d="${d}" fill="url(#plasterN)" opacity=".55"/>` +
            `<path d="${d}" fill="none" stroke="#1a1f1c" stroke-width="3" opacity=".75"/>` +
            `<path d="${flap}" fill="#62756a" stroke="#1a1f1c" stroke-width="1.6"/>` +
            `<path d="${flap}" fill="#000" opacity=".25" transform="translate(4 6)"/>`;
    };
    let bricks = '';
    for (let r = 0; r < 7; r++) for (let c = -1; c < 5; c++) {
        const x = 552 + c * 34 + (r % 2) * 17, y = 880 + r * 17;
        bricks += `<rect x="${x}" y="${y}" width="31" height="14" rx="1.5" fill="${['#6e3a2b', '#7d4331', '#5f3125'][(r + c + 3) % 3]}"/>`;
    }
    // chips in the window paint
    let chips = '';
    for (let k = 0; k < 22; k++) {
        const side = k % 4; let x, y;
        if (side === 0) { x = 340 + R() * 340; y = 210 + R() * 16; } else if (side === 1) { x = 340 + R() * 340; y = 642 + R() * 14; }
        else if (side === 2) { x = 340 + R() * 16; y = 220 + R() * 420; } else { x = 664 + R() * 16; y = 220 + R() * 420; }
        const s = 3 + R() * 6;
        chips += `<path d="M${f1(x)} ${f1(y)} l${f1(s)} ${f1(s * 0.3)} l${f1(-s * 0.4)} ${f1(s * 0.8)} z" fill="#3b2818" opacity=".85"/>`;
    }
    return `
  <defs>
    <pattern id="wp" width="44" height="60" patternUnits="userSpaceOnUse">
      <rect width="44" height="60" fill="#44534c"/><rect x="0" width="13" height="60" fill="#4b5c54"/>
      <path d="M30 14 q5 8 0 16 q-5 -8 0 -16 z M30 44 q5 8 0 16 q-5 -8 0 -16 z" fill="#52645a"/>
    </pattern>
    <filter id="grime" filterUnits="userSpaceOnUse" x="0" y="0" width="${CW}" height="${CH}">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.018" numOctaves="4" seed="11"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.10  0 0 0 0 0.10  0 0 0 0 0.06  2.6 0 0 0 -1.0"/>
    </filter>
    <filter id="speck" filterUnits="userSpaceOnUse" x="0" y="0" width="${CW}" height="${CH}">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -1.6"/>
    </filter>
    <pattern id="plasterN" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="4" r="1.2" fill="#6e6452"/><circle cx="11" cy="9" r="1" fill="#b8ad96"/><circle cx="6" cy="13" r=".9" fill="#6e6452"/>
    </pattern>
    <filter id="b2"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="b8"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="b30"><feGaussianBlur stdDeviation="30"/></filter>
    <linearGradient id="ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b201e"/><stop offset="1" stop-color="#363d39"/></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4230"/><stop offset=".4" stop-color="#3c2a1d"/><stop offset="1" stop-color="#160e09"/></linearGradient>
    <radialGradient id="lampL" cx="250" cy="760" r="640" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#f3c07a" stop-opacity=".42"/><stop offset=".45" stop-color="#a67a45" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vig" cx="340" cy="820" r="900" gradientUnits="userSpaceOnUse">
      <stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".82"/>
    </radialGradient>
    <linearGradient id="frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c2baa6"/><stop offset="1" stop-color="#8d8572"/></linearGradient>
    <mask id="hole" maskUnits="userSpaceOnUse" x="0" y="0" width="${CW}" height="${CH}">
      <rect width="${CW}" height="${CH}" fill="#fff"/><rect x="${W.x}" y="${W.y}" width="${W.w}" height="${W.h}" fill="#000"/>
    </mask>
  </defs>
  <g mask="url(#hole)">
    <rect width="${CW}" height="${CH}" fill="url(#wp)"/>
    <rect width="${CW}" height="${CH}" filter="url(#grime)"/>
    <!-- damp stains -->
    <g filter="url(#b8)" opacity=".55">
      <ellipse cx="520" cy="760" rx="120" ry="70" fill="#5b4a2a"/><ellipse cx="60" cy="230" rx="110" ry="140" fill="#4f4227"/>
      <ellipse cx="700" cy="1010" rx="70" ry="160" fill="#4a3d24"/><ellipse cx="300" cy="190" rx="90" ry="40" fill="#4f4227"/>
    </g>
    <g fill="none" stroke="#2c2414" stroke-width="3" opacity=".45" filter="url(#b2)">
      <ellipse cx="520" cy="760" rx="128" ry="76"/><ellipse cx="60" cy="230" rx="116" ry="146"/><ellipse cx="700" cy="1010" rx="76" ry="166"/>
    </g>
    <!-- ceiling + cornice -->
    <rect width="${CW}" height="150" fill="url(#ceil)"/>
    <rect y="150" width="${CW}" height="16" fill="#59605a"/><rect y="164" width="${CW}" height="6" fill="#141816" opacity=".7"/>
    ${crack([[0, 90], [60, 100], [110, 84], [190, 112], [240, 104]], 1.6)}
    <!-- peeling paint / plaster / brick -->
    <g>
      <clipPath id="brickClip"><path d="M556 884 L620 872 L654 900 L648 968 L600 1002 L560 980 Z"/></clipPath>
      <path d="M548 876 L626 862 L662 896 L656 974 L604 1010 L552 986 Z" fill="#9a8e78"/>
      <g clip-path="url(#brickClip)"><rect x="550" y="870" width="110" height="140" fill="#2a1712"/>${bricks}</g>
      <path d="M548 876 L626 862 L662 896 L656 974 L604 1010 L552 986 Z" fill="none" stroke="#1a1f1c" stroke-width="3"/>
      <path d="M604 1010 Q622 1030 648 1022 Q640 996 656 974 Z" fill="#62756a" stroke="#1a1f1c" stroke-width="1.6"/>
    </g>
    ${peel([[250, 1080], [300, 1066], [330, 1100], [300, 1130], [258, 1122]], 'M300 1130 Q318 1146 336 1136 Q322 1120 330 1100 Z')}
    ${crack([[W.x, W.y + W.h], [336, 690], [348, 740], [318, 790], [326, 840]])}
    ${crack([[W.x + W.w, W.y], [690, 196], [702, 150], [720, 132]])}
    ${crack([[W.x + W.w, W.y + W.h], [686, 700], [676, 760], [700, 820], [694, 880]], 1.6)}
    ${crack([[40, 520], [70, 560], [64, 610], [96, 660]], 1.4)}
    <!-- torn tennis poster (a nod to the game) -->
    <g transform="rotate(-4 105 780)">
      <path d="M44 694 L170 690 L172 820 L138 836 L120 862 L46 866 Z" fill="#c4b48b"/>
      <path d="M44 694 L170 690 L172 820 L138 836 L120 862 L46 866 Z" fill="#6b5a3a" opacity=".25" filter="url(#b2)"/>
      <circle cx="104" cy="752" r="34" fill="#b9c437"/><path d="M76 734 Q104 752 76 772 M132 734 Q104 752 132 772" stroke="#f1f0d0" stroke-width="3" fill="none"/>
      <rect x="62" y="800" width="86" height="9" fill="#7b2c22"/><rect x="62" y="816" width="60" height="6" fill="#7b2c22" opacity=".7"/>
      <rect x="92" y="684" width="26" height="12" fill="#d8d2b8" opacity=".75" transform="rotate(8 105 690)"/>
      <path d="M138 836 L172 820 L160 846 Z" fill="#8a7b58"/>
    </g>
    <!-- baseboard + floor -->
    <rect y="1160" width="${CW}" height="28" fill="#4c3d30"/><rect y="1160" width="${CW}" height="4" fill="#857058"/>
    <rect y="${FY}" width="${CW}" height="${CH - FY}" fill="url(#floor)"/>
    ${planks}
    <!-- window frame + sill -->
    <rect x="338" y="208" width="344" height="454" fill="url(#frame)"/>
    <rect x="352" y="222" width="316" height="426" fill="#5f5848"/>
    <rect x="338" y="208" width="344" height="454" fill="none" stroke="#2a2620" stroke-width="2.5"/>
    ${chips}
    <path d="M338 662 L682 662 L698 674 L322 674 Z" fill="#cfc7b2"/><rect x="322" y="674" width="376" height="14" fill="#8f8772"/>
    <rect x="322" y="688" width="376" height="14" fill="#000" opacity=".45" filter="url(#b2)"/>
    ${crack([[680, 300], [668, 330], [676, 352]], 1.4)}
    <!-- the wall clock is a separate sprite; its dark halo stays on the wall -->
    <circle cx="${P.clock[0] + 4}" cy="${P.clock[1] + 6}" r="43" fill="#000" opacity=".4" filter="url(#b2)"/>    <!-- Tom's soft shadow on the wall (lamp is upper-left) -->
    <ellipse cx="440" cy="850" rx="170" ry="210" fill="#000" opacity=".28" filter="url(#b30)"/>
    <rect width="${CW}" height="${CH}" filter="url(#speck)" opacity=".18"/>
    <rect width="${CW}" height="${CH}" fill="url(#lampL)"/>
    <rect width="${CW}" height="${CH}" fill="url(#vig)"/>
  </g>`;
}
layer('intro_room', [0, 0, CW, CH], 1, roomBody());

// ═════════════════════════════════════════════ WINDOW ═════════════════════════════════════════════
function skyBody() {
    const R = rng(21), W = WIN;
    // spruce silhouette: a trunk tip plus tiers of drooping, ragged branches, wider towards the ground
    const spruce = (x, base, h, w) => {
        const tiers = 7 + Math.floor(h / 40), top = base - h;
        let L = [], Rr = [];
        for (let k = 0; k <= tiers; k++) {
            const t = k / tiers, y = top + t * h * 0.94, half = w * 0.5 * Math.pow(t, 0.9) * (0.8 + R() * 0.35);
            const droop = 4 + t * 10;
            L.push(`L${f1(x - half)} ${f1(y + droop)} L${f1(x - half * (0.35 + R() * 0.2))} ${f1(y + droop * 0.4)}`);
            Rr.unshift(`L${f1(x + half * (0.35 + R() * 0.2))} ${f1(y + droop * 0.4)} L${f1(x + half)} ${f1(y + droop)}`);
        }
        return `M${f1(x)} ${f1(top)} ` + L.join(' ') + ` L${f1(x - 2)} ${f1(base + 6)} L${f1(x + 2)} ${f1(base + 6)} ` + Rr.join(' ') + ' Z';
    };
    // three depth rows: far = foggy and pale, near = black and tall
    const row = (base, hMin, hMax, step, color, opacity) => {
        let d = '';
        for (let x = W.x - 20 + R() * step; x < W.x + W.w + 30; x += step * (0.6 + R() * 0.8)) {
            const h = hMin + R() * (hMax - hMin);
            d += spruce(x, base + R() * 10, h, h * (0.34 + R() * 0.1)) + ' ';
        }
        return `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
    };
    const ground = W.y + W.h;
    const forest =
        `<g filter="url(#sb1)">${row(ground - 120, 50, 90, 16, '#263046', 0.6)}</g>` +
        `<rect x="${W.x}" y="${ground - 150}" width="${W.w}" height="80" fill="#3a4660" opacity=".22" filter="url(#sb12)"/>` +
        row(ground - 60, 90, 150, 24, '#151c29', 0.95) +
        `<rect x="${W.x}" y="${ground - 80}" width="${W.w}" height="50" fill="#2e3a50" opacity=".25" filter="url(#sb12)"/>` +
        row(ground + 4, 180, 280, 44, '#06090f', 1);
    return `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b14"/><stop offset=".7" stop-color="#151d2b"/><stop offset="1" stop-color="#22283a"/></linearGradient>
    <filter id="sb12"><feGaussianBlur stdDeviation="12"/></filter><filter id="sb1"><feGaussianBlur stdDeviation="1.2"/></filter>
  </defs>
  <rect x="${W.x}" y="${W.y}" width="${W.w}" height="${W.h}" fill="url(#sky)"/>
  <g filter="url(#sb12)" opacity=".8">
    <ellipse cx="420" cy="290" rx="120" ry="40" fill="#1e2636"/><ellipse cx="600" cy="340" rx="110" ry="36" fill="#1a2232"/>
    <ellipse cx="480" cy="390" rx="140" ry="30" fill="#161d2b"/>
  </g>
  <ellipse cx="560" cy="300" rx="60" ry="26" fill="#3a4660" opacity=".35" filter="url(#sb12)"/>
  ${forest}
  <rect x="${W.x}" y="${W.y}" width="${W.w}" height="${W.h}" fill="#8a9ab8" opacity=".06"/>`;
}
layer('intro_sky', [WIN.x, WIN.y, WIN.w, WIN.h], 1, skyBody());

function mullions(broken) {
    const W = WIN, cx = W.x + W.w / 2, cy = W.y + W.h / 2 + 4;
    const bar = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#aea690"/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#2a2620" stroke-width="1.5"/>`;
    if (!broken) return bar(cx - 6, W.y, 12, W.h) + bar(W.x, cy - 6, W.w, 12) +
        `<rect x="${cx - 6}" y="${W.y}" width="4" height="${W.h}" fill="#d6cfba" opacity=".6"/>`;
    // jagged stubs left in the frame
    return `<path d="M${cx - 6} ${W.y} L${cx + 6} ${W.y} L${cx + 6} ${W.y + 58} L${cx} ${W.y + 70} L${cx - 6} ${W.y + 52} Z" fill="#aea690" stroke="#2a2620" stroke-width="1.5"/>` +
        `<path d="M${cx - 6} ${W.y + W.h} L${cx + 6} ${W.y + W.h} L${cx + 6} ${W.y + W.h - 40} L${cx - 2} ${W.y + W.h - 52} L${cx - 6} ${W.y + W.h - 36} Z" fill="#aea690" stroke="#2a2620" stroke-width="1.5"/>` +
        `<path d="M${W.x} ${cy - 6} L${W.x + 44} ${cy - 6} L${W.x + 36} ${cy} L${W.x + 48} ${cy + 6} L${W.x} ${cy + 6} Z" fill="#aea690" stroke="#2a2620" stroke-width="1.5"/>` +
        `<path d="M${W.x + W.w} ${cy - 6} L${W.x + W.w - 30} ${cy - 6} L${W.x + W.w - 40} ${cy + 2} L${W.x + W.w - 26} ${cy + 6} L${W.x + W.w} ${cy + 6} Z" fill="#aea690" stroke="#2a2620" stroke-width="1.5"/>`;
}

function glassBody() {
    const R = rng(33), W = WIN;
    let drops = '';
    for (let k = 0; k < 110; k++) {
        const x = W.x + R() * W.w, y = W.y + R() * W.h, r = 1.2 + R() * R() * 4;
        if (R() < 0.25) drops += `<path d="M${f1(x)} ${f1(y)} q${f1((R() - 0.5) * 6)} ${f1(-20 - R() * 40)} ${f1((R() - 0.5) * 4)} ${f1(-40 - R() * 60)}" stroke="#c8dcf0" stroke-width="${f1(r * 0.7)}" opacity=".12" fill="none"/>`;
        drops += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * 1.15)}" fill="#c8dcf0" fill-opacity=".16" stroke="#000" stroke-opacity=".3" stroke-width=".6"/>` +
            `<circle cx="${f1(x - r * 0.35)}" cy="${f1(y - r * 0.4)}" r="${f1(Math.max(0.5, r * 0.3))}" fill="#fff" opacity=".55"/>`;
    }
    return `
  <defs>
    <linearGradient id="refl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="gb6"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>
  <rect x="${W.x}" y="${W.y}" width="${W.w}" height="${W.h}" fill="#9fb8d0" opacity=".08"/>
  <path d="M${W.x + 40} ${W.y} L${W.x + 120} ${W.y} L${W.x + 10} ${W.y + W.h} L${W.x - 70} ${W.y + W.h} Z" fill="url(#refl)"/>
  <path d="M${W.x + 170} ${W.y} L${W.x + 200} ${W.y} L${W.x + 100} ${W.y + W.h} L${W.x + 70} ${W.y + W.h} Z" fill="url(#refl)"/>
  <rect x="${W.x}" y="${W.y + W.h - 26}" width="${W.w}" height="26" fill="#dfe8f0" opacity=".12" filter="url(#gb6)"/>
  ${drops}
  <g stroke="#e8f2ff" stroke-width="1" opacity=".45" fill="none">
    <path d="M600 300 L628 276 M600 300 L640 306 M600 300 L590 262 M600 300 L578 330 M600 300 L622 338"/>
    <path d="M612 290 Q618 300 612 312 Q600 318 590 310"/>
  </g>
  ${mullions(false)}`;
}
layer('intro_glass', [WIN.x, WIN.y, WIN.w, WIN.h], 1, glassBody());

function brokenBody() {
    const W = WIN, x0 = W.x, y0 = W.y, x1 = W.x + W.w, y1 = W.y + W.h;
    const shard = d => `<path d="${d}" fill="#b4cbe2" fill-opacity=".22" stroke="#eef6ff" stroke-opacity=".7" stroke-width="1.2"/>`;
    return [
        shard(`M${x0} ${y0} L${x0 + 70} ${y0} L${x0 + 30} ${y0 + 40} L${x0 + 18} ${y0 + 110} L${x0} ${y0 + 140} Z`),
        shard(`M${x1} ${y0} L${x1 - 90} ${y0} L${x1 - 60} ${y0 + 22} L${x1 - 24} ${y0 + 30} L${x1 - 10} ${y0 + 90} L${x1} ${y0 + 96} Z`),
        shard(`M${x0} ${y1} L${x0} ${y1 - 120} L${x0 + 26} ${y1 - 70} L${x0 + 60} ${y1 - 40} L${x0 + 110} ${y1} Z`),
        shard(`M${x1} ${y1} L${x1 - 130} ${y1} L${x1 - 90} ${y1 - 20} L${x1 - 40} ${y1 - 64} L${x1} ${y1 - 160} Z`),
        shard(`M${x0 + 150} ${y0} L${x0 + 196} ${y0} L${x0 + 172} ${y0 + 34} Z`),
        shard(`M${x0} ${y0 + 210} L${x0 + 24} ${y0 + 230} L${x0} ${y0 + 260} Z`),
        mullions(true),
    ].join('');
}
layer('intro_window_broken', [WIN.x, WIN.y, WIN.w, WIN.h], 1, brokenBody());

// ═════════════════════════════════════════════ LAMP ═════════════════════════════════════════════
layer('intro_lamp', [100, 0, 140, 470], 1.5, `
  <defs>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2c4034"/><stop offset=".35" stop-color="#5f7c66"/><stop offset="1" stop-color="#1f2e25"/></linearGradient>
    <radialGradient id="bulb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe8"/><stop offset=".6" stop-color="#ffe2a0"/><stop offset="1" stop-color="#e0a050"/></radialGradient>
  </defs>
  <path d="M170 0 L170 360" stroke="#141414" stroke-width="3"/>
  <path d="M170 0 L170 360" stroke="#555" stroke-width="1" opacity=".5" transform="translate(-.8 0)"/>
  <rect x="160" y="352" width="20" height="20" rx="3" fill="#262626"/><rect x="163" y="354" width="5" height="16" fill="#555" opacity=".6"/>
  <path d="M150 368 L190 368 L238 448 Q170 460 102 448 Z" fill="url(#shade)" stroke="${INK}" stroke-width="2"/>
  <path d="M160 372 L168 372 L132 446 L118 446 Z" fill="#9fbfa6" opacity=".35"/>
  <ellipse cx="170" cy="448" rx="68" ry="10" fill="#141c17" stroke="${INK}" stroke-width="2"/>
  <ellipse cx="170" cy="450" rx="58" ry="6.5" fill="#ffd98a"/>
  <ellipse cx="170" cy="452" rx="18" ry="11" fill="url(#bulb)"/>`);

// ═════════════════════════════════════════════ FURNITURE ═════════════════════════════════════════════
layer('intro_chair', [185, 700, 290, 640], 1, `
  <defs><linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7c5634"/><stop offset=".5" stop-color="#5e4026"/><stop offset="1" stop-color="#3b2717"/></linearGradient></defs>
  <g stroke="${INK}" stroke-width="2">
    <rect x="200" y="1056" width="20" height="276" rx="5" fill="url(#wood)"/><rect x="440" y="1056" width="20" height="276" rx="5" fill="url(#wood)"/>
    <rect x="198" y="722" width="24" height="330" rx="6" fill="url(#wood)"/><rect x="438" y="722" width="24" height="330" rx="6" fill="url(#wood)"/>
    <path d="M190 728 Q330 698 470 728 L470 760 Q330 732 190 760 Z" fill="#6b4a2c"/>
    <rect x="214" y="860" width="232" height="18" fill="#56391f"/>
    <path d="M192 1022 L468 1022 L472 1034 L188 1034 Z" fill="#8a6440"/>
    <rect x="188" y="1034" width="284" height="22" rx="4" fill="#5e4026"/>
  </g>
  <path d="M196 732 Q330 704 464 732" stroke="#a37a50" stroke-width="3" fill="none" opacity=".7"/>
  <rect x="201" y="728" width="5" height="320" fill="#a37a50" opacity=".45"/>`);

layer('intro_table', [30, 950, 660, 390], 1, `
  <defs>
    <linearGradient id="ttop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b4130"/><stop offset="1" stop-color="#82603f"/></linearGradient>
    <linearGradient id="tsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="leg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6d4c30"/><stop offset="1" stop-color="#3a2717"/></linearGradient>
  </defs>
  <rect x="110" y="1000" width="16" height="240" fill="#2e1f13" stroke="${INK}" stroke-width="1.5"/>
  <rect x="594" y="1000" width="16" height="240" fill="#2e1f13" stroke="${INK}" stroke-width="1.5"/>
  <rect x="36" y="1030" width="648" height="30" fill="url(#tsh)"/>
  <path d="M54 1030 L82 1030 L78 1334 L60 1334 Z" fill="url(#leg)" stroke="${INK}" stroke-width="2"/>
  <path d="M638 1030 L666 1030 L660 1334 L642 1334 Z" fill="url(#leg)" stroke="${INK}" stroke-width="2"/>
  <path d="M72 958 L648 958 L684 1000 L36 1000 Z" fill="url(#ttop)" stroke="${INK}" stroke-width="2"/>
  <g stroke="#3e2a1b" stroke-width="1.2" opacity=".6" fill="none">
    <path d="M90 968 Q300 962 640 970"/><path d="M70 980 Q360 974 660 984"/><path d="M58 992 Q300 986 672 994"/>
    <path d="M300 966 l30 6 M480 984 l40 -4 M150 990 l26 2"/>
  </g>
  <ellipse cx="600" cy="972" rx="22" ry="6" fill="none" stroke="#3a2617" stroke-width="2.5" opacity=".7"/>
  <rect x="36" y="1000" width="648" height="30" fill="#4b3424" stroke="${INK}" stroke-width="2"/>
  <rect x="38" y="1001" width="644" height="3" fill="#a0805a" opacity=".7"/>
  <path d="M120 1012 l30 4 M400 1018 l50 -3" stroke="#2a1b10" stroke-width="1.4"/>`);

layer('intro_ring', [484, 962, 76, 44], 1.5, `
  <ellipse cx="524" cy="990" rx="33" ry="12" fill="#000" opacity=".35"/>
  <ellipse cx="522" cy="984" rx="30" ry="12.5" fill="none" stroke="#7a1410" stroke-width="10"/>
  <ellipse cx="522" cy="983" rx="30" ry="12.5" fill="none" stroke="#d9302a" stroke-width="7"/>
  <path d="M496 978 Q510 972 530 972" stroke="#ff8a7a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);

// old school-style wall clock: wooden rim, aged dial, painted hour + minute hands (11:50); the second hand is a node
layer('intro_clock', [P.clock[0] - 44, P.clock[1] - 44, 88, 88], 2.5, (() => {
    const [cx, cy] = P.clock, RF = 33;                                       // RF: dial radius
    const pt = (deg, r) => [f1(cx + Math.sin(deg * Math.PI / 180) * r), f1(cy - Math.cos(deg * Math.PI / 180) * r)];
    let ticks = '', nums = '';
    for (let i = 0; i < 60; i++) {
        const big = i % 5 === 0, [x0, y0] = pt(i * 6, big ? RF - 6.5 : RF - 3.2), [x1, y1] = pt(i * 6, RF - 1.2);
        ticks += `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="#1e1a16" stroke-width="${big ? 1.9 : 0.6}"/>`;
    }
    for (let h = 1; h <= 12; h++) {
        const [x, y] = pt(h * 30, RF - 12.5);
        nums += `<text x="${x}" y="${f1(+y + 2.9)}" text-anchor="middle" font-family="Georgia, Times New Roman, serif" font-size="${h % 3 ? 7 : 8.4}" fill="#1e1a16">${h}</text>`;
    }
    // hand pointing up from the centre, rotated to deg
    const hand = (deg, len, w, tail) => `<g transform="rotate(${deg} ${cx} ${cy})">` +
        `<path d="M${cx} ${f1(cy - len)} L${f1(cx + w * 0.55)} ${f1(cy - len * 0.72)} L${f1(cx + w * 0.3)} ${f1(cy - len * 0.55)} ` +
        `L${f1(cx + w * 0.5)} ${cy + tail} L${f1(cx - w * 0.5)} ${cy + tail} L${f1(cx - w * 0.3)} ${f1(cy - len * 0.55)} L${f1(cx - w * 0.55)} ${f1(cy - len * 0.72)} Z" fill="#14110e"/></g>`;
    const shadow = (deg, len, w, tail) => `<g opacity=".28" transform="translate(1.4 1.8)">${hand(deg, len, w, tail)}</g>`;
    return `
  <defs>
    <linearGradient id="ckRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5a34"/><stop offset=".45" stop-color="#5a3519"/><stop offset="1" stop-color="#2a170a"/></linearGradient>
    <linearGradient id="ckRimIn" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#a87444"/><stop offset="1" stop-color="#2c1a0c"/></linearGradient>
    <radialGradient id="ckDial" cx=".44" cy=".4" r=".7"><stop offset="0" stop-color="#efe6cc"/><stop offset=".7" stop-color="#d8cba6"/><stop offset="1" stop-color="#a8976e"/></radialGradient>
    <radialGradient id="ckInner" cx=".5" cy=".5" r=".5"><stop offset=".86" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
    <linearGradient id="ckGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="ckGrime" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="3" seed="5"/>
      <feColorMatrix type="matrix" values="0 0 0 0 .35  0 0 0 0 .27  0 0 0 0 .12  1.6 0 0 0 -.75"/></filter>
    <clipPath id="ckFace"><circle cx="${cx}" cy="${cy}" r="${RF}"/></clipPath>
  </defs>
  <circle cx="${cx}" cy="${cy}" r="${RF + 9}" fill="url(#ckRim)" stroke="#120a04" stroke-width="1.2"/>
  <circle cx="${cx}" cy="${cy}" r="${RF + 5.5}" fill="none" stroke="#c08850" stroke-width=".8" opacity=".5"/>
  <circle cx="${cx}" cy="${cy}" r="${RF + 2.2}" fill="url(#ckRimIn)"/>
  <circle cx="${cx}" cy="${cy}" r="${RF}" fill="url(#ckDial)"/>
  <g clip-path="url(#ckFace)"><rect x="${cx - RF}" y="${cy - RF}" width="${RF * 2}" height="${RF * 2}" filter="url(#ckGrime)" opacity=".55"/></g>
  <circle cx="${cx}" cy="${cy}" r="${RF - 7.6}" fill="none" stroke="#1e1a16" stroke-width=".4" opacity=".5"/>
  ${ticks}${nums}
  <text x="${cx}" y="${cy + 13}" text-anchor="middle" font-family="Georgia, Times New Roman, serif" font-size="3.6" letter-spacing=".6" fill="#3a2e22" opacity=".8">QUARTZ</text>
  ${shadow(-5, 17, 4.2, 4)}${shadow(-60, 26, 3.2, 5)}
  ${hand(-5, 17, 4.2, 4)}${hand(-60, 26, 3.2, 5)}
  <circle cx="${cx}" cy="${cy}" r="${RF}" fill="url(#ckInner)"/>
  <path d="M${cx - RF + 3} ${cy - 6} A${RF - 3} ${RF - 3} 0 0 1 ${cx + 8} ${cy - RF + 3} L${cx + 4} ${cy - RF + 10} A${RF - 10} ${RF - 10} 0 0 0 ${cx - RF + 10} ${cy - 3} Z" fill="url(#ckGlass)"/>
  <circle cx="${cx}" cy="${cy}" r="${RF}" fill="#9fb0c0" opacity=".05"/>`;
})());

// ═════════════════════════════════════════════ TOM ═════════════════════════════════════════════
const SKIN = '#f2c49b', SKIN_D = '#d79c72', SKIN_L = '#ffe0bf';
const SHIRT = '#ece8de', SHIRT_D = '#bdb5a5';
const SHORTS = '#3d9a4c', SHORTS_D = '#2a7238', SHORTS_L = '#62be6e';
const HAIR = '#6e4426', HAIR_D = '#47291a', HAIR_L = '#9a6338';

layer('intro_tom_legs', [225, 1008, 214, 338], 1.5, (() => {
    const leg = dx => `
      <g transform="translate(${dx} 0)">
        <path d="M262 1112 Q290 1100 318 1112 Q322 1170 312 1268 L272 1268 Q258 1180 262 1112 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
        <path d="M304 1120 Q314 1180 306 1262 L312 1262 Q320 1180 316 1116 Z" fill="${SKIN_D}" opacity=".8"/>
        <ellipse cx="290" cy="1120" rx="28" ry="15" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
        <path d="M276 1116 q14 -6 28 0" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
        <rect x="270" y="1258" width="44" height="30" rx="4" fill="#f1f0ea" stroke="${INK}" stroke-width="2"/>
        <rect x="271" y="1264" width="42" height="4" fill="#d8423a"/>
        <path d="M252 1300 Q252 1282 278 1282 L306 1282 Q330 1284 330 1312 Q330 1336 300 1338 L262 1338 Q246 1336 252 1300 Z" fill="#f4f4ef" stroke="${INK}" stroke-width="2.2"/>
        <path d="M256 1326 L326 1326 Q326 1338 300 1340 L262 1340 Q252 1338 256 1326 Z" fill="#9a9a96"/>
        <path d="M268 1306 Q290 1300 314 1312" stroke="#d8423a" stroke-width="4" fill="none" stroke-linecap="round"/>
      </g>`;
    return `${leg(0)}${leg(80)}
      <path d="M234 1028 Q330 1010 426 1028 L432 1104 Q402 1122 372 1112 L338 1098 L322 1098 L288 1112 Q258 1122 228 1104 Z" fill="${SHORTS}" stroke="${INK}" stroke-width="2.4"/>
      <path d="M330 1030 L330 1098" stroke="${SHORTS_D}" stroke-width="3"/>
      <path d="M396 1032 Q420 1060 428 1100 Q412 1110 400 1108 Q404 1068 390 1032 Z" fill="${SHORTS_D}" opacity=".7"/>
      <path d="M246 1036 Q290 1028 320 1030" stroke="${SHORTS_L}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M232 1050 L230 1100 M428 1050 L430 1100" stroke="#f4f4ef" stroke-width="4"/>
      <rect x="226" y="1008" width="212" height="40" fill="url(#lsh)"/>
      <defs><linearGradient id="lsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>`;
})());

layer('intro_tom_torso', [160, 776, 340, 240], 1, `
  <defs>
    <linearGradient id="shirt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fbf8f0"/><stop offset=".55" stop-color="${SHIRT}"/><stop offset="1" stop-color="${SHIRT_D}"/></linearGradient>
    <linearGradient id="neck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKIN_D}"/><stop offset="1" stop-color="${SKIN}"/></linearGradient>
  </defs>
  <path d="M304 786 L356 786 L360 832 L300 832 Z" fill="url(#neck)" stroke="${INK}" stroke-width="2"/>
  <path d="M212 852 Q232 818 298 810 Q330 822 362 810 Q428 818 448 852 Q482 910 480 1016 L180 1016 Q178 910 212 852 Z" fill="url(#shirt)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M298 811 Q330 838 362 811" stroke="#cfc8b6" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M298 811 Q330 838 362 811" stroke="${INK}" stroke-width="1.6" fill="none"/>
  <g stroke="#b3ab99" stroke-width="2" fill="none" opacity=".75" stroke-linecap="round">
    <path d="M250 900 Q262 940 252 990"/><path d="M410 890 Q398 930 412 990"/><path d="M290 960 Q330 976 372 960"/>
  </g>
  <path d="M228 864 Q240 840 280 830" stroke="#fff" stroke-width="5" fill="none" opacity=".8" stroke-linecap="round"/>
  <text x="352" y="902" font-family="Arial Black, Arial" font-weight="900" font-size="46" fill="#c8453a" opacity=".55" transform="rotate(-6 352 902)">7</text>`);

function arm(mirror) {
    const body = `
      <path d="M186 902 Q176 940 158 974 L196 992 Q214 950 234 906 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M160 960 Q204 986 264 978 L272 1002 Q206 1012 162 998 Q150 980 160 960 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M170 994 Q210 1004 266 998" stroke="${SKIN_D}" stroke-width="4" fill="none" opacity=".8"/>
      <ellipse cx="274" cy="989" rx="22" ry="15" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M266 980 q6 8 0 18 M276 978 q6 9 0 20 M286 980 q5 8 0 17" stroke="${SKIN_D}" stroke-width="1.6" fill="none"/>
      <path d="M188 838 Q216 826 240 846 L240 904 Q212 918 180 904 Q176 866 188 838 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2.2"/>
      <path d="M182 896 Q210 908 238 898" stroke="${SHIRT_D}" stroke-width="3" fill="none"/>
      <path d="M192 846 Q206 838 222 842" stroke="#fff" stroke-width="4" fill="none" opacity=".8" stroke-linecap="round"/>`;
    return mirror ? `<g transform="translate(660 0) scale(-1 1)">${body}</g>` : body;
}
layer('intro_tom_arm_l', [146, 824, 156, 192], 1, arm(false));
layer('intro_tom_arm_r', [358, 824, 156, 192], 1, arm(true));

layer('intro_tom_head', [228, 586, 204, 250], 1.5, `
  <defs>
    <radialGradient id="face" cx="300" cy="700" r="130" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${SKIN_L}"/><stop offset=".6" stop-color="${SKIN}"/><stop offset="1" stop-color="${SKIN_D}"/></radialGradient>
    <filter id="hb3"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <ellipse cx="246" cy="738" rx="16" ry="22" fill="${SKIN}" stroke="${INK}" stroke-width="2"/><path d="M244 728 q-6 10 2 20" stroke="${SKIN_D}" stroke-width="3" fill="none"/>
  <ellipse cx="414" cy="738" rx="16" ry="22" fill="${SKIN}" stroke="${INK}" stroke-width="2"/><path d="M416 728 q6 10 -2 20" stroke="${SKIN_D}" stroke-width="3" fill="none"/>
  <ellipse cx="330" cy="736" rx="88" ry="94" fill="url(#face)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M286 818 Q330 838 374 818" stroke="${SKIN_D}" stroke-width="2.5" fill="none" opacity=".8"/>
  <ellipse cx="278" cy="770" rx="20" ry="12" fill="#f07c6c" opacity=".38" filter="url(#hb3)"/>
  <ellipse cx="382" cy="770" rx="20" ry="12" fill="#f07c6c" opacity=".38" filter="url(#hb3)"/>
  <path d="M282 746 q14 6 28 0 M350 746 q14 6 28 0" stroke="#b47a5a" stroke-width="2" fill="none" opacity=".55"/>
  <path d="M326 738 Q320 756 324 762 Q332 768 340 760" stroke="${SKIN_D}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="330" cy="750" rx="5" ry="3" fill="#fff" opacity=".45"/>
  <g fill="#b9764e" opacity=".6"><circle cx="300" cy="758" r="1.6"/><circle cx="292" cy="764" r="1.3"/><circle cx="306" cy="766" r="1.2"/><circle cx="360" cy="758" r="1.6"/><circle cx="368" cy="764" r="1.3"/><circle cx="354" cy="766" r="1.2"/></g>
  <path d="M240 724 Q232 640 290 610 Q330 588 374 606 Q430 628 422 716 Q412 684 398 676 Q404 702 384 706 Q372 670 342 668 Q350 692 330 696 Q312 666 286 674 Q292 700 272 702 Q262 684 254 692 Q248 706 240 724 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
  <path d="M262 640 Q300 606 350 610 M276 660 Q310 630 360 636 M380 624 Q406 650 410 690" stroke="${HAIR_L}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M300 676 Q312 690 318 694 M366 674 Q376 690 380 702" stroke="${HAIR_D}" stroke-width="2.5" fill="none"/>
  <path d="M322 606 Q330 586 348 590 Q336 596 338 608" fill="${HAIR}" stroke="${INK}" stroke-width="2"/>`);

// Tom looks back over his left shoulder (screen right): back of the head, ear, terrified profile
layer('intro_tom_head_turn', [228, 586, 204, 250], 1.5, `
  <defs>
    <radialGradient id="face2" cx="380" cy="720" r="120" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${SKIN_L}"/><stop offset=".6" stop-color="${SKIN}"/><stop offset="1" stop-color="${SKIN_D}"/></radialGradient>
  </defs>
  <path d="M250 740 Q244 650 320 630 Q400 620 420 690 Q434 712 426 728 Q420 742 424 752 Q418 770 404 790 Q382 826 330 828 Q262 822 250 740 Z" fill="url(#face2)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M420 690 Q436 712 426 728" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
  <ellipse cx="302" cy="748" rx="17" ry="24" fill="${SKIN}" stroke="${INK}" stroke-width="2"/><path d="M300 738 q-7 10 2 22" stroke="${SKIN_D}" stroke-width="3" fill="none"/>
  <path d="M248 750 Q232 650 300 612 Q350 590 392 612 Q420 630 414 668 Q398 650 380 652 Q386 672 366 676 Q352 650 330 660 Q320 690 318 720 Q300 706 290 724 Q296 760 270 790 Q252 776 248 750 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
  <path d="M262 700 Q270 640 320 620 M280 740 Q280 690 300 660" stroke="${HAIR_L}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
  <ellipse cx="392" cy="708" rx="12" ry="15" fill="#fff" stroke="${INK}" stroke-width="2"/>
  <circle cx="399" cy="704" r="3" fill="#1a120c"/>
  <path d="M378 684 Q392 674 408 682" stroke="${HAIR_D}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse cx="404" cy="776" rx="8" ry="11" fill="#3a0d0d" stroke="${INK}" stroke-width="1.8"/>
  <ellipse cx="376" cy="760" rx="16" ry="10" fill="#f07c6c" opacity=".3"/>`);

// ═════════════════════════════════════════════ BURGER ═════════════════════════════════════════════
function burgerBody() {
    const R = rng(55);
    let seeds = '', drops = '';
    for (let k = 0; k < 30; k++) {
        const a = -Math.PI * (0.08 + 0.84 * R()), rr = 40 + R() * 70;
        const x = 510 + Math.cos(a) * rr * 1.25, y = 462 + Math.sin(a) * rr * 0.9;
        if (y > 412 && Math.abs(x - 510) < 70) continue;                     // keep the eyes clear
        const rot = (R() - 0.5) * 120;
        seeds += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})"><ellipse rx="5" ry="2.7" fill="#3a1d0a" opacity=".55" transform="translate(1 1.4)"/><ellipse rx="4.6" ry="2.5" fill="#f2e2b4"/><ellipse rx="2.4" ry="1" cy="-.8" fill="#fffbe8"/></g>`;
    }
    for (let k = 0; k < 46; k++) {
        const x = 400 + R() * 220, y = 362 + R() * 220, r = 1 + R() * R() * 3.6;
        drops += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#dfeeff" fill-opacity=".25" stroke="#0b0603" stroke-opacity=".4" stroke-width=".6"/><circle cx="${f1(x - r * .35)}" cy="${f1(y - r * .4)}" r="${f1(Math.max(.4, r * .32))}" fill="#fff" opacity=".9"/>`;
    }
    let lower = '', upper = '';
    for (let i = 0; i < 9; i++) {                                              // jagged teeth
        const x = 424 + i * 21.5, h = 18 + (i % 2) * 6 + (i === 1 || i === 7 ? 10 : 0);
        upper += `<path d="M${f1(x - 10)} 474 L${f1(x + 10)} 474 L${f1(x + 1)} ${474 + h} Z" fill="url(#tooth)" stroke="#2a1608" stroke-width="1"/>`;
    }
    for (let i = 0; i < 8; i++) {
        const x = 434 + i * 21.5, h = 16 + ((i + 1) % 2) * 6 + (i === 0 || i === 7 ? 9 : 0);
        lower += `<path d="M${f1(x - 10)} 506 L${f1(x + 10)} 506 L${f1(x)} ${506 - h} Z" fill="url(#tooth)" stroke="#2a1608" stroke-width="1"/>`;
    }
    const drip = (x, y, len, w) => `<path d="M${x - w} ${y} Q${x - w} ${y + len * 0.7} ${x} ${y + len} Q${x + w} ${y + len * 0.7} ${x + w} ${y} Z" fill="url(#sauce)"/><path d="M${x - w * 0.4} ${y + 3} Q${x - w * 0.5} ${y + len * 0.6} ${x - 0.5} ${y + len * 0.86}" stroke="#ffd0b8" stroke-width="1.2" fill="none" opacity=".8"/>`;
    const cheeseDrip = (x, len) => `<path d="M${x - 9} 518 Q${x - 9} ${518 + len * 0.8} ${x} ${518 + len} Q${x + 9} ${518 + len * 0.8} ${x + 9} 518 Z" fill="url(#cheese)" stroke="#8a4a06" stroke-width="1"/>`;
    return `
  <defs>
    <radialGradient id="bun" cx="470" cy="378" r="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c47f40"/><stop offset=".35" stop-color="#874318"/><stop offset=".8" stop-color="#4a210a"/><stop offset="1" stop-color="#2a1205"/></radialGradient>
    <linearGradient id="bunB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5524"/><stop offset="1" stop-color="#3a1a08"/></linearGradient>
    <linearGradient id="patty" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3018"/><stop offset=".5" stop-color="#2e170b"/><stop offset="1" stop-color="#1a0c05"/></linearGradient>
    <linearGradient id="cheese" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84d"/><stop offset="1" stop-color="#e5870e"/></linearGradient>
    <linearGradient id="tomato" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a40"/><stop offset="1" stop-color="#9a140c"/></linearGradient>
    <linearGradient id="lettuce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ad84a"/><stop offset="1" stop-color="#2d6a16"/></linearGradient>
    <linearGradient id="tooth" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#c9b98f"/></linearGradient>
    <linearGradient id="sauce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8401c"/><stop offset="1" stop-color="#7a0e06"/></linearGradient>
    <radialGradient id="eye" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#fffbd0"/><stop offset=".35" stop-color="#ffcf3a"/><stop offset=".75" stop-color="#ff4a10"/><stop offset="1" stop-color="#8a0600"/></radialGradient>
    <radialGradient id="throat" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#1a0204"/><stop offset="1" stop-color="#5a0a10"/></radialGradient>
    <filter id="bb2"><feGaussianBlur stdDeviation="2"/></filter><filter id="bb5"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="char" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="9"/><feColorMatrix type="matrix" values="0 0 0 0 .05  0 0 0 0 .02  0 0 0 0 .01  2.4 0 0 0 -1.1"/></filter>
    <clipPath id="pattyClip"><path d="M394 522 Q400 514 420 518 Q440 512 460 518 Q490 512 520 518 Q560 512 590 518 Q614 514 626 522 L630 552 Q600 562 510 562 Q420 562 390 552 Z"/></clipPath>
  </defs>
  <!-- bottom bun -->
  <path d="M398 552 Q510 538 622 552 Q630 588 510 596 Q390 588 398 552 Z" fill="url(#bunB)" stroke="#0e0602" stroke-width="2"/>
  <path d="M414 560 Q510 552 600 560" stroke="#c98a50" stroke-width="2.5" fill="none" opacity=".6"/>
  <!-- patty -->
  <path d="M394 522 Q400 514 420 518 Q440 512 460 518 Q490 512 520 518 Q560 512 590 518 Q614 514 626 522 L630 552 Q600 562 510 562 Q420 562 390 552 Z" fill="url(#patty)" stroke="#0e0602" stroke-width="2"/>
  <rect x="390" y="510" width="240" height="56" filter="url(#char)" clip-path="url(#pattyClip)"/>
  <g fill="#fff" opacity=".55"><circle cx="430" cy="534" r="1.6"/><circle cx="470" cy="540" r="1.2"/><circle cx="540" cy="532" r="1.8"/><circle cx="590" cy="540" r="1.3"/><circle cx="505" cy="546" r="1.1"/></g>
  <!-- throat between the jaws -->
  <path d="M414 476 Q510 466 606 476 L600 510 Q510 520 420 510 Z" fill="url(#throat)"/>
  <path d="M470 504 Q510 488 552 504 Q510 512 470 504 Z" fill="#8a1f2a"/>
  <!-- cheese + tomato (lower jaw) -->
  <path d="M398 512 L622 512 L626 522 L394 522 Z" fill="url(#cheese)" stroke="#8a4a06" stroke-width="1.2"/>
  ${cheeseDrip(420, 22)}${cheeseDrip(478, 30)}${cheeseDrip(566, 18)}${cheeseDrip(604, 26)}
  <path d="M404 514 Q460 509 520 512" stroke="#fff6c8" stroke-width="2" fill="none" opacity=".8"/>
  <path d="M402 500 Q510 494 618 500 L620 514 Q510 518 400 514 Z" fill="url(#tomato)" stroke="#4a0604" stroke-width="1.4"/>
  <path d="M412 503 Q470 498 520 501" stroke="#ffb0a0" stroke-width="1.6" fill="none" opacity=".8"/>
  ${lower}
  <!-- top bun (upper jaw) + lettuce fringe -->
  <path d="M396 468 Q402 486 418 476 Q430 492 444 478 Q458 494 472 480 Q488 494 502 480 Q518 496 532 480 Q548 494 562 478 Q578 492 592 476 Q608 488 624 468 Z" fill="url(#lettuce)" stroke="#183a0a" stroke-width="1.5"/>
  <path d="M420 474 q6 -4 12 2 M480 478 q6 -4 12 2 M540 478 q6 -4 12 2 M594 472 q6 -4 12 2" stroke="#c8f08a" stroke-width="1.4" fill="none" opacity=".8"/>
  ${upper}
  <path d="M392 468 Q392 358 510 350 Q628 358 628 468 Q510 482 392 468 Z" fill="url(#bun)" stroke="#0e0602" stroke-width="2.4"/>
  <ellipse cx="468" cy="384" rx="46" ry="20" fill="#fff" opacity=".22" filter="url(#bb5)"/>
  <path d="M430 388 Q450 368 486 364" stroke="#fff" stroke-width="3.4" fill="none" opacity=".55" stroke-linecap="round"/>
  ${seeds}
  <!-- angry brow ridges + glowing eyes -->
  <ellipse cx="466" cy="430" rx="30" ry="18" fill="#140802" opacity=".85" filter="url(#bb2)"/>
  <ellipse cx="554" cy="430" rx="30" ry="18" fill="#140802" opacity=".85" filter="url(#bb2)"/>
  <path d="M444 422 Q470 414 492 436 Q470 446 446 436 Z" fill="url(#eye)"/>
  <path d="M576 422 Q550 414 528 436 Q550 446 574 436 Z" fill="url(#eye)"/>
  <ellipse cx="470" cy="431" rx="2.2" ry="6" fill="#120100"/><ellipse cx="550" cy="431" rx="2.2" ry="6" fill="#120100"/>
  <path d="M436 404 Q468 404 498 428" stroke="#1a0a03" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M584 404 Q552 404 522 428" stroke="#1a0a03" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M436 400 Q466 398 494 420" stroke="#d08a4a" stroke-width="2" fill="none" opacity=".55"/>
  <path d="M584 400 Q554 398 526 420" stroke="#d08a4a" stroke-width="2" fill="none" opacity=".55"/>
  <!-- sauce, drool, rain -->
  ${drip(430, 480, 26, 4)}${drip(596, 478, 34, 5)}${drip(520, 520, 40, 4.5)}${drip(456, 522, 22, 3.5)}
  <path d="M478 486 Q480 498 476 506 M534 488 Q537 500 534 508" stroke="#f0e8ff" stroke-width="1.4" fill="none" opacity=".5"/>
  ${drops}
  <!-- cold lightning rim light from behind -->
  <path d="M396 462 Q396 360 510 352 Q624 360 624 462" stroke="#d8ecff" stroke-width="3" fill="none" opacity=".85" filter="url(#bb2)"/>
  <path d="M624 470 Q630 520 626 560 Q620 586 600 592" stroke="#d8ecff" stroke-width="2.4" fill="none" opacity=".6" filter="url(#bb2)"/>`;
}
layer('intro_burger', [380, 344, 260, 256], 2, burgerBody());

// ═════════════════════════════════════════════ GENERIC SPRITES ═════════════════════════════════════════════
sprite('intro_soft', 64, 64, 1, `<defs><radialGradient id="g"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="64" height="64" fill="url(#g)"/>`);
sprite('intro_dot', 32, 32, 1, `<circle cx="16" cy="16" r="15" fill="#fff"/>`);
sprite('intro_cone', 256, 512, 1, `<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="14"/></filter></defs><path d="M98 0 L158 0 L250 512 L6 512 Z" fill="url(#c)" filter="url(#b)"/>`);
sprite('intro_rain', 4, 48, 1, `<defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/></linearGradient></defs><rect x="1" width="2" height="48" rx="1" fill="url(#r)"/>`);
sprite('intro_panel', 48, 48, 1, `<rect width="48" height="48" rx="16" fill="#fff"/>`);
sprite('intro_grad', 8, 128, 1, `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect width="8" height="128" fill="url(#g)"/>`);
sprite('intro_vignette', 256, 256, 1, `<defs><radialGradient id="v" cx=".5" cy=".5" r=".72"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000"/></radialGradient></defs><rect width="256" height="256" fill="url(#v)"/>`);
sprite('intro_arrow', 28, 18, 2, `<path d="M2 2 L26 2 L14 16 Z" fill="#fff"/>`);
sprite('intro_skip_icon', 36, 24, 2, `<path d="M2 2 L16 12 L2 22 Z M16 2 L30 12 L16 22 Z" fill="#fff"/><rect x="30" y="2" width="4" height="20" rx="1" fill="#fff"/>`);
// second hand: the sprite centre is the clock axis (tip up, short counterweight tail below)
sprite('intro_clock_hand', 8, 64, 3, `<path d="M3.6 2 L4.4 2 L4.7 32 L3.3 32 Z" fill="#b3261c"/><path d="M3.3 32 L4.7 32 L4.9 41 L3.1 41 Z" fill="#b3261c"/>` +
    `<circle cx="4" cy="40" r="2.2" fill="#b3261c"/><circle cx="4" cy="32" r="2.4" fill="#2a1a10"/><circle cx="4" cy="32" r="1" fill="#c9a060"/>`);
sprite('intro_eye', 34, 40, 2, `<ellipse cx="17" cy="20" rx="15.5" ry="18.5" fill="#fbfbf6" stroke="${INK}" stroke-width="2"/><path d="M4 26 Q17 38 30 26" stroke="#d6d2c8" stroke-width="4" fill="none"/>`);
sprite('intro_iris', 20, 20, 2, `<circle cx="10" cy="10" r="9.5" fill="#6a4426"/><circle cx="10" cy="10" r="9.5" fill="none" stroke="#2c1a0c" stroke-width="1.5"/><circle cx="10" cy="12" r="6" fill="#8a5a32" opacity=".7"/>`);
sprite('intro_lid', 38, 44, 2, `<path d="M0 0 L38 0 L38 34 Q19 46 0 34 Z" fill="${SKIN}"/><path d="M1 34 Q19 46 37 34" stroke="${INK}" stroke-width="2.6" fill="none"/><path d="M4 36 l-3 4 M34 36 l3 4" stroke="${INK}" stroke-width="1.6"/>`);
sprite('intro_brow', 42, 12, 2, `<path d="M3 10 Q20 3 39 4" stroke="${HAIR_D}" stroke-width="6.5" fill="none" stroke-linecap="round"/>`);
sprite('intro_mouth_calm', 56, 34, 2, `<path d="M14 18 Q28 14 42 19" stroke="#7a3a2a" stroke-width="3.6" fill="none" stroke-linecap="round"/>`);
sprite('intro_mouth_talk', 56, 34, 2, `<path d="M16 12 Q28 9 40 12 Q38 26 28 27 Q18 26 16 12 Z" fill="#4a1414" stroke="#7a3a2a" stroke-width="2.4"/><ellipse cx="28" cy="23" rx="7" ry="3" fill="#d0606a"/>`);
sprite('intro_mouth_scared', 56, 34, 2, `<ellipse cx="28" cy="17" rx="12" ry="15" fill="#3a0d0d" stroke="#7a3a2a" stroke-width="2.6"/><rect x="19" y="4" width="18" height="5" rx="2" fill="#fff"/><ellipse cx="28" cy="27" rx="7" ry="3.4" fill="#c0505a"/>`);
sprite('intro_sweat', 16, 22, 2, `<path d="M8 1 Q15 12 14 15 Q12 21 8 21 Q4 21 2 15 Q1 12 8 1 Z" fill="#bfe4ff" stroke="#3a6a8a" stroke-width="1.4"/><ellipse cx="6" cy="14" rx="1.6" ry="2.6" fill="#fff"/>`);
sprite('intro_paper', 64, 80, 1.5, `<path d="M2 2 L50 2 L62 14 L62 78 L2 78 Z" fill="#e8e2d0" stroke="#3a342a" stroke-width="1.6"/><path d="M50 2 L50 14 L62 14 Z" fill="#c8c0aa"/><g stroke="#7a8aa0" stroke-width="1.6" opacity=".7"><path d="M10 24 H52 M10 34 H54 M10 44 H48 M10 54 H54 M10 64 H40"/></g>`);
sprite('intro_paper_b', 64, 80, 1.5, `<path d="M2 2 L62 2 L62 78 L2 78 Z" fill="#d9d1b8" stroke="#3a342a" stroke-width="1.6"/><g stroke="#4a4a4a" stroke-width="1.4" opacity=".6"><path d="M10 16 H54 M10 26 H30"/></g><rect x="10" y="36" width="44" height="30" fill="none" stroke="#8a2a20" stroke-width="2" opacity=".6"/><path d="M14 60 L26 46 L36 54 L50 40" stroke="#8a2a20" stroke-width="2" fill="none" opacity=".6"/>`);
for (const [i, d] of [[1, 'M6 2 L40 10 L28 60 Z'], [2, 'M4 20 L30 2 L44 30 L18 58 Z'], [3, 'M2 10 L44 4 L22 40 Z']]) {
    sprite('intro_shard_' + i, 48, 64, 1, `<path d="${d}" fill="#c8dcf0" fill-opacity=".4" stroke="#fff" stroke-opacity=".85" stroke-width="1.4"/><path d="${d}" fill="none" stroke="#fff" stroke-width=".6" opacity=".6" transform="translate(3 3) scale(.86)"/>`);
}

// ═════════════════════════════════════════════ RENDER ═════════════════════════════════════════════
function render(svgText, file) {
    const png = new Resvg(svgText, { font: { loadSystemFonts: true }, background: 'rgba(0,0,0,0)' }).render().asPng();
    fs.writeFileSync(path.join(OUT, file + '.png'), png);
    return png;
}

const lua = [];
const pad = s => s.padEnd(22);
for (const [name, l] of Object.entries(layers)) {
    const [x, y, w, h] = l.box;
    render(svgDoc([x, y, w, h], Math.round(w * l.res), Math.round(h * l.res), l.body), name);
    lua.push(`        ${pad(name)}= { x = ${x}, y = ${y}, w = ${w}, h = ${h}, res = ${l.res} },`);
    console.log(name.padEnd(24), `${Math.round(w * l.res)}x${Math.round(h * l.res)}`);
}
for (const [name, s] of Object.entries(sprites)) {
    render(svgDoc([0, 0, s.w, s.h], Math.round(s.w * s.res), Math.round(s.h * s.res), s.body), name);
    lua.push(`        ${pad(name)}= { w = ${s.w}, h = ${s.h}, res = ${s.res} },`);
}

// atlases
const atlas = names => names.map(n => `images {\n  image: "/assets/intro/${n}.png"\n}\n`).join('') + 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n';
const all = [...Object.keys(layers), ...Object.keys(sprites)];
fs.writeFileSync(path.join(LUA_DIR, 'intro_room.atlas'), atlas(['intro_room']));
fs.writeFileSync(path.join(LUA_DIR, 'intro.atlas'), atlas(all.filter(n => n !== 'intro_room')));

// layout for the game
const pt = v => Array.isArray(v[0]) ? '{ ' + v.map(pt).join(', ') + ' }' : `{ ${v.join(', ')} }`;
const points = Object.entries(P).map(([k, v]) =>
    k === 'window' ? `        window = { x = ${v.x}, y = ${v.y}, w = ${v.w}, h = ${v.h} },` : `        ${pad(k)}= ${pt(v)},`);
fs.writeFileSync(path.join(LUA_DIR, 'intro_art.lua'),
`-- GENERATED by tools/render_intro.js — do not edit by hand (re-run the tool instead).
-- Design canvas: ${CW} x ${CH} units, y DOWN. Scene layers: box in canvas units; sprites: size in units.
-- res = texture pixels per unit (the node is scaled by 1/res). Replacing a PNG with real art of the same box keeps the layout.
return {
    canvas = { w = ${CW}, h = ${CH} },
    layers = {
${lua.join('\n')}
    },
    points = {
${points.join('\n')}
    },
}
`);

// preview: every scene layer in draw order + the face parts, at canvas size
const order = ['intro_sky', 'intro_burger', 'intro_glass', 'intro_room', 'intro_clock', 'intro_lamp', 'intro_chair', 'intro_tom_legs',
    'intro_tom_torso', 'intro_tom_head', 'intro_table', 'intro_tom_arm_l', 'intro_tom_arm_r', 'intro_ring'];
const nest = n => { const l = layers[n], [x, y, w, h] = l.box; return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${l.body}</svg>`; };
const sp = (n, cx, cy, sc = 1, extra = '') => { const s = sprites[n]; return `<svg x="${cx - s.w * sc / 2}" y="${cy - s.h * sc / 2}" width="${s.w * sc}" height="${s.h * sc}" viewBox="0 0 ${s.w} ${s.h}" ${extra}>${s.body}</svg>`; };
const face = [P.eye_l, P.eye_r].map(e => sp('intro_eye', e[0], e[1], 0.9) + sp('intro_iris', e[0], e[1] + 3, 0.8) + sp('intro_dot', e[0], e[1] + 3, 0.22)).join('') +
    sp('intro_brow', P.brow_l[0], P.brow_l[1]) + sp('intro_brow', P.brow_r[0], P.brow_r[1]) + sp('intro_mouth_talk', P.mouth[0], P.mouth[1]);
const preview = `<svg xmlns="http://www.w3.org/2000/svg" width="${CW / 2}" height="${CH / 2}" viewBox="0 0 ${CW} ${CH}"><rect width="${CW}" height="${CH}" fill="#000"/>` +
    order.map(n => nest(n) + (n === 'intro_tom_head' ? face : '')).join('') +
    `<rect x="0" y="200" width="${CW}" height="1280" fill="none" stroke="#f0f" stroke-width="3" stroke-dasharray="12 8"/></svg>`;
fs.writeFileSync(path.join(__dirname, 'preview_intro.png'), new Resvg(preview, { font: { loadSystemFonts: true } }).render().asPng());
console.log('wrote', all.length, 'images, atlases, main/intro/intro_art.lua, tools/preview_intro.png');
