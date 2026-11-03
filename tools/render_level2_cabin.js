#!/usr/bin/env node
// tools/render_level2_cabin.js
// Renders vector cartoon art for Level 2 Cabin (exterior trail object + interior cutscene)
// following docs/art_style.md:
// - Ink navy outlines (#1c1f2e)
// - Three-tone toon shading (light from upper-left, cool violet shadows #2e2256)
// - Tom's model colors from Level 1 / Cutscene 1
// - Output: assets/cutscenes/level2_cabin/*.png, main/cutscenes/level2_cabin/level2_cabin.atlas,
//           main/cutscenes/level2_cabin/level2_cabin_art.lua
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const OUT_PNG = path.join(ROOT, 'assets', 'cutscenes', 'level2_cabin');
const OUT_LUA = path.join(ROOT, 'main', 'cutscenes', 'level2_cabin');
fs.mkdirSync(OUT_PNG, { recursive: true });
fs.mkdirSync(OUT_LUA, { recursive: true });

const INK = '#1c1f2e';
const SKIN = '#f2c49b', SKIN_D = '#d79c72', SKIN_L = '#ffe0bf';
const SHIRT = '#ece8de', SHIRT_D = '#bdb5a5';
const SHORTS = '#1f5a36', SHORTS_D = '#153e25', SHORTS_L = '#2e7a4b';
const HAIR = '#5b3a20', HAIR_D = '#3d2615', HAIR_L = '#784d2b';
const HEADBAND = '#43c3b1', HEADBAND_D = '#2a887b';
const BOB_BAND = '#5bb8ee', BOB_BAND_D = '#2c7fb8';
const BOB_SHORTS = '#2e5a9f', BOB_SHORTS_D = '#1c3968', BOB_SHORTS_L = '#4a7ec9';
const BOB_SHIRT = '#f5f3ec', BOB_SHIRT_D = '#c8c2b5';
const RACKET = '#d8413a', RACKET_GRIP = '#2a2a2e', RACKET_STRINGS = '#f4f0cf';
const WOOD_BASE = '#5a3d28', WOOD_DARK = '#3d281a', WOOD_LIGHT = '#7d5538', WOOD_SHADOW = '#251810';
const LOG_CHINK = '#2c1e13';
const FIRE_AMBER = '#ffaa33', FIRE_ORANGE = '#e65c00', FIRE_YELLOW = '#fff2a3';

