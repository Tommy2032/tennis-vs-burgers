// tools/render_cutscene6.js
// Visual asset generator for Cutscene 6: "The Bakery Sanctuary"
// High-Fidelity Vector Cartoon Edition (Conforming strictly to Cutscene 4/5 benchmark standards).
// Generates detailed, anatomically proportional HD characters, monster burgers, and atmospheric environments.
// Usage: node tools/render_cutscene6.js

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const OUT = path.join(__dirname, '..', 'assets', 'cutscenes', 'cutscene_bakery');
const LUA_DIR = path.join(__dirname, '..', 'main', 'cutscenes', 'cutscene_bakery');
fs.mkdirSync(OUT, { recursive: true });

const CW = 720;
const CH = 1280;

// Canonical palette matching Cutscene 4 & 5
const INK = '#140c06';
const ARM_OUTLINE = '#2B1B12';
const ARM_STROKE = 2.4;
const SKIN = '#f2c49b', SKIN_D = '#d79c72', SKIN_L = '#ffe0bf';
const SHIRT = '#ece8de', SHIRT_D = '#bdb5a5';
const HAIR = '#6e4426', HAIR_D = '#47291a', HAIR_L = '#9a6338';
const BOB_BAND = '#3898ec', BOB_BAND_D = '#1e68b3', BOB_BAND_L = '#78bdf7';
const BOB_SHIRT = '#f4f2ec', BOB_SHIRT_D = '#ded8cb';
const BOB_SHORTS = '#203554', BOB_SHORTS_D = '#142236';

const sprites = {};
function sprite(name, w, h, res, body) {
    sprites[name] = { w, h, res, body };
}

// ══════════════════════════════════════════════════════════════════════════════
// 1. EXTERIOR STREET BACKGROUND (720 x 1280)
// ══════════════════════════════════════════════════════════════════════════════
function buildExteriorBg() {
    return `
    <defs>
      <linearGradient id="c6_nightSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#080d18"/>
        <stop offset="45%" stop-color="#121a2a"/>
        <stop offset="100%" stop-color="#182337"/>
      </linearGradient>

      <linearGradient id="c6_brickWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4e2c21"/>
        <stop offset="50%" stop-color="#3d2118"/>
        <stop offset="100%" stop-color="#28140e"/>
      </linearGradient>

      <radialGradient id="c6_windowGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#fff1c4" stop-opacity="0.95"/>
        <stop offset="45%" stop-color="#f39c12" stop-opacity="0.75"/>
        <stop offset="80%" stop-color="#d35400" stop-opacity="0.30"/>
        <stop offset="100%" stop-color="#d35400" stop-opacity="0"/>
      </radialGradient>

      <radialGradient id="c6_lanternLight" cx="0.5" cy="0.35" r="0.6">
        <stop offset="0%" stop-color="#fff8d4" stop-opacity="0.95"/>
        <stop offset="35%" stop-color="#f6b93b" stop-opacity="0.60"/>
        <stop offset="75%" stop-color="#e58e26" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#e58e26" stop-opacity="0"/>
      </radialGradient>

      <linearGradient id="c6_wetStreet" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1a2332"/>
        <stop offset="35%" stop-color="#121723"/>
        <stop offset="100%" stop-color="#0a0d14"/>
      </linearGradient>

      <linearGradient id="c6_puddleCyan" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#00cec9" stop-opacity="0"/>
        <stop offset="50%" stop-color="#81ecec" stop-opacity="0.30"/>
        <stop offset="100%" stop-color="#00cec9" stop-opacity="0"/>
      </linearGradient>

      <linearGradient id="c6_puddleGold" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#f39c12" stop-opacity="0"/>
        <stop offset="50%" stop-color="#f1c40f" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#f39c12" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <!-- Sky -->
    <rect width="720" height="1280" fill="url(#c6_nightSky)"/>

    <!-- Distant City Skyline Silhouettes -->
    <path d="M 0 320 L 40 320 L 40 250 L 90 250 L 90 300 L 150 300 L 150 220 L 210 220 L 210 320 L 280 320 L 280 270 L 330 270 L 330 320 Z" fill="#090f19" opacity="0.85"/>
    <rect x="52" y="265" width="8" height="12" rx="1" fill="#ffeaa7" opacity="0.35"/>
    <rect x="70" y="265" width="8" height="12" rx="1" fill="#ffeaa7" opacity="0.25"/>
    <rect x="165" y="240" width="10" height="15" rx="1" fill="#81ecec" opacity="0.4"/>
    <rect x="185" y="240" width="10" height="15" rx="1" fill="#ffeaa7" opacity="0.3"/>

    <!-- Atmospheric Rain Streaks -->
    <g stroke="#74b9ff" stroke-width="1.2" opacity="0.32" stroke-linecap="round">
      <line x1="70" y1="30" x2="40" y2="120"/><line x1="160" y1="80" x2="130" y2="180"/>
      <line x1="280" y1="20" x2="250" y2="110"/><line x1="390" y1="70" x2="360" y2="170"/>
      <line x1="510" y1="40" x2="480" y2="140"/><line x1="630" y1="80" x2="600" y2="190"/>
      <line x1="110" y1="180" x2="80" y2="280"/><line x1="450" y1="190" x2="420" y2="290"/>
    </g>

    <!-- ── BAKERY STOREFRONT (Brick Building y: 280 to 920) ── -->
    <rect x="20" y="280" width="680" height="640" rx="6" fill="url(#c6_brickWall)" stroke="${INK}" stroke-width="3"/>

    <!-- Brick Mortar Courses -->
    <g stroke="#20100a" stroke-width="2" opacity="0.7">
      <line x1="20" y1="340" x2="700" y2="340"/><line x1="20" y1="400" x2="700" y2="400"/>
      <line x1="20" y1="460" x2="700" y2="460"/><line x1="20" y1="520" x2="700" y2="520"/>
      <line x1="20" y1="580" x2="700" y2="580"/><line x1="20" y1="640" x2="700" y2="640"/>
      <line x1="20" y1="700" x2="700" y2="700"/><line x1="20" y1="760" x2="700" y2="760"/>
      <line x1="20" y1="820" x2="700" y2="820"/><line x1="20" y1="880" x2="700" y2="880"/>
      <!-- Vertical Mortar Joints -->
      <line x1="80" y1="280" x2="80" y2="340"/><line x1="200" y1="280" x2="200" y2="340"/><line x1="320" y1="280" x2="320" y2="340"/>
      <line x1="140" y1="340" x2="140" y2="400"/><line x1="260" y1="340" x2="260" y2="400"/><line x1="390" y1="340" x2="390" y2="400"/>
      <line x1="80" y1="400" x2="80" y2="460"/><line x1="200" y1="400" x2="200" y2="460"/><line x1="330" y1="400" x2="330" y2="460"/>
    </g>

    <!-- Stone Roof Cornice -->
    <rect x="10" y="270" width="700" height="28" rx="4" fill="#351f18" stroke="${INK}" stroke-width="2.8"/>
    <line x1="10" y1="288" x2="710" y2="288" stroke="#523226" stroke-width="2"/>

    <!-- ── HANGING BAKERY SIGN "ПЕКАРНЯ" ── -->
    <g transform="translate(360, 240)">
      <path d="M -130 -18 Q 0 -34 130 -18" stroke="#181a20" stroke-width="6" fill="none" stroke-linecap="round"/>
      <line x1="-90" y1="-18" x2="-90" y2="8" stroke="#2c3038" stroke-width="3"/>
      <line x1="90" y1="-18" x2="90" y2="8" stroke="#2c3038" stroke-width="3"/>
      <!-- Signboard Body -->
      <rect x="-150" y="8" width="300" height="72" rx="10" fill="#28150f" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-142" y="14" width="284" height="60" rx="6" fill="#46251b" stroke="#e1b12c" stroke-width="2"/>
      <!-- Gold Embossed Text "ПЕКАРНЯ" -->
      <text x="0" y="52" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="30" fill="#f6cd61" stroke="${INK}" stroke-width="1.4" text-anchor="middle" letter-spacing="4">ПЕКАРНЯ</text>
      <!-- Croissant Icons -->
      <path d="M -115 44 Q -105 28 -95 44 Q -105 50 -115 44 Z" fill="#e1b12c" stroke="${INK}" stroke-width="1.2"/>
      <path d="M 95 44 Q 105 28 115 44 Q 105 50 95 44 Z" fill="#e1b12c" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- ── LARGE BAKERY SHOWCASE WINDOW (x: 60, y: 420) ── -->
    <g transform="translate(60, 420)">
      <!-- Warm Interior Glow -->
      <rect x="-35" y="-35" width="345" height="490" rx="30" fill="url(#c6_windowGlow)"/>

      <!-- Window Frame (Arched Top) -->
      <path d="M 10 120 Q 140 25 270 120 L 270 420 L 10 420 Z" fill="#1b2128" stroke="${INK}" stroke-width="4"/>
      <!-- Glass Field -->
      <path d="M 20 126 Q 140 40 260 126 L 260 410 L 20 410 Z" fill="#f39c12"/>

      <!-- Interior Bakery Shelves Seen Through Glass -->
      <rect x="35" y="210" width="210" height="10" rx="2" fill="#542e1b"/>
      <rect x="35" y="300" width="210" height="10" rx="2" fill="#542e1b"/>
      <!-- Bread Loaves in Window -->
      <ellipse cx="75" cy="198" rx="26" ry="16" fill="#d35400" stroke="${INK}" stroke-width="1.6"/>
      <path d="M 62 194 Q 75 188 88 194" stroke="#f6cd61" stroke-width="2" fill="none"/>
      <ellipse cx="140" cy="196" rx="28" ry="18" fill="#e67e22" stroke="${INK}" stroke-width="1.6"/>
      <path d="M 126 192 Q 140 185 154 192" stroke="#f6cd61" stroke-width="2" fill="none"/>
      <ellipse cx="205" cy="198" rx="24" ry="15" fill="#cd6133" stroke="${INK}" stroke-width="1.6"/>

      <!-- Baguettes in Window (Second Tier) -->
      <path d="M 50 295 L 68 220 Q 76 216 80 224 L 62 295 Z" fill="#e1b12c" stroke="${INK}" stroke-width="1.5"/>
      <path d="M 70 295 L 90 215 Q 98 212 102 220 L 82 295 Z" fill="#d35400" stroke="${INK}" stroke-width="1.5"/>
      <path d="M 90 295 L 112 225 Q 120 222 124 230 L 102 295 Z" fill="#e67e22" stroke="${INK}" stroke-width="1.5"/>

      <!-- Window Glass Panes & Mullions -->
      <line x1="140" y1="40" x2="140" y2="410" stroke="#1b2128" stroke-width="5"/>
      <line x1="20" y1="215" x2="260" y2="215" stroke="#1b2128" stroke-width="4"/>
      <line x1="20" y1="305" x2="260" y2="305" stroke="#1b2128" stroke-width="4"/>
    </g>

    <!-- ── DOOR ARCHITRAVE & SURROUND (x: 410, y: 360) ── -->
    <g transform="translate(410, 360)">
      <rect x="-10" y="-10" width="280" height="570" rx="4" fill="#1b2128" stroke="${INK}" stroke-width="4"/>
      <rect x="0" y="0" width="260" height="550" fill="#10151c"/>
      <rect x="-18" y="546" width="296" height="24" rx="3" fill="#2d3436" stroke="${INK}" stroke-width="2.5"/>
      <!-- Brass Lantern beside Door -->
      <g transform="translate(290, 160)">
        <rect x="-60" y="-80" width="120" height="160" rx="30" fill="url(#c6_lanternLight)"/>
        <path d="M -30 0 L -12 -20 L 0 -15" stroke="#181a20" stroke-width="4" fill="none"/>
        <rect x="-12" y="-15" width="24" height="34" rx="3" fill="#f1c40f" stroke="${INK}" stroke-width="2"/>
        <path d="M -16 -15 L 0 -26 L 16 -15 Z" fill="#2c3437" stroke="${INK}" stroke-width="2"/>
        <circle cx="0" cy="2" r="6" fill="#ffffff"/>
      </g>
    </g>

    <!-- ── WET ASPHALT / COBBLESTONE STREET (y: 920 to 1280) ── -->
    <rect y="920" width="720" height="360" fill="url(#c6_wetStreet)" stroke="${INK}" stroke-width="3"/>
    <!-- Curbstone -->
    <rect y="920" width="720" height="24" fill="#252e3d" stroke="${INK}" stroke-width="2"/>
    <line x1="0" y1="944" x2="720" y2="944" stroke="#0e131b" stroke-width="2.5"/>

    <!-- Wet Puddle Reflections -->
    <ellipse cx="210" cy="1040" rx="140" ry="24" fill="url(#c6_puddleGold)"/>
    <ellipse cx="520" cy="1080" rx="160" ry="26" fill="url(#c6_puddleCyan)"/>
    <ellipse cx="360" cy="1180" rx="220" ry="32" fill="url(#c6_puddleGold)"/>
    `;
}
sprite('c6_ext_bg', CW, CH, 1, buildExteriorBg());

