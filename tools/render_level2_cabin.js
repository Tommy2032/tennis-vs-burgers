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
const RACKET = '#d8413a', RACKET_GRIP = '#2a2a2e', RACKET_STRINGS = '#f4f0cf';
const WOOD_BASE = '#5a3d28', WOOD_DARK = '#3d281a', WOOD_LIGHT = '#7d5538', WOOD_SHADOW = '#251810';
const LOG_CHINK = '#2c1e13';
const FIRE_AMBER = '#ffaa33', FIRE_ORANGE = '#e65c00', FIRE_YELLOW = '#fff2a3';

const f1 = v => Math.round(v * 10) / 10;
const svgDoc = (vb, pw, ph, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${vb.join(' ')}">${body}</svg>`;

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


// ══════════════════════════════════════════════════════════════════════════════
// 2. INTERIOR CUTSCENE ART (ROOM, FURNITURE, PROPS, TOM CHARACTERS)
// ══════════════════════════════════════════════════════════════════════════════
// Canvas: 720 x 1280 (vertical portrait, matches cutscene 1 / stage).

function buildCabinRoom() {
    // 720 x 1280 background room
    return `
    <defs>
      <linearGradient id="wallLogs" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2a1c12"/>
        <stop offset="50%" stop-color="#3c281a"/>
        <stop offset="100%" stop-color="#24170e"/>
      </linearGradient>
      <linearGradient id="hearthFireGlow" cx="0.15" cy="0.65" r="0.6" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#ffb84d" stop-opacity="0.55"/>
        <stop offset="40%" stop-color="#e65c00" stop-opacity="0.25"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="nightWin" cx="0.5" cy="0.4" r="0.6">
        <stop offset="0%" stop-color="#141c2c"/>
        <stop offset="70%" stop-color="#0d121d"/>
        <stop offset="100%" stop-color="#05080e"/>
      </radialGradient>
      <radialGradient id="roomVig" cx="0.5" cy="0.5" r="0.7">
        <stop offset="45%" stop-color="#000" stop-opacity="0"/>
        <stop offset="100%" stop-color="#050810" stop-opacity="0.75"/>
      </radialGradient>
      <linearGradient id="floorPlank" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#553a25"/>
        <stop offset="50%" stop-color="#694830"/>
        <stop offset="100%" stop-color="#462f1e"/>
      </linearGradient>
    </defs>

    <!-- Wall background -->
    <rect width="720" height="1280" fill="#2d1d13"/>

    <!-- Horizontal Timber Logs on walls -->
    ${[120, 200, 280, 360, 440, 520, 600, 680, 760, 840].map(y => `
      <rect x="0" y="${y-78}" width="720" height="76" fill="url(#wallLogs)"/>
      <line x1="0" y1="${y-2}" x2="720" y2="${y-2}" stroke="${INK}" stroke-width="3"/>
      <line x1="0" y1="${y-76}" x2="720" y2="${y-76}" stroke="#523927" stroke-width="1.8" opacity="0.5"/>
    `).join('')}

    <!-- Floor Perspective (from y=860 down to y=1280) -->
    <polygon points="0,860 720,860 720,1280 0,1280" fill="#4d3421"/>
    <!-- Floor planks converging -->
    ${[-4, -2, 0, 2, 4, 6, 8, 10, 12, 14, 16].map(i => {
        const xTop = 360 + i * 50;
        const xBot = 360 + i * 95;
        return `
          <line x1="${xTop}" y1="860" x2="${xBot}" y2="1280" stroke="${INK}" stroke-width="2.5"/>
          <line x1="${xTop + 2}" y1="860" x2="${xBot + 3}" y2="1280" stroke="#755034" stroke-width="1.2" opacity="0.45"/>
        `;
    }).join('')}
    <!-- Baseboard trim -->
    <rect x="0" y="852" width="720" height="14" fill="#3a2517" stroke="${INK}" stroke-width="2"/>

    <!-- LEFT: Stone Fireplace with chimney breast -->
    <g id="fireplace">
      <!-- Chimney breast going up -->
      <rect x="0" y="160" width="170" height="700" fill="#383d47" stroke="${INK}" stroke-width="3"/>
      <!-- Stone texture blocks -->
      ${[
        [15, 200, 48, 26], [75, 204, 55, 24], [25, 240, 62, 28], [98, 244, 45, 25],
        [12, 300, 56, 30], [80, 310, 60, 28], [20, 370, 68, 32], [100, 380, 52, 28],
        [15, 450, 60, 30], [88, 460, 58, 30], [25, 540, 54, 28], [92, 550, 56, 28]
      ].map(([x, y, w, h]) => `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#4a515e" stroke="${INK}" stroke-width="1.5"/>
        <line x1="${x+2}" y1="${y+2}" x2="${x+w-2}" y2="${y+2}" stroke="#656e7e" stroke-width="1.2" opacity="0.6"/>
      `).join('')}

      <!-- Heavy Wooden Mantel Shelf -->
      <rect x="0" y="580" width="195" height="24" rx="3" fill="#5c3f2b" stroke="${INK}" stroke-width="2.6"/>
      <!-- Iron kettle on mantel -->
      <ellipse cx="60" cy="576" rx="14" ry="5" fill="#1b1c20" stroke="${INK}" stroke-width="1.8"/>
      <path d="M46 576 C46 560 74 560 74 576 Z" fill="#222328" stroke="${INK}" stroke-width="1.8"/>
      <path d="M43 568 Q38 560 48 556" fill="none" stroke="#222328" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="74" y1="570" x2="80" y2="564" stroke="#222328" stroke-width="2.8" stroke-linecap="round"/>

      <!-- Fireplace arched hearth opening -->
      <path d="M15 852 L15 670 Q75 635 145 670 L145 852 Z" fill="#161313" stroke="${INK}" stroke-width="3"/>
      <!-- Glowing coals & log grate inside -->
      <ellipse cx="78" cy="840" rx="48" ry="12" fill="#2d1105"/>
      <!-- Burning firewood logs -->
      <path d="M38 842 L112 826 L118 834 L42 850 Z" fill="#4d2f19" stroke="${INK}" stroke-width="1.6"/>
      <path d="M48 828 L108 846 L104 852 L42 834 Z" fill="#3b2210" stroke="${INK}" stroke-width="1.6"/>
      <!-- Glowing embers -->
      <ellipse cx="78" cy="838" rx="34" ry="8" fill="#e64c00"/>
      <ellipse cx="78" cy="838" rx="22" ry="5" fill="#ffb833"/>
    </g>

    <!-- CENTER-LEFT: Forester Wall Props -->
    <g id="foresterProps">
      <!-- Hand-drawn trail map pinned to log wall -->
      <polygon points="215,310 325,302 328,415 212,420" fill="#d9cfb4" stroke="${INK}" stroke-width="2.2"/>
      <!-- map drawing lines -->
      <path d="M230 330 Q270 325 310 335" stroke="#7a5538" stroke-width="2" fill="none"/>
      <path d="M245 350 Q280 375 295 400" stroke="#486882" stroke-width="2.2" fill="none"/>
      <circle cx="280" cy="365" r="4" fill="#a83232" stroke="${INK}" stroke-width="1"/>
      <text x="288" y="370" font-family="Arial" font-size="10" font-weight="bold" fill="#3a2517">CABIN</text>
      <!-- pin tacks -->
      <circle cx="220" cy="312" r="3" fill="#b83232" stroke="${INK}" stroke-width="1"/>
      <circle cx="320" cy="305" r="3" fill="#b83232" stroke="${INK}" stroke-width="1"/>

      <!-- Forester Axe mounted on wooden pegs -->
      <g transform="translate(230, 480) rotate(-12)">
        <!-- wooden handle -->
        <rect x="0" y="0" width="115" height="10" rx="3" fill="#8c613e" stroke="${INK}" stroke-width="2"/>
        <!-- axe steel head -->
        <path d="M95 -12 L124 -20 C128 4 128 16 124 30 L95 22 Z" fill="#7a8594" stroke="${INK}" stroke-width="2.2"/>
        <path d="M120 -15 C124 4 124 16 120 25" stroke="#c0cddb" stroke-width="2" fill="none"/>
        <rect x="94" y="-8" width="14" height="26" rx="2" fill="#4d5460" stroke="${INK}" stroke-width="1.8"/>
      </g>

      <!-- Hanging Forester Flannel Coat on wall peg -->
      <g id="coat">
        <circle cx="320" cy="565" r="5" fill="#3a2517" stroke="${INK}" stroke-width="2"/>
        <!-- Red/black checkered heavy wool jacket hanging -->
        <path d="M316 570 C290 595 285 710 292 780 L350 780 C358 710 350 595 324 570 Z" fill="#8a2722" stroke="${INK}" stroke-width="2.5"/>
        <path d="M305 600 L305 778" stroke="#4a1512" stroke-width="2.5"/>
        <path d="M335 600 L335 778" stroke="#4a1512" stroke-width="2.5"/>
        <path d="M290 650 L352 650" stroke="#4a1512" stroke-width="2.5"/>
        <path d="M290 710 L352 710" stroke="#4a1512" stroke-width="2.5"/>
        <!-- collar -->
        <polygon points="320,572 308,595 332,595" fill="#4a1512" stroke="${INK}" stroke-width="1.8"/>
      </g>

      <!-- Small forester wooden table on left floor -->
      <g id="table">
        <polygon points="120,845 250,845 265,885 105,885" fill="#694931" stroke="${INK}" stroke-width="2.5"/>
        <rect x="105" y="885" width="160" height="12" fill="#4d3420" stroke="${INK}" stroke-width="2"/>
        <!-- table legs -->
        <rect x="115" y="897" width="12" height="90" fill="#3d2716" stroke="${INK}" stroke-width="2"/>
        <rect x="240" y="897" width="12" height="90" fill="#3d2716" stroke="${INK}" stroke-width="2"/>
        <!-- Lantern on table -->
        <rect x="175" y="815" width="22" height="30" rx="3" fill="#ffb833" stroke="${INK}" stroke-width="2"/>
        <rect x="179" y="820" width="14" height="18" fill="#fff5cc"/>
        <polygon points="186,808 172,815 200,815" fill="#2d333e" stroke="${INK}" stroke-width="1.8"/>
      </g>
    </g>

    <!-- CENTER-RIGHT: Mullioned Window showing dark misty forest -->
    <g id="window">
      <!-- Exterior deep frame -->
      <rect x="365" y="270" width="170" height="230" rx="4" fill="#25170d" stroke="${INK}" stroke-width="3.5"/>
      <!-- Night sky & pines view -->
      <rect x="372" y="277" width="156" height="216" rx="2" fill="url(#nightWin)"/>
      <!-- Pine silhouettes outside in moon haze -->
      <polygon points="410,380 430,320 450,380" fill="#080c14"/>
      <polygon points="405,420 430,350 455,420" fill="#080c14"/>
      <polygon points="450,400 480,310 510,400" fill="#05080e"/>
      <polygon points="440,450 480,340 520,450" fill="#05080e"/>
      <!-- Window mullions (wooden 2x3 panes) -->
      <line x1="450" y1="277" x2="450" y2="493" stroke="#25170d" stroke-width="5"/>
      <line x1="372" y1="350" x2="528" y2="350" stroke="#25170d" stroke-width="4.5"/>
      <line x1="372" y1="420" x2="528" y2="420" stroke="#25170d" stroke-width="4.5"/>
      <!-- Window sill -->
      <rect x="358" y="497" width="184" height="14" rx="2" fill="#4d321d" stroke="${INK}" stroke-width="2.5"/>
    </g>

    <!-- RIGHT: Heavy Wooden Forester Door Frame -->
    <g id="doorFrame">
      <!-- Solid timber door casing -->
      <rect x="560" y="320" width="148" height="540" fill="#362215" stroke="${INK}" stroke-width="4"/>
      <!-- Recessed door opening -->
      <rect x="572" y="334" width="124" height="518" fill="#180e08"/>
    </g>

    <!-- Fireplace Warm Lighting Pool (Overlay) -->
    <rect width="720" height="1280" fill="url(#hearthFireGlow)" pointer-events="none"/>

    <!-- Vignette for deep cinematic atmosphere -->
    <rect width="720" height="1280" fill="url(#roomVig)" pointer-events="none"/>
    `;
}

sprite('cabin_room', 720, 1280, 1, buildCabinRoom());

// ══════════════════════════════════════════════════════════════════════════════
// DOOR & BOLT MECHANISM
// ══════════════════════════════════════════════════════════════════════════════
// Heavy wooden cabin door with diagonal bracing and iron bolt
function buildDoor(bolted) {
    // 130 x 520 door panel
    return `
    <rect x="2" y="2" width="126" height="516" rx="3" fill="#523825" stroke="${INK}" stroke-width="3"/>
    <!-- vertical plank seams -->
    <line x1="44" y1="2" x2="44" y2="518" stroke="${INK}" stroke-width="2.5"/>
    <line x1="86" y1="2" x2="86" y2="518" stroke="${INK}" stroke-width="2.5"/>
    <!-- heavy z-bracing planks -->
    <rect x="6" y="20" width="118" height="24" rx="2" fill="#432c1c" stroke="${INK}" stroke-width="2.2"/>
    <rect x="6" y="470" width="118" height="24" rx="2" fill="#432c1c" stroke="${INK}" stroke-width="2.2"/>
    <polygon points="12,470 28,470 120,44 104,44" fill="#432c1c" stroke="${INK}" stroke-width="2"/>

    <!-- Heavy iron bolt sliding latch -->
    <g id="bolt" transform="translate(10, 270)">
      <!-- backing plate -->
      <rect x="0" y="0" width="105" height="34" rx="3" fill="#2d323a" stroke="${INK}" stroke-width="2"/>
      <!-- iron guide brackets -->
      <rect x="18" y="-4" width="12" height="42" rx="2" fill="#1b1d22" stroke="${INK}" stroke-width="1.8"/>
      <rect x="58" y="-4" width="12" height="42" rx="2" fill="#1b1d22" stroke="${INK}" stroke-width="1.8"/>
      <!-- catch on door frame (left side) -->
      <rect x="-14" y="-4" width="14" height="42" rx="2" fill="#1b1d22" stroke="${INK}" stroke-width="2"/>

      ${bolted ? `
        <!-- BOLTED: solid iron bar slid into the catch on the frame -->
        <rect x="-10" y="8" width="95" height="18" rx="3" fill="#484f5c" stroke="${INK}" stroke-width="2.2"/>
        <line x1="-8" y1="12" x2="80" y2="12" stroke="#8793a8" stroke-width="1.5"/>
        <!-- handle knob turned down into locking slot -->
        <circle cx="72" cy="17" r="7" fill="#c49339" stroke="${INK}" stroke-width="1.8"/>
      ` : `
        <!-- UNBOLTED: iron bar pulled back right, open -->
        <rect x="16" y="8" width="85" height="18" rx="3" fill="#484f5c" stroke="${INK}" stroke-width="2.2"/>
        <line x1="18" y1="12" x2="95" y2="12" stroke="#8793a8" stroke-width="1.5"/>
        <circle cx="82" cy="17" r="7" fill="#c49339" stroke="${INK}" stroke-width="1.8"/>
      `}
    </g>
    `;
}
sprite('cabin_door_open', 130, 520, 1.5, buildDoor(false));
sprite('cabin_door_closed', 130, 520, 1.5, buildDoor(true));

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
// TOM ANIMATION STATES (MATCHING CUTSCENE 1 / DOCS/ART_STYLE.MD)
// ══════════════════════════════════════════════════════════════════════════════

// Shared vector helper for Tom's head
function tomHead(mood, rot = 0) {
    // mood: 'slam', 'exhausted_inhale', 'exhausted_exhale', 'flinch'
    const mouthD = {
        slam: `<path d="M38 48 Q48 40 58 48 Q48 60 38 48 Z" fill="#3a1010" stroke="${INK}" stroke-width="2"/>`,
        exhausted_inhale: `<ellipse cx="48" cy="50" rx="12" ry="15" fill="#2d0808" stroke="${INK}" stroke-width="2.2"/><ellipse cx="48" cy="57" rx="7" ry="4" fill="#d05560"/>`,
        exhausted_exhale: `<ellipse cx="48" cy="49" rx="10" ry="8" fill="#3a1010" stroke="${INK}" stroke-width="2"/><ellipse cx="48" cy="52" rx="6" ry="3" fill="#c04550"/>`,
        flinch: `<rect x="38" y="46" width="20" height="6" rx="3" fill="#2d0808" stroke="${INK}" stroke-width="2"/>`
    }[mood];

    const eyeLidY = mood === 'flinch' ? 0.0 : (mood === 'slam' ? 0.2 : 0.45);
    const browTilt = mood === 'flinch' ? -8 : 6;

    return `
    <g id="tomHead" transform="rotate(${rot} 48 40)">
      <!-- Ear -->
      <ellipse cx="14" cy="42" rx="8" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="82" cy="42" rx="8" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <!-- Face base -->
      <ellipse cx="48" cy="42" rx="38" ry="40" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="48" cy="42" rx="38" ry="40" fill="${SKIN_D}" opacity="0.3"/>
      <!-- Rosy cheeks -->
      <ellipse cx="26" cy="48" rx="9" ry="6" fill="#f07060" opacity="0.38"/>
      <ellipse cx="70" cy="48" rx="9" ry="6" fill="#f07060" opacity="0.38"/>
      <!-- Eyes -->
      <ellipse cx="34" cy="36" rx="8" ry="10" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <circle cx="35" cy="37" r="4.5" fill="#4d2f19"/>
      <circle cx="36" cy="35" r="1.5" fill="#fff"/>
      <ellipse cx="62" cy="36" rx="8" ry="10" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <circle cx="61" cy="37" r="4.5" fill="#4d2f19"/>
      <circle cx="62" cy="35" r="1.5" fill="#fff"/>
      <!-- Eyelids / exhaustion -->
      ${mood !== 'flinch' ? `
        <path d="M26 31 Q34 ${31 + eyeLidY * 12} 42 31" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>
        <path d="M54 31 Q62 ${31 + eyeLidY * 12} 70 31" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>
      ` : ''}
      <!-- Eyebrows -->
      <path d="M25 24 Q35 ${24 + browTilt} 43 25" stroke="${HAIR_D}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M53 25 Q61 ${24 - browTilt} 71 24" stroke="${HAIR_D}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <!-- Nose -->
      <path d="M46 36 Q44 42 48 43" stroke="${SKIN_D}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <!-- Mouth -->
      ${mouthD}
      <!-- Headband -->
      <path d="M12 24 Q48 16 84 24" stroke="${HEADBAND}" stroke-width="12" fill="none"/>
      <path d="M12 24 Q48 16 84 24" stroke="${HEADBAND_D}" stroke-width="2" fill="none" transform="translate(0 5)"/>
      <path d="M12 24 Q48 16 84 24" stroke="${INK}" stroke-width="2.4" fill="none"/>
      <!-- Curly Hair Clumps -->
      <path d="M14 26 C10 10 26 2 44 2 C64 2 82 10 82 26 C86 18 78 6 60 4 C40 2 24 8 18 20 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M22 14 Q38 6 56 8" stroke="${HAIR_L}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M36 20 Q50 12 68 16" stroke="${HAIR_L}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    </g>`;
}

// 1. Tom Slamming Door (Back / 3/4 view pushing against door)
sprite('cabin_tom_slam', 200, 320, 1.5, `
  <g transform="translate(20, 10)">
    <!-- Legs in wide brace stance -->
    <path d="M60 210 L30 300 L55 300 L80 220 Z" fill="${SHORTS}" stroke="${INK}" stroke-width="2.4"/>
    <path d="M90 210 L125 295 L150 295 L110 220 Z" fill="${SHORTS}" stroke="${INK}" stroke-width="2.4"/>
    <!-- Sneakers -->
    <rect x="20" y="295" width="40" height="15" rx="5" fill="#f4f4ef" stroke="${INK}" stroke-width="2.2"/>
    <rect x="115" y="290" width="42" height="15" rx="5" fill="#f4f4ef" stroke="${INK}" stroke-width="2.2"/>
    <!-- Shorts waistband -->
    <rect x="55" y="195" width="65" height="30" rx="4" fill="${SHORTS}" stroke="${INK}" stroke-width="2.4"/>
    <!-- Torso leaning into door (facing right) -->
    <path d="M50 100 Q80 85 120 95 L125 200 L52 200 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M54 130 Q80 150 122 135" stroke="${SHIRT_D}" stroke-width="2.5" fill="none"/>
    <!-- Arms raised pushing forward against door -->
    <path d="M90 105 L150 95 L155 115 L95 125 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2.2"/>
    <path d="M145 100 L180 90 L185 108 L150 115 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.2"/>
    <!-- Hands flat against door -->
    <ellipse cx="184" cy="98" rx="10" ry="14" fill="${SKIN}" stroke="${INK}" stroke-width="2.2"/>
    <!-- Head turned slightly back/side -->
    <g transform="translate(45, 15) scale(0.95)">
      ${tomHead('slam', 14)}
    </g>
  </g>
`);

// 2. Tom Slid Down against Door, Sitting on Floor (Exhausted Inhale)
// Chest raised, shoulders high, head back against door
function buildTomFloor(inhale, flinch = false) {
    const chestH = inhale ? 1.08 : 0.94;
    const shoulderLift = inhale ? -8 : 0;
    const mood = flinch ? 'flinch' : (inhale ? 'exhausted_inhale' : 'exhausted_exhale');

    return `
    <g transform="translate(10, 10)">
      <!-- Legs splayed forward on wooden floor -->
      <!-- Left leg -->
      <path d="M60 180 Q100 170 170 205 L175 225 Q95 195 55 205 Z" fill="${SHORTS}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M165 205 L210 215 L205 235 L165 225 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.2"/>
      <rect x="200" y="210" width="35" height="26" rx="6" fill="#f4f4ef" stroke="${INK}" stroke-width="2.4"/>
      <path d="M205 220 L230 220" stroke="#d8423a" stroke-width="3"/>
      <!-- Right leg bent slightly -->
      <path d="M70 190 Q120 185 180 230 L172 248 Q115 205 60 215 Z" fill="${SHORTS_D}" stroke="${INK}" stroke-width="2.5"/>
      <rect x="170" y="230" width="34" height="24" rx="5" fill="#f4f4ef" stroke="${INK}" stroke-width="2.4"/>

      <!-- Torso seated, back flat against right wall/door -->
      <g transform="scale(1, ${chestH}) translate(0, ${inhale ? -8 : 4})">
        <path d="M20 90 Q45 80 80 90 L85 195 L15 195 Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2.5"/>
        <!-- Shirt folds heaving with breath -->
        <path d="M25 120 Q50 145 80 125" stroke="${SHIRT_D}" stroke-width="3" fill="none"/>
        <path d="M22 155 Q50 175 82 158" stroke="${SHIRT_D}" stroke-width="3" fill="none"/>
        <text x="52" y="145" font-family="Arial Black, Arial" font-weight="900" font-size="28" fill="#c8453a" opacity="0.6">7</text>
      </g>

      <!-- Arms resting limply on lap / floor -->
      <path d="M30 ${105 + shoulderLift} Q20 160 55 195 L68 185 Q40 150 48 ${105 + shoulderLift} Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2.2"/>
      <path d="M55 190 L95 200 L90 215 L50 205 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="96" cy="206" rx="9" ry="7" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>

      <!-- Head tilted back against door -->
      <g transform="translate(15, ${15 + shoulderLift}) rotate(-8)">
        ${tomHead(mood, -10)}
        <!-- Sweat drops dripping from temple -->
        <path d="M78 52 Q82 62 80 66 Q77 70 74 66 Q73 62 78 52 Z" fill="#bfe4ff" stroke="#3a6a8a" stroke-width="1.2"/>
        <path d="M26 56 Q30 64 28 68 Q25 71 22 67 Q21 64 26 56 Z" fill="#bfe4ff" stroke="#3a6a8a" stroke-width="1.2"/>
      </g>
    </g>`;
}

sprite('cabin_tom_exhausted_0', 250, 280, 1.5, buildTomFloor(true, false));  // Inhale
sprite('cabin_tom_exhausted_1', 250, 280, 1.5, buildTomFloor(false, false)); // Exhale
sprite('cabin_tom_flinch', 250, 280, 1.5, buildTomFloor(true, true));        // Flinch when door thumps

// 3. Tom's Tennis Racket lying on floor
sprite('cabin_racket_floor', 120, 60, 2, `
  <defs>
    <radialGradient id="rSh" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#0b1020" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#0b1020" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <!-- Shadow on floor -->
  <ellipse cx="60" cy="36" rx="55" ry="12" fill="url(#rSh)"/>
  <!-- Grip handle -->
  <rect x="5" y="24" width="45" height="10" rx="3" fill="${RACKET_GRIP}" stroke="${INK}" stroke-width="2"/>
  <line x1="16" y1="24" x2="16" y2="34" stroke="#555" stroke-width="1.2"/>
  <line x1="28" y1="24" x2="28" y2="34" stroke="#555" stroke-width="1.2"/>
  <line x1="40" y1="24" x2="40" y2="34" stroke="#555" stroke-width="1.2"/>
  <!-- Throat / shaft -->
  <polygon points="48,25 64,18 64,38 48,33" fill="${RACKET}" stroke="${INK}" stroke-width="2"/>
  <!-- Racket head oval rim -->
  <ellipse cx="88" cy="28" rx="28" ry="19" fill="none" stroke="${RACKET}" stroke-width="5"/>
  <ellipse cx="88" cy="28" rx="28" ry="19" fill="none" stroke="${INK}" stroke-width="2"/>
  <!-- String grid -->
  <ellipse cx="88" cy="28" rx="25" ry="16" fill="#181820" opacity="0.15"/>
  <g stroke="${RACKET_STRINGS}" stroke-width="1" opacity="0.8">
    <line x1="74" y1="18" x2="74" y2="38"/>
    <line x1="82" y1="14" x2="82" y2="42"/>
    <line x1="90" y1="13" x2="90" y2="43"/>
    <line x1="98" y1="15" x2="98" y2="41"/>
    <line x1="104" y1="18" x2="104" y2="38"/>
    <line x1="68" y1="22" x2="108" y2="22"/>
    <line x1="66" y1="28" x2="110" y2="28"/>
    <line x1="68" y1="34" x2="108" y2="34"/>
  </g>
`);

// 4. Cold Breath Steam Puff (escaping mouth on exhale)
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

// 5. Fireplace Animated Flame Frames
for (let f = 0; f < 3; f++) {
    const s1 = [24, 28, 22][f];
    const s2 = [30, 26, 32][f];
    const s3 = [20, 24, 18][f];
    sprite(`cabin_fire_${f}`, 64, 64, 2, `
      <defs>
        <radialGradient id="flameG${f}" cx="0.5" cy="0.7" r="0.6">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="30%" stop-color="#ffcc22"/>
          <stop offset="70%" stop-color="#e64c00"/>
          <stop offset="100%" stop-color="#801000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <path d="M16 54 Q20 30 28 ${s1} Q36 40 40 ${s2} Q46 36 50 ${s3} Q56 46 48 54 Z" fill="url(#flameG${f})"/>
      <circle cx="28" cy="${s1 + 8}" r="6" fill="#fff" opacity="0.6"/>
      <circle cx="40" cy="${s2 + 6}" r="7" fill="#ffe066" opacity="0.7"/>
    `);
}

// ══════════════════════════════════════════════════════════════════════════════
// 6. EXTERIOR SIDE-VIEW STAGE (the Level 2 -> cabin transition scene)
// ══════════════════════════════════════════════════════════════════════════════
// Names: ext_*  = stage / effects  -> level2_cabin_ext.atlas
//        extc_* = Tom and the burger (side view, facing right) -> level2_cabin_chars.atlas
const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const lit = c => mix(c, '#ffffff', 0.38), shd = c => mix(c, '#2e2256', 0.36);
let uid = 0;
const rad = d => d * Math.PI / 180;
function rng(seed) { let s = seed >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
const pt = p => p.map(f1).join(',');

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
        `<ellipse cx="${C[0] + 10}" cy="${C[1] + 12}" rx="9" ry="5.5" fill="#f07060" opacity="0.4"/>` +
        toon(multi(...[[-18, -26, 13], [-4, -33, 14], [11, -30, 12], [-26, -12, 11], [-27, 4, 9], [20, -26, 9]].map(([x, y, r]) => ell(C[0] + x, C[1] + y, r, r * 0.92))), HAIR, 2) +
        `<path d="M${C[0] - 33} ${C[1] - 11} Q${C[0] - 2} ${C[1] - 28} ${C[0] + 31} ${C[1] - 12}" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>` +
        `<path d="M${C[0] - 33} ${C[1] - 11} Q${C[0] - 2} ${C[1] - 28} ${C[0] + 31} ${C[1] - 12}" fill="none" stroke="${HEADBAND}" stroke-width="9.6" stroke-linecap="round"/>` +
        `<path d="M${C[0] - 31} ${C[1] - 9} Q${C[0] - 2} ${C[1] - 25} ${C[0] + 28} ${C[1] - 10}" fill="none" stroke="${lit(HEADBAND)}" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M${C[0] - 31} ${C[1] - 8} l-16 ${6 + (p.tail || 0)} l3 -10 Z M${C[0] - 31} ${C[1] - 10} l-15 -6 l5 -6 Z" fill="${HEADBAND}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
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