const f1 = v => Math.round(v * 10) / 10;
const svgDoc = (vb, pw, ph, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${vb.join(' ')}">${body}</svg>`;

// Colour & geometry helpers (used by both the interior cutscene art below and the exterior stage).
const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const lit = c => mix(c, '#ffffff', 0.38), shd = c => mix(c, '#2e2256', 0.36);
const rad = d => d * Math.PI / 180;
const pt = p => p.map(f1).join(',');
function rng(seed) { let s = seed >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
let uid = 0;

const sprites = {};
function sprite(name, w, h, res, body, meta) { sprites[name] = { w, h, res, body, meta }; }

// ══════════════════════════════════════════════════════════════════════════════
// 1. EXTERIOR CABIN (ROAD-SIDE GROUNDED OBJECT FOR LEVEL 2 RUN)
// ══════════════════════════════════════════════════════════════════════════════
// Design size: 320 x 280 units. Pivot is at bottom-center: x=160, y=275.
// Contains: log cabin body, pitched roof with shingles, chimney with stones,
// warm glowing window, porch with steps, warm lantern, woodpile, fence, contact shadow.
function buildExteriorCabin(doorOpen) {
    return `
    <defs>
      <linearGradient id="roofGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#414a58"/>
        <stop offset="60%" stop-color="#2a3340"/>
        <stop offset="100%" stop-color="#1d232c"/>
      </linearGradient>
      <linearGradient id="logWall" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#6e4d34"/>
        <stop offset="45%" stop-color="#553b28"/>
        <stop offset="100%" stop-color="#3b281b"/>
      </linearGradient>
      <radialGradient id="winGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#fff8db" stop-opacity="1"/>
        <stop offset="50%" stop-color="#ffb833" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#cc6600" stop-opacity="0.8"/>
      </radialGradient>
      <radialGradient id="extShadow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#0b1020" stop-opacity="0.48"/>
        <stop offset="70%" stop-color="#0b1020" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#0b1020" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="porchWood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#7a5538"/>
        <stop offset="100%" stop-color="#432c1c"/>
      </linearGradient>
    </defs>

    <!-- Ground Contact Shadow -->
    <ellipse cx="160" cy="265" rx="145" ry="18" fill="url(#extShadow)"/>

    <!-- Left Woodpile & rustic logs stacked -->
    <g id="woodpile">
      <ellipse cx="44" cy="256" rx="28" ry="8" fill="url(#extShadow)"/>
      <!-- stacked round log ends -->
      <path d="M22 258 L66 258 L62 235 L26 235 Z" fill="#4d3524" stroke="${INK}" stroke-width="2"/>
      <circle cx="28" cy="254" r="7" fill="#8c6240" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="42" cy="253" r="7.5" fill="#7a5537" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="56" cy="254" r="7" fill="#8c6240" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="35" cy="242" r="7" fill="#996c47" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="49" cy="241" r="7.2" fill="#855c3c" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="42" cy="231" r="6.8" fill="#996c47" stroke="${INK}" stroke-width="1.8"/>
      <!-- wood ring details -->
      <circle cx="42" cy="231" r="3" fill="none" stroke="#5a3d28" stroke-width="1"/>
      <circle cx="35" cy="242" r="3.2" fill="none" stroke="#5a3d28" stroke-width="1"/>
      <circle cx="49" cy="241" r="3.2" fill="none" stroke="#5a3d28" stroke-width="1"/>
    </g>

    <!-- Rustic Fence (Right side) -->
    <g id="fence">
      <rect x="236" y="228" width="6" height="32" rx="2" fill="#5c402a" stroke="${INK}" stroke-width="1.6"/>
      <rect x="272" y="232" width="6" height="28" rx="2" fill="#523925" stroke="${INK}" stroke-width="1.6"/>
      <rect x="300" y="235" width="6" height="25" rx="2" fill="#483220" stroke="${INK}" stroke-width="1.6"/>
      <!-- cross rails -->
      <path d="M232 236 L306 242 L306 247 L232 241 Z" fill="#6e4d33" stroke="${INK}" stroke-width="1.5"/>
      <path d="M232 248 L306 253 L306 258 L232 253 Z" fill="#5a3d27" stroke="${INK}" stroke-width="1.5"/>
    </g>

    <!-- Cabin Main Body: Log walls -->
    <g id="cabinWalls">
      <!-- Main log wall rectangle -->
      <rect x="68" y="130" width="168" height="126" rx="4" fill="url(#logWall)" stroke="${INK}" stroke-width="3"/>
      <!-- Horizontal log seams with rounded log profiles -->
      ${[148, 166, 184, 202, 220, 238].map(y => `
        <line x1="68" y1="${y}" x2="236" y2="${y}" stroke="${LOG_CHINK}" stroke-width="3.5"/>
        <line x1="70" y1="${y-2}" x2="234" y2="${y-2}" stroke="#8a6142" stroke-width="1.2" opacity="0.6"/>
      `).join('')}
      <!-- Corner log interlocking notched ends (left & right) -->
      ${[138, 156, 174, 192, 210, 228, 246].map(y => `
        <ellipse cx="66" cy="${y}" rx="7" ry="9" fill="#755237" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="66" cy="${y}" rx="3" ry="4" fill="none" stroke="#483222" stroke-width="1.2"/>
        <ellipse cx="238" cy="${y}" rx="7" ry="9" fill="#5a3d28" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="238" cy="${y}" rx="3" ry="4" fill="none" stroke="#3d281a" stroke-width="1.2"/>
      `).join('')}
    </g>

    <!-- Warm Glowing Window -->
    <g id="window">
      <!-- Window frame -->
      <rect x="88" y="152" width="46" height="42" rx="3" fill="#2d1e14" stroke="${INK}" stroke-width="2.5"/>
      <!-- Warm glass fill -->
      <rect x="91" y="155" width="40" height="36" rx="2" fill="url(#winGlow)"/>
      <!-- Window mullions (cross) -->
      <line x1="111" y1="155" x2="111" y2="191" stroke="#2d1e14" stroke-width="2.5"/>
      <line x1="91" y1="173" x2="131" y2="173" stroke="#2d1e14" stroke-width="2.5"/>
      <!-- Glass warm reflection -->
      <path d="M94 158 L104 158 L96 170 L93 170 Z" fill="#ffffff" opacity="0.55"/>
      <path d="M115 158 L125 158 L118 170 L114 170 Z" fill="#ffffff" opacity="0.55"/>
      <!-- Window sill with soft light cast -->
      <rect x="85" y="193" width="52" height="5" rx="1.5" fill="#4d3321" stroke="${INK}" stroke-width="1.8"/>
    </g>

    <!-- Stone Chimney (Roof left) -->
    <g id="chimney">
      <path d="M90 70 L112 70 L112 116 L90 102 Z" fill="#363b45" stroke="${INK}" stroke-width="2.5"/>
      <!-- stone brick details -->
      <rect x="93" y="74" width="7" height="4" fill="#525b68" stroke="${INK}" stroke-width="1"/>
      <rect x="102" y="74" width="7" height="4" fill="#464e59" stroke="${INK}" stroke-width="1"/>
      <rect x="96" y="80" width="8" height="4" fill="#5a6372" stroke="${INK}" stroke-width="1"/>
      <rect x="92" y="86" width="7" height="4" fill="#424955" stroke="${INK}" stroke-width="1"/>
      <rect x="101" y="86" width="8" height="4" fill="#565f6e" stroke="${INK}" stroke-width="1"/>
      <!-- chimney top cap -->
      <rect x="87" y="66" width="28" height="6" rx="2" fill="#2a2e36" stroke="${INK}" stroke-width="2"/>
    </g>

    <!-- Pitched Roof -->
    <g id="roof">
      <!-- Main triangular front gable / overhang -->
      <polygon points="152,40 50,134 254,134" fill="url(#roofGrad)" stroke="${INK}" stroke-width="3"/>
      <!-- Roof fascia board -->
      <line x1="48" y1="135" x2="152" y2="39" stroke="#5d6878" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="152" y1="39" x2="256" y2="135" stroke="#313842" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Roof shingles texture tiers -->
      <path d="M72 114 Q152 74 232 114" fill="none" stroke="#202630" stroke-width="3"/>
      <path d="M92 94 Q152 64 212 94" fill="none" stroke="#202630" stroke-width="3"/>
      <path d="M116 74 Q152 54 188 74" fill="none" stroke="#202630" stroke-width="3"/>
      <!-- Subtle moss / highlight on left side of roof -->
      <path d="M70 128 L148 56 L152 60 L78 132 Z" fill="#69856f" opacity="0.32"/>
    </g>

    <!-- Porch with Steps & Door (Right side of cabin facade) -->
    <g id="porchAndDoor">
      <!-- Door opening frame -->
      <rect x="160" y="152" width="52" height="84" rx="2" fill="#22160d" stroke="${INK}" stroke-width="2.5"/>

      ${doorOpen ? `
        <!-- Door swung OPEN inward/sideways revealing warm glowing interior -->
        <rect x="162" y="154" width="48" height="80" fill="url(#winGlow)"/>
        <!-- Open door angled perspective -->
        <polygon points="160,152 172,148 172,232 160,236" fill="#4d3523" stroke="${INK}" stroke-width="2.2"/>
        <line x1="166" y1="170" x2="166" y2="216" stroke="#281a10" stroke-width="1.8"/>
      ` : `
        <!-- Door CLOSED: heavy vertical timber planks -->
        <rect x="163" y="155" width="46" height="79" fill="#523926"/>
        <line x1="178" y1="155" x2="178" y2="234" stroke="${INK}" stroke-width="1.8"/>
        <line x1="194" y1="155" x2="194" y2="234" stroke="${INK}" stroke-width="1.8"/>
        <!-- Iron strap hinges -->
        <path d="M162 168 L188 168 L185 174 L162 174 Z" fill="#2a2e36" stroke="${INK}" stroke-width="1.2"/>
        <path d="M162 214 L188 214 L185 220 L162 220 Z" fill="#2a2e36" stroke="${INK}" stroke-width="1.2"/>
        <!-- Door latch handle -->
        <circle cx="201" cy="194" r="3.2" fill="#c49339" stroke="${INK}" stroke-width="1.2"/>
      `}

      <!-- Hanging Porch Lantern beside Door -->
      <g id="lantern">
        <!-- bracket -->
        <path d="M148 168 L154 168 L154 176" fill="none" stroke="#252a33" stroke-width="2"/>
        <!-- lantern body -->
        <rect x="149" y="176" width="10" height="14" rx="2" fill="#ffb833" stroke="${INK}" stroke-width="1.6"/>
        <rect x="151" y="179" width="6" height="8" rx="1" fill="#fff5cc"/>
        <!-- top cap -->
        <polygon points="154,172 147,176 161,176" fill="#252a33" stroke="${INK}" stroke-width="1.2"/>
      </g>

      <!-- Raised Porch Floor Deck -->
      <polygon points="148,236 226,236 232,246 142,246" fill="url(#porchWood)" stroke="${INK}" stroke-width="2.2"/>
      <line x1="148" y1="237" x2="226" y2="237" stroke="#a37652" stroke-width="1.5"/>

      <!-- 3 Porch Steps leading down to ground towards path -->
      <!-- Step 1 (top) -->
      <polygon points="152,246 222,246 225,253 149,253" fill="#66462d" stroke="${INK}" stroke-width="1.8"/>
      <!-- Step 2 (middle) -->
      <polygon points="150,253 224,253 227,260 147,260" fill="#583c26" stroke="${INK}" stroke-width="1.8"/>
      <!-- Step 3 (bottom) -->
      <polygon points="148,260 226,260 229,267 145,267" fill="#4a3220" stroke="${INK}" stroke-width="1.8"/>

      <!-- Porch post & railing -->
      <rect x="222" y="196" width="5" height="42" fill="#5a3d28" stroke="${INK}" stroke-width="1.6"/>
      <path d="M216 208 L225 208" stroke="${INK}" stroke-width="2"/>
    </g>
    `;
}

sprite('cabin_exterior', 320, 280, 2, buildExteriorCabin(false));
sprite('cabin_exterior_open', 320, 280, 2, buildExteriorCabin(true));

// Smoke puff frames
function smokePuff(scale, drift) {
    return `
    <defs>
      <radialGradient id="smokeG" cx="0.45" cy="0.45" r="0.5">
        <stop offset="0%" stop-color="#eaf0f8" stop-opacity="0.75"/>
        <stop offset="60%" stop-color="#b0c0d4" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#8094aa" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g transform="translate(${drift} 0) scale(${scale})">
      <circle cx="32" cy="32" r="22" fill="url(#smokeG)"/>
      <circle cx="44" cy="28" r="16" fill="url(#smokeG)"/>
      <circle cx="24" cy="36" r="14" fill="url(#smokeG)"/>
      <circle cx="36" cy="18" r="12" fill="url(#smokeG)"/>
    </g>`;
}
sprite('cabin_smoke_0', 64, 64, 1.5, smokePuff(0.7, 0));
sprite('cabin_smoke_1', 64, 64, 1.5, smokePuff(1.0, 4));
sprite('cabin_smoke_2', 64, 64, 1.5, smokePuff(1.3, 10));

// Additive Lantern Glow
sprite('cabin_lantern_glow', 128, 128, 1, `
  <defs>
    <radialGradient id="glowR" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
      <stop offset="25%" stop-color="#ffcc44" stop-opacity="0.7"/>
      <stop offset="60%" stop-color="#ff8800" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#ff4400" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="128" height="128" fill="url(#glowR)"/>
`);


// 2. INTERIOR CUTSCENE ART (ROOM, FURNITURE, PROPS, TOM CHARACTERS)
// ══════════════════════════════════════════════════════════════════════════════
// Canvas: 720 x 1280 (vertical portrait, matches cutscene 1 / stage).
// Set design: one-room forester cabin at night. Key light = hearth fire (warm,
// lower-left), fill = moonlight through the window (cool, center-right).
// Stage anchors used by level2_cabin.gui_script (do not move):
//   hearth embers ~(78,838) · window x 365..535 y 270..500 · door casing
//   x ~545..715 · wall props x 180..360 · floor plane starts y 860.
const STONE = ['#7a7f8a', '#6d727d', '#848892', '#646975'];
const STONE_WARM = ['#8d8276', '#80766b', '#948a7c'];

// Small helper: one rounded wall/fireplace stone with top light and base shade.
function stone(x, y, w, h, fill) {
    return `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${fill}" stroke="${INK}" stroke-width="1.8"/>
      <rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="4" rx="2" fill="${lit(fill)}" opacity="0.55"/>
      <rect x="${x + 2}" y="${y + h - 7}" width="${w - 4}" height="5" rx="2" fill="${shd(fill)}" opacity="0.55"/>`;
}

function buildCabinRoom() {
    const R = rng(20261031);
    // ── Wall: ten courses of hewn horizontal logs ────────────────────────────
    const LOG_H = 86;
    const shades = ['#6d4b30', '#64432b', '#5f4029', '#684831', '#5a3d28'];
    let logs = '';
    for (let i = 0; i < 10; i++) {
        const y = i * LOG_H, base = shades[(i * 3 + 1) % shades.length];
        const knot = (i % 3 === 1) ? `
          <ellipse cx="${i % 2 ? 606 : 296}" cy="${y + 48}" rx="13" ry="9" fill="${shd(base)}" stroke="${INK}" stroke-width="1.6"/>
          <ellipse cx="${i % 2 ? 604 : 294}" cy="${y + 46}" rx="6" ry="4" fill="#2a1a10"/>` : '';
        logs += `
        <rect x="-8" y="${y}" width="736" height="${LOG_H}" fill="${base}"/>
        <rect x="-8" y="${y}" width="736" height="17" fill="${lit(base)}" opacity="0.5"/>
        <rect x="-8" y="${y + LOG_H - 26}" width="736" height="26" fill="${shd(base)}" opacity="0.55"/>
        <rect x="-8" y="${y + LOG_H - 4}" width="736" height="6" fill="#1c1009"/>
        <line x1="0" y1="${y + 2}" x2="720" y2="${y + 2}" stroke="${lit(base)}" stroke-width="2" opacity="0.5"/>${knot}`;
    }
    // log end caps showing past the door casing (right edge, above it)
    const logEnds = [150, 222].map(y => `
        <circle cx="708" cy="${y}" r="14" fill="#64432b" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="708" cy="${y}" r="9" fill="none" stroke="#3a2517" stroke-width="1.4"/>
        <circle cx="708" cy="${y}" r="4.5" fill="none" stroke="#3a2517" stroke-width="1.2"/>
        <circle cx="708" cy="${y}" r="1.6" fill="#3a2517"/>`).join('');

    // ── Floor: wide planks in perspective (wall line at y=860) ───────────────
    const rows = [860, 902, 950, 1010, 1084, 1174, 1280];
    let floor = '';
    for (let i = 0; i < rows.length - 1; i++) {
        const y0 = rows[i], y1 = rows[i + 1];
        const c = ['#5f4128', '#573a24', '#66462c'][i % 3];
        floor += `<rect x="-8" y="${y0}" width="736" height="${y1 - y0}" fill="${c}"/>`;
    }
    // plank depth lines fanning from a vanishing point near the hearth
    for (let k = -4; k <= 9; k++) {
        const xb = 330 + k * 66;
        floor += `<line x1="330" y1="860" x2="${xb}" y2="1280" stroke="#241408" stroke-width="4"/>
                  <line x1="330" y1="860" x2="${xb}" y2="1280" stroke="#7a5738" stroke-width="1.4" opacity="0.4" transform="translate(2 2)"/>`;
    }
    // row seams + wood grain
    for (let i = 1; i < rows.length - 1; i++) {
        floor += `<line x1="-8" y1="${rows[i]}" x2="728" y2="${rows[i]}" stroke="#241408" stroke-width="4"/>
                  <line x1="-8" y1="${rows[i] + 3}" x2="728" y2="${rows[i] + 3}" stroke="#7a5738" stroke-width="1.4" opacity="0.45"/>`;
    }
    for (let g = 0; g < 14; g++) {
        const y = 880 + R() * 380, x = 20 + R() * 640, len = 30 + R() * 60;
        floor += `<path d="M ${f1(x)} ${f1(y)} q ${f1(len / 2)} ${f1((R() - 0.5) * 8)} ${f1(len)} 0" stroke="#3a2517" stroke-width="1.6" fill="none" opacity="0.5"/>`;
    }
    for (let kn = 0; kn < 3; kn++) {
        const x = 60 + R() * 600, y = 920 + R() * 300;
        floor += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="7" ry="4.5" fill="#3a2517" stroke="#241408" stroke-width="1.2" opacity="0.75"/>`;
    }

    // ── Rag rug in front of the hearth ───────────────────────────────────────
    const rug = `
      <polygon points="70,918 312,912 340,1040 46,1050" fill="#000" opacity="0.25" transform="translate(0 7)"/>
      <polygon points="70,912 312,906 340,1034 46,1044" fill="#83312a" stroke="${INK}" stroke-width="2.6"/>
      <polygon points="84,924 300,919 324,1024 62,1033" fill="none" stroke="#d8b25a" stroke-width="7"/>
      <polygon points="98,934 288,930 310,1014 78,1022" fill="none" stroke="#4a1e1a" stroke-width="4"/>
      ${[0, 1, 2, 3].map(i => {
        const cx = 118 + i * 50, cy = 978;
        return `<polygon points="${cx},${cy - 16} ${cx + 15},${cy} ${cx},${cy + 16} ${cx - 15},${cy}" fill="#c8a24a" stroke="#4a1e1a" stroke-width="2"/>`;
      }).join('')}
      <line x1="92" y1="948" x2="306" y2="943" stroke="#d8b25a" stroke-width="2" stroke-dasharray="5 5" opacity="0.7"/>`;

    // ── Stone fireplace (left) ────────────────────────────────────────────────
    let breast = '';
    const brow = [];
    for (let r = 0; r < 10; r++) {
        const y = 150 + r * 43.6;
        const w = r % 2 ? [96, 84] : [88, 92];
        breast += stone(-10, y, w[0] + 10, 40, STONE[r % 4]) + stone(w[0], y, w[1] + 6, 40, STONE[(r + 2) % 4]);
    }
    // side columns below the mantel down to the hearth
    for (let r = 0; r < 6; r++) breast += stone(-10, 588 + r * 46, 38, 42, STONE[(r + 1) % 4]);
    for (let r = 0; r < 6; r++) breast += stone(148, 588 + r * 46, 44, 42, STONE_WARM[r % 3]);
    // firebox arch ring stones
    for (let a = 195; a <= 345; a += 30) {
        const t = rad(a), cx = 80 + 72 * Math.cos(t), cy = 752 + 72 * Math.sin(t) * 0.9;
        breast += `<g transform="rotate(${a + 90} ${f1(cx)} ${f1(cy)})">${stone(f1(cx) - 14, f1(cy) - 11, 28, 22, STONE_WARM[a % 3])}</g>`;
    }

    const fireplace = `
    <g id="fireplace">
      ${breast}
      <!-- warm rim from the fire on the breast's right side -->
      <rect x="120" y="150" width="72" height="716" fill="#ff9a3c" opacity="0.12"/>
      <!-- mantel beam with corbels -->
      <rect x="-14" y="584" width="222" height="42" fill="#5f4128" stroke="${INK}" stroke-width="2.6"/>
      <rect x="-14" y="584" width="222" height="9" fill="${lit('#5f4128')}" opacity="0.6"/>
      <rect x="-14" y="614" width="222" height="12" fill="${shd('#5f4128')}" opacity="0.6"/>
      <path d="M 6 596 q 30 -6 60 0 M 90 604 q 34 -6 66 0" stroke="#3a2517" stroke-width="1.8" fill="none" opacity="0.7"/>
      <ellipse cx="200" cy="605" rx="7" ry="19" fill="#7a5738" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="200" cy="605" rx="3.4" ry="11" fill="none" stroke="#3a2517" stroke-width="1.2"/>
      <path d="M 2 626 L 42 626 L 34 664 L 8 664 Z" fill="#54371f" stroke="${INK}" stroke-width="2.2"/>
      <path d="M 140 626 L 180 626 L 172 664 L 148 664 Z" fill="#54371f" stroke="${INK}" stroke-width="2.2"/>
      <!-- mantel top: kettle + mug -->
      <path d="M 36 584 Q 38 554 58 554 Q 78 554 80 584 Z" fill="#23262c" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="58" cy="556" rx="11" ry="4" fill="#31343c" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="58" cy="551" r="3.4" fill="#31343c" stroke="${INK}" stroke-width="1.6"/>
      <path d="M 79 572 Q 92 566 93 554" fill="none" stroke="#23262c" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M 42 560 Q 58 542 74 560" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <path d="M 74 566 Q 78 574 76 582" stroke="#ff9a3c" stroke-width="2" fill="none" opacity="0.7"/>
      <rect x="106" y="564" width="24" height="20" rx="3" fill="#6d4b30" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="118" cy="565" rx="11" ry="3.4" fill="#3a2517" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="132" cy="574" r="5" fill="none" stroke="${INK}" stroke-width="2.4"/>
      <!-- hanging pan on a hook under the mantel -->
      <path d="M 166 626 q 0 12 -4 16" fill="none" stroke="#1b1e24" stroke-width="3" stroke-linecap="round"/>
      <circle cx="164" cy="662" r="16" fill="#26292f" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="164" cy="658" rx="10" ry="5" fill="#33373f"/>
      <path d="M 172 654 Q 180 646 178 634" fill="none" stroke="#26292f" stroke-width="4" stroke-linecap="round"/>
      <!-- poker leaning on the stones -->
      <line x1="182" y1="700" x2="198" y2="866" stroke="#2b2e35" stroke-width="5" stroke-linecap="round"/>
      <circle cx="181" cy="696" r="5.5" fill="#2b2e35" stroke="${INK}" stroke-width="1.8"/>
      <!-- firebox -->
      <path d="M 22 862 L 22 750 Q 80 686 138 750 L 138 862 Z" fill="#100905" stroke="${INK}" stroke-width="2.6"/>
      <path d="M 28 856 L 28 754 Q 80 696 132 754 L 132 856 Z" fill="url(#boxGlow)"/>
      <line x1="30" y1="772" x2="130" y2="772" stroke="#2e1608" stroke-width="2.4"/>
      <line x1="28" y1="806" x2="132" y2="806" stroke="#2e1608" stroke-width="2.4"/>
      <line x1="28" y1="838" x2="132" y2="838" stroke="#2e1608" stroke-width="2.4"/>
      <!-- hearth slab -->
      <polygon points="6,856 196,856 212,892 -6,892" fill="#7b808c" stroke="${INK}" stroke-width="2.4"/>
      <line x1="8" y1="859" x2="194" y2="859" stroke="${lit('#7b808c')}" stroke-width="2.4" opacity="0.7"/>
      <!-- ember bed + charred logs -->
      <ellipse cx="80" cy="842" rx="48" ry="12" fill="#2a0e04"/>
      <rect x="46" y="826" width="58" height="11" rx="5" fill="#2e1a0e" stroke="${INK}" stroke-width="1.6" transform="rotate(-8 75 831)"/>
      <rect x="64" y="834" width="50" height="10" rx="5" fill="#3a2113" stroke="${INK}" stroke-width="1.6" transform="rotate(6 89 839)"/>
      <circle cx="54" cy="841" r="6" fill="#46180a"/><circle cx="72" cy="845" r="7" fill="#55200a"/>
      <circle cx="92" cy="839" r="6" fill="#46180a"/><circle cx="110" cy="844" r="6.5" fill="#55200a"/>
      <circle cx="56" cy="840" r="2.6" fill="#ff8a1e"/><circle cx="74" cy="844" r="3" fill="#ffb833"/>
      <circle cx="94" cy="838" r="2.4" fill="#ff8a1e"/><circle cx="111" cy="843" r="2.8" fill="#ff7a1a"/>
    </g>`;

    // ── Forester wall props: trail map, axe, plaid coat ──────────────────────
    const props = `
    <g id="map" transform="translate(196,288) rotate(-2)">
      <rect x="6" y="8" width="138" height="132" rx="4" fill="#000" opacity="0.22"/>
      <path d="M 2 6 Q 22 0 44 4 Q 72 9 96 3 Q 118 -1 136 5 L 134 128 Q 112 135 88 130 Q 60 125 36 132 Q 16 136 4 129 Z" fill="#d9cba4" stroke="${INK}" stroke-width="2.2"/>
      <path d="M 10 14 Q 34 10 62 14 T 128 12 M 12 118 Q 40 112 70 117 T 126 114" fill="none" stroke="#a4906a" stroke-width="1.4"/>
      <path d="M 14 34 Q 40 26 62 34 T 118 30 M 18 56 Q 46 48 70 56 T 122 52 M 14 80 Q 44 72 72 80 T 124 76" fill="none" stroke="#b39d72" stroke-width="1.3"/>
      <path d="M 8 96 Q 40 84 66 92 T 130 78" fill="none" stroke="#7d97b8" stroke-width="2.6"/>
      <path d="M 14 112 Q 52 72 84 80 T 122 26" fill="none" stroke="#7a4a26" stroke-width="2.2" stroke-dasharray="6 5"/>
      <path d="M 109 24 L 121 36 M 121 24 L 109 36" stroke="#b83232" stroke-width="4.4" stroke-linecap="round"/>
      <rect x="24" y="98" width="12" height="9" fill="none" stroke="${INK}" stroke-width="1.8"/>
      <path d="M 22 98 L 30 91 L 38 98" fill="none" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="112" cy="106" r="11" fill="none" stroke="${INK}" stroke-width="1.8"/>
      <polygon points="112,98 116,108 112,106 108,108" fill="#b83232" stroke="${INK}" stroke-width="1"/>
      <circle cx="112" cy="106" r="1.6" fill="${INK}"/>
      ${[[4, 5], [134, 4], [5, 127], [133, 126]].map(([px, py]) => `<circle cx="${px}" cy="${py}" r="3.4" fill="#c23030" stroke="${INK}" stroke-width="1.2"/>`).join('')}
    </g>
    <g id="axe" transform="translate(218,476) rotate(-13)">
      <rect x="4" y="4" width="106" height="14" rx="7" fill="#000" opacity="0.2"/>
      <circle cx="24" cy="2" r="4.6" fill="#33231a" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="78" cy="0" r="4.6" fill="#33231a" stroke="${INK}" stroke-width="1.8"/>
      <rect x="0" y="-6" width="104" height="12" rx="5" fill="#8c613e" stroke="${INK}" stroke-width="2.2"/>
      <path d="M 8 -2 q 18 -3 36 0 M 54 2 q 16 -3 30 0" stroke="#6b4527" stroke-width="1.6" fill="none"/>
      <rect x="80" y="-9" width="15" height="18" rx="3" fill="#4d5460" stroke="${INK}" stroke-width="1.8"/>
      <path d="M 92 -26 C 120 -30 132 -17 132 0 C 132 17 120 30 92 26 L 96 0 Z" fill="#9aa4b2" stroke="${INK}" stroke-width="2.4"/>
      <path d="M 127 -14 C 131 -5 131 5 127 14" fill="none" stroke="#d5dde8" stroke-width="2.6"/>
      <path d="M 96 -22 C 116 -25 126 -15 127 -2" fill="none" stroke="#6d7684" stroke-width="2"/>
    </g>
    <g id="coat" transform="translate(330,556)">
      <path d="M 2 12 C -22 20 -32 44 -34 78 L -36 232 Q -16 240 2 236 Q 20 240 38 232 L 36 78 C 34 44 24 20 2 12 Z" fill="#000" opacity="0.2" transform="translate(5 7)"/>
      <path d="M -34 62 C -46 92 -48 150 -44 198 L -28 196 C -32 150 -30 102 -24 74 Z" fill="#7c211d" stroke="${INK}" stroke-width="2.2"/>
      <path d="M 0 8 C -26 14 -36 40 -38 76 L -40 234 Q -20 242 0 238 Q 20 242 40 234 L 38 76 C 36 40 26 14 0 8 Z" fill="#8a2722" stroke="${INK}" stroke-width="2.6"/>
      <path d="M -28 20 C -20 44 -14 60 -10 74 M 28 20 C 20 44 14 60 10 74" fill="none" stroke="${INK}" stroke-width="2"/>
      ${[-26, -10, 6, 22].map(x => `<line x1="${x}" y1="30" x2="${x - 3}" y2="232" stroke="#4a1512" stroke-width="3"/>`).join('')}
      ${[96, 132, 168, 204].map(y => `<line x1="-37" y1="${y}" x2="37" y2="${y}" stroke="#4a1512" stroke-width="3"/>`).join('')}
      <polygon points="0,10 -12,32 12,32" fill="#4a1512" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="1" cy="102" r="2.6" fill="#2d1812"/><circle cx="1" cy="138" r="2.6" fill="#2d1812"/><circle cx="1" cy="174" r="2.6" fill="#2d1812"/>
      <circle cx="0" cy="0" r="6" fill="#33231a" stroke="${INK}" stroke-width="2"/>
    </g>`;

    // ── Window: moonlit pine forest outside ──────────────────────────────────
    const window_ = `
    <g id="window">
      <rect x="356" y="262" width="188" height="246" rx="3" fill="#4d331f" stroke="${INK}" stroke-width="3"/>
      <rect x="366" y="272" width="168" height="226" fill="${lit('#4d331f')}" opacity="0.35"/>
      <rect x="374" y="280" width="152" height="210" fill="url(#nightSky)"/>
      <circle cx="452" cy="334" r="38" fill="#9fb4d8" opacity="0.16"/>
      <circle cx="452" cy="334" r="21" fill="#e8ecf4"/>
      <circle cx="445" cy="328" r="4" fill="#c9d2e2"/><circle cx="458" cy="340" r="3" fill="#c9d2e2"/>
      <polygon points="392,490 414,392 436,490" fill="#18263e"/>
      <polygon points="424,490 452,368 480,490" fill="#141f34"/>
      <polygon points="470,490 498,384 526,490" fill="#18263e"/>
      <polygon points="380,490 402,420 424,490" fill="#0b1524"/>
      <polygon points="440,490 470,404 500,490" fill="#0b1524"/>
      <polygon points="492,490 518,424 544,490" fill="#0b1524"/>
      <rect x="374" y="428" width="152" height="24" fill="#233252" opacity="0.3"/>
      <rect x="444" y="280" width="9" height="210" fill="#4d331f" stroke="${INK}" stroke-width="1.4"/>
      <rect x="374" y="342" width="152" height="9" fill="#4d331f" stroke="${INK}" stroke-width="1.4"/>
      <rect x="374" y="410" width="152" height="9" fill="#4d331f" stroke="${INK}" stroke-width="1.4"/>
      <rect x="348" y="492" width="204" height="20" rx="2" fill="#5a3d28" stroke="${INK}" stroke-width="2.6"/>
      <line x1="350" y1="495" x2="550" y2="495" stroke="${lit('#5a3d28')}" stroke-width="2.2" opacity="0.7"/>
      <ellipse cx="545" cy="502" rx="5" ry="8" fill="#7a5738" stroke="${INK}" stroke-width="1.6"/>
      <polygon points="366,468 398,468 402,492 362,492" fill="#8a4a2a" stroke="${INK}" stroke-width="2"/>
      <polygon points="382,436 366,470 398,470" fill="#2c5a3a" stroke="${INK}" stroke-width="1.8"/>
      <polygon points="382,420 370,450 394,450" fill="#356b46" stroke="${INK}" stroke-width="1.8"/>
      <polygon points="382,406 374,430 390,430" fill="#2c5a3a" stroke="${INK}" stroke-width="1.8"/>
    </g>`;

    // ── Door casing + horseshoe (the door itself is a separate sprite) ───────
    const doorArea = `
    <g id="doorCasing">
      <rect x="538" y="296" width="182" height="576" fill="#51341f" stroke="${INK}" stroke-width="3.2"/>
      <rect x="538" y="296" width="182" height="12" fill="${lit('#51341f')}" opacity="0.5"/>
      <rect x="544" y="308" width="26" height="556" fill="#402a18" stroke="${INK}" stroke-width="2.2"/>
      <rect x="688" y="308" width="26" height="556" fill="#402a18" stroke="${INK}" stroke-width="2.2"/>
      <rect x="544" y="308" width="170" height="26" fill="#402a18" stroke="${INK}" stroke-width="2.2"/>
      <rect x="566" y="422" width="136" height="440" fill="#181009"/>
      <rect x="560" y="856" width="148" height="16" fill="#3a2517" stroke="${INK}" stroke-width="2.2"/>
      <!-- horseshoe above the door -->
      <path d="M 617 276 A 13 13 0 1 1 641 276" fill="none" stroke="#6a7382" stroke-width="7" stroke-linecap="round"/>
      <circle cx="617" cy="272" r="1.7" fill="#3a4048"/><circle cx="629" cy="264" r="1.7" fill="#3a4048"/><circle cx="641" cy="272" r="1.7" fill="#3a4048"/>
      <!-- soft shadow where the door sprite stands on the floor -->
      <ellipse cx="634" cy="952" rx="86" ry="13" fill="#0b1020" opacity="0.32"/>
      <!-- cool draft light under the door -->
      <rect x="574" y="946" width="122" height="6" fill="#8aa8cc" opacity="0.3"/>
      <rect x="566" y="942" width="138" height="14" fill="#8aa8cc" opacity="0.1"/>
    </g>`;

    // ── Rustic table with lantern and mug ─────────────────────────────────────
    const table = `
    <g id="table">
      <ellipse cx="185" cy="986" rx="96" ry="13" fill="#0b1020" opacity="0.3"/>
      <circle cx="186" cy="826" r="30" fill="url(#lampHalo)"/>
      <polygon points="102,846 266,846 276,872 92,872" fill="#6d4b30" stroke="${INK}" stroke-width="2.6"/>
      <line x1="104" y1="850" x2="264" y2="850" stroke="${lit('#6d4b30')}" stroke-width="2.2" opacity="0.7"/>
      <rect x="96" y="872" width="172" height="14" fill="#4d331f" stroke="${INK}" stroke-width="2.2"/>
      <rect x="128" y="886" width="13" height="80" fill="#43291a" stroke="${INK}" stroke-width="2"/>
      <rect x="224" y="886" width="13" height="80" fill="#43291a" stroke="${INK}" stroke-width="2"/>
      <rect x="104" y="886" width="14" height="98" fill="#54371f" stroke="${INK}" stroke-width="2.2"/>
      <rect x="244" y="886" width="14" height="98" fill="#54371f" stroke="${INK}" stroke-width="2.2"/>
      <rect x="118" y="938" width="126" height="8" fill="#4d331f" stroke="${INK}" stroke-width="1.8"/>
      <!-- lantern -->
      <path d="M 172 846 L 174 812 Q 186 804 198 812 L 200 846 Z" fill="#ffd98a" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="186" cy="828" rx="7" ry="10" fill="#fff3c4"/>
      <polygon points="172,814 186,796 200,814" fill="#2b2e35" stroke="${INK}" stroke-width="2"/>
      <path d="M 178 798 Q 186 788 194 798" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="186" cy="846" rx="16" ry="5" fill="#2b2e35" stroke="${INK}" stroke-width="2"/>
      <line x1="176" y1="818" x2="176" y2="842" stroke="#fff8dd" stroke-width="1.6" opacity="0.8"/>
      <!-- tin mug -->
      <rect x="128" y="830" width="22" height="17" rx="3" fill="#7a8694" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="139" cy="831" rx="10" ry="3" fill="#4d5460" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="152" cy="838" r="5.4" fill="none" stroke="${INK}" stroke-width="2.4"/>
    </g>`;

    // ── Log basket under the window ───────────────────────────────────────────
    const basket = `
    <g id="basket">
      <ellipse cx="424" cy="1026" rx="52" ry="10" fill="#0b1020" opacity="0.28"/>
      <g transform="rotate(-28 400 938)"><rect x="391" y="926" width="18" height="62" rx="7" fill="#6d4b30" stroke="${INK}" stroke-width="2"/><ellipse cx="400" cy="929" rx="9" ry="6" fill="#8a6a48" stroke="${INK}" stroke-width="1.8"/><path d="M 395 929 q 5 -3 10 0 M 400 925 v 8" stroke="#3a2517" stroke-width="1.2" fill="none"/></g>
      <g transform="rotate(6 428 934)"><rect x="419" y="920" width="18" height="68" rx="7" fill="#5f4128" stroke="${INK}" stroke-width="2"/><ellipse cx="428" cy="923" rx="9" ry="6" fill="#7a5738" stroke="${INK}" stroke-width="1.8"/><path d="M 423 923 q 5 -3 10 0 M 428 919 v 8" stroke="#3a2517" stroke-width="1.2" fill="none"/></g>
      <g transform="rotate(30 456 940)"><rect x="447" y="928" width="18" height="60" rx="7" fill="#684831" stroke="${INK}" stroke-width="2"/><ellipse cx="456" cy="931" rx="9" ry="6" fill="#8a6a48" stroke="${INK}" stroke-width="1.8"/><path d="M 451 931 q 5 -3 10 0 M 456 927 v 8" stroke="#3a2517" stroke-width="1.2" fill="none"/></g>
      <path d="M 382 952 L 390 1016 Q 424 1032 458 1016 L 466 952 Q 424 964 382 952 Z" fill="#8a6134" stroke="${INK}" stroke-width="2.4"/>
      <path d="M 388 972 Q 424 982 460 972 M 390 992 Q 424 1002 458 992" fill="none" stroke="#6b4527" stroke-width="2.2"/>
      <ellipse cx="424" cy="953" rx="42" ry="11" fill="#a3793f" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="424" cy="953" rx="32" ry="7" fill="#2e1c0d"/>
    </g>`;

    return `
    <defs>
      <radialGradient id="boxGlow" cx="0.5" cy="0.85" r="0.75">
        <stop offset="0%" stop-color="#ff8a1e" stop-opacity="0.65"/>
        <stop offset="55%" stop-color="#7a2600" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#1a0800" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="lampHalo" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#ffca66" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#ffca66" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1b2942"/>
        <stop offset="60%" stop-color="#101a2c"/>
        <stop offset="100%" stop-color="#0a101c"/>
      </linearGradient>
    </defs>

    <!-- walls -->
    <rect width="720" height="1280" fill="#2d1d13"/>
    ${logs}
    <!-- ceiling beams -->
    <rect x="-8" y="0" width="736" height="46" fill="#4a3322" stroke="${INK}" stroke-width="2.4"/>
    <rect x="-8" y="38" width="736" height="8" fill="${shd('#4a3322')}" opacity="0.7"/>
    <rect x="-8" y="116" width="736" height="30" fill="#3c2a1b" stroke="${INK}" stroke-width="2.2"/>
    <rect x="-8" y="142" width="736" height="6" fill="#1c1009"/>
    ${logEnds}

    <!-- floor -->
    ${floor}
    <rect x="-8" y="848" width="736" height="26" fill="#3a2517" stroke="${INK}" stroke-width="2.4"/>
    <line x1="-8" y1="852" x2="728" y2="852" stroke="${lit('#3a2517')}" stroke-width="2" opacity="0.6"/>
    <!-- rug in center foreground -->
    ${rug}

    <!-- fireplace replaced by wardrobe in far-left position -->
    ${props}
    ${window_}
    ${doorArea}
    ${table}
    ${basket}

    <!-- lighting: warm wash from the hearth -->
    <rect width="720" height="1280" fill="url(#fireWash)"/>
    <!-- cool moon spill from the window -->
    <polygon points="392,506 508,506 568,1120 330,1120" fill="#6f8fc0" opacity="0.12"/>
    <polygon points="396,506 504,506 508,556 392,556" fill="#8aa8cc" opacity="0.1"/>
    <polygon points="508,300 720,340 720,860 590,860 508,510" fill="#4a6a9a" opacity="0.07"/>
    <!-- vignette -->
    <rect width="720" height="1280" fill="url(#roomVig)"/>
    <defs>
      <radialGradient id="fireWash" cx="0.21" cy="0.62" r="0.55">
        <stop offset="0%" stop-color="#ffc266" stop-opacity="0.34"/>
        <stop offset="45%" stop-color="#e6620a" stop-opacity="0.16"/>
        <stop offset="78%" stop-color="#e6620a" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="roomVig" cx="0.5" cy="0.5" r="0.72">
        <stop offset="48%" stop-color="#050810" stop-opacity="0"/>
        <stop offset="100%" stop-color="#050810" stop-opacity="0.6"/>
      </radialGradient>
    </defs>`;
}

sprite('cabin_room', 720, 1280, 1, buildCabinRoom());

// ══════════════════════════════════════════════════════════════════════════════
// DOOR & BOLT MECHANISM
// ══════════════════════════════════════════════════════════════════════════════
// Heavy plank door with iron strap hinges, ring handle and a sliding bolt.
// bolted=true  -> bar slid into the jamb (scene start, Tom shoves it home)
// bolted=false -> bar retracted (door still shut, not yet latched)
function buildDoor(bolted) {
    const grain = [14, 46, 78, 108].map(x => `
      <path d="M ${x} 12 q 5 130 -3 250 M ${x + 9} 280 q -5 120 3 230" stroke="#3a2517" stroke-width="1.5" fill="none" opacity="0.55"/>`).join('');
    const boltX = bolted ? 8 : 58;
    return `
    <rect x="2" y="2" width="126" height="516" rx="4" fill="#553a25" stroke="${INK}" stroke-width="3"/>
    <rect x="2" y="2" width="126" height="516" rx="4" fill="none" stroke="${lit('#553a25')}" stroke-width="1.6" opacity="0.5" transform="translate(0 3)"/>
    ${[36, 68, 100].map(x => `<line x1="${x}" y1="4" x2="${x}" y2="516" stroke="${INK}" stroke-width="2.4"/>`).join('')}
    ${grain}
    <!-- Z bracing -->
    <rect x="6" y="22" width="118" height="26" rx="3" fill="#43291a" stroke="${INK}" stroke-width="2.2"/>
    <rect x="6" y="468" width="118" height="26" rx="3" fill="#43291a" stroke="${INK}" stroke-width="2.2"/>
    <polygon points="14,468 34,468 118,48 98,48" fill="#43291a" stroke="${INK}" stroke-width="2"/>
    <path d="M 12 30 h 106 M 12 476 h 106" stroke="${lit('#43291a')}" stroke-width="2" opacity="0.5"/>
    <!-- strap hinges on the jamb side -->
    ${[[10, 64], [10, 428]].map(([hx, hy]) => `
      <rect x="${hx - 4}" y="${hy - 14}" width="12" height="28" rx="2" fill="#2d323a" stroke="${INK}" stroke-width="1.8"/>
      <rect x="${hx}" y="${hy - 7}" width="34" height="14" rx="6" fill="#2d323a" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="${hx + 2}" cy="${hy - 8}" r="2" fill="#565d68"/><circle cx="${hx + 2}" cy="${hy + 8}" r="2" fill="#565d68"/>
      <circle cx="${hx + 26}" cy="${hy}" r="2.4" fill="#565d68"/>`).join('')}
    <!-- bolt keep plate on the jamb -->
    <rect x="2" y="252" width="10" height="30" fill="#2d323a" stroke="${INK}" stroke-width="1.6"/>
    <!-- sliding bolt -->
    <g transform="translate(${boltX},258)">
      <rect x="0" y="0" width="66" height="16" rx="4" fill="#394049" stroke="${INK}" stroke-width="2"/>
      <rect x="4" y="3" width="58" height="4" rx="2" fill="#565d68" opacity="0.7"/>
      <circle cx="52" cy="8" r="7" fill="#565d68" stroke="${INK}" stroke-width="2"/>
    </g>
    <rect x="20" y="254" width="10" height="24" fill="#2d323a" stroke="${INK}" stroke-width="1.6"/>
    <rect x="66" y="254" width="10" height="24" fill="#2d323a" stroke="${INK}" stroke-width="1.6"/>
    <!-- ring handle -->
    <circle cx="88" cy="330" r="6" fill="#2d323a" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="88" cy="352" r="14" fill="none" stroke="#2d323a" stroke-width="5"/>
    <circle cx="88" cy="352" r="14" fill="none" stroke="${INK}" stroke-width="1.6"/>
    <!-- keyhole -->
    <circle cx="88" cy="302" r="3.4" fill="#14171c" stroke="${INK}" stroke-width="1.4"/>
    <path d="M 88 304 l -2.4 8 h 4.8 Z" fill="#14171c" stroke="${INK}" stroke-width="1.2"/>
    <!-- warm rim from the hearth / cool shade on the far edge -->
    <rect x="2" y="2" width="7" height="516" fill="#ff9a3c" opacity="0.22"/>
    <rect x="119" y="2" width="9" height="516" fill="#0b1020" opacity="0.35"/>
    <!-- worn kick plate -->
    <rect x="8" y="474" width="114" height="40" rx="4" fill="#2d323a" stroke="${INK}" stroke-width="2" opacity="0.9"/>
    <line x1="14" y1="482" x2="116" y2="482" stroke="#565d68" stroke-width="1.6" opacity="0.6"/>
    <!-- bottom shadow -->
    <rect x="4" y="508" width="122" height="10" rx="4" fill="#0b1020" opacity="0.5"/>`;
}
sprite('cabin_door_open', 130, 520, 1.5, buildDoor(false));
sprite('cabin_door_closed', 130, 520, 1.5, buildDoor(true));

// ══════════════════════════════════════════════════════════════════════════════
// TOM — INTERIOR POSES
// ══════════════════════════════════════════════════════════════════════════════
// Front/three-quarter model matching the Level 1 hero (docs/art_style.md):
// chunky rounded masses, ink outlines, toon shading lit from upper-left.

// Head drawn facing the viewer, slight down-tilt, matching Tom from Cutscene 1 (render_intro.js):
// natural lush brown wavy hair (NO headband!), soft skin gradient, realistic eyes, freckles, blush.
function tomHeadF(mood, rot = 0, hx = 0, hy = 0) {
    const wide = mood === 'flinch' || mood === 'grit';
    const lid = (mood === 'pant_in' || mood === 'pant_out');
    const eyeRy = wide ? 13 : 11;
    const irisR = wide ? 3.6 : 4.4;
    const irisDY = wide ? 0 : 2.0;
    const browLift = mood === 'flinch' ? -8 : (mood === 'grit' ? -4 : 2);
    const browTilt = mood === 'flinch' ? -6 : 0;
    const mouth = {
        pant_in: `
          <path d="M -11 18 Q 0 13 11 18 Q 12 28 0 29 Q -12 28 -11 18 Z" fill="#2d0d0d" stroke="${INK}" stroke-width="2"/>
          <path d="M -7 18 Q 0 15 7 18" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <ellipse cx="0" cy="25" rx="6.5" ry="3.8" fill="#e0626c"/>
        `,
        pant_out: `
          <ellipse cx="0" cy="21" rx="9" ry="7" fill="#2d0d0d" stroke="${INK}" stroke-width="2"/>
          <ellipse cx="0" cy="23.5" rx="5.5" ry="3.2" fill="#d85b66"/>
        `,
        flinch: `
          <rect x="-11" y="17" width="22" height="8.5" rx="3.5" fill="#fdfdf8" stroke="${INK}" stroke-width="2.2"/>
          <line x1="-9" y1="21.2" x2="9" y2="21.2" stroke="${INK}" stroke-width="1.4"/>
          <line x1="-3" y1="18" x2="-3" y2="25" stroke="#ccc5b2" stroke-width="1.2"/>
          <line x1="3" y1="18" x2="3" y2="25" stroke="#ccc5b2" stroke-width="1.2"/>
        `,
        grit: `
          <rect x="-10" y="17" width="20" height="7.5" rx="3" fill="#fdfdf8" stroke="${INK}" stroke-width="2.2"/>
          <line x1="-8" y1="20.7" x2="8" y2="20.7" stroke="${INK}" stroke-width="1.4"/>
        `
    }[mood];
    const sweat = (mood === 'pant_in' || mood === 'flinch' || mood === 'grit') ? `
      <path d="M 33 -10 q 4 8 2 11 q -3 3 -5 -0.5 q -1 -4 3 -10.5 Z" fill="#bfe4ff" stroke="#3a6a8a" stroke-width="1.2"/>
      <path d="M -34 -4 q 3.5 7 1.8 10 q -2.5 3 -4.5 -0.5 q -1 -4 2.7 -9.5 Z" fill="#bfe4ff" stroke="#3a6a8a" stroke-width="1.2"/>` : '';
    return `
    <g transform="translate(${hx} ${hy}) rotate(${rot})">
      <!-- back hair mass -->
      <path d="M -42 -10 Q -46 -38 0 -44 Q 46 -38 42 -10 Q 44 14 36 24 Q 28 8 26 -6 Q 0 -12 -26 -6 Q -28 8 -36 24 Q -44 14 -42 -10 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
      <!-- ears with realistic helix -->
      <ellipse cx="-40" cy="3" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -41 -2 Q -38 3 -41 8" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
      <ellipse cx="40" cy="3" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M 41 -2 Q 38 3 41 8" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
      <!-- face contoured oval with smooth skin tone -->
      <ellipse cx="0" cy="0" rx="39" ry="43" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M -34 18 Q 0 46 34 18 Q 22 41 0 42 Q -22 41 -34 18 Z" fill="${SKIN_D}" opacity="0.45"/>
      <!-- warm rosy cheeks -->
      <ellipse cx="-21" cy="11" rx="10" ry="6" fill="#f07c6c" opacity="0.36"/>
      <ellipse cx="21" cy="11" rx="10" ry="6" fill="#f07c6c" opacity="0.36"/>
      <!-- freckles on cheeks and nose bridge (matching Cutscene 1) -->
      <g fill="#b9764e" opacity="0.65">
        <circle cx="-16" cy="7" r="1.3"/><circle cx="-21" cy="12" r="1.1"/><circle cx="-13" cy="13" r="1.2"/>
        <circle cx="16" cy="7" r="1.3"/><circle cx="21" cy="12" r="1.1"/><circle cx="13" cy="13" r="1.2"/>
        <circle cx="0" cy="6" r="1.2"/><circle cx="-3" cy="8" r="1.1"/><circle cx="4" cy="8" r="1.1"/>
      </g>
      <!-- realistic eyes -->
      ${[[-16, -1], [16, 1]].map(([ex, dir]) => `
        <ellipse cx="${ex}" cy="-4" rx="9.5" ry="${eyeRy}" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="${ex + (dir * 0.5)}" cy="${-4 + irisDY}" rx="${irisR}" ry="${irisR * 1.05}" fill="#4d2f19"/>
        <circle cx="${ex + (dir * 0.5)}" cy="${-4 + irisDY}" r="${irisR * 0.55}" fill="#1a1008"/>
        <circle cx="${ex + 1.8}" cy="${-6 + irisDY}" r="1.6" fill="#fff"/>
        <circle cx="${ex - 1.4}" cy="${-2 + irisDY}" r="0.8" fill="#fff" opacity="0.7"/>
        ${lid ? `
          <path d="M ${ex - 10} -7 Q ${ex} 0 ${ex + 10} -7 L ${ex + 10} -14 L ${ex - 10} -14 Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
          <path d="M ${ex - 8} 7 Q ${ex} 10 ${ex + 8} 7" fill="none" stroke="${SKIN_D}" stroke-width="1.6"/>
        ` : ''}
      `).join('')}
      <!-- thick realistic eyebrows with texture -->
      <g stroke="${HAIR_D}" stroke-linecap="round" fill="none">
        <path d="M -26 ${-17 + browLift} Q -15 ${-14 + browLift + browTilt} -5 ${-16 + browLift}" stroke-width="4.8"/>
        <path d="M 5 ${-16 + browLift} Q 15 ${-14 + browLift - browTilt} 26 ${-17 + browLift}" stroke-width="4.8"/>
        <path d="M -24 ${-19 + browLift} l 4 2 M -16 ${-18 + browLift} l 4 2 M 12 ${-18 + browLift} l 4 -2 M 20 ${-19 + browLift} l 4 -2" stroke-width="1.5" opacity="0.6"/>
      </g>
      <!-- defined nose with highlight -->
      <path d="M 1 0 Q -2 8 2 10 Q 5 11 6 9" fill="none" stroke="${SKIN_D}" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="2" cy="7" rx="2" ry="3.5" fill="#fff" opacity="0.3"/>
      <!-- mouth -->
      ${mouth}
      ${sweat}
      <!-- front hair: natural locks matching Cutscene 1 (no headband!) -->
      <path d="M -40 -12 Q -38 -44 0 -46 Q 38 -44 40 -12 Q 36 -28 26 -30 Q 30 -16 22 -14 Q 18 -32 4 -34 Q 8 -22 -2 -20 Q -8 -34 -22 -30 Q -18 -18 -26 -16 Q -34 -28 -40 -12 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
      <!-- hair highlights and depth strands -->
      <path d="M -30 -36 Q -15 -42 15 -40 M -22 -30 Q 0 -36 22 -32 M -12 -24 Q 4 -28 16 -24" stroke="${HAIR_L}" stroke-width="2.8" fill="none" stroke-linecap="round" opacity="0.85"/>
      <path d="M -36 -26 Q -30 -34 -18 -34 M 20 -34 Q 30 -32 34 -24" stroke="${HAIR_D}" stroke-width="2.4" fill="none"/>
    </g>`;
}

// 1. Tom slamming the door: back three-quarter view, braced, arms pushing right.
sprite('cabin_tom_slam', 200, 320, 1.5, `
  <ellipse cx="88" cy="306" rx="74" ry="10" fill="#0b1020" opacity="0.35"/>
  <!-- far leg -->
  <path d="M 96 206 L 104 250 L 100 292" fill="none" stroke="${SHORTS_D}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 100 292 L 96 296" stroke="${SKIN_D}" stroke-width="14" stroke-linecap="round"/>
  <g transform="translate(100 298) rotate(8)">
    <path d="M -8 -8 Q -13 6 -8 11 L 26 11 Q 36 9 32 0 Q 24 -6 12 -8 Z" fill="#e8e8e2" stroke="${INK}" stroke-width="2.2"/>
    <path d="M -6 9 L 28 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
  </g>
  <!-- near leg -->
  <path d="M 78 208 L 56 252 L 34 292" fill="none" stroke="${SHORTS}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 34 292 L 28 298" stroke="${SKIN}" stroke-width="14" stroke-linecap="round"/>
  <g transform="translate(26 300) rotate(-6)">
    <path d="M -8 -8 Q -13 6 -8 11 L 28 11 Q 38 9 34 0 Q 26 -6 14 -8 Z" fill="#f4f4ef" stroke="${INK}" stroke-width="2.2"/>
    <path d="M -6 9 L 30 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M -2 -6 q 8 -2 14 0" stroke="#c9c9c2" stroke-width="1.8" fill="none"/>
  </g>
  <!-- shorts -->
  <path d="M 60 190 Q 84 180 106 192 L 108 222 Q 84 232 60 222 Z" fill="${SHORTS}" stroke="${INK}" stroke-width="2.6"/>
  <path d="M 64 196 Q 84 188 102 196" fill="none" stroke="${SHORTS_L}" stroke-width="2" opacity="0.7"/>
  <!-- torso leaning into the push -->
  <g transform="rotate(16 86 120)">
    <path d="M 58 96 Q 84 86 108 96 L 116 196 Q 86 208 56 196 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2.6"/>
    <path d="M 62 128 Q 86 138 112 126 M 60 158 Q 86 168 114 156" fill="none" stroke="${SHIRT_D}" stroke-width="2.4"/>
    <path d="M 58 96 Q 84 88 108 96 L 107 106 Q 84 98 59 106 Z" fill="${shd(SHIRT)}" opacity="0.6"/>
  </g>
  <!-- arms extended to the door -->
  <path d="M 100 104 L 148 94" stroke="${SHIRT}" stroke-width="20" stroke-linecap="round"/>
  <path d="M 148 94 L 180 90" stroke="${SKIN}" stroke-width="14" stroke-linecap="round"/>
  <ellipse cx="187" cy="90" rx="9" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2.2" transform="rotate(70 187 90)"/>
  <path d="M 92 122 L 140 116" stroke="${SHIRT_D}" stroke-width="18" stroke-linecap="round"/>
  <path d="M 140 116 L 174 112" stroke="${SKIN_D}" stroke-width="13" stroke-linecap="round"/>
  <ellipse cx="181" cy="112" rx="8.5" ry="11" fill="${SKIN_D}" stroke="${INK}" stroke-width="2" transform="rotate(70 181 112)"/>
  <!-- neck + head turned over the shoulder -->
  <rect x="82" y="74" width="17" height="20" rx="6" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>
  ${tomHeadF('grit', -18, 90, 46)}
`);

// 1b. Tom sliding down the door: knees bent, back resting against wood, feet planted on floor.
function buildTomSlide() {
    return `
  <ellipse cx="106" cy="276" rx="86" ry="10" fill="#0b1020" opacity="0.36"/>
  <!-- far leg bent in deep crouch -->
  <path d="M 124 200 L 92 232 L 116 270" fill="none" stroke="${SHORTS_D}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 116 270 L 112 274" stroke="${SKIN_D}" stroke-width="14" stroke-linecap="round"/>
  <g transform="translate(114 276) rotate(6)">
    <path d="M -8 -8 Q -13 6 -8 11 L 26 11 Q 36 9 32 0 Q 24 -6 12 -8 Z" fill="#e8e8e2" stroke="${INK}" stroke-width="2.2"/>
    <path d="M -6 9 L 28 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
  </g>
  <!-- near leg bent forward supporting body -->
  <path d="M 114 206 L 68 238 L 88 274" fill="none" stroke="${SHORTS}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 88 274 L 84 278" stroke="${SKIN}" stroke-width="15" stroke-linecap="round"/>
  <g transform="translate(86 280) rotate(-4)">
    <path d="M -8 -8 Q -13 6 -8 11 L 28 11 Q 38 9 34 0 Q 26 -6 14 -8 Z" fill="#f4f4ef" stroke="${INK}" stroke-width="2.2"/>
    <path d="M -6 9 L 30 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M -2 -6 q 8 -2 14 0" stroke="#c9c9c2" stroke-width="1.8" fill="none"/>
  </g>
  <!-- shorts -->
  <path d="M 100 186 Q 126 178 148 188 L 150 216 Q 124 228 98 218 Z" fill="${SHORTS}" stroke="${INK}" stroke-width="2.6"/>
  <path d="M 104 192 Q 126 184 144 192" fill="none" stroke="${SHORTS_L}" stroke-width="2" opacity="0.7"/>
  <!-- torso descending against the door -->
  <g transform="translate(136 150) rotate(8)">
    <path d="M -28 -44 Q 0 -54 26 -44 L 32 44 Q 0 54 -30 44 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2.6"/>
    <path d="M -24 -16 Q 0 -6 28 -18 M -26 14 Q 0 24 30 12" fill="none" stroke="${SHIRT_D}" stroke-width="2.4"/>
  </g>
  <!-- hands sliding down the door -->
  <path d="M 148 126 L 186 138" stroke="${SHIRT}" stroke-width="19" stroke-linecap="round"/>
  <path d="M 186 138 L 206 144" stroke="${SKIN}" stroke-width="14" stroke-linecap="round"/>
  <ellipse cx="210" cy="146" rx="9" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
  <path d="M 132 144 L 176 158" stroke="${SHIRT_D}" stroke-width="17" stroke-linecap="round"/>
  <path d="M 176 158 L 198 164" stroke="${SKIN_D}" stroke-width="13" stroke-linecap="round"/>
  <ellipse cx="202" cy="166" rx="8.5" ry="10.5" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>
  <!-- neck + head leaning back against door -->
  <rect x="126" y="82" width="18" height="20" rx="6" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>
  ${tomHeadF('pant_in', -10, 134, 56)}
  `;
}
sprite('cabin_tom_slide', 220, 290, 1.5, buildTomSlide());

// 2. Tom slid down the door, sitting on the floor. Back against the door (right
// side of the sprite), legs stretched out. inhale/exhale/flinch variants.
function buildTomFloor(mood) {
    const inhale = mood === 'pant_in';
    const exhale = mood === 'pant_out';
    const flinch = mood === 'flinch';
    const chest = inhale ? 1.045 : (exhale ? 0.965 : 1.0);
    const shoulderY = inhale ? -5 : (exhale ? 4 : (flinch ? 7 : 2));
    const headDY = inhale ? -5 : (exhale ? 3 : (flinch ? 5 : 0));
    const headRot = flinch ? -13 : -9;
    return `
    <ellipse cx="128" cy="266" rx="108" ry="10" fill="#0b1020" opacity="0.38"/>
    <!-- far leg -->
    <path d="M 186 216 Q 140 226 96 240" fill="none" stroke="${SHORTS_D}" stroke-width="24" stroke-linecap="round"/>
    <path d="M 96 240 L 64 247" stroke="${SKIN_D}" stroke-width="15" stroke-linecap="round"/>
    <g transform="translate(52 250) rotate(-8)">
      <path d="M -8 -8 Q -13 6 -8 11 L 28 11 Q 38 9 34 0 Q 26 -6 14 -8 Z" fill="#e8e8e2" stroke="${INK}" stroke-width="2.2"/>
      <path d="M -6 9 L 30 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
    </g>
    <!-- near leg -->
    <path d="M 196 226 Q 146 244 100 254" fill="none" stroke="${SHORTS}" stroke-width="26" stroke-linecap="round"/>
    <path d="M 100 254 L 62 259" stroke="${SKIN}" stroke-width="16" stroke-linecap="round"/>
    <g transform="translate(48 262) rotate(-5)">
      <path d="M -8 -8 Q -13 6 -8 11 L 28 11 Q 38 9 34 0 Q 26 -6 14 -8 Z" fill="#f4f4ef" stroke="${INK}" stroke-width="2.2"/>
      <path d="M -6 9 L 30 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M -2 -6 q 8 -2 14 0" stroke="#c9c9c2" stroke-width="1.8" fill="none"/>
    </g>
    <!-- shorts -->
    <path d="M 168 196 Q 198 188 222 200 L 226 236 Q 198 248 168 238 Z" fill="${SHORTS}" stroke="${INK}" stroke-width="2.6"/>
    <path d="M 172 202 Q 198 194 220 204" fill="none" stroke="${SHORTS_L}" stroke-width="2" opacity="0.7"/>
    <!-- far arm hand peeking by the hip -->
    <ellipse cx="176" cy="248" rx="10" ry="7.5" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>
    <!-- torso with breathing scale -->
    <g transform="translate(196 200) scale(1 ${chest}) translate(-196 -200)">
      <path d="M 158 ${100 + shoulderY} Q 192 ${88 + shoulderY} 226 ${100 + shoulderY} L 232 202 Q 196 214 158 202 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2.6"/>
      <path d="M 162 ${128 + shoulderY} Q 194 ${140 + shoulderY} 228 ${126 + shoulderY} M 160 ${162 + shoulderY} Q 194 ${174 + shoulderY} 230 ${160 + shoulderY}" fill="none" stroke="${SHIRT_D}" stroke-width="2.6"/>
    </g>
    <!-- near arm draped down to the floor -->
    <path d="M 226 ${106 + shoulderY} Q 240 ${150 + shoulderY} 234 196 L 236 232" fill="none" stroke="${SHIRT}" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 236 226 L 238 246" stroke="${SKIN}" stroke-width="14" stroke-linecap="round"/>
    <ellipse cx="239" cy="252" rx="11" ry="7.5" fill="${SKIN}" stroke="${INK}" stroke-width="2.2"/>
    <!-- neck + head against the door -->
    <rect x="187" y="82" width="18" height="20" rx="6" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>
    ${tomHeadF(mood, headRot, 196, 52 + headDY)}
  `;
}
sprite('cabin_tom_exhausted_0', 250, 280, 1.5, buildTomFloor('pant_in'));   // Inhale
sprite('cabin_tom_exhausted_1', 250, 280, 1.5, buildTomFloor('pant_out'));  // Exhale
sprite('cabin_tom_flinch', 250, 280, 1.5, buildTomFloor('flinch'));         // Flinch at the thumps

// Tom frozen in absolute, hair-raising terror as Bob bursts out of the wardrobe!
function buildTomTerrified() {
    return `
    <ellipse cx="128" cy="266" rx="108" ry="10" fill="#0b1020" opacity="0.38"/>

    <!-- Sweat droplets flying in terror -->
    <g fill="#a2dcff" stroke="#256288" stroke-width="1.4">
      <path d="M 120 40 Q 112 30 114 26 Q 118 24 122 30 Z"/>
      <path d="M 140 18 Q 138 6 142 4 Q 146 6 144 16 Z"/>
      <path d="M 230 24 Q 236 12 240 14 Q 242 18 236 28 Z"/>
      <path d="M 244 54 Q 252 46 254 50 Q 252 56 244 58 Z"/>
    </g>

    <!-- Shock exclamation spikes above head -->
    <g stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.8">
      <line x1="184" y1="18" x2="180" y2="4"/>
      <line x1="198" y1="14" x2="200" y2="-2"/>
      <line x1="214" y1="18" x2="220" y2="6"/>
    </g>

    <!-- far leg pulled up in fright -->
    <path d="M 186 216 Q 130 196 96 230" fill="none" stroke="${SHORTS_D}" stroke-width="26" stroke-linecap="round"/>
    <path d="M 96 230 L 68 242" stroke="${SKIN_D}" stroke-width="16" stroke-linecap="round"/>
    <g transform="translate(56 246) rotate(-16)">
      <path d="M -8 -8 Q -13 6 -8 11 L 28 11 Q 38 9 34 0 Q 26 -6 14 -8 Z" fill="#e8e8e2" stroke="${INK}" stroke-width="2.2"/>
      <path d="M -6 9 L 30 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <!-- near leg pulled up close in fear -->
    <path d="M 196 226 Q 140 210 102 244" fill="none" stroke="${SHORTS}" stroke-width="28" stroke-linecap="round"/>
    <path d="M 102 244 L 66 254" stroke="${SKIN}" stroke-width="18" stroke-linecap="round"/>
    <g transform="translate(52 258) rotate(-14)">
      <path d="M -8 -8 Q -13 6 -8 11 L 28 11 Q 38 9 34 0 Q 26 -6 14 -8 Z" fill="#f4f4ef" stroke="${INK}" stroke-width="2.2"/>
      <path d="M -6 9 L 30 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <!-- shorts -->
    <path d="M 166 196 Q 198 186 226 198 L 228 238 Q 198 250 166 238 Z" fill="${SHORTS}" stroke="${INK}" stroke-width="2.6"/>

    <!-- torso recoiling hard back against door -->
    <path d="M 162 104 Q 196 92 230 104 L 234 204 Q 196 216 160 204 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2.6"/>

    <!-- LEFT ARM & HAND (flung up toward Bob in defensive horror) -->
    <path d="M 168 110 Q 130 110 110 134" fill="none" stroke="${SHIRT}" stroke-width="21" stroke-linecap="round"/>
    <path d="M 112 132 L 96 150" stroke="${SKIN}" stroke-width="15" stroke-linecap="round"/>
    <g transform="translate(92 152) rotate(25)">
      <circle cx="0" cy="0" r="9" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -6 4 L -14 10 M -2 6 L -6 16 M 4 6 L 2 16 M 8 2 L 14 8" stroke="${SKIN}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M -6 4 L -14 10 M -2 6 L -6 16 M 4 6 L 2 16 M 8 2 L 14 8" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    </g>

    <!-- RIGHT ARM & HAND (flung up near face in panic) -->
    <path d="M 226 112 Q 210 120 186 128" fill="none" stroke="${SHIRT}" stroke-width="22" stroke-linecap="round"/>
    <path d="M 186 128 L 158 136" stroke="${SKIN}" stroke-width="15" stroke-linecap="round"/>
    <g transform="translate(154 136) rotate(-10)">
      <circle cx="0" cy="0" r="9" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -6 4 L -14 10 M -2 6 L -6 16 M 4 6 L 2 16 M 8 2 L 14 8" stroke="${SKIN}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M -6 4 L -14 10 M -2 6 L -6 16 M 4 6 L 2 16 M 8 2 L 14 8" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    </g>

    <!-- neck -->
    <rect x="187" y="80" width="18" height="22" rx="6" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>

    <!-- TOM'S HEAD — FROZEN IN UTTER TERROR -->
    <g transform="translate(196 50) rotate(-6)">
      <!-- hair spiked up in shock! -->
      <path d="M -44 -14 Q -50 -48 0 -52 Q 50 -48 44 -14 Q 46 14 36 24 Q 28 8 26 -6 Q 0 -12 -26 -6 Q -28 8 -36 24 Q -44 14 -44 -14 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.6"/>
      <polygon points="-24,-48 -32,-64 -18,-54 -6,-68 4,-54 18,-66 12,-50" fill="${HAIR}" stroke="${INK}" stroke-width="2"/>

      <!-- ears -->
      <ellipse cx="-40" cy="3" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="40" cy="3" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>

      <!-- pale face -->
      <ellipse cx="0" cy="0" rx="39" ry="44" fill="${SKIN_L}" stroke="${INK}" stroke-width="2.5"/>

      <!-- GIANT SAUCER EYES WITH PINPOINT SHRUNK PUPILS -->
      <!-- Left eye -->
      <ellipse cx="-16" cy="-4" rx="13" ry="15" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="-16" cy="-4" r="2.8" fill="#1a1008"/>
      <circle cx="-15" cy="-6" r="1.0" fill="#ffffff"/>

      <!-- Right eye -->
      <ellipse cx="16" cy="-4" rx="13" ry="15" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="16" cy="-4" r="2.8" fill="#1a1008"/>
      <circle cx="17" cy="-6" r="1.0" fill="#ffffff"/>

      <!-- Eyebrows rocketed high up onto forehead -->
      <path d="M -28 -24 Q -16 -32 -4 -22" fill="none" stroke="${HAIR_D}" stroke-width="4.8" stroke-linecap="round"/>
      <path d="M 4 -22 Q 16 -32 28 -24" fill="none" stroke="${HAIR_D}" stroke-width="4.8" stroke-linecap="round"/>

      <!-- Nose -->
      <path d="M 1 -2 Q -2 6 2 8 Q 5 9 6 7" fill="none" stroke="${SKIN_D}" stroke-width="2.6" stroke-linecap="round"/>

      <!-- MOUTH AGAPE IN BLOOD-CURDLING SCREAM ("AAAAAAAAGH!") -->
      <path d="M -16 14 Q 0 8 16 14 Q 18 38 0 40 Q -18 38 -16 14 Z" fill="#2d0808" stroke="${INK}" stroke-width="2.4"/>
      <!-- teeth -->
      <path d="M -12 15 Q 0 11 12 15" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- shivering tongue -->
      <ellipse cx="0" cy="32" rx="8" ry="4.5" fill="#e0626c"/>

      <!-- Forehead sweat dripping down -->
      <ellipse cx="-20" cy="-16" rx="2" ry="3.5" fill="#a2dcff"/>
      <ellipse cx="22" cy="-14" rx="2" ry="4" fill="#a2dcff"/>
    </g>
    `;
}
sprite('cabin_tom_terrified', 250, 280, 1.5, buildTomTerrified());

// 2b. Tom sitting on floor, scream has stopped, blinking in utter confusion & bewilderment
function buildTomConfused() {
    return `
    <!-- contact shadow -->
    <ellipse cx="140" cy="265" rx="90" ry="12" fill="#0b1020" opacity="0.38"/>

    <!-- far leg stretched on floor -->
    <path d="M 148 198 L 84 218 L 18 244" fill="none" stroke="${SHORTS_D}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 18 244 L 8 250" stroke="${SKIN_D}" stroke-width="14" stroke-linecap="round"/>
    <g transform="translate(10 252) rotate(14)">
      <path d="M -8 -8 Q -13 6 -8 11 L 26 11 Q 36 9 32 0 Q 24 -6 12 -8 Z" fill="#e8e8e2" stroke="${INK}" stroke-width="2.2"/>
      <path d="M -6 9 L 28 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <!-- near leg drawn up, knee raised -->
    <path d="M 152 208 L 108 190 L 82 250" fill="none" stroke="${SHORTS}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 82 250 L 78 258" stroke="${SKIN}" stroke-width="15" stroke-linecap="round"/>
    <g transform="translate(80 260) rotate(2)">
      <path d="M -8 -8 Q -13 6 -8 11 L 28 11 Q 38 9 34 0 Q 26 -6 14 -8 Z" fill="#f4f4ef" stroke="${INK}" stroke-width="2.2"/>
      <path d="M -6 9 L 30 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <!-- shorts -->
    <path d="M 136 186 Q 166 180 196 186 L 198 224 Q 166 238 132 226 Z" fill="${SHORTS}" stroke="${INK}" stroke-width="2.6"/>

    <!-- torso resting against door, relaxing slightly -->
    <path d="M 156 106 Q 190 96 224 106 L 226 204 Q 190 216 154 204 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2.6"/>

    <!-- LEFT ARM & HAND (lowered to brace against floor) -->
    <path d="M 162 118 Q 136 150 120 195" fill="none" stroke="${SHIRT}" stroke-width="19" stroke-linecap="round"/>
    <path d="M 120 195 L 114 212" stroke="${SKIN}" stroke-width="13" stroke-linecap="round"/>
    <ellipse cx="112" cy="216" rx="8" ry="9" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>

    <!-- RIGHT ARM & HAND (resting on drawn-up knee in bewilderment) -->
    <path d="M 216 118 Q 186 145 142 165" fill="none" stroke="${SHIRT}" stroke-width="20" stroke-linecap="round"/>
    <path d="M 142 165 L 126 172" stroke="${SKIN}" stroke-width="14" stroke-linecap="round"/>
    <ellipse cx="122" cy="174" rx="8" ry="8" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>

    <!-- neck -->
    <rect x="180" y="82" width="18" height="22" rx="6" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>

    <!-- TOM'S HEAD — SHOCKED & UTTERLY CONFUSED -->
    <g transform="translate(188 54) rotate(-3)">
      <!-- hair relaxing from spike -->
      <path d="M -42 -12 Q -42 -44 0 -48 Q 42 -44 42 -12 Q 38 -28 28 -28 Q 18 -36 0 -34 Q -16 -36 -24 -26 Q -36 -26 -42 -12 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
      <!-- ears -->
      <ellipse cx="-40" cy="3" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="40" cy="3" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <!-- face -->
      <ellipse cx="0" cy="0" rx="39" ry="43" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="-20" cy="11" rx="9" ry="6" fill="#f07c6c" opacity="0.3"/>
      <ellipse cx="20" cy="11" rx="9" ry="6" fill="#f07c6c" opacity="0.3"/>

      <!-- Wide baffled eyes, staring left at Bob -->
      <ellipse cx="-16" cy="-4" rx="10.5" ry="12" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="-19" cy="-3" r="4.2" fill="#4d2f19"/>
      <circle cx="-19" cy="-3" r="2.2" fill="#1a1008"/>
      <circle cx="-17" cy="-6" r="1.5" fill="#ffffff"/>

      <ellipse cx="16" cy="-4" rx="10.5" ry="12" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="13" cy="-3" r="4.2" fill="#4d2f19"/>
      <circle cx="13" cy="-3" r="2.2" fill="#1a1008"/>
      <circle cx="15" cy="-6" r="1.5" fill="#ffffff"/>

      <!-- Asymmetrical quizzical eyebrows (one cocked high, one furrowed) -->
      <path d="M -26 -20 Q -16 -28 -5 -22" fill="none" stroke="${HAIR_D}" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M 5 -15 Q 16 -17 26 -14" fill="none" stroke="${HAIR_D}" stroke-width="4.4" stroke-linecap="round"/>

      <!-- nose -->
      <path d="M 1 -2 Q -2 6 2 8 Q 5 9 6 7" fill="none" stroke="${SKIN_D}" stroke-width="2.6" stroke-linecap="round"/>

      <!-- Slack-jawed perplexed mouth ("...huh?") -->
      <ellipse cx="0" cy="20" rx="6.5" ry="8" fill="#2d0808" stroke="${INK}" stroke-width="2"/>
      <path d="M -5 16 Q 0 14 5 16" stroke="#ffffff" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="23" rx="4" ry="2.5" fill="#e0626c"/>

      <!-- Sweatdrop on cheek -->
      <ellipse cx="-22" cy="0" rx="2.5" ry="4" fill="#a2dcff"/>
    </g>
    `;
}
sprite('cabin_tom_confused', 250, 280, 1.5, buildTomConfused());

// 2c. Tom halfway rising from the floor (crouched rising pose, pushing off knee & floor)
function buildTomRise() {
    return `
    <!-- Contact shadow -->
    <ellipse cx="106" cy="274" rx="76" ry="10" fill="#0b1020" opacity="0.36"/>

    <!-- Far leg pushing up from floor -->
    <path d="M 120 186 L 126 230 L 120 266" fill="none" stroke="${SHORTS_D}" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 120 266 L 118 272" stroke="${SKIN_D}" stroke-width="13" stroke-linecap="round"/>
    <g transform="translate(116 274) rotate(-2)">
      <path d="M 8 -8 Q 13 6 8 11 L -26 11 Q -36 9 -32 0 Q -24 -6 -12 -8 Z" fill="#e8e8e2" stroke="${INK}" stroke-width="2.2"/>
      <path d="M 6 9 L -28 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <!-- Near leg bent deep, foot firmly planted on floor -->
    <path d="M 98 188 L 68 224 L 84 266" fill="none" stroke="${SHORTS}" stroke-width="23" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 84 266 L 82 272" stroke="${SKIN}" stroke-width="14" stroke-linecap="round"/>
    <g transform="translate(80 274) rotate(4)">
      <path d="M 8 -8 Q 13 6 8 11 L -28 11 Q -38 9 -34 0 Q -26 -6 -14 -8 Z" fill="#f4f4ef" stroke="${INK}" stroke-width="2.2"/>
      <path d="M 6 9 L -30 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <!-- Shorts -->
    <path d="M 82 170 Q 112 164 142 172 L 144 204 Q 112 216 78 204 Z" fill="${SHORTS}" stroke="${INK}" stroke-width="2.6"/>

    <!-- Torso rising forward at slight angle -->
    <g transform="rotate(8 112 130)">
      <path d="M 82 82 Q 112 76 142 82 L 144 172 Q 112 180 80 172 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2.6"/>
      <path d="M 86 112 Q 112 120 138 110 M 85 142 Q 112 150 139 138" fill="none" stroke="${SHIRT_D}" stroke-width="2.2"/>
    </g>

    <!-- LEFT ARM (braced behind for balance) -->
    <path d="M 136 98 L 152 136 L 146 168" fill="none" stroke="${SHIRT_D}" stroke-width="16" stroke-linecap="round"/>
    <ellipse cx="144" cy="172" rx="6" ry="8" fill="${SKIN_D}" stroke="${INK}" stroke-width="1.8"/>

    <!-- RIGHT ARM (hand pressing on knee to push body up) -->
    <path d="M 88 96 Q 66 126 74 158" fill="none" stroke="${SHIRT}" stroke-width="18" stroke-linecap="round"/>
    <path d="M 74 158 L 72 174" stroke="${SKIN}" stroke-width="13" stroke-linecap="round"/>
    <g transform="translate(70 176) rotate(-20)">
      <ellipse cx="0" cy="0" rx="7" ry="8" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -3 3 L -5 8 M 0 4 L 0 9 M 3 3 L 5 8" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
    </g>

    <!-- Neck -->
    <rect x="100" y="68" width="16" height="18" rx="5" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>

    <!-- TOM'S HEAD (tilted up looking cautiously at Bob, starting to relax) -->
    <g transform="translate(108 46) rotate(-2)">
      <path d="M -42 -10 Q -46 -38 0 -44 Q 46 -38 42 -10 Q 44 14 36 24 Q 28 8 26 -6 Q 0 -12 -26 -6 Q -28 8 -36 24 Q -44 14 -42 -10 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
      <ellipse cx="-40" cy="3" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="40" cy="3" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="0" cy="0" rx="39" ry="43" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="-21" cy="11" rx="10" ry="6" fill="#f07c6c" opacity="0.32"/>
      <ellipse cx="21" cy="11" rx="10" ry="6" fill="#f07c6c" opacity="0.32"/>

      <!-- Eyes looking across at Bob -->
      <ellipse cx="-16" cy="-4" rx="9" ry="11" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="-18" cy="-3" r="4.2" fill="#4d2f19"/><circle cx="-18" cy="-3" r="2.2" fill="#1a1008"/><circle cx="-16" cy="-5" r="1.5" fill="#fff"/>
      <ellipse cx="15" cy="-4" rx="9" ry="11" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="13" cy="-3" r="4.2" fill="#4d2f19"/><circle cx="13" cy="-3" r="2.2" fill="#1a1008"/><circle cx="15" cy="-5" r="1.5" fill="#fff"/>

      <!-- Soft, cautious eyebrows -->
      <path d="M -24 -16 Q -15 -20 -6 -16" fill="none" stroke="${HAIR_D}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M 6 -16 Q 15 -20 24 -16" fill="none" stroke="${HAIR_D}" stroke-width="4.2" stroke-linecap="round"/>

      <path d="M 1 0 Q -2 8 2 10 Q 5 11 6 9" fill="none" stroke="${SKIN_D}" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Mouth softly parted in cautious sigh -->
      <path d="M -7 18 Q 0 22 7 18" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>

      <path d="M -40 -12 Q -38 -44 0 -46 Q 38 -44 40 -12 Q 36 -28 26 -30 Q 30 -16 22 -14 Q 18 -32 4 -34 Q 8 -22 -2 -20 Q -8 -34 -22 -30 Q -18 -18 -26 -16 Q -34 -28 -40 -12 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
      <path d="M -30 -36 Q -15 -42 15 -40 M -22 -30 Q 0 -36 22 -32" stroke="${HAIR_L}" stroke-width="2.8" fill="none" stroke-linecap="round" opacity="0.85"/>
    </g>
    `;
}
sprite('cabin_tom_rise', 220, 290, 1.5, buildTomRise());

// ══════════════════════════════════════════════════════════════════════════════
// CABIN WARDROBE (HEAVY TIMBER CUPBOARD IN FAR-LEFT POSITION)
// ══════════════════════════════════════════════════════════════════════════════
function buildWardrobe(open) {
    const W = open ? 280 : 240;
    const offX = open ? 20 : 0;
    const bx = offX + 16, bw = 208;
    const topY = 28, botY = 505;

    if (!open) {
        return `
        <!-- contact shadow on floor -->
        <ellipse cx="120" cy="528" rx="108" ry="10" fill="#0b1020" opacity="0.45"/>
        
        <!-- main body dark outline -->
        <rect x="${bx}" y="${topY}" width="${bw}" height="${botY - topY}" fill="#4a2e18" stroke="${INK}" stroke-width="3"/>
        
        <!-- side corner posts with carved fluting -->
        <rect x="${bx}" y="${topY}" width="20" height="${botY - topY}" fill="#3d2412" stroke="${INK}" stroke-width="2"/>
        <rect x="${bx + bw - 20}" y="${topY}" width="20" height="${botY - topY}" fill="#382110" stroke="${INK}" stroke-width="2"/>
        <line x1="${bx + 10}" y1="${topY + 20}" x2="${bx + 10}" y2="${botY - 20}" stroke="#5a381e" stroke-width="2"/>
        <line x1="${bx + bw - 10}" y1="${topY + 20}" x2="${bx + bw - 10}" y2="${botY - 20}" stroke="#4e2c14" stroke-width="2"/>

        <!-- Door frame recess -->
        <rect x="${bx + 20}" y="${topY + 12}" width="${bw - 40}" height="${botY - topY - 24}" fill="#2e190b" stroke="${INK}" stroke-width="2"/>

        <!-- Left door leaf (closed) -->
        <g id="left_door">
          <rect x="${bx + 22}" y="${topY + 14}" width="80" height="${botY - topY - 28}" fill="#58371e" stroke="${INK}" stroke-width="2"/>
          <rect x="${bx + 30}" y="${topY + 30}" width="64" height="230" rx="4" fill="#442914" stroke="${INK}" stroke-width="2"/>
          <rect x="${bx + 34}" y="${topY + 34}" width="56" height="222" rx="2" fill="#523219"/>
          <line x1="${bx + 34}" y1="${topY + 34}" x2="${bx + 90}" y2="${topY + 34}" stroke="#6e4626" stroke-width="2"/>
          <rect x="${bx + 30}" y="${topY + 280}" width="64" height="150" rx="4" fill="#442914" stroke="${INK}" stroke-width="2"/>
          <rect x="${bx + 34}" y="${topY + 284}" width="56" height="142" rx="2" fill="#523219"/>
          <!-- forged iron hinges -->
          <path d="M ${bx + 16} ${topY + 70} h 26 l 8 4 l -8 4 h -26 Z" fill="#22252c" stroke="${INK}" stroke-width="1.8"/>
          <path d="M ${bx + 16} ${topY + 370} h 26 l 8 4 l -8 4 h -26 Z" fill="#22252c" stroke="${INK}" stroke-width="1.8"/>
          <!-- brass handle plate & ring -->
          <rect x="${bx + 92}" y="${topY + 230}" width="8" height="34" rx="2" fill="#c49339" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="${bx + 96}" cy="${topY + 242}" r="6" fill="none" stroke="#22252c" stroke-width="2.2"/>
        </g>

        <!-- Right door leaf (closed) -->
        <g id="right_door">
          <rect x="${bx + 104}" y="${topY + 14}" width="82" height="${botY - topY - 28}" fill="#523219" stroke="${INK}" stroke-width="2"/>
          <rect x="${bx + 112}" y="${topY + 30}" width="64" height="230" rx="4" fill="#3e230f" stroke="${INK}" stroke-width="2"/>
          <rect x="${bx + 116}" y="${topY + 34}" width="56" height="222" rx="2" fill="#4a2a13"/>
          <line x1="${bx + 116}" y1="${topY + 34}" x2="${bx + 172}" y2="${topY + 34}" stroke="#653d1d" stroke-width="2"/>
          <rect x="${bx + 112}" y="${topY + 280}" width="64" height="150" rx="4" fill="#3e230f" stroke="${INK}" stroke-width="2"/>
          <rect x="${bx + 116}" y="${topY + 284}" width="56" height="142" rx="2" fill="#4a2a13"/>
          <!-- forged iron hinges -->
          <path d="M ${bx + 192} ${topY + 70} h -26 l -8 4 l 8 4 h 26 Z" fill="#22252c" stroke="${INK}" stroke-width="1.8"/>
          <path d="M ${bx + 192} ${topY + 370} h -26 l -8 4 l 8 4 h 26 Z" fill="#22252c" stroke="${INK}" stroke-width="1.8"/>
          <!-- keyhole & brass handle ring -->
          <rect x="${bx + 106}" y="${topY + 230}" width="8" height="34" rx="2" fill="#b0812e" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="${bx + 110}" cy="${topY + 242}" r="6" fill="none" stroke="#22252c" stroke-width="2.2"/>
          <ellipse cx="${bx + 110}" cy="${topY + 254}" rx="1.5" ry="2.5" fill="#18181c"/>
        </g>

        <!-- Center door seam shadow -->
        <line x1="${bx + 103}" y1="${topY + 14}" x2="${bx + 103}" y2="${botY - 14}" stroke="#1b0e06" stroke-width="2.4"/>

        <!-- Bottom plinth and stout bracket feet -->
        <rect x="${bx - 4}" y="${botY - 12}" width="${bw + 8}" height="24" fill="#382110" stroke="${INK}" stroke-width="2.4"/>
        <path d="M ${bx} ${botY + 12} L ${bx + 28} ${botY + 12} L ${bx + 20} ${botY + 26} L ${bx} ${botY + 26} Z" fill="#2e190b" stroke="${INK}" stroke-width="2"/>
        <path d="M ${bx + bw - 28} ${botY + 12} L ${bx + bw} ${botY + 12} L ${bx + bw} ${botY + 26} L ${bx + bw - 20} ${botY + 26} Z" fill="#281508" stroke="${INK}" stroke-width="2"/>

        <!-- Top crown cornice -->
        <rect x="${bx - 8}" y="${topY - 18}" width="${bw + 16}" height="24" rx="2" fill="#674326" stroke="${INK}" stroke-width="2.6"/>
        <rect x="${bx - 12}" y="${topY - 26}" width="${bw + 24}" height="10" rx="3" fill="#785030" stroke="${INK}" stroke-width="2.6"/>
        <line x1="${bx - 10}" y1="${topY - 24}" x2="${bx + bw + 10}" y2="${topY - 24}" stroke="#966840" stroke-width="2"/>
        `;
    }

    return `
    <!-- contact shadow on floor -->
    <ellipse cx="140" cy="528" rx="132" ry="11" fill="#0b1020" opacity="0.48"/>

    <!-- Open cabinet dark interior recess -->
    <rect x="${bx}" y="${topY}" width="${bw}" height="${botY - topY}" fill="#180e07" stroke="${INK}" stroke-width="3"/>

    <!-- Interior back planking -->
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="${bx + 28 * i + 12}" y1="${topY + 10}" x2="${bx + 28 * i + 12}" y2="${botY - 10}" stroke="#28170c" stroke-width="2"/>`).join('')}
    
    <!-- Top internal shelf -->
    <rect x="${bx + 6}" y="${topY + 68}" width="${bw - 12}" height="14" fill="#351f0f" stroke="${INK}" stroke-width="2"/>
    <line x1="${bx + 6}" y1="${topY + 70}" x2="${bx + bw - 6}" y2="${topY + 70}" stroke="#523219" stroke-width="2"/>

    <!-- Folded blankets on upper shelf -->
    <rect x="${bx + 24}" y="${topY + 36}" width="60" height="32" rx="4" fill="#6b302a" stroke="${INK}" stroke-width="1.8"/>
    <rect x="${bx + 28}" y="${topY + 44}" width="52" height="6" fill="#88423a"/>
    <rect x="${bx + 94}" y="${topY + 42}" width="50" height="26" rx="3" fill="#3b5240" stroke="${INK}" stroke-width="1.8"/>

    <!-- Clothes hanger rail -->
    <line x1="${bx + 14}" y1="${topY + 100}" x2="${bx + bw - 14}" y2="${topY + 100}" stroke="#1f2229" stroke-width="4.5"/>
    <path d="M ${bx + bw - 54} ${topY + 102} L ${bx + bw - 20} ${topY + 128} L ${bx + bw - 28} ${topY + 280} L ${bx + bw - 66} ${topY + 280} Z" fill="#2d1612" stroke="${INK}" stroke-width="2" opacity="0.75"/>

    <!-- Side posts -->
    <rect x="${bx}" y="${topY}" width="16" height="${botY - topY}" fill="#3d2412" stroke="${INK}" stroke-width="2"/>
    <rect x="${bx + bw - 16}" y="${topY}" width="16" height="${botY - topY}" fill="#321b0b" stroke="${INK}" stroke-width="2"/>

    <!-- Left door swung wide OPEN to the left -->
    <g id="left_door_open">
      <polygon points="${bx},${topY + 16} ${bx - 44},${topY + 26} ${bx - 44},${botY - 20} ${bx},${botY - 14}" fill="#4d2f18" stroke="${INK}" stroke-width="2.4"/>
      <polygon points="${bx - 6},${topY + 36} ${bx - 38},${topY + 44} ${bx - 38},${topY + 260} ${bx - 6},${topY + 250}" fill="#3d2311" stroke="${INK}" stroke-width="1.8"/>
      <polygon points="${bx - 6},${topY + 280} ${bx - 38},${topY + 288} ${bx - 38},${botY - 36} ${bx - 6},${botY - 26}" fill="#3d2311" stroke="${INK}" stroke-width="1.8"/>
      <polygon points="${bx - 44},${topY + 26} ${bx - 49},${topY + 27} ${bx - 49},${botY - 19} ${bx - 44},${botY - 20}" fill="#623c20" stroke="${INK}" stroke-width="1.6"/>
      <rect x="${bx - 4}" y="${topY + 70}" width="8" height="12" fill="#22252c" stroke="${INK}" stroke-width="1.6"/>
      <rect x="${bx - 4}" y="${topY + 370}" width="8" height="12" fill="#22252c" stroke="${INK}" stroke-width="1.6"/>
    </g>

    <!-- Right door swung wide OPEN to the right -->
    <g id="right_door_open">
      <polygon points="${bx + bw},${topY + 16} ${bx + bw + 46},${topY + 26} ${bx + bw + 46},${botY - 20} ${bx + bw},${botY - 14}" fill="#402511" stroke="${INK}" stroke-width="2.4"/>
      <polygon points="${bx + bw + 6},${topY + 36} ${bx + bw + 40},${topY + 44} ${bx + bw + 40},${topY + 260} ${bx + bw + 6},${topY + 250}" fill="#321b0b" stroke="${INK}" stroke-width="1.8"/>
      <polygon points="${bx + bw + 6},${topY + 280} ${bx + bw + 40},${topY + 288} ${bx + bw + 40},${botY - 36} ${bx + bw + 6},${botY - 26}" fill="#321b0b" stroke="${INK}" stroke-width="1.8"/>
      <polygon points="${bx + bw + 46},${topY + 26} ${bx + bw + 51},${topY + 27} ${bx + bw + 51},${botY - 19} ${bx + bw + 46},${botY - 20}" fill="#543116" stroke="${INK}" stroke-width="1.6"/>
      <rect x="${bx + bw - 4}" y="${topY + 70}" width="8" height="12" fill="#22252c" stroke="${INK}" stroke-width="1.6"/>
      <rect x="${bx + bw - 4}" y="${topY + 370}" width="8" height="12" fill="#22252c" stroke="${INK}" stroke-width="1.6"/>
    </g>

    <!-- Bottom plinth -->
    <rect x="${bx - 4}" y="${botY - 12}" width="${bw + 8}" height="24" fill="#382110" stroke="${INK}" stroke-width="2.4"/>
    <path d="M ${bx} ${botY + 12} L ${bx + 28} ${botY + 12} L ${bx + 20} ${botY + 26} L ${bx} ${botY + 26} Z" fill="#2e190b" stroke="${INK}" stroke-width="2"/>
    <path d="M ${bx + bw - 28} ${botY + 12} L ${bx + bw} ${botY + 12} L ${bx + bw} ${botY + 26} L ${bx + bw - 20} ${botY + 26} Z" fill="#281508" stroke="${INK}" stroke-width="2"/>

    <!-- Top crown cornice -->
    <rect x="${bx - 8}" y="${topY - 18}" width="${bw + 16}" height="24" rx="2" fill="#674326" stroke="${INK}" stroke-width="2.6"/>
    <rect x="${bx - 12}" y="${topY - 26}" width="${bw + 24}" height="10" rx="3" fill="#785030" stroke="${INK}" stroke-width="2.6"/>
    <line x1="${bx - 10}" y1="${topY - 24}" x2="${bx + bw + 10}" y2="${topY - 24}" stroke="#966840" stroke-width="2"/>
    `;
}
sprite('cabin_wardrobe_closed', 240, 540, 1.5, buildWardrobe(false));
sprite('cabin_wardrobe_open', 280, 540, 1.5, buildWardrobe(true));

// ══════════════════════════════════════════════════════════════════════════════
// FAT BOB #7 — BURSTING OUT OF THE WARDROBE AIMING AT TOM!
// ══════════════════════════════════════════════════════════════════════════════
function buildBobCabinet() {
    return `
    <defs>
      <linearGradient id="bobBelly" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="60%" stop-color="#f5f2ea"/>
        <stop offset="100%" stop-color="#d5cec0"/>
      </linearGradient>
      <linearGradient id="bobSkin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f5caa4"/>
        <stop offset="100%" stop-color="#d79c72"/>
      </linearGradient>
    </defs>

    <!-- motion lines behind Bob as he leaps out -->
    <g stroke="#ffffff" stroke-width="2.5" opacity="0.6" stroke-linecap="round">
      <line x1="24" y1="120" x2="64" y2="135"/>
      <line x1="16" y1="170" x2="56" y2="180"/>
      <line x1="22" y1="230" x2="60" y2="238"/>
    </g>

    <!-- ground shadow -->
    <ellipse cx="130" cy="346" rx="95" ry="12" fill="#0b1020" opacity="0.45"/>

    <!-- LEGS (wide squatting leap pose) -->
    <!-- Left leg (back) -->
    <path d="M 80 250 L 52 290 L 56 325" fill="none" stroke="${BOB_SHORTS_D}" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 56 320 L 56 338" stroke="${SKIN_D}" stroke-width="22" stroke-linecap="round"/>
    <path d="M 36 336 Q 30 350 48 350 L 76 350 Q 82 344 76 336 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
    <path d="M 36 346 L 76 346" stroke="#2e5a9f" stroke-width="2.5"/>

    <!-- Right leg (front, lunging forward) -->
    <path d="M 160 250 L 186 286 L 192 325" fill="none" stroke="${BOB_SHORTS}" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 192 318 L 194 338" stroke="${SKIN}" stroke-width="24" stroke-linecap="round"/>
    <path d="M 174 336 Q 168 350 186 350 L 216 350 Q 224 344 218 336 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
    <path d="M 174 346 L 216 346" stroke="#2e5a9f" stroke-width="2.5"/>

    <!-- BLUE SHORTS covering massive hips -->
    <path d="M 64 220 Q 120 205 186 220 L 196 268 Q 120 286 54 268 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="2.8"/>
    <path d="M 120 226 L 120 274" stroke="${BOB_SHORTS_D}" stroke-width="2.6"/>

    <!-- MASSIVE TORSO & BELLY (Huge round pot-belly) -->
    <path d="M 62 130 Q 120 114 184 130 Q 212 180 188 234 Q 120 262 58 234 Q 34 180 62 130 Z" fill="url(#bobBelly)" stroke="${INK}" stroke-width="3"/>

    <!-- Blue stripe across chest (Bob's signature) -->
    <path d="M 54 150 Q 120 138 190 150 L 193 168 Q 120 156 52 168 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8"/>

    <!-- Bold Black Number 7 on belly -->
    <text x="122" y="218" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="46" fill="#14161f" stroke="#ffffff" stroke-width="1.5">7</text>

    <!-- FORESTER'S HUNTING PIECE AIMED DIRECTLY RIGHT AT TOM -->
    <g id="hunting_piece">
      <!-- wooden walnut stock and buttplate -->
      <path d="M 88 152 Q 106 142 134 140 L 152 144 L 150 162 L 126 168 Q 98 174 86 166 Z" fill="#5c381e" stroke="${INK}" stroke-width="2.2"/>
      <path d="M 85 152 L 87 166" stroke="#252830" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="96" y1="154" x2="132" y2="152" stroke="#784b28" stroke-width="2" opacity="0.6"/>

      <!-- trigger guard & trigger -->
      <path d="M 132 160 Q 138 172 146 162" fill="none" stroke="#252830" stroke-width="2.2"/>
      <line x1="139" y1="162" x2="141" y2="167" stroke="#252830" stroke-width="1.8"/>

      <!-- lock & receiver mechanism (dark blued steel) -->
      <rect x="146" y="136" width="24" height="20" rx="3" fill="#323742" stroke="${INK}" stroke-width="2"/>
      <circle cx="154" cy="144" r="2.5" fill="#c49339"/>
      <!-- cocked hammer -->
      <path d="M 148 136 Q 146 126 152 124" fill="none" stroke="#252830" stroke-width="3" stroke-linecap="round"/>

      <!-- wooden fore-end grip under barrels -->
      <path d="M 168 144 L 216 144 L 212 156 L 168 156 Z" fill="#5c381e" stroke="${INK}" stroke-width="2"/>

      <!-- long twin blued-steel barrels extending forward right toward Tom -->
      <rect x="168" y="135" width="94" height="13" rx="1.5" fill="#2d333e" stroke="${INK}" stroke-width="2.4"/>
      <!-- top reflection highlights -->
      <line x1="172" y1="137" x2="258" y2="137" stroke="#687387" stroke-width="1.8" opacity="0.9"/>
      <line x1="172" y1="142" x2="258" y2="142" stroke="#485366" stroke-width="1.2"/>
      <!-- muzzle rib and front bead sight -->
      <circle cx="260" cy="133" r="1.8" fill="#c49339" stroke="${INK}" stroke-width="1"/>
      <ellipse cx="262" cy="141" rx="2" ry="6" fill="#1c2028" stroke="${INK}" stroke-width="1.6"/>
    </g>

    <!-- RIGHT HAND (clutching grip & trigger) -->
    <path d="M 162 126 Q 144 134 136 150" fill="none" stroke="${BOB_SHIRT}" stroke-width="24" stroke-linecap="round"/>
    <ellipse cx="138" cy="154" rx="9" ry="8" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
    <path d="M 134 150 Q 142 152 146 158" fill="none" stroke="${SKIN_D}" stroke-width="3" stroke-linecap="round"/>

    <!-- LEFT ARM & HAND (supporting fore-end grip from below) -->
    <path d="M 72 138 Q 110 178 186 166" fill="none" stroke="${BOB_SHIRT}" stroke-width="24" stroke-linecap="round"/>
    <ellipse cx="194" cy="156" rx="9" ry="8" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
    <path d="M 190 152 Q 196 150 202 154" fill="none" stroke="${SKIN}" stroke-width="4" stroke-linecap="round"/>
    <path d="M 190 152 Q 196 150 202 154" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>

    <!-- BOB'S HEAD (Jovial, wild, squinting aim shouting face!) -->
    <g transform="translate(122 74) rotate(4)">
      <path d="M -26 24 Q 0 46 26 24 L 22 42 Q 0 54 -22 42 Z" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>

      <ellipse cx="0" cy="0" rx="42" ry="38" fill="url(#bobSkin)" stroke="${INK}" stroke-width="2.6"/>
      <ellipse cx="-24" cy="10" rx="12" ry="7" fill="#f07c6c" opacity="0.4"/>
      <ellipse cx="24" cy="10" rx="12" ry="7" fill="#f07c6c" opacity="0.4"/>

      <!-- ears -->
      <ellipse cx="-42" cy="-2" rx="7" ry="10" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="42" cy="-2" rx="7" ry="10" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>

      <!-- Wild brown hair -->
      <path d="M -44 -16 Q -48 -44 0 -46 Q 48 -44 44 -16 Q 36 -28 26 -28 Q 16 -38 0 -36 Q -18 -38 -26 -28 Q -38 -28 -44 -16 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>

      <!-- BLUE HEADBAND (Bob's trademark) -->
      <path d="M -42 -14 Q 0 -22 42 -14 L 41 -2 Q 0 -10 -41 -2 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2.2"/>
      <g transform="translate(-40 -8) rotate(-18)">
        <polygon points="0,0 -16,-10 -22,2 -4,4" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8"/>
        <polygon points="0,0 -14,6 -20,18 -4,10" fill="${BOB_BAND_D}" stroke="${INK}" stroke-width="1.8"/>
      </g>

      <!-- EYES: Left eye squinting aiming along barrel, Right eye bulging wide! -->
      <!-- Left eye (squinting down the sights) -->
      <ellipse cx="-16" cy="-4" rx="11" ry="6" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="-14" cy="-4" r="3.5" fill="#3a2212"/>
      <circle cx="-14" cy="-4" r="2" fill="#000000"/>
      <line x1="-24" y1="-7" x2="-8" y2="-3" stroke="${HAIR_D}" stroke-width="4.5" stroke-linecap="round"/>

      <!-- Right eye (wide open, locked on Tom) -->
      <ellipse cx="16" cy="-4" rx="12" ry="13" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="15" cy="-3" r="5.5" fill="#3a2212"/>
      <circle cx="15" cy="-3" r="3" fill="#000000"/>
      <circle cx="18" cy="-6" r="2.2" fill="#ffffff"/>
      <path d="M 4 -18 Q 16 -26 28 -20" fill="none" stroke="${HAIR_D}" stroke-width="4.8" stroke-linecap="round"/>

      <!-- Button round nose -->
      <ellipse cx="0" cy="2" rx="6" ry="4.5" fill="${SKIN_D}" stroke="${INK}" stroke-width="1.8"/>

      <!-- HUGE WIDE OPEN SHOUTING MOUTH ("FREEZE! / BOO-O-O!") -->
      <path d="M -22 12 Q 0 8 22 12 Q 24 34 0 36 Q -24 34 -22 12 Z" fill="#2d0808" stroke="${INK}" stroke-width="2.4"/>
      <path d="M -16 13 Q 0 10 16 13 L 14 18 Q 0 16 -14 18 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.4"/>
      <ellipse cx="0" cy="28" rx="12" ry="7" fill="#e86372"/>
    </g>
    `;
}
sprite('cabin_bob_cabinet', 260, 360, 1.5, buildBobCabinet());

// 2b. Fat Bob standing poses: friendly explanation & handshake
function buildBobStand(pose) {
    const isHandshake = pose === 'handshake';
    return `
    <defs>
      <linearGradient id="bobBelly_${pose}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="60%" stop-color="#f5f2ea"/>
        <stop offset="100%" stop-color="#d5cec0"/>
      </linearGradient>
      <linearGradient id="bobSkin_${pose}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f5caa4"/>
        <stop offset="100%" stop-color="#d79c72"/>
      </linearGradient>
    </defs>

    <!-- Ground Contact Shadow -->
    <ellipse cx="130" cy="326" rx="88" ry="12" fill="#0b1020" opacity="0.4"/>

    <!-- Hunting piece set safely leaning in background (only in friendly pose) -->
    ${!isHandshake ? `
    <g id="safe_piece" transform="translate(34 160) rotate(-10)">
      <path d="M 0 135 L 16 135 L 14 105 L 6 85 L 0 85 Z" fill="#5c381e" stroke="${INK}" stroke-width="2"/>
      <rect x="3" y="15" width="8" height="75" rx="1.5" fill="#2d333e" stroke="${INK}" stroke-width="2"/>
      <circle cx="7" cy="14" r="1.5" fill="#c49339"/>
    </g>` : ''}

    <!-- LEGS: Solid, wide, jovial stance -->
    <!-- Left leg (back) -->
    <path d="M 88 235 L 82 280 L 80 312" fill="none" stroke="${BOB_SHORTS_D}" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 80 308 L 80 322" stroke="${SKIN_D}" stroke-width="22" stroke-linecap="round"/>
    <path d="M 60 320 Q 54 332 72 332 L 98 332 Q 104 326 98 320 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
    <path d="M 60 328 L 98 328" stroke="#2e5a9f" stroke-width="2.5"/>

    <!-- Right leg (front) -->
    <path d="M 158 235 L 164 280 L 166 312" fill="none" stroke="${BOB_SHORTS}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 166 308 L 166 322" stroke="${SKIN}" stroke-width="22" stroke-linecap="round"/>
    <path d="M 146 320 Q 140 332 158 332 L 186 332 Q 192 326 186 320 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
    <path d="M 146 328 L 186 328" stroke="#2e5a9f" stroke-width="2.5"/>

    <!-- BLUE SHORTS covering massive hips -->
    <path d="M 64 206 Q 124 195 184 206 L 192 254 Q 124 270 60 254 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="2.8"/>
    <path d="M 124 212 L 124 260" stroke="${BOB_SHORTS_D}" stroke-width="2.6"/>

    <!-- MASSIVE POT-BELLY TORSO -->
    <path d="M 64 122 Q 124 106 184 122 Q 212 172 188 224 Q 124 250 60 224 Q 36 172 64 122 Z" fill="url(#bobBelly_${pose})" stroke="${INK}" stroke-width="3"/>

    <!-- Blue stripe across chest -->
    <path d="M 56 142 Q 124 130 192 142 L 194 160 Q 124 148 54 160 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8"/>

    <!-- Bold Black Number 7 on belly -->
    <text x="124" y="206" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="44" fill="#14161f" stroke="#ffffff" stroke-width="1.5">7</text>

    <!-- LEFT ARM: Holding a warm mug of tea -->
    <path d="M 68 132 Q 52 164 82 176" fill="none" stroke="${BOB_SHIRT}" stroke-width="24" stroke-linecap="round"/>
    <ellipse cx="84" cy="178" rx="8" ry="7" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
    <!-- Ceramic tea mug -->
    <rect x="84" y="162" width="20" height="24" rx="3" fill="#8c4b26" stroke="${INK}" stroke-width="2"/>
    <path d="M 104 166 Q 112 173 104 180" fill="none" stroke="#8c4b26" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="94" cy="163" rx="8" ry="2.6" fill="#4d2410"/>
    <!-- Rising gentle steam curls -->
    <path d="M 91 157 Q 94 149 91 142 M 97 156 Q 100 147 97 140" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>

    <!-- RIGHT ARM -->
    ${!isHandshake ? `
    <!-- Friendly calming gesture ("don't be afraid") -->
    <path d="M 176 132 Q 204 142 196 170" fill="none" stroke="${BOB_SHIRT}" stroke-width="24" stroke-linecap="round"/>
    <g transform="translate(196 170) rotate(12)">
      <ellipse cx="0" cy="0" rx="9" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -4 -8 L -2 -14 M 0 -8 L 2 -15 M 4 -7 L 6 -13" stroke="${SKIN}" stroke-width="3" stroke-linecap="round"/>
      <path d="M -4 -8 L -2 -14 M 0 -8 L 2 -15 M 4 -7 L 6 -13" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
    </g>` : `
    <!-- Extended arm reaching forward to Tom for handshake! -->
    <path d="M 174 132 Q 186 142 176 156" fill="none" stroke="${BOB_SHIRT}" stroke-width="24" stroke-linecap="round"/>
    <path d="M 176 156 L 180 160" stroke="${SKIN}" stroke-width="16" stroke-linecap="round"/>
    <g transform="translate(180 160)">
      <ellipse cx="0" cy="0" rx="9" ry="8" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -2 -4 Q 5 -2 7 2 Q 5 6 -1 5" fill="none" stroke="${SKIN_D}" stroke-width="3" stroke-linecap="round"/>
      <path d="M -4 -2 L 3 -1 M -4 1 L 4 2 M -4 4 L 2 5" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
    </g>`}

    <!-- BOB'S HEAD (Jovial, warm, friendly smile) -->
    <g transform="translate(124 72) rotate(2)">
      <path d="M -24 24 Q 0 46 24 24 L 20 42 Q 0 54 -20 42 Z" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="0" cy="0" rx="42" ry="38" fill="url(#bobSkin_${pose})" stroke="${INK}" stroke-width="2.6"/>
      <ellipse cx="-24" cy="10" rx="12" ry="7" fill="#f07c6c" opacity="0.4"/>
      <ellipse cx="24" cy="10" rx="12" ry="7" fill="#f07c6c" opacity="0.4"/>

      <!-- ears -->
      <ellipse cx="-42" cy="-2" rx="7" ry="10" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="42" cy="-2" rx="7" ry="10" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>

      <!-- Wild brown hair -->
      <path d="M -44 -16 Q -48 -44 0 -46 Q 48 -44 44 -16 Q 36 -28 26 -28 Q 16 -38 0 -36 Q -18 -38 -26 -28 Q -38 -28 -44 -16 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>

      <!-- BLUE HEADBAND (Bob's trademark) -->
      <path d="M -42 -14 Q 0 -22 42 -14 L 41 -2 Q 0 -10 -41 -2 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2.2"/>
      <g transform="translate(-40 -8) rotate(-18)">
        <polygon points="0,0 -16,-10 -22,2 -4,4" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8"/>
        <polygon points="0,0 -14,6 -20,18 -4,10" fill="${BOB_BAND_D}" stroke="${INK}" stroke-width="1.8"/>
      </g>

      <!-- Warm, friendly, welcoming eyes -->
      <ellipse cx="-16" cy="-4" rx="10" ry="10" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="-14" cy="-3" r="4.6" fill="#3a2212"/>
      <circle cx="-14" cy="-3" r="2.4" fill="#000000"/>
      <circle cx="-12" cy="-5" r="1.6" fill="#ffffff"/>

      <ellipse cx="16" cy="-4" rx="10" ry="10" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="17" cy="-3" r="4.6" fill="#3a2212"/>
      <circle cx="17" cy="-3" r="2.4" fill="#000000"/>
      <circle cx="19" cy="-5" r="1.6" fill="#ffffff"/>

      <!-- Friendly rounded eyebrows -->
      <path d="M -24 -16 Q -16 -23 -8 -16" fill="none" stroke="${HAIR_D}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M 8 -16 Q 16 -23 24 -16" fill="none" stroke="${HAIR_D}" stroke-width="4.2" stroke-linecap="round"/>

      <!-- Button round nose -->
      <ellipse cx="0" cy="2" rx="6" ry="4.5" fill="${SKIN_D}" stroke="${INK}" stroke-width="1.8"/>

      <!-- WIDE JOVIAL SMILE -->
      <path d="M -18 13 Q 0 25 18 13 Q 16 29 0 30 Q -16 29 -18 13 Z" fill="#2d0808" stroke="${INK}" stroke-width="2.2"/>
      <path d="M -14 14 Q 0 11 14 14 L 12 18 Q 0 16 -12 18 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="0" cy="24" rx="8" ry="4" fill="#e86372"/>
    </g>
    `;
}
sprite('cabin_bob_friendly', 260, 340, 1.5, buildBobStand('friendly'));
sprite('cabin_bob_handshake', 260, 340, 1.5, buildBobStand('handshake'));

// 2c. Tom standing poses: standing relieved & handshake
function buildTomStand(pose) {
    const isHandshake = pose === 'handshake';
    return `
    <!-- Ground Contact Shadow -->
    <ellipse cx="110" cy="274" rx="72" ry="9" fill="#0b1020" opacity="0.36"/>

    <!-- LEGS (Athletic standing stance facing left) -->
    <!-- Far leg (right) -->
    <path d="M 124 182 L 130 226 L 128 262" fill="none" stroke="${SHORTS_D}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 128 262 L 126 268" stroke="${SKIN_D}" stroke-width="13" stroke-linecap="round"/>
    <g transform="translate(124 270) rotate(-4)">
      <path d="M 8 -8 Q 13 6 8 11 L -26 11 Q -36 9 -32 0 Q -24 -6 -12 -8 Z" fill="#e8e8e2" stroke="${INK}" stroke-width="2.2"/>
      <path d="M 6 9 L -28 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <!-- Near leg (left) -->
    <path d="M 94 184 L 86 228 L 84 264" fill="none" stroke="${SHORTS}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 84 264 L 82 270" stroke="${SKIN}" stroke-width="14" stroke-linecap="round"/>
    <g transform="translate(80 272) rotate(4)">
      <path d="M 8 -8 Q 13 6 8 11 L -28 11 Q -38 9 -34 0 Q -26 -6 -14 -8 Z" fill="#f4f4ef" stroke="${INK}" stroke-width="2.2"/>
      <path d="M 6 9 L -30 9" stroke="#d8423a" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <!-- SHORTS -->
    <path d="M 78 168 Q 110 160 142 168 L 144 196 Q 110 208 76 196 Z" fill="${SHORTS}" stroke="${INK}" stroke-width="2.6"/>
    <path d="M 82 174 Q 110 166 138 174" fill="none" stroke="${SHORTS_L}" stroke-width="2" opacity="0.7"/>

    <!-- TORSO: Clean white athletic t-shirt (NO number 7!) -->
    <path d="M 80 82 Q 110 76 140 82 L 142 172 Q 110 180 78 172 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2.6"/>
    <path d="M 84 112 Q 110 120 136 110 M 83 142 Q 110 150 137 138" fill="none" stroke="${SHIRT_D}" stroke-width="2.2"/>

    <!-- LEFT ARM (back) -->
    <path d="M 134 92 L 146 130 L 142 162" fill="none" stroke="${SHIRT_D}" stroke-width="16" stroke-linecap="round"/>
    <ellipse cx="142" cy="168" rx="6" ry="8" fill="${SKIN_D}" stroke="${INK}" stroke-width="1.8"/>

    <!-- RIGHT ARM (front) -->
    ${!isHandshake ? `
    <!-- Standing, catching breath / relaxed hand on chest -->
    <path d="M 86 94 Q 70 122 92 140" fill="none" stroke="${SHIRT}" stroke-width="18" stroke-linecap="round"/>
    <path d="M 92 140 L 104 142" stroke="${SKIN}" stroke-width="13" stroke-linecap="round"/>
    <ellipse cx="108" cy="142" rx="7" ry="8" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>` : `
    <!-- Reaching forward to Bob to shake hands! -->
    <path d="M 86 94 Q 74 104 68 112" fill="none" stroke="${SHIRT}" stroke-width="18" stroke-linecap="round"/>
    <path d="M 68 112 L 60 116" stroke="${SKIN}" stroke-width="14" stroke-linecap="round"/>
    <g transform="translate(60 116)">
      <ellipse cx="0" cy="0" rx="8" ry="7" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M 0 -3 Q -5 -2 -7 2 Q -5 6 0 5" fill="none" stroke="${SKIN_D}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M 2 -2 L -4 -1 M 2 1 L -5 2 M 2 3 L -3 4" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
    </g>`}

    <!-- NECK -->
    <rect x="99" y="70" width="16" height="18" rx="5" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>

    <!-- TOM'S HEAD (facing 3/4 left toward Bob, relieved and friendly) -->
    <g transform="translate(108 48) rotate(-3)">
      <!-- back hair -->
      <path d="M -42 -10 Q -46 -38 0 -44 Q 46 -38 42 -10 Q 44 14 36 24 Q 28 8 26 -6 Q 0 -12 -26 -6 Q -28 8 -36 24 Q -44 14 -42 -10 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
      <!-- ears -->
      <ellipse cx="-40" cy="3" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -41 -2 Q -38 3 -41 8" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
      <ellipse cx="40" cy="3" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M 41 -2 Q 38 3 41 8" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
      <!-- face -->
      <ellipse cx="0" cy="0" rx="39" ry="43" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M -34 18 Q 0 46 34 18 Q 22 41 0 42 Q -22 41 -34 18 Z" fill="${SKIN_D}" opacity="0.45"/>
      <!-- rosy cheeks -->
      <ellipse cx="-21" cy="11" rx="10" ry="6" fill="#f07c6c" opacity="0.36"/>
      <ellipse cx="21" cy="11" rx="10" ry="6" fill="#f07c6c" opacity="0.36"/>
      <!-- freckles -->
      <g fill="#b9764e" opacity="0.65">
        <circle cx="-16" cy="7" r="1.3"/><circle cx="-21" cy="12" r="1.1"/><circle cx="-13" cy="13" r="1.2"/>
        <circle cx="16" cy="7" r="1.3"/><circle cx="21" cy="12" r="1.1"/><circle cx="13" cy="13" r="1.2"/>
        <circle cx="0" cy="6" r="1.2"/><circle cx="-3" cy="8" r="1.1"/><circle cx="4" cy="8" r="1.1"/>
      </g>
      <!-- eyes looking towards Bob (leftward gaze) -->
      <ellipse cx="-16" cy="-4" rx="9" ry="10.5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="-18" cy="-3" r="4.2" fill="#4d2f19"/><circle cx="-18" cy="-3" r="2.2" fill="#1a1008"/><circle cx="-16" cy="-5" r="1.5" fill="#fff"/>
      <ellipse cx="15" cy="-4" rx="9" ry="10.5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="13" cy="-3" r="4.2" fill="#4d2f19"/><circle cx="13" cy="-3" r="2.2" fill="#1a1008"/><circle cx="15" cy="-5" r="1.5" fill="#fff"/>
      <!-- soft relaxed eyebrows -->
      <path d="M -24 -15 Q -15 -18 -6 -15" fill="none" stroke="${HAIR_D}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M 6 -15 Q 15 -18 24 -15" fill="none" stroke="${HAIR_D}" stroke-width="4.2" stroke-linecap="round"/>
      <!-- nose -->
      <path d="M 1 0 Q -2 8 2 10 Q 5 11 6 9" fill="none" stroke="${SKIN_D}" stroke-width="2.6" stroke-linecap="round"/>
      <!-- mouth: relieved soft smile -->
      <path d="M -8 18 Q -1 24 7 18" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <!-- natural locks of hair (NO headband!) -->
      <path d="M -40 -12 Q -38 -44 0 -46 Q 38 -44 40 -12 Q 36 -28 26 -30 Q 30 -16 22 -14 Q 18 -32 4 -34 Q 8 -22 -2 -20 Q -8 -34 -22 -30 Q -18 -18 -26 -16 Q -34 -28 -40 -12 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
      <path d="M -30 -36 Q -15 -42 15 -40 M -22 -30 Q 0 -36 22 -32" stroke="${HAIR_L}" stroke-width="2.8" fill="none" stroke-linecap="round" opacity="0.85"/>
      <path d="M -36 -26 Q -30 -34 -18 -34 M 20 -34 Q 30 -32 34 -24" stroke="${HAIR_D}" stroke-width="2.4" fill="none"/>
    </g>
    `;
}
sprite('cabin_tom_stand', 220, 290, 1.5, buildTomStand('stand'));
sprite('cabin_tom_handshake', 220, 290, 1.5, buildTomStand('handshake'));

// 3. Tom's tennis racket lying on the floor
sprite('cabin_racket_floor', 120, 60, 2, `
  <defs>
    <radialGradient id="rSh" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#0b1020" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#0b1020" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <ellipse cx="60" cy="38" rx="56" ry="12" fill="url(#rSh)"/>
  <!-- grip -->
  <rect x="4" y="25" width="44" height="11" rx="5" fill="${RACKET_GRIP}" stroke="${INK}" stroke-width="2"/>
  <path d="M 12 26 v 9 M 22 26 v 9 M 32 26 v 9 M 42 26 v 9" stroke="#555" stroke-width="1.3"/>
  <rect x="2" y="24" width="7" height="13" rx="3" fill="#3a3a40" stroke="${INK}" stroke-width="1.8"/>
  <!-- throat -->
  <polygon points="46,27 62,19 62,40 46,35" fill="${RACKET}" stroke="${INK}" stroke-width="2"/>
  <!-- head -->
  <ellipse cx="89" cy="29" rx="29" ry="20" fill="#181820" opacity="0.2"/>
  <ellipse cx="89" cy="29" rx="29" ry="20" fill="none" stroke="${INK}" stroke-width="7"/>
  <ellipse cx="89" cy="29" rx="29" ry="20" fill="none" stroke="${RACKET}" stroke-width="4"/>
  <path d="M 68 18 A 24 16 0 0 1 100 15" fill="none" stroke="${lit(RACKET)}" stroke-width="1.8" opacity="0.8"/>
  <g stroke="${RACKET_STRINGS}" stroke-width="0.9" opacity="0.85">
    <line x1="74" y1="18" x2="74" y2="40"/><line x1="82" y1="14" x2="82" y2="44"/>
    <line x1="90" y1="13" x2="90" y2="45"/><line x1="98" y1="14" x2="98" y2="44"/>
    <line x1="105" y1="18" x2="105" y2="40"/>
    <line x1="67" y1="22" x2="111" y2="22"/><line x1="64" y1="29" x2="114" y2="29"/>
    <line x1="67" y1="36" x2="111" y2="36"/>
  </g>
`);

// 4. Cold breath steam puff (escaping mouth on exhale)
function breathPuff(scale) {
    return `
    <defs>
      <radialGradient id="steamG" cx="0.4" cy="0.4" r="0.5">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.85"/>
        <stop offset="50%" stop-color="#d4e8fa" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#a0c0e0" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g transform="scale(${scale})">
      <ellipse cx="20" cy="20" rx="14" ry="10" fill="url(#steamG)"/>
      <ellipse cx="32" cy="16" rx="18" ry="12" fill="url(#steamG)"/>
      <ellipse cx="46" cy="18" rx="15" ry="10" fill="url(#steamG)"/>
      <ellipse cx="58" cy="14" rx="12" ry="8" fill="url(#steamG)"/>
    </g>`;
}
sprite('cabin_breath_puff', 80, 40, 2, breathPuff(1.0));

// 5. Fireplace flame frames — teardrop licks over the ember bed
for (let f = 0; f < 3; f++) {
    const h1 = [30, 36, 26][f], h2 = [40, 34, 44][f], h3 = [26, 30, 24][f];
    sprite(`cabin_fire_${f}`, 64, 64, 2, `
      <defs>
        <radialGradient id="flameG${f}" cx="0.5" cy="0.75" r="0.65">
          <stop offset="0%" stop-color="#fff6c0"/>
          <stop offset="35%" stop-color="#ffc22e"/>
          <stop offset="75%" stop-color="#f2620b"/>
          <stop offset="100%" stop-color="#801000" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="bedG${f}" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#ffb833" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#e64c00" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="52" rx="26" ry="9" fill="url(#bedG${f})"/>
      <path d="M 14 54 Q 10 ${54 - h1 * 0.5} 22 ${54 - h1} Q 26 ${54 - h1 * 0.4} 30 40 Q 34 ${54 - h2 * 0.6} 40 ${54 - h2} Q 44 ${54 - h2 * 0.35} 46 42 Q 52 ${54 - h3 * 0.5} 50 54 Z" fill="url(#flameG${f})"/>
      <path d="M 24 54 Q 24 ${54 - h1 * 0.35} 30 ${54 - h1 * 0.62} Q 34 46 36 54 Z" fill="#fff" opacity="0.75"/>
      <path d="M 36 54 Q 37 44 41 ${54 - h2 * 0.5} Q 45 48 44 54 Z" fill="#ffe066" opacity="0.85"/>
      <circle cx="22" cy="18" r="1.6" fill="#ffb833" opacity="0.9"/>
      <circle cx="46" cy="12" r="1.3" fill="#ff9a3c" opacity="0.8"/>
    `);
}

// ══════════════════════════════════════════════════════════════════════════════
// BURGER SILHOUETTE OUTSIDE WINDOW
// ══════════════════════════════════════════════════════════════════════════════
sprite('cabin_burger_silhouette', 160, 180, 1.5, `
  <defs>
    <radialGradient id="bEye" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#ffff88"/>
      <stop offset="60%" stop-color="#ff3300"/>
      <stop offset="100%" stop-color="#ff0000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <!-- Dark menacing burger shadow silhouette -->
  <g fill="#060910" stroke="#000" stroke-width="3">
    <!-- bun top dome -->
    <path d="M15 100 Q80 25 145 100 Q120 112 80 112 Q40 112 15 100 Z"/>
    <!-- patty & burger lettuce tiers -->
    <rect x="8" y="104" width="144" height="24" rx="6"/>
    <!-- bottom bun -->
    <path d="M22 130 Q80 132 138 130 Q130 162 80 162 Q30 162 22 130 Z"/>
    <!-- thick monster arms raised -->
    <path d="M18 90 Q-8 65 6 42 Q16 45 14 62 L22 86 Z"/>
    <path d="M142 90 Q168 65 154 42 Q144 45 146 62 L138 86 Z"/>
  </g>
  <!-- Glowing monster eyes peering inside -->
  <ellipse cx="60" cy="85" rx="10" ry="12" fill="url(#bEye)"/>
  <ellipse cx="100" cy="85" rx="10" ry="12" fill="url(#bEye)"/>
  <circle cx="62" cy="84" r="3" fill="#fff"/>
  <circle cx="98" cy="84" r="3" fill="#fff"/>
`);

// ══════════════════════════════════════════════════════════════════════════════
// 6. EXTERIOR SIDE-VIEW STAGE (the Level 2 -> cabin transition scene)
// ══════════════════════════════════════════════════════════════════════════════
// Names: ext_*  = stage / effects  -> level2_cabin_ext.atlas
//        extc_* = Tom and the burger (side view, facing right) -> level2_cabin_chars.atlas
// Three-tone toon fill with an outer ink outline. shapes(dx, dy, attrs) returns clip-able shape elements.
function toon(shapes, base, ink = 2.2) {
    const id = ++uid, big = '<rect x="-60" y="-60" width="720" height="720"';
    return `<defs><clipPath id="ca${id}">${shapes(0, 0, '')}</clipPath><clipPath id="cb${id}">${shapes(-5, -6, '')}</clipPath><clipPath id="cc${id}">${shapes(4, 5, '')}</clipPath></defs>` +
        shapes(0, 0, `fill="${INK}" stroke="${INK}" stroke-width="${ink * 2}" stroke-linejoin="round"`) +
        `<g clip-path="url(#ca${id})">${big} fill="${shd(base)}"/><g clip-path="url(#cb${id})">${big} fill="${lit(base)}"/><g clip-path="url(#cc${id})">${big} fill="${base}"/></g></g></g>`;
}
const ell = (cx, cy, rx, ry, rot = 0) => (dx, dy, a) => `<ellipse cx="${f1(cx + dx)}" cy="${f1(cy + dy)}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${f1(cx + dx)} ${f1(cy + dy)})"` : ''} ${a}/>`;
const pth = d => (dx, dy, a) => `<path transform="translate(${dx} ${dy})" d="${d}" ${a}/>`;
const multi = (...fs) => (dx, dy, a) => fs.map(f => f(dx, dy, a)).join('');

// A limb: ink-outlined round-capped polyline with a shadow and a highlight stroke.
function limb(pts, w, col) {
    const pl = (ox, oy) => pts.map(p => pt([p[0] + ox, p[1] + oy])).join(' ');
    const st = (o, wd, c) => `<polyline points="${pl(o, o)}" fill="none" stroke="${c}" stroke-width="${f1(wd)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<polyline points="${pl(0, 0)}" fill="none" stroke="${INK}" stroke-width="${f1(w + 4.4)}" stroke-linecap="round" stroke-linejoin="round"/>` +
        st(0, w, col) + st(w * 0.2, w * 0.4, shd(col)) + st(-w * 0.2, w * 0.26, lit(col));
}
// joint chain: first angle absolute, the rest relative; degrees from straight down, + = forward (right)
function chain(p, lens, angs) {
    const pts = [p]; let a = 0, x = p[0], y = p[1];
    lens.forEach((l, i) => { a += angs[i]; x += Math.sin(rad(a)) * l; y += Math.cos(rad(a)) * l; pts.push([x, y]); });
    return pts;
}
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const rotPt = (p, c, deg) => { const r = rad(deg), dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)]; };