// ══════════════════════════════════════════════════════════════════════════════
// 2. INTERIOR BAKERY SANCTUARY BACKGROUND (720 x 1280)
// ══════════════════════════════════════════════════════════════════════════════
function buildInteriorBg() {
    return `
    <defs>
      <linearGradient id="c6_intWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3a2219"/>
        <stop offset="60%" stop-color="#4d2c20"/>
        <stop offset="100%" stop-color="#321b13"/>
      </linearGradient>

      <radialGradient id="c6_ovenFireGlow" cx="0.5" cy="0.6" r="0.6">
        <stop offset="0%" stop-color="#fff2a1" stop-opacity="1"/>
        <stop offset="30%" stop-color="#ff793f" stop-opacity="0.85"/>
        <stop offset="70%" stop-color="#d63031" stop-opacity="0.40"/>
        <stop offset="100%" stop-color="#2d140b" stop-opacity="0"/>
      </radialGradient>

      <radialGradient id="c6_pendantLight" cx="0.5" cy="0.1" r="0.8">
        <stop offset="0%" stop-color="#fff8d9" stop-opacity="0.95"/>
        <stop offset="35%" stop-color="#f9ca24" stop-opacity="0.55"/>
        <stop offset="75%" stop-color="#e58e26" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#e58e26" stop-opacity="0"/>
      </radialGradient>

      <linearGradient id="c6_floorPlanks" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#43281a"/>
        <stop offset="50%" stop-color="#341e13"/>
        <stop offset="100%" stop-color="#24130a"/>
      </linearGradient>
    </defs>

    <!-- Warm Sanctuary Back Wall -->
    <rect width="720" height="920" fill="url(#c6_intWall)"/>

    <!-- Ceiling Heavy Oak Beams -->
    <g fill="#25140d" stroke="${INK}" stroke-width="2.6">
      <rect x="0" y="0" width="720" height="42"/>
      <rect x="60" y="38" width="46" height="48" rx="2"/>
      <rect x="220" y="38" width="46" height="48" rx="2"/>
      <rect x="440" y="38" width="46" height="48" rx="2"/>
      <rect x="600" y="38" width="46" height="48" rx="2"/>
    </g>

    <!-- ── TRADITIONAL BRICK BREAD OVEN (Center-Right x: 260, y: 380) ── -->
    <g transform="translate(260, 360)">
      <!-- Massive Brick Chimney & Hearth -->
      <path d="M 0 540 L 0 180 Q 90 120 180 180 L 180 540 Z" fill="#4a2a1d" stroke="${INK}" stroke-width="3.5"/>
      <!-- Arched Hearth Mouth -->
      <path d="M 25 540 L 25 360 Q 90 280 155 360 L 155 540 Z" fill="#1b0c06" stroke="${INK}" stroke-width="4"/>
      <!-- Roaring Wood Fire & Embers Inside Hearth -->
      <rect x="15" y="300" width="150" height="240" fill="url(#c6_ovenFireGlow)"/>
      <!-- Glowing Fire Logs -->
      <path d="M 40 520 L 140 490 M 45 485 L 135 525" stroke="#220e06" stroke-width="12" stroke-linecap="round"/>
      <path d="M 60 510 Q 90 440 120 510 Q 90 470 60 510 Z" fill="#ff793f"/>
      <path d="M 75 510 Q 90 460 105 510 Z" fill="#f6e58d"/>
    </g>

    <!-- ── HANGING BRASS PENDANT LAMPS ── -->
    <g transform="translate(180, 40)">
      <line x1="0" y1="40" x2="0" y2="160" stroke="#140c06" stroke-width="3"/>
      <!-- Brass Conical Shade -->
      <path d="M -35 200 L 0 160 L 35 200 Z" fill="#c49b45" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="0" cy="200" rx="35" ry="10" fill="#e5b854" stroke="${INK}" stroke-width="2"/>
      <!-- Radiant Light Cone -->
      <polygon points="-160,540 0,200 160,540" fill="url(#c6_pendantLight)"/>
    </g>

    <g transform="translate(540, 40)">
      <line x1="0" y1="40" x2="0" y2="160" stroke="#140c06" stroke-width="3"/>
      <path d="M -35 200 L 0 160 L 35 200 Z" fill="#c49b45" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="0" cy="200" rx="35" ry="10" fill="#e5b854" stroke="${INK}" stroke-width="2"/>
      <polygon points="-160,540 0,200 160,540" fill="url(#c6_pendantLight)"/>
    </g>

    <!-- ── ARTISAN BREAD SHELVES (Left Side x: 25, y: 440) ── -->
    <g transform="translate(25, 440)">
      <rect x="0" y="0" width="220" height="14" rx="2" fill="#583524" stroke="${INK}" stroke-width="2.5"/>
      <rect x="0" y="110" width="220" height="14" rx="2" fill="#583524" stroke="${INK}" stroke-width="2.5"/>
      <rect x="0" y="220" width="220" height="14" rx="2" fill="#583524" stroke="${INK}" stroke-width="2.5"/>
      <!-- Sourdough Boules on Shelf 1 -->
      <ellipse cx="40" cy="-10" rx="28" ry="18" fill="#d35400" stroke="${INK}" stroke-width="2"/>
      <path d="M 26 -14 Q 40 -20 54 -14" stroke="#f6cd61" stroke-width="2.4" fill="none"/>
      <ellipse cx="105" cy="-12" rx="30" ry="19" fill="#e67e22" stroke="${INK}" stroke-width="2"/>
      <path d="M 90 -16 Q 105 -22 120 -16" stroke="#f6cd61" stroke-width="2.4" fill="none"/>
      <ellipse cx="170" cy="-10" rx="26" ry="17" fill="#cd6133" stroke="${INK}" stroke-width="2"/>
      <!-- Braided Challah & Loaves on Shelf 2 -->
      <ellipse cx="50" cy="100" rx="34" ry="18" fill="#e67e22" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="130" cy="100" rx="36" ry="20" fill="#d35400" stroke="${INK}" stroke-width="2"/>
      <!-- Baguettes in wicker basket on Shelf 3 -->
      <rect x="25" y="180" width="65" height="42" rx="4" fill="#8c5830" stroke="${INK}" stroke-width="2"/>
      <path d="M 38 180 L 52 90 Q 60 86 64 94 L 48 180 Z" fill="#f1c40f" stroke="${INK}" stroke-width="1.8"/>
      <path d="M 52 180 L 70 80 Q 78 78 82 86 L 66 180 Z" fill="#e67e22" stroke="${INK}" stroke-width="1.8"/>
      <path d="M 68 180 L 88 95 Q 94 92 98 100 L 80 180 Z" fill="#f39c12" stroke="${INK}" stroke-width="1.8"/>
    </g>

    <!-- ── FLOUR SACKS ON FLOOR (x: 40, y: 770) ── -->
    <g transform="translate(40, 770)">
      <!-- Sack 1 -->
      <path d="M 10 150 C 0 80 20 40 68 35 C 116 40 136 80 130 150 Z" fill="#d8cca8" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="68" cy="35" rx="16" ry="6" fill="#bead88" stroke="${INK}" stroke-width="2"/>
      <rect x="36" y="75" width="64" height="40" rx="3" fill="#c6b48d" stroke="#8c6d48" stroke-width="1.4"/>
      <text x="68" y="94" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="14" fill="#3a2215" text-anchor="middle">МУКА</text>
      <text x="68" y="108" font-family="'Segoe UI', Arial, sans-serif" font-weight="bold" font-size="9" fill="#5d4037" text-anchor="middle">100% PURE</text>

      <!-- Sack 2 -->
      <path d="M 110 150 C 100 85 120 45 168 40 C 216 45 236 85 226 150 Z" fill="#e5d9ba" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="168" cy="40" rx="16" ry="6" fill="#c8b792" stroke="${INK}" stroke-width="2"/>
      <rect x="136" y="80" width="64" height="40" rx="3" fill="#cfbf98" stroke="#8c6d48" stroke-width="1.4"/>
      <text x="168" y="99" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="14" fill="#3a2215" text-anchor="middle">МУКА</text>
      <text x="168" y="113" font-family="'Segoe UI', Arial, sans-serif" font-weight="bold" font-size="9" fill="#5d4037" text-anchor="middle">FLOUR</text>

      <!-- Spilled White Flour Dust -->
      <ellipse cx="120" cy="152" rx="90" ry="14" fill="#ffffff" opacity="0.6"/>
    </g>

    <!-- ── INNER DOORFRAME ON REAR WALL (x: 430, y: 260) ── -->
    <g transform="translate(430, 260)">
      <path d="M 0 70 Q 120 0 240 70 L 240 660 L 0 660 Z" fill="#24130b" stroke="${INK}" stroke-width="4"/>
      <rect x="14" y="74" width="212" height="580" fill="#381e13" stroke="${INK}" stroke-width="2.8"/>
      <!-- Iron Hinge Plates -->
      <rect x="0" y="150" width="200" height="22" rx="3" fill="#1b1c20" stroke="${INK}" stroke-width="2"/>
      <circle cx="25" cy="161" r="4" fill="#718093"/><circle cx="85" cy="161" r="4" fill="#718093"/><circle cx="150" cy="161" r="4" fill="#718093"/>
      <rect x="0" y="500" width="200" height="22" rx="3" fill="#1b1c20" stroke="${INK}" stroke-width="2"/>
      <circle cx="25" cy="511" r="4" fill="#718093"/><circle cx="85" cy="511" r="4" fill="#718093"/><circle cx="150" cy="511" r="4" fill="#718093"/>
    </g>

    <!-- ── HARDWOOD FLOORING (y: 920 to 1280) ── -->
    <rect y="920" width="720" height="360" fill="url(#c6_floorPlanks)" stroke="${INK}" stroke-width="3"/>
    <g stroke="#140a05" stroke-width="3" opacity="0.85">
      <line x1="0" y1="990" x2="720" y2="990"/><line x1="0" y1="1070" x2="720" y2="1070"/>
      <line x1="0" y1="1150" x2="720" y2="1150"/><line x1="0" y1="1230" x2="720" y2="1230"/>
      <line x1="160" y1="920" x2="160" y2="990"/><line x1="480" y1="920" x2="480" y2="990"/>
      <line x1="320" y1="990" x2="320" y2="1070"/><line x1="620" y1="990" x2="620" y2="1070"/>
      <line x1="190" y1="1070" x2="190" y2="1150"/><line x1="510" y1="1070" x2="510" y2="1150"/>
    </g>
    `;
}
sprite('c6_int_bg', CW, CH, 1, buildInteriorBg());

// ══════════════════════════════════════════════════════════════════════════════
// 3. ENTRANCE OAK DOOR (260 x 540)
// ══════════════════════════════════════════════════════════════════════════════
function buildDoor(state = 'closed') {
    if (state === 'open') {
        return `
        <!-- Door Leaf Swung Open into Warm Bakery Interior -->
        <defs>
          <radialGradient id="c6_doorGlow" cx="0.5" cy="0.5" r="0.6">
            <stop offset="0%" stop-color="#fff8d9" stop-opacity="0.95"/>
            <stop offset="50%" stop-color="#f39c12" stop-opacity="0.75"/>
            <stop offset="100%" stop-color="#d35400" stop-opacity="0.25"/>
          </radialGradient>
        </defs>
        <rect width="260" height="540" fill="url(#c6_doorGlow)"/>
        <!-- 3D Perspective Door Leaf -->
        <polygon points="12,30 58,65 58,510 12,530" fill="#3b2014" stroke="${INK}" stroke-width="3"/>
        <line x1="12" y1="130" x2="58" y2="155" stroke="#16181e" stroke-width="5"/>
        <line x1="12" y1="410" x2="58" y2="435" stroke="#16181e" stroke-width="5"/>
        `;
    }

    return `
    <!-- Solid Antique Oak Door (Closed) -->
    <defs>
      <linearGradient id="c6_doorOak" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#552f1d"/>
        <stop offset="45%" stop-color="#462516"/>
        <stop offset="100%" stop-color="#321a0f"/>
      </linearGradient>
    </defs>
    <!-- Door Leaf Frame -->
    <rect width="260" height="540" rx="4" fill="url(#c6_doorOak)" stroke="${INK}" stroke-width="4"/>
    <!-- Vertical Oak Planks Seams -->
    <g stroke="#22120a" stroke-width="3.5">
      <line x1="65" y1="0" x2="65" y2="540"/><line x1="130" y1="0" x2="130" y2="540"/><line x1="195" y1="0" x2="195" y2="540"/>
    </g>

    <!-- Upper Window Panes (Rain streaked) -->
    <g transform="translate(30, 40)">
      <rect width="200" height="150" rx="4" fill="#1b2838" stroke="${INK}" stroke-width="3"/>
      <rect x="6" y="6" width="188" height="138" fill="#203a43" opacity="0.65"/>
      <line x1="100" y1="6" x2="100" y2="144" stroke="${INK}" stroke-width="3"/>
      <line x1="6" y1="75" x2="194" y2="75" stroke="${INK}" stroke-width="3"/>
      <line x1="45" y1="15" x2="35" y2="60" stroke="#74b9ff" stroke-width="1.4" opacity="0.6"/>
      <line x1="140" y1="20" x2="130" y2="70" stroke="#74b9ff" stroke-width="1.4" opacity="0.6"/>
    </g>

    <!-- Heavy Forged Iron Strap Hinges with Bold Hexagonal Rivets -->
    <g fill="#181a20" stroke="${INK}" stroke-width="2.6">
      <rect x="0" y="220" width="210" height="26" rx="4"/>
      <circle cx="28" cy="233" r="5" fill="#57606f"/><circle cx="95" cy="233" r="5" fill="#57606f"/><circle cx="160" cy="233" r="5" fill="#57606f"/>
      <rect x="0" y="470" width="210" height="26" rx="4"/>
      <circle cx="28" cy="483" r="5" fill="#57606f"/><circle cx="95" cy="483" r="5" fill="#57606f"/><circle cx="160" cy="483" r="5" fill="#57606f"/>
    </g>

    <!-- Cast Brass Doorknob & Keyhole Escutcheon -->
    <circle cx="215" cy="310" r="15" fill="#e5b854" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="215" cy="310" r="6" fill="#b88930"/>
    <rect x="207" y="340" width="16" height="28" rx="3" fill="#1b1c20" stroke="${INK}" stroke-width="2"/>
    <circle cx="215" cy="350" r="3.5" fill="#000000"/>
    <polygon points="213,350 217,350 219,362 211,362" fill="#000000"/>
    `;
}
sprite('c6_door_closed', 260, 540, 1, buildDoor('closed'));
sprite('c6_door_open', 260, 540, 1, buildDoor('open'));

// ══════════════════════════════════════════════════════════════════════════════
// 4. FORGED-IRON DEADBOLT (200 x 60)
// ══════════════════════════════════════════════════════════════════════════════
function buildBolt(locked = false) {
    const barX = locked ? 10 : 75;
    return `
    <defs>
      <linearGradient id="c6_boltMetal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#57606f"/>
        <stop offset="45%" stop-color="#2f3542"/>
        <stop offset="100%" stop-color="#1e2227"/>
      </linearGradient>
    </defs>
    <!-- Left Iron Bracket -->
    <rect x="2" y="6" width="36" height="48" rx="4" fill="#2c3038" stroke="${INK}" stroke-width="2.6"/>
    <rect x="8" y="16" width="24" height="28" fill="#14171a"/>
    <circle cx="20" cy="11" r="3" fill="#718093"/><circle cx="20" cy="49" r="3" fill="#718093"/>

    <!-- Right Iron Bracket -->
    <rect x="160" y="6" width="36" height="48" rx="4" fill="#2c3038" stroke="${INK}" stroke-width="2.6"/>
    <rect x="166" y="16" width="24" height="28" fill="#14171a"/>
    <circle cx="178" cy="11" r="3" fill="#718093"/><circle cx="178" cy="49" r="3" fill="#718093"/>

    <!-- Heavy Sliding Steel Bar -->
    <rect x="${barX}" y="18" width="115" height="24" rx="3" fill="url(#c6_boltMetal)" stroke="${INK}" stroke-width="2.8"/>
    <!-- Handle Knob on Bar -->
    <rect x="${barX + 50}" y="6" width="16" height="48" rx="4" fill="#57606f" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="${barX + 58}" cy="30" r="7" fill="#a4b0be" stroke="${INK}" stroke-width="1.8"/>
    `;
}
sprite('c6_bolt_unlocked', 200, 60, 1, buildBolt(false));
sprite('c6_bolt_locked', 200, 60, 1, buildBolt(true));

// ══════════════════════════════════════════════════════════════════════════════
// 5. BOB'S CANONICAL HEAD & EXPRESSIONS (Benchmark Quality from Cutscene 5)
// ══════════════════════════════════════════════════════════════════════════════
function buildCanonicalBobHead(expression = 'urgent') {
    let eyesSvg = '';
    let browsSvg = '';
    let mouthSvg = '';
    let sweatSvg = '';

    if (expression === 'combat') {
        // Fierce combat grimace: narrowed eyes, clenched teeth
        eyesSvg = `
          <ellipse cx="-18" cy="4" rx="10" ry="7.5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="-16" cy="4" r="3.8" fill="#3d2616"/><circle cx="-16" cy="4" r="1.8" fill="#110b06"/>
          <circle cx="-13" cy="2" r="1.5" fill="#fff"/>
          <path d="M -26 1 Q -18 -3 -10 1" stroke="${INK}" stroke-width="2.2" fill="none"/>
          <path d="M -24 11 Q -17 14 -10 11" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>

          <ellipse cx="18" cy="4" rx="10" ry="7.5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="20" cy="4" r="3.8" fill="#3d2616"/><circle cx="20" cy="4" r="1.8" fill="#110b06"/>
          <circle cx="23" cy="2" r="1.5" fill="#fff"/>
          <path d="M 10 1 Q 18 -3 26 1" stroke="${INK}" stroke-width="2.2" fill="none"/>
          <path d="M 10 11 Q 17 14 24 11" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
        `;
        browsSvg = `
          <path d="M -30 -6 L -6 -1" stroke="${HAIR_D}" stroke-width="5" stroke-linecap="round"/>
          <path d="M 6 -1 L 30 -6" stroke="${HAIR_D}" stroke-width="5" stroke-linecap="round"/>
        `;
        mouthSvg = `
          <!-- Clenched teeth grimace -->
          <path d="M -16 22 L 16 22 Q 18 34 0 35 Q -18 34 -16 22 Z" fill="#24070a" stroke="${INK}" stroke-width="2.4"/>
          <rect x="-12" y="22" width="24" height="6" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
          <line x1="-6" y1="22" x2="-6" y2="28" stroke="${INK}" stroke-width="1.2"/>
          <line x1="0" y1="22" x2="0" y2="28" stroke="${INK}" stroke-width="1.2"/>
          <line x1="6" y1="22" x2="6" y2="28" stroke="${INK}" stroke-width="1.2"/>
        `;
    } else if (expression === 'relief') {
        // Blissful, exhausted peace
        eyesSvg = `
          <path d="M -26 6 Q -18 14 -10 6" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <path d="M 10 6 Q 18 14 26 6" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <path d="M -30 -2 Q -36 5 -30 9 Q -24 5 -30 -2" fill="#74b9ff" stroke="${INK}" stroke-width="1.2"/>
        `;
        browsSvg = `
          <path d="M -28 -8 Q -18 -13 -8 -8" stroke="${HAIR_D}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
          <path d="M 8 -8 Q 18 -13 28 -8" stroke="${HAIR_D}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        `;
        mouthSvg = `
          <!-- Peaceful exhale, thankful subtle smile -->
          <path d="M -14 22 Q 0 28 14 22" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M -10 23 Q 0 32 10 23" fill="#24070a" stroke="${INK}" stroke-width="1.5"/>
          <path d="M -6 23 Q 0 26 6 23" stroke="#ffffff" stroke-width="1.6" fill="none"/>
        `;
    } else if (expression === 'bolting') {
        // Straining, gritted eyes & teeth
        eyesSvg = `
          <ellipse cx="-18" cy="4" rx="9.5" ry="7" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="-16" cy="4" r="3.5" fill="#3d2616"/><circle cx="-16" cy="4" r="1.6" fill="#110b06"/>
          <path d="M -26 0 Q -18 -4 -10 0" stroke="${INK}" stroke-width="2.2" fill="none"/>
          <path d="M -24 10 Q -17 13 -10 10" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>

          <ellipse cx="18" cy="4" rx="9.5" ry="7" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="20" cy="4" r="3.5" fill="#3d2616"/><circle cx="20" cy="4" r="1.6" fill="#110b06"/>
          <path d="M 10 0 Q 18 -4 26 0" stroke="${INK}" stroke-width="2.2" fill="none"/>
          <path d="M 10 10 Q 17 13 24 10" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
        `;
        browsSvg = `
          <path d="M -30 -8 L -6 -2" stroke="${HAIR_D}" stroke-width="5" stroke-linecap="round"/>
          <path d="M 6 -2 L 30 -8" stroke="${HAIR_D}" stroke-width="5" stroke-linecap="round"/>
        `;
        mouthSvg = `
          <path d="M -18 20 L 18 20 Q 20 32 0 33 Q -20 32 -18 20 Z" fill="#24070a" stroke="${INK}" stroke-width="2.5"/>
          <rect x="-14" y="21" width="28" height="6" fill="#ffffff"/>
          <line x1="-7" y1="21" x2="-7" y2="27" stroke="${INK}" stroke-width="1.2"/>
          <line x1="0" y1="21" x2="0" y2="27" stroke="${INK}" stroke-width="1.2"/>
          <line x1="7" y1="21" x2="7" y2="27" stroke="${INK}" stroke-width="1.2"/>
        `;
        sweatSvg = `
          <path d="M 38 -4 Q 46 2 42 6 Q 38 6 36 2 Z" fill="#74b9ff" stroke="${INK}" stroke-width="1"/>
          <circle cx="32" cy="-8" r="2.2" fill="#74b9ff"/>
        `;
    } else {
        // Urgent / Sprinting: Narrowed, focused comic eyes & panting exertion mouth
        eyesSvg = `
          <ellipse cx="-18" cy="4" rx="10" ry="8.5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="-16" cy="4" r="4.2" fill="#3d2616"/><circle cx="-16" cy="4" r="1.8" fill="#110b06"/>
          <circle cx="-13" cy="2" r="1.6" fill="#fff"/>
          <path d="M -26 1 Q -18 -3 -10 1" stroke="${INK}" stroke-width="2.2" fill="none"/>
          <path d="M -24 12 Q -17 15 -10 12" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>

          <ellipse cx="18" cy="4" rx="10" ry="8.5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="20" cy="4" r="4.2" fill="#3d2616"/><circle cx="20" cy="4" r="1.8" fill="#110b06"/>
          <circle cx="23" cy="2" r="1.6" fill="#fff"/>
          <path d="M 10 1 Q 18 -3 26 1" stroke="${INK}" stroke-width="2.2" fill="none"/>
          <path d="M 10 12 Q 17 15 24 12" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
        `;
        browsSvg = `
          <path d="M -30 -10 Q -18 -17 -6 -10" stroke="${HAIR_D}" stroke-width="4.8" fill="none" stroke-linecap="round"/>
          <path d="M 6 -10 Q 18 -17 30 -10" stroke="${HAIR_D}" stroke-width="4.8" fill="none" stroke-linecap="round"/>
        `;
        mouthSvg = `
          <!-- Panting athletic breath / gritted determination -->
          <path d="M -16 20 Q 0 16 16 20 Q 18 34 0 35 Q -18 34 -16 20 Z" fill="#24070a" stroke="${INK}" stroke-width="2.4"/>
          <path d="M -12 21 L 12 21 L 10 26 L -10 26 Z" fill="#ffffff"/>
          <line x1="-5" y1="21" x2="-5" y2="26" stroke="#c0b8ac" stroke-width="1.2"/>
          <line x1="0" y1="21" x2="0" y2="26" stroke="#c0b8ac" stroke-width="1.2"/>
          <line x1="5" y1="21" x2="5" y2="26" stroke="#c0b8ac" stroke-width="1.2"/>
          <ellipse cx="0" cy="31" rx="9" ry="4" fill="#e84118"/>
        `;
        sweatSvg = `
          <path d="M 40 -2 Q 48 4 44 8 Q 40 8 38 4 Z" fill="#74b9ff" stroke="${INK}" stroke-width="1"/>
        `;
    }

    return `
    <defs>
      <radialGradient id="c6_faceGrad" cx="0.45" cy="0.45" r="0.6">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="60%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </radialGradient>
    </defs>

    <!-- Chubby Cheek Bulges (Double-Cheek / Full Face Contour) -->
    <path d="M -48 6 C -56 22 -36 48 0 49 C 36 48 56 22 48 6 C 54 -18 36 -46 0 -47 C -36 -46 -54 -18 -48 6 Z" fill="url(#c6_faceGrad)" stroke="${INK}" stroke-width="2.6"/>
    <!-- Double Chin Curve -->
    <path d="M -18 42 Q 0 50 18 42" stroke="${SKIN_D}" stroke-width="2.2" fill="none"/>
    <!-- Subtle Comic Blush on Cheeks -->
    <ellipse cx="-26" cy="18" rx="14" ry="8" fill="#f07c6c" opacity="0.32"/>
    <ellipse cx="26" cy="18" rx="14" ry="8" fill="#f07c6c" opacity="0.32"/>

    <!-- Stubble on Jawline -->
    <g fill="#4d321d" opacity="0.45">
      <circle cx="-18" cy="34" r="1.2"/><circle cx="-12" cy="38" r="1.2"/><circle cx="-6" cy="41" r="1.3"/>
      <circle cx="0" cy="43" r="1.3"/><circle cx="6" cy="41" r="1.3"/><circle cx="12" cy="38" r="1.2"/><circle cx="18" cy="34" r="1.2"/>
    </g>

    <!-- Ears -->
    <ellipse cx="-48" cy="4" rx="7" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
    <path d="M -48 1 Q -44 4 -48 8" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
    <ellipse cx="48" cy="4" rx="7" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
    <path d="M 48 1 Q 44 4 48 8" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>

    <!-- Hair -->
    <path d="M -50 -12 Q -54 -46 0 -48 Q 54 -46 50 -12 Q 42 -26 30 -26 Q 16 -38 0 -36 Q -18 -38 -30 -26 Q -44 -26 -50 -12 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
    <path d="M -34 -30 Q -18 -39 0 -39 Q 18 -39 34 -30" stroke="${HAIR_L}" stroke-width="3" fill="none" opacity="0.75" stroke-linecap="round"/>

    <!-- Blue Headband with Highlight -->
    <path d="M -48 -18 Q 0 -26 48 -18 L 46 -6 Q 0 -15 -46 -6 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2.2"/>
    <line x1="-44" y1="-12" x2="44" y2="-12" stroke="${BOB_BAND_L}" stroke-width="1.6" opacity="0.7"/>

    ${browsSvg}
    ${eyesSvg}

    <!-- Chubby Nose with Shading -->
    <path d="M -1 4 Q -3 13 0 15 Q 3 16 5 14" fill="none" stroke="${SKIN_D}" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="0" cy="12" rx="6" ry="3.5" fill="${SKIN_D}" opacity="0.28"/>

    ${mouthSvg}
    ${sweatSvg}
    `;
}