// ── Tom, side view facing right. Canvas 280 x 290, hip at (130, 164), ground y = 272. ──────────────────────────────
const CW = 280, CH = 290;
function tomSide(p) {
    const H = [130, 164 + (p.bob || 0)], lean = p.lean || 0, rot = p.rot || 0;
    const mood = p.mood || 'pant';
    const leg = (L, back) => {
        const pts = chain([H[0] + (back ? -6 : 6), H[1] - 2], [46, 46], [L[0], L[1]]);
        const skin = back ? SKIN_D : SKIN, sh = back ? SHORTS_D : SHORTS;
        const footA = L[2] !== undefined ? L[2] : Math.max(-35, Math.min(40, -(L[0] + L[1]) * 0.45));
        const sole = back ? '#cfcfc8' : '#f4f4ef';
        return limb(pts, 23, skin) +
            limb([pts[0], lerp2(pts[0], pts[1], 0.86)], 31, sh) +
            `<g transform="translate(${pt(pts[2])}) rotate(${f1(footA)})">` +
            toon(pth('M-10,-9 Q-13,6 -9,12 L28,12 Q38,10 34,1 Q26,-4 14,-9 Z'), sole, 1.9) +
            `<path d="M-9,10 L30,10" stroke="${back ? '#99aaaa' : '#d8423a'}" stroke-width="3" stroke-linecap="round" fill="none"/></g>`;
    };
    const Sh = rotPt([H[0] + 4, H[1] - 72], H, lean);
    const handOf = A => chain(Sh, [34, 32], A)[2];
    const racketAt = hp => {
        const dirA = (p.armB[0] + p.armB[1]);
        return `<g transform="translate(${pt(hp)}) rotate(${f1(-dirA + 8)})">` +
            `<rect x="-4" y="-3" width="8" height="30" rx="3" fill="${RACKET_GRIP}" stroke="${INK}" stroke-width="2"/>` +
            `<path d="M-3,26 L-9,44 M3,26 L9,44" stroke="${INK}" stroke-width="5" fill="none"/><path d="M-3,26 L-9,44 M3,26 L9,44" stroke="${RACKET}" stroke-width="2.4" fill="none"/>` +
            `<ellipse cx="0" cy="68" rx="19" ry="26" fill="none" stroke="${INK}" stroke-width="8"/><ellipse cx="0" cy="68" rx="19" ry="26" fill="none" stroke="${RACKET}" stroke-width="4.4"/>` +
            `<g stroke="${RACKET_STRINGS}" stroke-width="0.9" opacity="0.85"><path d="M-9,46 V90 M0,43 V94 M9,46 V90 M-17,58 H17 M-18,68 H18 M-17,78 H17"/></g></g>`;
    };
    const arm = (A, back) => {
        const pts = chain(Sh, [34, 32], A);
        const skin = back ? SKIN_D : SKIN;
        return limb(pts, 17, skin) + limb([pts[0], lerp2(pts[0], pts[1], 0.5)], 23, back ? SHIRT_D : SHIRT) +
            toon(ell(pts[2][0], pts[2][1], 9.5, 9.5), skin, 1.8);
    };
    const torso =
        toon(multi(ell(130, H[1] - 36, 40, 47), ell(156, H[1] - 22, 25, 27)), SHIRT) +
        `<path d="M104 ${H[1] - 40} Q128 ${H[1] - 28} 150 ${H[1] - 44} M112 ${H[1] - 18} Q136 ${H[1] - 8} 162 ${H[1] - 14}" stroke="${SHIRT_D}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
        toon(ell(132, H[1] - 6, 41, 19), SHORTS) +
        `<path d="M96 ${H[1] - 12} Q132 ${H[1] - 2} 170 ${H[1] - 12}" stroke="${SHORTS_D}" stroke-width="2.2" fill="none"/>`;
    const C = [146, H[1] - 114 + (p.headDY || 0)];
    const mouths = {
        pant: `<ellipse cx="${C[0] + 16}" cy="${C[1] + 15}" rx="8" ry="7" fill="#3a1010" stroke="${INK}" stroke-width="2"/><ellipse cx="${C[0] + 17}" cy="${C[1] + 19}" rx="5" ry="3" fill="#e0606b"/>`,
        grit: `<path d="M${C[0] + 6} ${C[1] + 14} Q${C[0] + 16} ${C[1] + 20} ${C[0] + 27} ${C[1] + 13} L${C[0] + 25} ${C[1] + 20} Q${C[0] + 16} ${C[1] + 25} ${C[0] + 8} ${C[1] + 20} Z" fill="#fff" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${C[0] + 8} ${C[1] + 17} H${C[0] + 25}" stroke="${INK}" stroke-width="1.4"/>`,
        yell: `<ellipse cx="${C[0] + 16}" cy="${C[1] + 16}" rx="10" ry="11" fill="#3a1010" stroke="${INK}" stroke-width="2.2"/><ellipse cx="${C[0] + 17}" cy="${C[1] + 22}" rx="6" ry="4" fill="#e0606b"/>`,
    };
    const wide = mood === 'yell' || p.wideEyes;
    const g = mood === 'grit' ? 1 : 0;
    const head =
        toon(ell(C[0] - 20, C[1] + 3, 8, 11), SKIN_D, 1.8) +
        toon(multi(ell(C[0], C[1], 31, 33), ell(C[0] + 29, C[1] + 6, 7.5, 7)), SKIN) +
        `<ellipse cx="${C[0] + 10}" cy="${C[1] + 12}" rx="9" ry="5.5" fill="#f07060" opacity="0.38"/>` +
        `<g fill="#b9764e" opacity="0.65"><circle cx="${C[0] + 18}" cy="${C[1] + 9}" r="1.3"/><circle cx="${C[0] + 24}" cy="${C[1] + 11}" r="1.1"/><circle cx="${C[0] + 14}" cy="${C[1] + 13}" r="1.1"/></g>` +
        // Natural brown hair matching Cutscene 1 (no headband)
        toon(multi(...[[-18, -26, 15], [-4, -34, 16], [12, -31, 14], [-26, -12, 13], [-27, 4, 11], [22, -24, 11]].map(([x, y, r]) => ell(C[0] + x, C[1] + y, r, r * 0.95))), HAIR, 2) +
        `<path d="M${C[0] - 32} ${C[1] - 16} Q${C[0] - 6} ${C[1] - 38} ${C[0] + 26} ${C[1] - 18} Q${C[0] + 12} ${C[1] - 28} ${C[0] - 10} ${C[1] - 26} Z" fill="${HAIR_L}" opacity="0.85"/>` +
        `<path d="M${C[0] - 24} ${C[1] - 6} Q${C[0] - 8} ${C[1] - 22} ${C[0] + 20} ${C[1] - 14}" stroke="${HAIR_L}" stroke-width="2.8" fill="none" stroke-linecap="round"/>` +
        `<path d="M${C[0] - 30} ${C[1] - 4} Q${C[0] - 16} ${C[1] - 14} ${C[0] + 6} ${C[1] - 10}" stroke="${HAIR_D}" stroke-width="2.2" fill="none"/>` +
        `<path d="M${C[0] - 10} ${C[1] - 36} Q${C[0] + 10} ${C[1] - 32} ${C[0] + 26} ${C[1] - 14}" stroke="${HAIR_L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
        `<ellipse cx="${C[0] + 14}" cy="${C[1] + (wide ? -1 : 0)}" rx="${wide ? 8.5 : 7.5}" ry="${wide ? 11 : 9}" fill="#fff" stroke="${INK}" stroke-width="2.2"/>` +
        `<circle cx="${C[0] + 17.5}" cy="${C[1] + 1}" r="${wide ? 3.4 : 4.4}" fill="#4d2f19"/><circle cx="${C[0] + 18.5}" cy="${C[1] - 1}" r="1.5" fill="#fff"/>` +
        `<path d="M${C[0] + 3} ${C[1] - 13 + g * 3} Q${C[0] + 14} ${C[1] - 19 + g * 6} ${C[0] + 26} ${C[1] - 10 - g * 4}" stroke="${HAIR_D}" stroke-width="4.4" fill="none" stroke-linecap="round"/>` +
        mouths[mood] +
        (p.sweat ? `<path d="M${C[0] - 14} ${C[1] + 10} q4 8 2 11 q-3 3 -5 -1 q-1 -4 3 -10 Z" fill="#bfe4ff" stroke="#3a6a8a" stroke-width="1.2"/>` : '');
    const hand = handOf(p.armF);
    const body =
        arm(p.armB, true) + (p.racket === false ? '' : racketAt(handOf(p.armB))) +
        leg(p.legB, true) +
        `<g transform="rotate(${f1(lean)} ${pt(H)})">${torso}</g>` +
        leg(p.legF, false) +
        `<g transform="rotate(${f1(lean)} ${pt(H)})">${head}</g>` +
        arm(p.armF, false);
    return { svg: `<g transform="rotate(${rot} ${pt(H)})">${body}</g>`, hand };
}

function tomShadow(w = 120) { return `<ellipse cx="130" cy="274" rx="${w}" ry="9" fill="#0b1020" opacity="0.38"/>`; }
for (let k = 0; k < 8; k++) {   // run cycle, 8 frames
    const ph = k / 8 * Math.PI * 2, s = Math.sin(ph), c = Math.cos(ph);
    const leg = sg => { const sn = Math.sin(ph + sg), cs = Math.cos(ph + sg); return [44 * sn, -(14 + 74 * Math.max(0, cs))]; };
    const r = tomSide({ lean: 13, bob: 6 * Math.abs(c) - 4, legF: leg(0), legB: leg(Math.PI), armF: [-52 * s, 78 + 14 * c], armB: [-12 + 30 * s, 60 - 10 * c], mood: 'pant', sweat: k % 4 === 0, tail: 3 * s });
    sprite(`extc_tom_run_${k}`, CW, CH, 1.25, tomShadow(95) + r.svg);
}
const tJump = tomSide({ lean: 16, bob: -26, legF: [78, -70], legB: [-40, -58], armF: [126, 20], armB: [-60, 40], mood: 'grit', tail: 6 });
sprite('extc_tom_jump', CW, CH, 1.25, tJump.svg);
const tGrab = tomSide({ lean: 8, bob: 4, legF: [34, -30], legB: [-26, -26], armF: [44, 10], armB: [-34, 50], mood: 'grit' });
sprite('extc_tom_grab', CW, CH, 1.25, tomShadow(95) + tGrab.svg, { hand: tGrab.hand });
const tYank = tomSide({ lean: -12, bob: 10, legF: [42, -22], legB: [-30, -30], armF: [38, 12], armB: [-48, 44], mood: 'yell', wideEyes: true, sweat: true });
sprite('extc_tom_yank', CW, CH, 1.25, tomShadow(105) + tYank.svg, { hand: tYank.hand });
const tDive = tomSide({ lean: 4, rot: 62, bob: -8, legF: [-72, -36], legB: [-96, -28], armF: [112, -8], armB: [96, 14], mood: 'yell', wideEyes: true });
sprite('extc_tom_dive', 320, 320, 1.25, `<g transform="translate(20 20)">${tDive.svg}</g>`);

// ── The burger, side view facing right (Level 1 design: bun, sesame, lettuce, cheese, patty, face). Canvas 240 x 280 ──
const BW = 240, BH = 280, BG = 262;
function burgerSide(p) {
    const sx = p.sx || 1, sy = p.sy || 1, lean = p.lean || 0, bob = p.bob || 0;
    const LIMB = '#7a4a26', SHOE = '#55301a';
    const legs = (L, hx, back) => {
        const pts = chain([hx, 204 + bob], [25, 25], [L[0], L[1]]);
        const footA = Math.max(-30, Math.min(35, -(L[0] + L[1]) * 0.5));
        return limb(pts, 15, back ? shd(LIMB) : LIMB) +
            `<g transform="translate(${pt(pts[2])}) rotate(${f1(footA)})">` + toon(pth('M-9,-7 Q-11,6 -8,10 L26,10 Q35,8 31,1 Q24,-4 12,-7 Z'), back ? shd(SHOE) : SHOE, 1.8) + '</g>';
    };
    const arm = (A, sxp, back) => {
        const pts = chain([sxp, 180 + bob], [28, 26], A);
        return limb(pts, 14, back ? shd(LIMB) : LIMB) + toon(ell(pts[2][0], pts[2][1], 11, 10.5), back ? shd(LIMB) : lit(LIMB), 1.8);
    };
    const sesame = [[96, 94, 20], [122, 86, -10], [150, 92, 24], [108, 118, -30], [140, 118, 10], [80, 124, 40], [168, 126, 30]];
    const mouthOpen = p.mouth !== 'grit';
    const stack =
        toon(pth('M62,182 L178,182 Q188,200 168,210 Q120,219 72,210 Q52,200 62,182 Z'), '#e19a42') +
        toon(pth('M56,164 H184 Q190,174 184,184 H56 Q50,174 56,164 Z'), '#6e3b1f') +
        `<g fill="#4e2711" opacity="0.8">${[74, 98, 122, 146, 168].map(x => `<ellipse cx="${x}" cy="176" rx="5" ry="3"/>`).join('')}</g>` +
        toon(pth('M58,158 H182 L188,168 L170,170 Q166,190 156,186 Q150,178 148,170 H60 Z'), '#ffc632') +
        toon(pth('M50,160 q8,-15 17,0 q8,-15 17,0 q8,-15 17,0 q8,-15 17,0 q8,-15 17,0 q8,-15 17,0 q8,-15 17,0 q8,-15 17,0 L190,166 H50 Z'), '#4fb33c') +
        toon(pth('M60,154 C58,98 88,70 120,70 C152,70 182,98 180,154 Q150,162 120,162 Q90,162 60,154 Z'), '#e8952e') +
        `<path d="M74 112 Q84 88 108 80" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.55"/>` +
        sesame.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="4.2" transform="rotate(${r} ${x} ${y})" fill="#fbf0d2" stroke="${INK}" stroke-width="1.1"/>`).join('') +
        `<ellipse cx="146" cy="118" rx="14" ry="${p.wide ? 19 : 16.5}" fill="#fff" stroke="${INK}" stroke-width="2.4"/><ellipse cx="172" cy="120" rx="11.5" ry="${p.wide ? 17 : 14.5}" fill="#fff" stroke="${INK}" stroke-width="2.4"/>` +
        `<circle cx="${151 + (p.look || 0)}" cy="120" r="${p.wide ? 4 : 5.5}" fill="#2a1408"/><circle cx="${175 + (p.look || 0)}" cy="122" r="${p.wide ? 3.4 : 4.6}" fill="#2a1408"/>` +
        `<path d="${p.brow === 'sad' ? 'M130 100 L158 106 M164 107 L186 101' : 'M129 106 L160 98 M162 101 L186 110'}" stroke="${INK}" stroke-width="5.4" stroke-linecap="round" fill="none"/>` +
        (mouthOpen
            ? `<path d="M138 138 Q158 133 182 138 Q178 156 160 156 Q142 154 138 138 Z" fill="#5c1717" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M141 139 Q158 135 180 139 L178 145 Q158 141 143 145 Z" fill="#fbf4e0"/><ellipse cx="160" cy="151" rx="9" ry="4.2" fill="#e46a78"/>`
            : `<path d="M138 144 Q158 138 182 144 Q158 152 138 144 Z" fill="#5c1717" stroke="${INK}" stroke-width="2.4"/><path d="M142 143 H180" stroke="#fbf4e0" stroke-width="4"/><path d="M148 141 V147 M156 140 V148 M164 140 V148 M172 141 V147" stroke="${INK}" stroke-width="1.4"/>`);
    const steam = p.steam ? [[56, 84, 1], [190, 74, 0.85]].map(([x, y, s]) =>
        `<g transform="translate(${x} ${y}) scale(${s})" opacity="0.92"><circle r="9" fill="#f4f8fc" stroke="#9fb4cc" stroke-width="1.4"/><circle cx="10" cy="-8" r="7" fill="#f4f8fc" stroke="#9fb4cc" stroke-width="1.4"/><circle cx="-6" cy="-14" r="5.5" fill="#f4f8fc" stroke="#9fb4cc" stroke-width="1.4"/></g>`).join('') : '';
    const anchor = [120, BG];
    const handF = chain([150, 180 + bob], [28, 26], p.armF)[2];
    const body = `<g transform="translate(${anchor[0]} ${anchor[1]}) rotate(${lean}) scale(${sx} ${sy}) translate(${-anchor[0]} ${-anchor[1]})">` +
        arm(p.armB, 96, true) + legs(p.legB, 104, true) +
        `<g transform="translate(0 ${bob})">${stack}${steam}</g>` +
        legs(p.legF, 138, false) + arm(p.armF, 150, false) + '</g>';
    const r = rad(lean); const hx = (handF[0] - anchor[0]) * sx, hy = (handF[1] - anchor[1]) * sy;
    const hand = [anchor[0] + hx * Math.cos(r) - hy * Math.sin(r), anchor[1] + hx * Math.sin(r) + hy * Math.cos(r)];
    return { svg: body, hand };
}
const bShadow = (w = 80) => `<ellipse cx="122" cy="264" rx="${w}" ry="8" fill="#0b1020" opacity="0.38"/>`;
for (let k = 0; k < 6; k++) {
    const ph = k / 6 * Math.PI * 2, s = Math.sin(ph), c = Math.cos(ph);
    const leg = sg => { const sn = Math.sin(ph + sg), cs = Math.cos(ph + sg); return [46 * sn, -(10 + 70 * Math.max(0, cs))]; };
    const r = burgerSide({ lean: 8, bob: -5 * Math.abs(c), legF: leg(0), legB: leg(Math.PI), armF: [-60 * s, 70], armB: [60 * s, 60], mouth: 'open' });
    sprite(`extc_bg_run_${k}`, BW, BH, 1.25, bShadow(78) + r.svg);
}
const BP = {
    skid: { lean: -14, bob: 6, legF: [62, -10], legB: [34, -18], armF: [-70, 50], armB: [-96, 40], wide: true },
    stunned: { lean: -3, bob: 3, legF: [18, -6], legB: [-8, -8], armF: [-18, 30], armB: [-26, 20], wide: true, brow: 'sad' },
    rattle_0: { lean: 6, bob: 2, legF: [20, -10], legB: [-6, -12], armF: [118, 8], armB: [-30, 50], mouth: 'grit' },
    rattle_1: { lean: 9, bob: 2, legF: [22, -10], legB: [-6, -12], armF: [126, -6], armB: [-30, 50], mouth: 'grit' },
    pull: { lean: -22, bob: 8, legF: [46, -26], legB: [-30, -28], armF: [110, 8], armB: [-60, 50], mouth: 'open', steam: true },
    bang_0: { lean: 4, bob: 0, legF: [16, -10], legB: [-8, -10], armF: [150, 10], armB: [-120, 30], mouth: 'open' },
    bang_1: { lean: 14, bob: 4, legF: [24, -12], legB: [-8, -10], armF: [92, 8], armB: [-70, 30], mouth: 'open' },
    bash_wind: { lean: -16, bob: 4, legF: [36, -28], legB: [-40, -20], armF: [-70, 40], armB: [-90, 30], mouth: 'grit', steam: true },
    bash_hit: { sx: 0.74, sy: 1.1, lean: 8, bob: 0, legF: [26, -14], legB: [-10, -14], armF: [-30, 40], armB: [-50, 30], wide: true, mouth: 'open' },
    bash_bounce: { sx: 1.1, sy: 0.92, lean: -12, bob: 2, legF: [40, -24], legB: [-20, -16], armF: [-60, 40], armB: [-80, 30], wide: true, brow: 'sad' },
    angry_0: { lean: 4, bob: 0, legF: [10, -8], legB: [-6, -8], armF: [10, 56], armB: [-12, 44], mouth: 'grit', steam: true },
    angry_1: { sx: 1.03, sy: 0.97, lean: 6, bob: 3, legF: [10, -8], legB: [-6, -8], armF: [4, 60], armB: [-18, 48], mouth: 'grit', steam: true },
    peek: { lean: 14, bob: 0, legF: [14, -10], legB: [-12, -10], armF: [120, 20], armB: [-20, 40], wide: true, mouth: 'open', look: 3 },
};
for (const [n, p] of Object.entries(BP)) {
    const r = burgerSide(p);
    sprite(`extc_bg_${n}`, BW, BH, 1.25, bShadow(78) + r.svg, { hand: r.hand });
}