// ══════════════════════════════════════════════════════════════════════════════
// 6. BOB'S FULL BODY HD SPRITES (Proportional Anatomy & Dynamic Poses)
// ══════════════════════════════════════════════════════════════════════════════

// 6a. Bob Running Stride (340 x 480)
function buildBobRun() {
    return `
    <defs>
      <linearGradient id="c6_skinGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="50%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </linearGradient>
      <linearGradient id="c6_shirtGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="50%" stop-color="${BOB_SHIRT}"/>
        <stop offset="100%" stop-color="${BOB_SHIRT_D}"/>
      </linearGradient>
      <radialGradient id="c6_contactShadow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#0b1020" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#0b1020" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- Ground Contact Shadow on Wet Pavement -->
    <ellipse cx="170" cy="460" rx="105" ry="16" fill="url(#c6_contactShadow)"/>

    <!-- ── 1. ATHLETIC LEGS IN FULL RUNNING STRIDE ── -->
    <!-- Back Leg (Left: Pushed back, toe planted on ground) -->
    <g id="run_back_leg">
      <path d="M 120 315 C 88 355 72 395 86 430 L 122 425 C 118 390 128 355 150 315 Z" fill="url(#c6_skinGrad)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="98" cy="385" rx="10" ry="7" fill="${SKIN_L}" opacity="0.6"/>
      <path d="M 90 385 Q 98 392 106 385" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
      <!-- Athletic Sock -->
      <rect x="76" y="420" width="36" height="16" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <line x1="76" y1="426" x2="112" y2="426" stroke="${BOB_BAND}" stroke-width="2.5"/>
      <!-- Running Sneaker (Toe planted, heel up) -->
      <path d="M 68 430 L 118 424 L 114 454 C 98 460 74 456 64 438 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <rect x="62" y="452" width="56" height="7" rx="2" fill="#182438"/>
      <path d="M 76 434 L 94 440 L 108 433" stroke="${BOB_BAND}" stroke-width="2.6" fill="none"/>
      <line x1="88" y1="430" x2="96" y2="442" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- Front Leg (Right: Kicked forward, powerful knee drive) -->
    <g id="run_front_leg">
      <path d="M 170 315 C 215 355 232 400 216 445 L 180 448 C 194 408 180 365 152 315 Z" fill="url(#c6_skinGrad)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="204" cy="385" rx="10" ry="7" fill="${SKIN_L}" opacity="0.6"/>
      <path d="M 196 385 Q 204 391 212 385" stroke="${SKIN_D}" stroke-width="2.0" fill="none"/>
      <!-- Athletic Sock -->
      <rect x="178" y="438" width="36" height="16" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <line x1="178" y1="444" x2="214" y2="444" stroke="${BOB_BAND}" stroke-width="2.5"/>
      <!-- Sneaker (Heel striking ground) -->
      <path d="M 176 442 L 224 438 L 234 466 C 218 474 182 470 170 454 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <rect x="170" y="464" width="64" height="7" rx="2" fill="#182438"/>
      <path d="M 184 448 L 204 454 L 220 446" stroke="${BOB_BAND}" stroke-width="2.6" fill="none"/>
      <line x1="196" y1="444" x2="204" y2="456" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- ── 2. ATHLETIC NAVY SHORTS ── -->
    <path d="M 106 260 Q 168 246 232 260 L 244 325 Q 168 342 96 325 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="2.8"/>
    <path d="M 168 262 L 168 335" stroke="${BOB_SHORTS_D}" stroke-width="2.5"/>
    <path d="M 100 265 L 98 322" stroke="#ffffff" stroke-width="2.8" fill="none"/>
    <path d="M 236 265 L 240 322" stroke="#ffffff" stroke-width="2.8" fill="none"/>

    <!-- ── 3. MUSCULAR SOLID NECK (Zero Gaps to Torso) ── -->
    <path d="M 148 70 L 144 140 L 216 140 L 212 70 Z" fill="${SKIN_D}"/>
    <line x1="148" y1="80" x2="144" y2="132" stroke="${INK}" stroke-width="2.2"/>
    <line x1="212" y1="80" x2="216" y2="132" stroke="${INK}" stroke-width="2.2"/>

    <!-- ── 4. ATHLETIC TORSO LEANING FORWARD IN SPRINT ── -->
    <path d="M 106 268 L 118 160 L 122 185 L 84 185 Q 86 145 104 115 Q 128 102 150 98 Q 174 110 198 98 Q 218 102 236 115 Q 246 145 242 185 L 206 185 L 210 160 L 222 268 Z" fill="url(#c6_shirtGrad)" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- Collar Trim -->
    <path d="M 142 135 Q 175 152 208 135 Q 175 144 142 135 Z" fill="#e2ded4" stroke="${INK}" stroke-width="2"/>
    <!-- Blue Jersey Band & Number 7 -->
    <path d="M 92 145 Q 165 132 236 145 L 234 168 Q 165 155 94 168 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8"/>
    <text x="165" y="212" text-anchor="middle" font-family="'Segoe UI', Arial Black, Impact, sans-serif" font-weight="900" font-size="28" fill="#14161f" stroke="#ffffff" stroke-width="1.4">7</text>

    <!-- Heavy Leather Bandolier across Chest with 3D Shotgun Shells -->
    <path d="M 124 108 L 228 270 L 206 284 L 102 122 Z" fill="#54260a" stroke="${INK}" stroke-width="2.8"/>
    ${[
        [125, 138], [145, 170], [165, 202], [185, 234], [205, 266]
    ].map(([x, y]) => `
      <g transform="rotate(32, ${x}, ${y})">
        <rect x="${x - 6}" y="${y - 7}" width="12" height="16" rx="2" fill="#d63031" stroke="${INK}" stroke-width="1.4"/>
        <rect x="${x - 6}" y="${y + 5}" width="12" height="5" rx="1" fill="#f1c40f" stroke="${INK}" stroke-width="1.2"/>
        <line x1="${x - 7}" y1="${y + 10}" x2="${x + 7}" y2="${y + 10}" stroke="${INK}" stroke-width="1.2"/>
      </g>
    `).join('')}

    <!-- ── 5. DOUBLE-BARREL SHOTGUN & CONTROLLING ARMS ── -->
    <!-- Tactical Diagonal Weapon Carry -->
    <g id="run_shotgun" transform="translate(90, 165) rotate(-16)">
      <!-- Walnut Stock & Grip -->
      <path d="M 0 4 Q 45 -6 82 2 L 78 24 Q 40 28 0 18 Z" fill="#6d3e1a" stroke="${INK}" stroke-width="2.4"/>
      <!-- Steel Receiver & Break Action Lever -->
      <rect x="82" y="3" width="36" height="19" rx="2" fill="#2f3542" stroke="${INK}" stroke-width="2"/>
      <circle cx="92" cy="12" r="2.5" fill="#140c06"/>
      <!-- Wooden Forend Ribbed Grip -->
      <rect x="118" y="10" width="46" height="14" rx="2" fill="#8c5830" stroke="${INK}" stroke-width="1.8"/>
      <line x1="126" y1="10" x2="126" y2="24" stroke="#4a2a16" stroke-width="1.5"/>
      <line x1="134" y1="10" x2="134" y2="24" stroke="#4a2a16" stroke-width="1.5"/>
      <line x1="142" y1="10" x2="142" y2="24" stroke="#4a2a16" stroke-width="1.5"/>
      <line x1="150" y1="10" x2="150" y2="24" stroke="#4a2a16" stroke-width="1.5"/>
      <!-- Twin Blued-Steel Barrels -->
      <rect x="118" y="4" width="122" height="7" fill="#57606f" stroke="${INK}" stroke-width="2"/>
      <rect x="118" y="11" width="122" height="7" fill="#3d4451" stroke="${INK}" stroke-width="2"/>
      <line x1="118" y1="11" x2="240" y2="11" stroke="#1b2128" stroke-width="1.6"/>
      <circle cx="238" cy="4" r="2" fill="#f1c40f"/>
    </g>

    <!-- Right Arm (Trigger Arm: Tucked against stock, gripping wrist) -->
    <path d="M 235 125 C 265 155 268 190 248 215 L 222 205 C 238 185 240 160 215 140 Z" fill="url(#c6_skinGrad)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(228, 206)">
      <circle cx="0" cy="0" r="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -5 -4 Q 0 -5 5 -2 M -5 0 Q 0 -1 5 3 M -4 4 Q 0 3 5 7" stroke="${SKIN_D}" stroke-width="1.6" fill="none"/>
    </g>

    <!-- Left Arm (Support Arm: Muscular bicep & hand cradling forend) -->
    <path d="M 104 135 C 80 165 74 205 98 226 C 114 226 132 216 144 210 L 134 190 C 116 190 108 182 112 165 Z" fill="url(#c6_skinGrad)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(142, 210)">
      <ellipse cx="0" cy="0" rx="13" ry="10" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -7 -4 Q -1 -6 4 -4 M -7 0 Q -1 -2 5 0 M -6 4 Q -1 2 4 4" stroke="${SKIN_D}" stroke-width="1.6" fill="none"/>
    </g>

    <!-- ── 6. HEAD & STREAMING RIBBONS ── -->
    <g transform="translate(170, 62)">
      ${buildCanonicalBobHead('urgent')}
      <!-- Streaming Headband Ribbons in Sprint Slipstream -->
      <path d="M -48 -14 Q -92 -24 -115 -8 Q -88 -4 -48 -8 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2"/>
      <line x1="-48" y1="-11" x2="-105" y2="-11" stroke="${BOB_BAND_L}" stroke-width="1.4" opacity="0.7"/>
    </g>
    `;
}
sprite('c6_bob_run', 340, 480, 1, buildBobRun());

// 6b. Bob Firing Shotgun at Point-Blank Range (420 x 480)
function buildBobShotgunFire() {
    return `
    <defs>
      <linearGradient id="c6_skinGradB" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="50%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </linearGradient>
      <linearGradient id="c6_shirtGradB" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="50%" stop-color="${BOB_SHIRT}"/>
        <stop offset="100%" stop-color="${BOB_SHIRT_D}"/>
      </linearGradient>
      <radialGradient id="c6_contactShadowB" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#0b1020" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#0b1020" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- Ground Contact Shadow -->
    <ellipse cx="230" cy="460" rx="130" ry="18" fill="url(#c6_contactShadowB)"/>

    <!-- ── 1. SOLID COMBAT POWER STANCE LEGS ── -->
    <!-- Left Leg (Braced forward, knee absorbing shock) -->
    <g id="combat_l_leg">
      <path d="M 160 315 C 135 360 130 405 140 450 L 176 450 C 180 405 186 360 196 315 Z" fill="url(#c6_skinGradB)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="152" cy="390" rx="10" ry="7" fill="${SKIN_L}" opacity="0.6"/>
      <path d="M 144 390 Q 152 396 160 390" stroke="${SKIN_D}" stroke-width="2.0" fill="none"/>
      <!-- Sock -->
      <rect x="134" y="440" width="36" height="16" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <line x1="134" y1="446" x2="170" y2="446" stroke="${BOB_BAND}" stroke-width="2.5"/>
      <!-- Sneaker -->
      <path d="M 126 448 L 176 446 L 180 472 C 166 478 132 476 120 458 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <rect x="118" y="470" width="64" height="6" rx="2" fill="#182438"/>
      <path d="M 134 454 L 154 460 L 170 452" stroke="${BOB_BAND}" stroke-width="2.5" fill="none"/>
    </g>

    <!-- Right Leg (Back, absorbing kinetic shotgun kick) -->
    <g id="combat_r_leg">
      <path d="M 255 315 C 280 360 295 405 300 450 L 264 450 C 258 405 248 360 225 315 Z" fill="url(#c6_skinGradB)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="272" cy="390" rx="10" ry="7" fill="${SKIN_L}" opacity="0.6"/>
      <path d="M 264 390 Q 272 396 280 390" stroke="${SKIN_D}" stroke-width="2.0" fill="none"/>
      <!-- Sock -->
      <rect x="260" y="440" width="36" height="16" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <line x1="260" y1="446" x2="296" y2="446" stroke="${BOB_BAND}" stroke-width="2.5"/>
      <!-- Sneaker -->
      <path d="M 252 448 L 302 446 L 306 472 C 292 478 258 476 246 458 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <rect x="244" y="470" width="64" height="6" rx="2" fill="#182438"/>
      <path d="M 260 454 L 280 460 L 296 452" stroke="${BOB_BAND}" stroke-width="2.5" fill="none"/>
    </g>

    <!-- ── 2. SHORTS ── -->
    <path d="M 144 260 Q 215 246 285 260 L 298 325 Q 215 342 135 325 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="2.8"/>
    <path d="M 215 262 L 215 336" stroke="${BOB_SHORTS_D}" stroke-width="2.6"/>
    <path d="M 138 265 L 136 322" stroke="#ffffff" stroke-width="2.8" fill="none"/>
    <path d="M 290 265 L 294 322" stroke="#ffffff" stroke-width="2.8" fill="none"/>

    <!-- ── 3. MUSCULAR SOLID NECK ── -->
    <path d="M 198 70 L 194 140 L 266 140 L 262 70 Z" fill="${SKIN_D}"/>
    <line x1="198" y1="80" x2="194" y2="132" stroke="${INK}" stroke-width="2.2"/>
    <line x1="262" y1="80" x2="266" y2="132" stroke="${INK}" stroke-width="2.2"/>

    <!-- ── 4. MUSCULAR ATHLETIC TORSO LEANING INTO BLAST ── -->
    <path d="M 148 268 L 158 160 L 164 185 L 126 185 Q 128 145 146 115 Q 170 102 192 98 Q 215 110 240 98 Q 260 102 278 115 Q 288 145 284 185 L 248 185 L 252 160 L 264 268 Z" fill="url(#c6_shirtGradB)" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M 192 135 Q 225 152 258 135 Q 225 144 192 135 Z" fill="#e2ded4" stroke="${INK}" stroke-width="2"/>
    <path d="M 134 145 Q 205 132 276 145 L 274 168 Q 205 155 136 168 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8"/>
    <text x="205" y="212" text-anchor="middle" font-family="'Segoe UI', Arial Black, Impact, sans-serif" font-weight="900" font-size="28" fill="#14161f" stroke="#ffffff" stroke-width="1.4">7</text>

    <!-- Bandolier with Shells -->
    <path d="M 165 108 L 268 270 L 246 284 L 144 122 Z" fill="#54260a" stroke="${INK}" stroke-width="2.8"/>
    ${[
        [166, 138], [186, 170], [206, 202], [226, 234], [246, 266]
    ].map(([x, y]) => `
      <g transform="rotate(32, ${x}, ${y})">
        <rect x="${x - 6}" y="${y - 7}" width="12" height="16" rx="2" fill="#d63031" stroke="${INK}" stroke-width="1.4"/>
        <rect x="${x - 6}" y="${y + 5}" width="12" height="5" rx="1" fill="#f1c40f" stroke="${INK}" stroke-width="1.2"/>
      </g>
    `).join('')}

    <!-- ── 5. DOUBLE-BARREL SHOTGUN POINTING LEFT & CONTROLLING ARMS ── -->
    <g id="combat_shotgun" transform="translate(195, 172) rotate(176)">
      <!-- Stock Tucked against Bob's Pec/Shoulder -->
      <path d="M 0 4 Q 50 -6 95 2 L 90 26 Q 45 30 0 18 Z" fill="#6d3e1a" stroke="${INK}" stroke-width="2.6"/>
      <!-- Steel Receiver & Hammer -->
      <rect x="95" y="3" width="40" height="21" rx="2" fill="#2f3542" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="106" cy="13" r="2.8" fill="#140c06"/>
      <!-- Ribbed Wooden Forend -->
      <rect x="135" y="11" width="55" height="15" rx="2" fill="#8c5830" stroke="${INK}" stroke-width="1.8"/>
      <line x1="145" y1="11" x2="145" y2="26" stroke="#4a2a16" stroke-width="1.6"/>
      <line x1="155" y1="11" x2="155" y2="26" stroke="#4a2a16" stroke-width="1.6"/>
      <line x1="165" y1="11" x2="165" y2="26" stroke="#4a2a16" stroke-width="1.6"/>
      <line x1="175" y1="11" x2="175" y2="26" stroke="#4a2a16" stroke-width="1.6"/>
      <!-- Twin Heavy Barrels -->
      <rect x="135" y="4" width="150" height="8" fill="#57606f" stroke="${INK}" stroke-width="2"/>
      <rect x="135" y="12" width="150" height="8" fill="#3d4451" stroke="${INK}" stroke-width="2"/>
      <line x1="135" y1="12" x2="285" y2="12" stroke="#1b2128" stroke-width="1.6"/>
      <circle cx="282" cy="4" r="2.2" fill="#f1c40f"/>

      <!-- Muzzle Flash & Expanding Shockwave -->
      <g transform="translate(290, 12)">
        <polygon points="0,-18 55,-44 32,-12 105,0 32,12 55,44 0,18" fill="#f1c40f" stroke="#e67e22" stroke-width="2.2"/>
        <circle cx="18" cy="0" r="16" fill="#ffffff"/>
      </g>
    </g>

    <!-- Tumbling Spent Shotgun Shell in Mid-Air -->
    <g transform="translate(210, 132) rotate(48)">
      <rect x="0" y="0" width="18" height="9" rx="2" fill="#e74c3c" stroke="${INK}" stroke-width="1.4"/>
      <rect x="0" y="0" width="5" height="9" fill="#f1c40f"/>
      <line x1="-8" y1="15" x2="-2" y2="20" stroke="#f39c12" stroke-width="1.8" stroke-linecap="round"/>
    </g>

    <!-- Right Arm (Trigger Arm: Tucked against stock, gripping trigger) -->
    <path d="M 275 140 C 298 170 300 205 275 225 L 252 208 C 266 190 268 170 252 152 Z" fill="url(#c6_skinGradB)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(258, 208)">
      <circle cx="0" cy="0" r="13" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -5 -4 Q 0 -5 5 -2 M -5 0 Q 0 -1 5 3 M -4 4 Q 0 3 5 7" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
    </g>

    <!-- Left Arm (Support Arm: Muscular forearm reaching forward, clamped on forend) -->
    <path d="M 152 145 C 130 180 125 210 148 220 L 164 196 C 148 190 144 175 154 158 Z" fill="url(#c6_skinGradB)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(156, 196)">
      <ellipse cx="0" cy="0" rx="14" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -7 -4 Q -1 -6 4 -4 M -7 0 Q -1 -2 5 0 M -6 4 Q -1 2 4 4" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
    </g>

    <!-- ── 6. HEAD (Combat Fierce) ── -->
    <g transform="translate(225, 62)">
      ${buildCanonicalBobHead('combat')}
      <path d="M -48 -14 Q -90 -22 -110 -6 Q -85 -3 -48 -8 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2"/>
    </g>
    `;
}
sprite('c6_bob_shotgun', 420, 480, 1, buildBobShotgunFire());