// ── stage ───────────────────────────────────────────────────────────────────────────────────────────────────────
sprite('ext_sky', 720, 1280, 0.75, (() => {
    const r = rng(11);
    return `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d24"/><stop offset="0.45" stop-color="#14224a"/><stop offset="0.72" stop-color="#2a3d6c"/><stop offset="1" stop-color="#3b4f7e"/></linearGradient>
    <radialGradient id="mg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#e8f0ff" stop-opacity="0.55"/><stop offset="0.35" stop-color="#9db4e8" stop-opacity="0.22"/><stop offset="1" stop-color="#9db4e8" stop-opacity="0"/></radialGradient></defs>
    <rect width="720" height="1280" fill="url(#sk)"/>
    ${Array.from({ length: 150 }, () => { const x = r() * 720, y = r() * 640, s = 0.6 + r() * 1.5; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s)}" fill="#e8f0ff" opacity="${f1(0.35 + r() * 0.6)}"/>`; }).join('')}
    <circle cx="420" cy="175" r="190" fill="url(#mg)"/>
    <circle cx="420" cy="175" r="56" fill="#f4f1dc" stroke="#cfd6e8" stroke-width="2"/>
    <circle cx="402" cy="161" r="12" fill="#dcd8bf"/><circle cx="440" cy="193" r="9" fill="#dcd8bf"/><circle cx="428" cy="151" r="6" fill="#dcd8bf"/>
    <path d="M378 149 Q400 121 436 117" stroke="#fff" stroke-width="4" fill="none" opacity="0.7" stroke-linecap="round"/>
    <path d="M-20 330 Q120 305 270 326 T560 322" stroke="#5b73a8" stroke-width="16" fill="none" opacity="0.18" stroke-linecap="round"/>
    <path d="M300 410 Q460 388 620 408 T800 400" stroke="#5b73a8" stroke-width="12" fill="none" opacity="0.14" stroke-linecap="round"/>`;
})());

function pineSVG(x, base, h, w, fill, rim, tiers = 5) {
    let s = `<rect x="${f1(x - w * 0.06)}" y="${f1(base - h * 0.14)}" width="${f1(w * 0.12)}" height="${f1(h * 0.16)}" fill="${shd(fill)}"/>`;
    for (let i = 0; i < tiers; i++) {
        const t = i / tiers, y1 = base - h * 0.1 - h * 0.88 * t * 0.9, tw = w * (1 - t * 0.78) * 0.5, th = h * (0.3 - t * 0.04);
        s += `<polygon points="${f1(x - tw)},${f1(y1)} ${f1(x)},${f1(y1 - th)} ${f1(x + tw)},${f1(y1)}" fill="${fill}"/>`;
        if (rim) s += `<path d="M${f1(x - tw)} ${f1(y1)} L${f1(x)} ${f1(y1 - th)}" stroke="${rim}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`;
    }
    return s;
}
sprite('ext_trees_far', 1500, 420, 0.7, (() => {
    const r = rng(23); let s = `<defs><linearGradient id="ff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4f7e" stop-opacity="0"/><stop offset="1" stop-color="#3a4f7e" stop-opacity="0.85"/></linearGradient></defs>`;
    for (let x = -20; x < 1520; x += 38 + r() * 40) s += pineSVG(x, 420, 180 + r() * 150, 90 + r() * 40, '#22345a', '#3a5586', 5);
    for (let x = 0; x < 1520; x += 50 + r() * 50) s += pineSVG(x, 440, 200 + r() * 170, 110 + r() * 50, '#182744', '#2c446d', 5);
    return s + `<rect y="230" width="1500" height="190" fill="url(#ff)"/>`;
})());
sprite('ext_trees_near', 1500, 640, 0.7, (() => {
    const r = rng(41); let s = '';
    for (const x of [30, 150, 290, 1010, 1290, 1440]) s += pineSVG(x, 650, 470 + r() * 150, 190 + r() * 60, '#0c1528', '#27406a', 6);
    return s;
})());
sprite('ext_ground', 2100, 500, 0.7, (() => {
    const r = rng(7);
    let tufts = ''; for (let i = 0; i < 160; i++) { const x = r() * 2100, y = 18 + r() * 470, h = 8 + r() * 16; tufts += `<path d="M${f1(x)} ${f1(y)} q${f1(-3 + r() * 6)} ${-h} ${f1(-5 + r() * 10)} ${-h - 4} M${f1(x)} ${f1(y)} q${f1(2 + r() * 5)} ${-h * 0.8} 6 ${-h}" stroke="${i % 3 ? '#16253a' : '#2a4358'}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; }
    let stones = ''; for (let i = 0; i < 26; i++) { const x = r() * 700, y = 20 + r() * 150; stones += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(4 + r() * 7)}" ry="${f1(2.5 + r() * 3)}" fill="#7a6b5c" stroke="${INK}" stroke-width="1.4" opacity="0.9"/>`; }
    return `<defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4155"/><stop offset="1" stop-color="#0f1a2a"/></linearGradient>
    <linearGradient id="dp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d6a55"/><stop offset="1" stop-color="#3c3226"/></linearGradient></defs>
    <rect width="2100" height="500" fill="url(#gr)"/>
    <path d="M0 0 L690 0 L720 36 Q600 78 440 130 Q250 200 0 330 Z" fill="url(#dp)"/><path d="M0 0 L690 0" stroke="#a89479" stroke-width="3"/>
    <path d="M0 330 Q250 200 440 130 Q600 78 720 36" stroke="#2c241b" stroke-width="3" fill="none" opacity="0.7"/>
    ${stones}${tufts}
    <rect width="2100" height="14" fill="#0b1424" opacity="0.5"/>`;
})());