// 6c. Bob Bolting the Heavy Oak Door (340 x 480)
function buildBobBolting() {
    return `
    <defs>
      <linearGradient id="c6_skinGradC" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="50%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </linearGradient>
      <linearGradient id="c6_shirtGradC" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="50%" stop-color="${BOB_SHIRT}"/>
        <stop offset="100%" stop-color="${BOB_SHIRT_D}"/>
      </linearGradient>
    </defs>

    <ellipse cx="170" cy="460" rx="100" ry="16" fill="#0b1020" opacity="0.6"/>

    <!-- ── 1. SOLID STANCE LEGS DRIVING FORWARD ── -->
    <g id="bolt_l_leg">
      <path d="M 125 315 C 105 360 100 405 110 450 L 146 450 C 146 405 150 360 162 315 Z" fill="url(#c6_skinGradC)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="120" cy="390" rx="10" ry="7" fill="${SKIN_L}" opacity="0.6"/>
      <path d="M 112 390 Q 120 396 128 390" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
      <!-- Sock & Sneaker -->
      <rect x="106" y="440" width="36" height="16" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <line x1="106" y1="446" x2="142" y2="446" stroke="${BOB_BAND}" stroke-width="2.5"/>
      <path d="M 98 448 L 148 446 L 152 472 C 138 478 105 476 94 458 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <rect x="92" y="470" width="62" height="6" rx="2" fill="#182438"/>
      <path d="M 106 454 L 126 460 L 142 452" stroke="${BOB_BAND}" stroke-width="2.5" fill="none"/>
    </g>

    <g id="bolt_r_leg">
      <path d="M 185 315 C 205 360 220 405 230 450 L 194 450 C 188 405 178 360 164 315 Z" fill="url(#c6_skinGradC)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="205" cy="390" rx="10" ry="7" fill="${SKIN_L}" opacity="0.6"/>
      <path d="M 197 390 Q 205 396 213 390" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
      <!-- Sock & Sneaker -->
      <rect x="188" y="440" width="36" height="16" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <line x1="188" y1="446" x2="224" y2="446" stroke="${BOB_BAND}" stroke-width="2.5"/>
      <path d="M 184 448 L 234 446 L 238 472 C 224 478 192 476 180 458 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <rect x="178" y="470" width="62" height="6" rx="2" fill="#182438"/>
      <path d="M 192 454 L 212 460 L 228 452" stroke="${BOB_BAND}" stroke-width="2.5" fill="none"/>
    </g>

    <!-- Shorts -->
    <path d="M 115 260 Q 175 246 235 260 L 244 325 Q 175 342 105 325 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="2.8"/>
    <path d="M 175 262 L 175 336" stroke="${BOB_SHORTS_D}" stroke-width="2.6"/>

    <!-- Muscular Solid Neck -->
    <path d="M 148 70 L 144 140 L 216 140 L 212 70 Z" fill="${SKIN_D}"/>
    <line x1="148" y1="80" x2="144" y2="132" stroke="${INK}" stroke-width="2.2"/>
    <line x1="212" y1="80" x2="216" y2="132" stroke="${INK}" stroke-width="2.2"/>

    <!-- Torso pressing full weight forward against door -->
    <path d="M 115 268 L 125 160 L 130 185 L 92 185 Q 94 145 112 115 Q 136 102 158 98 Q 182 110 206 98 Q 226 102 244 115 Q 254 145 250 185 L 214 185 L 218 160 L 230 268 Z" fill="url(#c6_shirtGradC)" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M 142 135 Q 175 152 208 135 Q 175 144 142 135 Z" fill="#e2ded4" stroke="${INK}" stroke-width="2"/>
    <path d="M 100 145 Q 172 132 244 145 L 242 168 Q 172 155 102 168 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8"/>
    <text x="172" y="212" text-anchor="middle" font-family="'Segoe UI', Arial Black, Impact, sans-serif" font-weight="900" font-size="28" fill="#14161f" stroke="#ffffff" stroke-width="1.4">7</text>

    <!-- Heavy Forged-Iron Deadbolt Being Driven Shut -->
    <g transform="translate(130, 160)">
      <rect x="0" y="10" width="130" height="28" rx="3" fill="#2d3436" stroke="${INK}" stroke-width="2.5"/>
      <rect x="25" y="14" width="95" height="20" rx="2" fill="#636e72" stroke="${INK}" stroke-width="2"/>
      <circle cx="85" cy="24" r="8" fill="#a4b0be" stroke="${INK}" stroke-width="2"/>
    </g>

    <!-- Muscular Arms: Left Arm Bracing Door Flat, Right Arm Ramming Bolt Handle -->
    <!-- Left Arm Flat on Door Leaf -->
    <path d="M 115 145 C 138 170 150 185 168 180 L 158 158 C 140 162 130 152 122 138 Z" fill="url(#c6_skinGradC)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(162, 175)">
      <ellipse cx="0" cy="0" rx="14" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -6 -4 Q 0 -6 5 -3 M -6 0 Q 0 -2 6 1" stroke="${SKIN_D}" stroke-width="1.6" fill="none"/>
    </g>

    <!-- Right Arm Driving Bolt Handle Knob -->
    <path d="M 235 145 C 248 180 238 210 216 200 L 222 178 C 235 182 242 165 245 145 Z" fill="url(#c6_skinGradC)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(215, 185)">
      <circle cx="0" cy="0" r="14" fill="${SKIN}" stroke="${INK}" stroke-width="2.2"/>
      <path d="M -5 -4 Q 0 -5 5 -2 M -5 0 Q 0 -1 5 3 M -4 4 Q 0 3 5 7" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
    </g>

    <!-- Head with Extreme Physical Strain -->
    <g transform="translate(170, 62)">
      ${buildCanonicalBobHead('bolting')}
    </g>
    `;
}
sprite('c6_bob_bolting', 340, 480, 1, buildBobBolting());

// 6d. Bob Sitting in Safe Relief (340 x 480)
function buildBobRelief() {
    return `
    <defs>
      <linearGradient id="c6_skinGradD" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="50%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </linearGradient>
      <linearGradient id="c6_shirtGradD" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="50%" stop-color="${BOB_SHIRT}"/>
        <stop offset="100%" stop-color="${BOB_SHIRT_D}"/>
      </linearGradient>
      <linearGradient id="c6_hearthRim" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ff9f43" stop-opacity="0.6"/>
        <stop offset="100%" stop-color="#ff9f43" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <!-- Sitting Floor Contact Shadow -->
    <ellipse cx="170" cy="455" rx="115" ry="18" fill="#0b1020" opacity="0.65"/>

    <!-- Legs Splayed Out Naturally on Floorboards -->
    <!-- Left Leg Extending Forward-Left -->
    <path d="M 125 340 C 95 380 70 420 45 445 L 85 450 C 105 425 125 390 150 340 Z" fill="url(#c6_skinGradD)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="85" cy="410" rx="10" ry="7" fill="${SKIN_L}" opacity="0.6"/>
    <!-- Relaxed Sneaker on Side -->
    <path d="M 35 440 L 85 445 L 82 468 C 65 472 38 465 30 450 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
    <rect x="28" y="462" width="55" height="6" rx="2" fill="#182438"/>

    <!-- Right Leg Slightly Bent on Floor -->
    <path d="M 185 340 C 215 375 240 415 265 440 L 230 448 C 210 420 190 380 170 340 Z" fill="url(#c6_skinGradD)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="225" cy="405" rx="10" ry="7" fill="${SKIN_L}" opacity="0.6"/>
    <!-- Sneaker on Floor -->
    <path d="M 230 440 L 275 442 L 272 465 C 255 470 230 464 222 450 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
    <rect x="220" y="460" width="55" height="6" rx="2" fill="#182438"/>

    <!-- Shorts Slumped on Floor -->
    <path d="M 105 310 Q 170 295 235 310 L 250 365 Q 170 380 90 365 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="2.8"/>

    <!-- Muscular Solid Neck -->
    <path d="M 148 115 L 144 185 L 216 185 L 212 115 Z" fill="${SKIN_D}"/>

    <!-- Slumped Torso Resting against Door Behind -->
    <path d="M 115 315 L 125 210 L 130 235 L 92 235 Q 94 195 112 165 Q 136 152 158 148 Q 182 160 206 148 Q 226 152 244 165 Q 254 195 250 235 L 214 235 L 218 210 L 225 315 Z" fill="url(#c6_shirtGradD)" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- Collar Trim -->
    <path d="M 142 185 Q 175 198 208 185" stroke="#e2ded4" stroke-width="2.5" fill="none"/>
    <!-- Warm Hearth Rim Light Highlight on Right Side -->
    <path d="M 205 155 Q 240 210 225 315" stroke="url(#c6_hearthRim)" stroke-width="12" fill="none"/>

    <!-- Resting Arms with Natural Muscle Contours -->
    <!-- Left Arm Limp on Thigh -->
    <path d="M 115 195 C 92 235 96 275 118 308 L 132 295 C 114 268 112 238 130 205 Z" fill="url(#c6_skinGradD)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(122, 308)">
      <ellipse cx="0" cy="0" rx="13" ry="10" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -5 -3 Q 0 -5 5 -2 M -5 1 Q 0 -1 5 2" stroke="${SKIN_D}" stroke-width="1.6" fill="none"/>
    </g>

    <!-- Right Arm Resting on Floor beside him -->
    <path d="M 235 195 C 258 235 254 280 242 320 L 226 312 C 236 278 238 238 220 205 Z" fill="url(#c6_skinGradD)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(240, 322)">
      <circle cx="0" cy="0" r="13" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -5 -4 Q 0 -5 5 -2 M -5 0 Q 0 -1 5 3" stroke="${SKIN_D}" stroke-width="1.6" fill="none"/>
    </g>

    <!-- Double-Barrel Shotgun Resting on Floor Beside Bob with Smoke Curl -->
    <g transform="translate(42, 420) rotate(12)">
      <path d="M 0 0 Q 30 -6 60 0 L 58 18 Q 28 22 0 14 Z" fill="#6d3e1a" stroke="${INK}" stroke-width="2"/>
      <rect x="60" y="2" width="28" height="14" rx="2" fill="#2f3542" stroke="${INK}" stroke-width="1.8"/>
      <rect x="88" y="4" width="95" height="6" fill="#57606f" stroke="${INK}" stroke-width="1.8"/>
      <rect x="88" y="10" width="95" height="6" fill="#3d4451" stroke="${INK}" stroke-width="1.8"/>
      <!-- Faint Barrel Smoke -->
      <path d="M 185 8 Q 195 2 200 -8 Q 195 -16 205 -22" stroke="#dfe6e9" stroke-width="2" fill="none" opacity="0.6" stroke-linecap="round"/>
    </g>

    <!-- Head Tilted Back in Blissful Relief -->
    <g transform="translate(170, 110)">
      ${buildCanonicalBobHead('relief')}
    </g>
    `;
}
sprite('c6_bob_relief', 340, 480, 1, buildBobRelief());

// ══════════════════════════════════════════════════════════════════════════════
// 7. DETAILED HD MONSTER BURGERS (Conforming to Benchmark render_cutscene5.js)
// ══════════════════════════════════════════════════════════════════════════════

// Helper for rendering a single high-fidelity mutant burger
function buildSingleMutantBurger(x, y, scale = 1, flip = false, legPose = 'sprint') {
    const t = `transform="translate(${x}, ${y}) scale(${flip ? -scale : scale}, ${scale})"`;

    let legsSvg = '';
    if (legPose === 'leap') {
        // High leaping pounce: legs bent and tucked underneath
        legsSvg = `
          <path d="M 20 48 Q 45 68 35 95 L 48 90 Q 56 65 30 42 Z" fill="#2d3436" stroke="${INK}" stroke-width="2.5"/>
          <path d="M 48 90 L 62 94 L 46 100 Z" fill="#1e272e" stroke="${INK}" stroke-width="2"/>
          <path d="M -20 48 Q -45 68 -35 95 L -22 90 Q -32 65 -10 42 Z" fill="#353b48" stroke="${INK}" stroke-width="2.8"/>
          <path d="M -22 90 L -8 94 L -24 100 Z" fill="#1e272e" stroke="${INK}" stroke-width="2"/>
        `;
    } else if (legPose === 'lunge') {
        // Low aggressive stalking lunge
        legsSvg = `
          <path d="M 22 50 Q 55 68 75 80 L 86 72 Q 62 58 32 44 Z" fill="#2d3436" stroke="${INK}" stroke-width="2.5"/>
          <path d="M 86 72 L 102 78 L 84 84 Z" fill="#1e272e" stroke="${INK}" stroke-width="2"/>
          <path d="M -16 50 Q -42 78 -60 98 L -46 105 Q -28 80 8 45 Z" fill="#353b48" stroke="${INK}" stroke-width="2.8"/>
          <path d="M -60 98 L -78 102 L -56 110 Z" fill="#1e272e" stroke="${INK}" stroke-width="2"/>
        `;
    } else {
        // Full sprint
        legsSvg = `
          <path d="M 18 50 Q 38 78 58 92 L 74 86 Q 52 68 28 45 Z" fill="#2d3436" stroke="${INK}" stroke-width="2.5"/>
          <path d="M 74 86 L 90 92 L 72 98 Z" fill="#1e272e" stroke="${INK}" stroke-width="2"/>
          <path d="M -18 50 Q -34 82 -48 108 L -32 114 Q -16 85 6 45 Z" fill="#353b48" stroke="${INK}" stroke-width="2.8"/>
          <path d="M -48 108 L -66 112 L -44 120 Z" fill="#1e272e" stroke="${INK}" stroke-width="2"/>
        `;
    }

    return `
    <g ${t}>
      <!-- Shadow -->
      <ellipse cx="0" cy="115" rx="65" ry="14" fill="#0b0e14" opacity="0.6"/>

      <!-- Running Legs with High-Detail Sneakers -->
      <g id="burger_legs">
        ${legsSvg}
      </g>

      <!-- Bottom Bun with Toasted Shading -->
      <path d="M -68 42 Q 0 56 68 42 Q 70 64 0 66 Q -70 64 -68 42 Z" fill="#c87a32" stroke="${INK}" stroke-width="3"/>

      <!-- Charred Beef Patty with Black Grill Marks -->
      <path d="M -74 22 Q 0 32 74 22 L 72 44 Q 0 52 -72 44 Z" fill="#4d2812" stroke="${INK}" stroke-width="3"/>
      <line x1="-45" y1="26" x2="-25" y2="38" stroke="#220e06" stroke-width="3"/>
      <line x1="-12" y1="26" x2="8" y2="38" stroke="#220e06" stroke-width="3"/>
      <line x1="22" y1="26" x2="42" y2="38" stroke="#220e06" stroke-width="3"/>

      <!-- Melted Gooey Cheddar Cheese Strings Dripping -->
      <polygon points="-65,24 -52,40 -38,26 -20,44 -4,26 14,42 32,26 48,44 65,24" fill="#f39c12" stroke="${INK}" stroke-width="2"/>

      <!-- Wavy Crispy Emerald Lettuce -->
      <path d="M -76 16 Q -58 26 -40 16 Q -22 28 -6 16 Q 12 28 30 16 Q 52 28 76 16 Q 66 8 0 8 Q -66 8 -76 16 Z" fill="#27ae60" stroke="${INK}" stroke-width="2.6"/>

      <!-- Toasted Golden Top Bun Dome -->
      <path d="M -74 12 Q -80 -56 0 -58 Q 80 -56 74 12 Q 0 24 -74 12 Z" fill="#e08f43" stroke="${INK}" stroke-width="3.5"/>
      <path d="M -56 4 Q -62 -44 0 -46 Q 62 -44 56 4" fill="#f5af64" opacity="0.35"/>

      <!-- Sesame Seeds with Dropshadows -->
      <ellipse cx="-34" cy="-35" rx="4" ry="2" fill="#fff7d6" stroke="${INK}" stroke-width="0.8" transform="rotate(-15, -34, -35)"/>
      <ellipse cx="0" cy="-42" rx="4" ry="2" fill="#fff7d6" stroke="${INK}" stroke-width="0.8"/>
      <ellipse cx="36" cy="-34" rx="4" ry="2" fill="#fff7d6" stroke="${INK}" stroke-width="0.8" transform="rotate(20, 36, -34)"/>
      <ellipse cx="-16" cy="-24" rx="4" ry="2" fill="#fff7d6" stroke="${INK}" stroke-width="0.8" transform="rotate(10, -16, -24)"/>
      <ellipse cx="20" cy="-26" rx="4" ry="2" fill="#fff7d6" stroke="${INK}" stroke-width="0.8" transform="rotate(-10, 20, -26)"/>

      <!-- Menacing Glowing Demon Eyes -->
      <ellipse cx="-26" cy="-8" rx="14" ry="16" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="-22" cy="-6" r="6.5" fill="#e74c3c"/>
      <ellipse cx="-22" cy="-6" rx="2.5" ry="5.5" fill="#1b1c20"/>
      <circle cx="-19" cy="-10" r="1.6" fill="#ffffff"/>

      <ellipse cx="26" cy="-8" rx="14" ry="16" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="30" cy="-6" r="6.5" fill="#e74c3c"/>
      <ellipse cx="30" cy="-6" rx="2.5" ry="5.5" fill="#1b1c20"/>
      <circle cx="33" cy="-10" r="1.6" fill="#ffffff"/>

      <!-- Angry Brow Ridges -->
      <polygon points="-42,-24 -10,-14 -14,-18 -40,-26" fill="${INK}"/>
      <polygon points="42,-24 10,-14 14,-18 40,-26" fill="${INK}"/>

      <!-- Predatory Snapping Jaw with Sharp White Fangs -->
      <path d="M -46 4 Q 0 -4 46 4 Q 38 28 0 30 Q -38 28 -46 4 Z" fill="#24070a" stroke="${INK}" stroke-width="2.6"/>
      <!-- Top Fangs -->
      <polygon points="-36,4 -30,18 -24,4" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="-18,3 -12,20 -6,3" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="6,3 12,20 18,3" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="24,4 30,18 36,4" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <!-- Bottom Fangs -->
      <polygon points="-26,26 -20,15 -14,27" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="-6,28 0,13 6,28" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="14,27 20,15 26,26" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>

      <!-- Dripping Toxic Green Saliva / Venom -->
      <path d="M -12 20 Q -10 32 -13 36 Q -15 32 -13 20" fill="#2ed573" opacity="0.85"/>
      <path d="M 16 20 Q 18 34 15 38 Q 13 34 15 20" fill="#2ed573" opacity="0.85"/>
    </g>
    `;
}

// 7a. Chasing Burger Horde (440 x 300)
function buildBurgerHorde() {
    return `
    <!-- Multi-layered Chasing Pack with Staggered Dynamic Poses -->
    ${buildSingleMutantBurger(330, 145, 0.88, false, 'lunge')}
    ${buildSingleMutantBurger(245, 160, 0.95, true, 'sprint')}
    ${buildSingleMutantBurger(140, 150, 1.15, false, 'leap')}
    `;
}
sprite('c6_burger_horde', 440, 300, 1, buildBurgerHorde());

// 7b. Blasted / Obliterated Burger at Point Blank Range (460 x 340)
function buildBurgerBlast() {
    return `
    <defs>
      <radialGradient id="c6_blastCore" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="25%" stop-color="#f1c40f"/>
        <stop offset="60%" stop-color="#e67e22"/>
        <stop offset="100%" stop-color="#e74c3c" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- Point-Blank Shotgun Fire Shockwave -->
    <ellipse cx="230" cy="170" rx="140" ry="110" fill="url(#c6_blastCore)"/>

    <!-- Exploding Top Bun (Ripped apart upward) -->
    <g transform="translate(160, 90) rotate(-28)">
      <path d="M -50 0 Q -55 -40 0 -42 Q 40 -40 45 0 Q 0 8 -50 0 Z" fill="#e08f43" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="-20" cy="-25" rx="4" ry="2" fill="#fff7d6"/>
      <ellipse cx="15" cy="-20" rx="4" ry="2" fill="#fff7d6"/>
    </g>

    <!-- Flying Charred Patty Chunks with Grill Marks -->
    <g transform="translate(90, 150) rotate(45)">
      <rect x="0" y="0" width="45" height="24" rx="4" fill="#4d2812" stroke="${INK}" stroke-width="2.5"/>
      <line x1="12" y1="0" x2="12" y2="24" stroke="#220e06" stroke-width="3"/>
    </g>

    <g transform="translate(320, 120) rotate(-35)">
      <rect x="0" y="0" width="55" height="26" rx="4" fill="#4d2812" stroke="${INK}" stroke-width="2.5"/>
      <line x1="18" y1="0" x2="18" y2="26" stroke="#220e06" stroke-width="3"/>
    </g>

    <g transform="translate(280, 240) rotate(22)">
      <rect x="0" y="0" width="48" height="22" rx="4" fill="#4d2812" stroke="${INK}" stroke-width="2.5"/>
    </g>

    <!-- Flying Sliced Tomatoes Spinning in Mid-Air -->
    <g transform="translate(130, 220) rotate(30)">
      <ellipse cx="0" cy="0" rx="30" ry="18" fill="#e74c3c" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="0" cy="0" rx="18" ry="10" fill="#c0392b"/>
      <circle cx="-6" cy="0" r="2.5" fill="#f1c40f"/><circle cx="6" cy="0" r="2.5" fill="#f1c40f"/>
    </g>

    <g transform="translate(310, 200) rotate(-40)">
      <ellipse cx="0" cy="0" rx="26" ry="16" fill="#e74c3c" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="-5" cy="0" r="2" fill="#f1c40f"/><circle cx="5" cy="0" r="2" fill="#f1c40f"/>
    </g>

    <!-- Shredded Wavy Lettuce Leaves Flying -->
    <path d="M 180 60 Q 200 45 220 55 Q 235 70 210 75 Z" fill="#27ae60" stroke="${INK}" stroke-width="2"/>
    <path d="M 270 90 Q 295 75 310 95 Q 290 105 270 90 Z" fill="#2ecc71" stroke="${INK}" stroke-width="2"/>

    <!-- Melted Cheese Splatters -->
    <path d="M 210 140 Q 230 110 250 140 Q 230 155 210 140 Z" fill="#f1c40f" stroke="${INK}" stroke-width="1.8"/>
    <path d="M 180 180 Q 150 200 130 180 Q 150 170 180 180 Z" fill="#f39c12" stroke="${INK}" stroke-width="1.8"/>

    <!-- Eye Flying Out in Agony -->
    <g transform="translate(120, 110) rotate(-20)">
      <ellipse cx="0" cy="0" rx="14" ry="16" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="2" cy="0" r="6" fill="#e74c3c"/><circle cx="2" cy="0" r="2" fill="#111"/>
    </g>

    <!-- Flying Sesame Seeds -->
    <ellipse cx="200" cy="40" rx="4" ry="2" fill="#fff7d6"/>
    <ellipse cx="260" cy="60" rx="4" ry="2" fill="#fff7d6"/>
    <ellipse cx="340" cy="90" rx="4" ry="2" fill="#fff7d6"/>
    <ellipse cx="140" cy="80" rx="4" ry="2" fill="#fff7d6"/>

    <!-- Violent Orange Fire Sparks & Smoke Rings -->
    <g stroke="#f39c12" stroke-width="3" stroke-linecap="round">
      <line x1="230" y1="170" x2="360" y2="80"/><line x1="230" y1="170" x2="380" y2="180"/>
      <line x1="230" y1="170" x2="330" y2="280"/><line x1="230" y1="170" x2="100" y2="70"/>
      <line x1="230" y1="170" x2="80" y2="210"/>
    </g>
    `;
}
sprite('c6_burger_blast', 460, 340, 1, buildBurgerBlast());