// the cabin front. Sprite x 0..820 = world 620..1440; bottom (y 640) = ground; deck top y 594; door opening x 495..625, y 324..594
sprite('ext_cabin', 820, 640, 1, (() => {
    const logs = []; for (let y = 292; y < 594; y += 22) logs.push(y);
    return `<defs><linearGradient id="lw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a5539"/><stop offset="0.5" stop-color="#5c4029"/><stop offset="1" stop-color="#44301f"/></linearGradient>
    <linearGradient id="rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d596b"/><stop offset="1" stop-color="#262e3c"/></linearGradient>
    <radialGradient id="wg" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#fff6cf"/><stop offset="0.55" stop-color="#ffb733"/><stop offset="1" stop-color="#d4720c"/></radialGradient>
    <linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a10"/><stop offset="1" stop-color="#4a2c14"/></linearGradient></defs>
    <path d="M190 40 H252 V190 H190 Z" fill="#3a4150" stroke="${INK}" stroke-width="3"/>
    ${[[196, 52], [222, 52], [208, 76], [232, 98], [198, 112], [224, 134], [200, 156]].map(([x, y]) => `<rect x="${x}" y="${y}" width="22" height="14" rx="3" fill="#566176" stroke="${INK}" stroke-width="1.4"/>`).join('')}
    <rect x="184" y="32" width="74" height="14" rx="3" fill="#2a2f3a" stroke="${INK}" stroke-width="2.4"/>
    <polygon points="40,292 128,150 700,150 790,292" fill="url(#rf)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${46 + i * 14} ${290 - i * 23} H${784 - i * 14}" stroke="#1c232f" stroke-width="2.6"/>`).join('')}
    <path d="M52 288 L132 156" stroke="#7088a8" stroke-width="4" stroke-linecap="round" opacity="0.55"/>
    <path d="M40 292 H790" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M42 288 H788" stroke="#6b7c96" stroke-width="2.2" opacity="0.7"/>
    <rect x="86" y="292" width="650" height="302" fill="url(#lw)" stroke="${INK}" stroke-width="3"/>
    ${logs.map(y => `<path d="M86 ${y} H736" stroke="${LOG_CHINK}" stroke-width="3.4"/><path d="M90 ${y - 3} H732" stroke="#9a7048" stroke-width="1.1" opacity="0.55"/>`).join('')}
    ${logs.map(y => `<ellipse cx="84" cy="${y + 11}" rx="9" ry="10" fill="#7d5a3b" stroke="${INK}" stroke-width="2"/><ellipse cx="84" cy="${y + 11}" rx="4" ry="4.4" fill="none" stroke="#3b281a" stroke-width="1.2"/><ellipse cx="738" cy="${y + 11}" rx="9" ry="10" fill="#5a3f29" stroke="${INK}" stroke-width="2"/>`).join('')}
    <rect x="236" y="334" width="128" height="104" rx="4" fill="#2b1c12" stroke="${INK}" stroke-width="3.4"/>
    <rect x="244" y="342" width="112" height="88" rx="2" fill="url(#wg)"/>
    <path d="M300 342 V430 M244 386 H356" stroke="#2b1c12" stroke-width="5"/>
    <path d="M250 348 L276 348 L252 380 Z M306 348 L332 348 L308 380 Z" fill="#fff" opacity="0.5"/>
    <path d="M262 430 q10 -34 24 -34 q10 0 12 34 Z" fill="#1c120b" opacity="0.5"/>
    <rect x="200" y="334" width="34" height="104" rx="3" fill="#3f2b1b" stroke="${INK}" stroke-width="2.6"/><rect x="366" y="334" width="34" height="104" rx="3" fill="#3f2b1b" stroke="${INK}" stroke-width="2.6"/>
    <path d="M212 346 V426 M388 346 V426" stroke="#2a1b10" stroke-width="2"/>
    <rect x="224" y="438" width="152" height="12" rx="2" fill="#5a3f27" stroke="${INK}" stroke-width="2.4"/>
    <rect x="481" y="310" width="158" height="284" fill="#33200f" stroke="${INK}" stroke-width="3.4"/>
    <rect x="495" y="324" width="130" height="270" fill="url(#dk)"/>
    <rect x="470" y="300" width="180" height="16" rx="3" fill="#4a3220" stroke="${INK}" stroke-width="2.6"/>
    <rect x="60" y="288" width="720" height="12" fill="#4a3220" stroke="${INK}" stroke-width="2.6"/>
    <rect x="62" y="296" width="14" height="298" fill="#5e4129" stroke="${INK}" stroke-width="2.6"/><rect x="750" y="296" width="14" height="298" fill="#5e4129" stroke="${INK}" stroke-width="2.6"/>
    <path d="M76 330 L120 296 M750 330 L706 296" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M76 330 L120 296 M750 330 L706 296" stroke="#6a4a2f" stroke-width="5" stroke-linecap="round"/>
    <rect x="60" y="594" width="720" height="46" fill="#4a3321" stroke="${INK}" stroke-width="3"/>
    <rect x="60" y="594" width="720" height="10" fill="#9a7552" stroke="${INK}" stroke-width="2.2"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<path d="M${60 + 60 * i} 604 V640" stroke="${INK}" stroke-width="2.4" opacity="0.8"/>`).join('')}
    <path d="M60 640 H780" stroke="#0b1020" stroke-width="10" opacity="0.4"/>
    <polygon points="0,640 0,625 22,625 22,610 44,610 44,594 60,594 60,640" fill="#5c4129" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M0 625 H22 M22 610 H44 M44 594 H60" stroke="#a37c56" stroke-width="2.4"/>
    ${[[96, 584], [118, 584], [140, 584], [107, 566], [129, 566], [118, 548]].map(([x, y]) => `<circle cx="${x}" cy="${y + 4}" r="11" fill="#98694a" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y + 4}" r="4.6" fill="none" stroke="#5a3d28" stroke-width="1.2"/>`).join('')}
    <path d="M430 300 V314" stroke="${INK}" stroke-width="3"/>`;
})());

// the door leaf (130 x 270), hinged on the RIGHT edge; frames: closed / ajar / open / flexing
function doorBoards(w, skew, opts = {}) {
    const x0 = 130 - w, ty = skew, by = 270 - skew;
    const poly = `${x0},${ty} 130,0 130,270 ${x0},${by}`;
    const plank = i => { const x = x0 + w * i / 3, y1 = ty * (1 - i / 3), y2 = 270 - ty * (1 - i / 3); return `<path d="M${f1(x)} ${f1(y1)} V${f1(y2)}" stroke="${INK}" stroke-width="2.2"/>`; };
    const bow = opts.bow || 0;
    const path = bow ? `M${x0 + bow * 0.3},0 L130,0 L130,270 L${x0 + bow * 0.3},270 Q${x0 - bow},135 ${x0 + bow * 0.3},0 Z` : null;
    return `<defs><linearGradient id="dl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6c4a30"/><stop offset="1" stop-color="#4a301e"/></linearGradient></defs>
    ${path ? `<path d="${path}" fill="url(#dl)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : `<polygon points="${poly}" fill="url(#dl)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`}
    ${plank(1)}${plank(2)}
    <polygon points="${f1(x0 + w * 0.08)},${ty + 22} ${f1(x0 + w * 0.3)},${ty + 22} 124,${f1(248 - ty * 0.3)} ${f1(130 - w * 0.2)},${f1(248 - ty * 0.3)}" fill="#46301f" stroke="${INK}" stroke-width="2" opacity="${w > 90 ? 1 : 0.7}"/>
    <path d="M${f1(x0 + w * 0.1)} 44 H128 M${f1(x0 + w * 0.1)} 224 H128" stroke="#2a2e36" stroke-width="9" stroke-linecap="round"/><path d="M${f1(x0 + w * 0.1)} 44 H128 M${f1(x0 + w * 0.1)} 224 H128" stroke="#4d5360" stroke-width="3.6" stroke-linecap="round"/>
    ${opts.gap ? `<path d="M${f1(x0 + bow * 0.3 - 1)} 4 Q${x0 - bow - 2} 135 ${f1(x0 + bow * 0.3 - 1)} 266" stroke="#ffc65a" stroke-width="3" fill="none" opacity="0.9"/>` : ''}`;
}
sprite('ext_door_0', 130, 270, 1.5, doorBoards(130, 0));
sprite('ext_door_1', 130, 270, 1.5, doorBoards(80, 16));
sprite('ext_door_2', 130, 270, 1.5, doorBoards(34, 30));
sprite('ext_door_flex', 130, 270, 1.5, doorBoards(130, 0, { bow: 9, gap: true }));
sprite('ext_door_glow', 130, 270, 1, `<defs><linearGradient id="ig" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="0.6" stop-color="#c76a1c"/><stop offset="1" stop-color="#5a2a10"/></linearGradient></defs>
  <rect width="130" height="270" fill="url(#ig)"/><rect y="200" width="130" height="70" fill="#4a2b15"/>
  <path d="M10 210 V96 q10 -20 20 0 V210" fill="#2c1a10" opacity="0.7"/><rect x="82" y="60" width="38" height="52" rx="3" fill="#ffefb0" opacity="0.8"/>
  <path d="M60 270 L130 200 V270 Z" fill="#2c1a10" opacity="0.5"/>`);
sprite('ext_handle', 36, 44, 2, `<g><circle cx="18" cy="22" r="7" fill="#2a2e36" stroke="${INK}" stroke-width="2"/>
  <path d="M18 22 L18 36" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M18 22 L18 36" stroke="#c49339" stroke-width="5.6" stroke-linecap="round"/>
  <circle cx="18" cy="22" r="3.4" fill="#e6bd62" stroke="${INK}" stroke-width="1.4"/><path d="M17 26 V33" stroke="#fff3c0" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/></g>`);
sprite('ext_lantern', 40, 78, 2, `<path d="M20 0 V16" stroke="${INK}" stroke-width="3"/>
  <polygon points="20,10 6,24 34,24" fill="#2a2f3a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
  <rect x="9" y="24" width="22" height="34" rx="4" fill="#ffb733" stroke="${INK}" stroke-width="2.6"/><rect x="13" y="28" width="14" height="26" rx="3" fill="#fff4c4"/>
  <path d="M20 24 V58" stroke="#a8620f" stroke-width="1.6"/><rect x="8" y="58" width="24" height="7" rx="2" fill="#2a2f3a" stroke="${INK}" stroke-width="2"/>`);
sprite('ext_warm_glow', 160, 160, 1, `<defs><radialGradient id="wgl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffe9a8" stop-opacity="0.95"/><stop offset="0.3" stop-color="#ffb44a" stop-opacity="0.5"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient></defs><rect width="160" height="160" fill="url(#wgl)"/>`);
sprite('ext_window_spill', 220, 150, 1, `<defs><linearGradient id="spl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc45a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffc45a" stop-opacity="0"/></linearGradient></defs><polygon points="70,0 150,0 220,150 0,150" fill="url(#spl)"/>`);
sprite('ext_dust', 64, 64, 1.5, `<defs><radialGradient id="dg" cx="0.45" cy="0.45" r="0.5"><stop offset="0" stop-color="#d9d2c0" stop-opacity="0.85"/><stop offset="0.65" stop-color="#b8b0a0" stop-opacity="0.45"/><stop offset="1" stop-color="#9a9484" stop-opacity="0"/></radialGradient></defs>
  <circle cx="32" cy="34" r="20" fill="url(#dg)"/><circle cx="20" cy="38" r="12" fill="url(#dg)"/><circle cx="43" cy="30" r="13" fill="url(#dg)"/>`);
sprite('ext_leaf_a', 24, 16, 2, `<path d="M2 8 Q12 -2 22 8 Q12 18 2 8 Z" fill="#6f8a3a" stroke="${INK}" stroke-width="1.4"/><path d="M3 8 H20" stroke="#3d4f1c" stroke-width="1.2"/>`);
sprite('ext_leaf_b', 24, 16, 2, `<path d="M2 8 Q12 -2 22 8 Q12 18 2 8 Z" fill="#b9873a" stroke="${INK}" stroke-width="1.4"/><path d="M3 8 H20" stroke="#6a4616" stroke-width="1.2"/>`);
sprite('ext_fog', 900, 220, 0.6, `<defs><radialGradient id="fg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#8aa0c8" stop-opacity="0.5"/><stop offset="1" stop-color="#8aa0c8" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="220" cy="120" rx="240" ry="70" fill="url(#fg)"/><ellipse cx="560" cy="100" rx="300" ry="80" fill="url(#fg)"/><ellipse cx="780" cy="130" rx="190" ry="60" fill="url(#fg)"/>`);
sprite('ext_streak', 256, 16, 1, `<defs><linearGradient id="st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfe0ff" stop-opacity="0"/><stop offset="0.7" stop-color="#e8f0ff" stop-opacity="0.9"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs><rect y="5" width="256" height="6" rx="3" fill="url(#st)"/>`);
sprite('ext_vignette', 360, 640, 0.5, `<defs><radialGradient id="vg" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stop-color="#050816" stop-opacity="0"/><stop offset="1" stop-color="#050816" stop-opacity="0.7"/></radialGradient></defs><rect width="360" height="640" fill="url(#vg)"/>`);

// ══════════════════════════════════════════════════════════════════════════════
// RENDER & BUILD ATLAS
// ══════════════════════════════════════════════════════════════════════════════
function render(svgText, file) {
    const png = new Resvg(svgText, { font: { loadSystemFonts: true }, background: 'rgba(0,0,0,0)' }).render().asPng();
    fs.writeFileSync(path.join(OUT_PNG, file + '.png'), png);
    return png;
}

const luaLayers = [];
for (const [name, s] of Object.entries(sprites)) {
    const vb = [0, 0, s.w, s.h];
    const pw = Math.round(s.w * s.res);
    const ph = Math.round(s.h * s.res);
    render(svgDoc(vb, pw, ph, s.body), name);
    const hand = s.meta && s.meta.hand ? `, hx = ${f1(s.meta.hand[0])}, hy = ${f1(s.meta.hand[1])}` : '';
    luaLayers.push(`        ${name.padEnd(26)}= { w = ${s.w}, h = ${s.h}, res = ${s.res}${hand} },`);
    console.log(`Rendered ${name.padEnd(28)} ${pw}x${ph}`);
}

// Defold atlases: the interior cutscene (level2_cabin), the exterior stage (level2_cabin_ext), Tom and the burger (level2_cabin_chars)
const writeAtlas = (file, names) => fs.writeFileSync(path.join(OUT_LUA, file),
    names.map(n => `images {\n  image: "/assets/cutscenes/level2_cabin/${n}.png"\n}\n`).join('') + 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n');
const allNames = Object.keys(sprites);
writeAtlas('level2_cabin.atlas', allNames.filter(n => !n.startsWith('ext')));
writeAtlas('level2_cabin_ext.atlas', allNames.filter(n => n.startsWith('ext_')));
writeAtlas('level2_cabin_chars.atlas', allNames.filter(n => n.startsWith('extc_')));

// Write layout art lua module
const luaContent = `-- GENERATED by tools/render_level2_cabin.js — do not edit by hand.
-- hx, hy: the front hand's position (design px, from the sprite's top-left) for the poses that grip the door handle.
return {
    canvas = { w = 720, h = 1280 },
    sprites = {
${luaLayers.join('\n')}
    },
}
`;
fs.writeFileSync(path.join(OUT_LUA, 'level2_cabin_art.lua'), luaContent);
console.log(`Wrote ${allNames.length} sprites, 3 atlases, and level2_cabin_art.lua`);