// 7c. Monster Burgers Pressing Against Door Window (300 x 360)
function buildBurgerWindow() {
    return `
    <defs>
      <linearGradient id="c6_windowGlass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0a121d" stop-opacity="0.88"/>
        <stop offset="50%" stop-color="#121d2c" stop-opacity="0.75"/>
        <stop offset="100%" stop-color="#06090e" stop-opacity="0.92"/>
      </linearGradient>
    </defs>

    <!-- Door Window Frame -->
    <rect width="300" height="360" rx="6" fill="#25160e" stroke="${INK}" stroke-width="4"/>
    <rect x="10" y="10" width="280" height="340" fill="url(#c6_windowGlass)"/>

    <!-- Terrifying Burger Face 1 (Squished right in center against glass) -->
    <g transform="translate(150, 170)">
      <!-- Squished Bun -->
      <path d="M -90 10 Q -95 -50 0 -52 Q 95 -50 90 10 Q 0 20 -90 10 Z" fill="#d35400" stroke="${INK}" stroke-width="3.2"/>
      <path d="M -85 20 Q 0 32 85 20 L 80 42 Q 0 52 -80 42 Z" fill="#4d2812" stroke="${INK}" stroke-width="3"/>
      <!-- Smeared Cheese against Glass -->
      <polygon points="-75,18 -55,36 -35,20 -15,40 10,22 35,38 65,18" fill="#f1c40f" opacity="0.9"/>

      <!-- Ferocious Glowing Eyes Glaring Through Glass -->
      <ellipse cx="-32" cy="-10" rx="18" ry="20" fill="#ffffff" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="-28" cy="-8" r="9" fill="#e74c3c"/>
      <ellipse cx="-28" cy="-8" rx="3.5" ry="8" fill="#1b1c20"/>
      <circle cx="-24" cy="-12" r="2.5" fill="#ffffff"/>

      <ellipse cx="32" cy="-10" rx="18" ry="20" fill="#ffffff" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="36" cy="-8" r="9" fill="#e74c3c"/>
      <ellipse cx="36" cy="-8" rx="3.5" ry="8" fill="#1b1c20"/>
      <circle cx="40" cy="-12" r="2.5" fill="#ffffff"/>

      <!-- Angry Eyebrows Pressed Flat -->
      <polygon points="-52,-30 -12,-16 -16,-22 -50,-32" fill="${INK}"/>
      <polygon points="52,-30 12,-16 16,-22 50,-32" fill="${INK}"/>

      <!-- Snapping Teeth Bared Against Glass -->
      <path d="M -55 2 Q 0 -6 55 2 Q 45 30 0 32 Q -45 30 -55 2 Z" fill="#24070a" stroke="${INK}" stroke-width="2.6"/>
      <polygon points="-42,2 -35,18 -28,2" fill="#ffffff"/>
      <polygon points="-22,1 -15,22 -8,1" fill="#ffffff"/>
      <polygon points="8,1 15,22 22,1" fill="#ffffff"/>
      <polygon points="28,2 35,18 42,2" fill="#ffffff"/>
    </g>

    <!-- Secondary Burger Glaring from Top-Right -->
    <g transform="translate(240, 70) scale(0.65)">
      <circle cx="0" cy="0" r="50" fill="#e67e22" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="-16" cy="-5" rx="12" ry="14" fill="#e74c3c"/><circle cx="-16" cy="-5" r="5" fill="#111"/>
      <ellipse cx="20" cy="-5" rx="12" ry="14" fill="#e74c3c"/><circle cx="20" cy="-5" r="5" fill="#111"/>
    </g>

    <!-- Condensation & Rain Streaks on Glass -->
    <g stroke="#74b9ff" stroke-width="1.8" opacity="0.45" stroke-linecap="round">
      <line x1="45" y1="20" x2="40" y2="180"/>
      <line x1="85" y1="50" x2="80" y2="240"/>
      <line x1="220" y1="30" x2="215" y2="220"/>
      <line x1="260" y1="80" x2="255" y2="280"/>
    </g>

    <!-- Window Mullions Frame -->
    <line x1="150" y1="10" x2="150" y2="350" stroke="#25160e" stroke-width="5"/>
    <line x1="10" y1="180" x2="290" y2="180" stroke="#25160e" stroke-width="5"/>
    `;
}
sprite('c6_burger_window', 300, 360, 1, buildBurgerWindow());

// ══════════════════════════════════════════════════════════════════════════════
// 8. ACTION FX & PROMPTS
// ══════════════════════════════════════════════════════════════════════════════

// 8a. Full Screen Muzzle Flash (600 x 600)
function buildMuzzleFlash() {
    return `
    <defs>
      <radialGradient id="c6_muzzleCore" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="20%" stop-color="#fff8d9"/>
        <stop offset="50%" stop-color="#f1c40f"/>
        <stop offset="80%" stop-color="#e67e22"/>
        <stop offset="100%" stop-color="#e74c3c" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <!-- Giant Multi-Pointed Starburst -->
    <polygon points="300,40 330,220 520,120 370,260 580,300 370,340 520,480 330,380 300,560 270,380 80,480 230,340 20,300 230,260 80,120 270,220" fill="url(#c6_muzzleCore)"/>
    <circle cx="300" cy="300" r="90" fill="#ffffff"/>
    `;
}
sprite('c6_muzzle_flash', 600, 600, 1, buildMuzzleFlash());

// 8b. QTE Tap Fire Action Prompt (360 x 100)
function buildQteFire() {
    return `
    <defs>
      <linearGradient id="c6_qteFireGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ff4757"/>
        <stop offset="50%" stop-color="#ff6b81"/>
        <stop offset="100%" stop-color="#ff4757"/>
      </linearGradient>
    </defs>
    <!-- Dynamic Angled Plate -->
    <polygon points="15,5 355,5 345,95 5,95" fill="#131722" stroke="#ff4757" stroke-width="3.5"/>
    <polygon points="22,12 348,12 340,88 14,88" fill="url(#c6_qteFireGrad)" opacity="0.25"/>

    <!-- Shotgun Shell Icon -->
    <g transform="translate(45, 30)">
      <rect x="0" y="0" width="28" height="42" rx="4" fill="#ff4757" stroke="${INK}" stroke-width="2"/>
      <rect x="0" y="30" width="28" height="12" rx="2" fill="#f1c40f" stroke="${INK}" stroke-width="1.8"/>
      <!-- Blast Sparks -->
      <polygon points="14,-8 18,-2 14,0 10,-2" fill="#fff"/>
    </g>

    <!-- Bold Action Text -->
    <text x="210" y="62" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="34" fill="#ffffff" stroke="${INK}" stroke-width="1.5" text-anchor="middle" letter-spacing="2">ТАП: ВЫСТРЕЛ!</text>
    `;
}
sprite('c6_qte_fire', 360, 100, 1, buildQteFire());

// 8c. QTE Tap Slide Bolt Action Prompt (360 x 100)
function buildQteBolt() {
    return `
    <defs>
      <linearGradient id="c6_qteBoltGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#1e90ff"/>
        <stop offset="50%" stop-color="#70a1ff"/>
        <stop offset="100%" stop-color="#1e90ff"/>
      </linearGradient>
    </defs>
    <polygon points="15,5 355,5 345,95 5,95" fill="#131722" stroke="#1e90ff" stroke-width="3.5"/>
    <polygon points="22,12 348,12 340,88 14,88" fill="url(#c6_qteBoltGrad)" opacity="0.25"/>

    <!-- Bolt Icon -->
    <g transform="translate(40, 36)">
      <rect x="0" y="8" width="45" height="14" rx="2" fill="#70a1ff" stroke="${INK}" stroke-width="2"/>
      <circle cx="22" cy="15" r="8" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <!-- Motion Arrow -->
      <path d="M 48 15 L 62 15 M 56 9 L 62 15 L 56 21" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <text x="210" y="62" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="34" fill="#ffffff" stroke="${INK}" stroke-width="1.5" text-anchor="middle" letter-spacing="2">ТАП: ЗАСОВ!</text>
    `;
}
sprite('c6_qte_bolt', 360, 100, 1, buildQteBolt());

// 8d. Dialogue Panel (660 x 150)
function buildPanel() {
    return `
    <rect width="660" height="150" rx="14" fill="#0b101c" stroke="#3898ec" stroke-width="2.6" opacity="0.94"/>
    <rect x="4" y="4" width="652" height="142" rx="11" fill="none" stroke="#78bdf7" stroke-width="1" opacity="0.45"/>
    `;
}
sprite('c6_panel', 660, 150, 1, buildPanel());

// 8e. Continuation Chevron (48 x 36)
function buildArrow() {
    return `
    <polygon points="10,6 24,18 10,30 16,30 30,18 16,6" fill="#ffffff" stroke="${INK}" stroke-width="1.6"/>
    <polygon points="22,6 36,18 22,30 28,30 42,18 28,6" fill="#78bdf7" stroke="${INK}" stroke-width="1.6"/>
    `;
}
sprite('c6_arrow', 48, 36, 1, buildArrow());

// ══════════════════════════════════════════════════════════════════════════════
// RENDER & ATLAS ASSEMBLY
// ══════════════════════════════════════════════════════════════════════════════
const atlasEntries = [];
const luaMeta = [];

console.log('Rendering Cutscene 6 HD visual assets at benchmark quality...');

for (const [name, s] of Object.entries(sprites)) {
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${s.w}" height="${s.h}" viewBox="0 0 ${s.w} ${s.h}">
${s.body}
</svg>`;

    const resvg = new Resvg(svg, {
        fitTo: { mode: 'zoom', value: s.res || 1 }
    });
    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();

    const outPath = path.join(OUT, `${name}.png`);
    fs.writeFileSync(outPath, pngBuffer);
    console.log(`Rendered HD: ${name.padEnd(25)} ${pngData.width}x${pngData.height}`);

    atlasEntries.push(`images {
  image: "/assets/cutscenes/cutscene_bakery/${name}.png"
  sprite_trim_mode: SPRITE_TRIM_MODE_OFF
}`);

    luaMeta.push(`    ${name} = { w = ${pngData.width}, h = ${pngData.height} },`);
}

// Add film fx references to atlas
for (const fx of ['film_vignette', 'film_grain', 'film_scratches']) {
    atlasEntries.push(`images {
  image: "/assets/cutscenes/film_fx/${fx}.png"
  sprite_trim_mode: SPRITE_TRIM_MODE_OFF
}`);
}

// Write cutscene_bakery.atlas
const atlasContent = `${atlasEntries.join('\n')}
margin: 2
extrude_borders: 2
inner_padding: 0
`;
fs.writeFileSync(path.join(LUA_DIR, 'cutscene_bakery.atlas'), atlasContent);

// Write cutscene_bakery_art.lua
const luaContent = `-- Generated Art Metadata for Cutscene 6
local M = {
${luaMeta.join('\n')}
}
return M
`;
fs.writeFileSync(path.join(LUA_DIR, 'cutscene_bakery_art.lua'), luaContent);

console.log(`\nSuccessfully rendered ${Object.keys(sprites).length} HD sprites for Cutscene 6!`);
