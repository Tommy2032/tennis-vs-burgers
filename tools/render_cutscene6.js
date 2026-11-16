// tools/render_cutscene6.js
// Visual asset generator for Cutscene 6: "The Bakery Sanctuary"
// Built directly conforming to the canonical Cutscene 4/5 art standard (docs/art_style.md).
// Generates all high-fidelity vector cartoon sprites for Cutscene 6 at 720x1280 portrait canvas.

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
        <stop offset="0%" stop-color="#0a101d"/>
        <stop offset="50%" stop-color="#141c2c"/>
        <stop offset="100%" stop-color="#1b253b"/>
      </linearGradient>

      <linearGradient id="c6_brickWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4d2f24"/>
        <stop offset="50%" stop-color="#40251c"/>
        <stop offset="100%" stop-color="#2d1912"/>
      </linearGradient>

      <radialGradient id="c6_windowGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#ffeaa7" stop-opacity="0.95"/>
        <stop offset="50%" stop-color="#fdcb6e" stop-opacity="0.65"/>
        <stop offset="85%" stop-color="#e17055" stop-opacity="0.25"/>
        <stop offset="100%" stop-color="#e17055" stop-opacity="0"/>
      </radialGradient>

      <radialGradient id="c6_lanternLight" cx="0.5" cy="0.4" r="0.6">
        <stop offset="0%" stop-color="#fff5cc" stop-opacity="0.9"/>
        <stop offset="40%" stop-color="#f9ca24" stop-opacity="0.5"/>
        <stop offset="80%" stop-color="#f0932b" stop-opacity="0.15"/>
        <stop offset="100%" stop-color="#f0932b" stop-opacity="0"/>
      </radialGradient>

      <linearGradient id="c6_wetStreet" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1c2536"/>
        <stop offset="30%" stop-color="#131926"/>
        <stop offset="100%" stop-color="#0d111a"/>
      </linearGradient>

      <linearGradient id="c6_puddleReflect" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#f39c12" stop-opacity="0"/>
        <stop offset="50%" stop-color="#f1c40f" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#f39c12" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <!-- Sky -->
    <rect width="720" height="1280" fill="url(#c6_nightSky)"/>

    <!-- Distant City Silhouette -->
    <path d="M 0 320 L 45 320 L 45 260 L 95 260 L 95 310 L 160 310 L 160 230 L 210 230 L 210 320 L 270 320 L 270 280 L 320 280 L 320 320 Z" fill="#0d1422" opacity="0.8"/>
    <!-- Distant Windows -->
    <rect x="55" y="275" width="8" height="12" rx="1" fill="#ffeaa7" opacity="0.4"/>
    <rect x="75" y="275" width="8" height="12" rx="1" fill="#ffeaa7" opacity="0.3"/>
    <rect x="175" y="250" width="10" height="15" rx="1" fill="#ffeaa7" opacity="0.45"/>

    <!-- Rain Streaks in Sky -->
    <g stroke="#74b9ff" stroke-width="1.2" opacity="0.35" stroke-linecap="round">
      <line x1="80" y1="40" x2="50" y2="120"/>
      <line x1="220" y1="60" x2="190" y2="150"/>
      <line x1="380" y1="30" x2="350" y2="110"/>
      <line x1="540" y1="70" x2="510" y2="160"/>
      <line x1="660" y1="40" x2="630" y2="130"/>
      <line x1="140" y1="160" x2="110" y2="240"/>
      <line x1="460" y1="150" x2="430" y2="230"/>
    </g>

    <!-- ── BAKERY BUILDING FACADE ── -->
    <!-- Main Brick Structure (y: 280 to 920) -->
    <rect x="20" y="280" width="680" height="640" rx="6" fill="url(#c6_brickWall)" stroke="${INK}" stroke-width="3"/>

    <!-- Stylized Brick Texture Bands -->
    <g stroke="#26140e" stroke-width="2.2" opacity="0.65">
      <line x1="20" y1="340" x2="700" y2="340"/>
      <line x1="20" y1="400" x2="700" y2="400"/>
      <line x1="20" y1="460" x2="700" y2="460"/>
      <line x1="20" y1="520" x2="700" y2="520"/>
      <line x1="20" y1="580" x2="700" y2="580"/>
      <line x1="20" y1="640" x2="700" y2="640"/>
      <line x1="20" y1="700" x2="700" y2="700"/>
      <line x1="20" y1="760" x2="700" y2="760"/>
      <line x1="20" y1="820" x2="700" y2="820"/>
      <line x1="20" y1="880" x2="700" y2="880"/>

      <!-- Vertical Mortar Cuts -->
      <line x1="90" y1="280" x2="90" y2="340"/><line x1="210" y1="280" x2="210" y2="340"/><line x1="330" y1="280" x2="330" y2="340"/>
      <line x1="150" y1="340" x2="150" y2="400"/><line x1="270" y1="340" x2="270" y2="400"/><line x1="420" y1="340" x2="420" y2="400"/>
      <line x1="80" y1="400" x2="80" y2="460"/><line x1="200" y1="400" x2="200" y2="460"/><line x1="350" y1="400" x2="350" y2="460"/>
    </g>

    <!-- Decorative Stone Cornice along roofline -->
    <rect x="10" y="270" width="700" height="28" rx="4" fill="#3a251e" stroke="${INK}" stroke-width="2.8"/>
    <line x1="10" y1="288" x2="710" y2="288" stroke="#5a3b30" stroke-width="2"/>

    <!-- ── BAKERY HANGING SIGN ── -->
    <g transform="translate(360, 245)">
      <!-- Wrought Iron Bracket -->
      <path d="M -120 -20 Q 0 -35 120 -20" stroke="#1b1c20" stroke-width="6" fill="none" stroke-linecap="round"/>
      <line x1="-80" y1="-20" x2="-80" y2="5" stroke="#2c3038" stroke-width="3"/>
      <line x1="80" y1="-20" x2="80" y2="5" stroke="#2c3038" stroke-width="3"/>
      <!-- Wooden Sign Board -->
      <rect x="-140" y="5" width="280" height="68" rx="10" fill="#2d1912" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-132" y="11" width="264" height="56" rx="6" fill="#4d2f24" stroke="#e1b12c" stroke-width="2"/>
      <!-- Gold Sign Text "ПЕКАРНЯ" / "BAKERY" -->
      <text x="0" y="44" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="28" fill="#f5cd79" stroke="${INK}" stroke-width="1.2" text-anchor="middle" letter-spacing="3">ПЕКАРНЯ</text>
      <!-- Mini Croissant Icon -->
      <path d="M -105 38 Q -95 24 -85 38 Q -95 44 -105 38 Z" fill="#e1b12c" stroke="${INK}" stroke-width="1.2"/>
      <path d="M 85 38 Q 95 24 105 38 Q 95 44 85 38 Z" fill="#e1b12c" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- ── LARGE BAY WINDOW WITH WARM LIGHT ── -->
    <g transform="translate(60, 420)">
      <!-- Warm Glow Outpouring -->
      <rect x="-30" y="-30" width="340" height="480" rx="30" fill="url(#c6_windowGlow)"/>

      <!-- Window Stone Arch & Frame -->
      <path d="M 10 120 Q 140 30 270 120 L 270 420 L 10 420 Z" fill="#1e272e" stroke="${INK}" stroke-width="4"/>
      <!-- Glass Panes Background with interior silhouette -->
      <path d="M 22 126 Q 140 46 258 126 L 258 408 L 22 408 Z" fill="#f39c12"/>
      <path d="M 22 126 Q 140 46 258 126 L 258 408 L 22 408 Z" fill="url(#c6_windowGlow)"/>

      <!-- Shelves with Fresh Bread visible inside glass -->
      <rect x="35" y="240" width="210" height="12" fill="#5c3d2e"/>
      <ellipse cx="75" cy="225" rx="22" ry="14" fill="#d35400" stroke="#783416" stroke-width="1.5"/>
      <ellipse cx="135" cy="223" rx="26" ry="16" fill="#e67e22" stroke="#783416" stroke-width="1.5"/>
      <ellipse cx="195" cy="225" rx="20" ry="13" fill="#d35400" stroke="#783416" stroke-width="1.5"/>

      <rect x="35" y="330" width="210" height="12" fill="#5c3d2e"/>
      <!-- Baguettes in basket -->
      <path d="M 60 330 L 75 270 Q 82 268 86 275 L 75 330 Z" fill="#f1c40f" stroke="#783416" stroke-width="1.2"/>
      <path d="M 72 330 L 92 265 Q 100 264 103 272 L 87 330 Z" fill="#e67e22" stroke="#783416" stroke-width="1.2"/>
      <ellipse cx="160" cy="315" rx="34" ry="14" fill="#e67e22" stroke="#783416" stroke-width="1.5"/>

      <!-- Window Wooden Muntins / Panes Grid -->
      <line x1="140" y1="52" x2="140" y2="408" stroke="#2d1912" stroke-width="6"/>
      <line x1="22" y1="200" x2="258" y2="200" stroke="#2d1912" stroke-width="5"/>
      <line x1="22" y1="300" x2="258" y2="300" stroke="#2d1912" stroke-width="5"/>

      <!-- Rain droplets running down glass -->
      <g stroke="#ffffff" stroke-width="1.5" opacity="0.4" stroke-linecap="round">
        <line x1="50" y1="160" x2="48" y2="210"/>
        <line x1="95" y1="140" x2="94" y2="195"/>
        <line x1="180" y1="150" x2="182" y2="220"/>
        <line x1="220" y1="170" x2="218" y2="235"/>
        <line x1="70" y1="260" x2="69" y2="320"/>
        <line x1="160" y1="250" x2="159" y2="310"/>
      </g>
    </g>

    <!-- ── ENTRANCE DOORWAY ARCH (x: 410, y: 390) ── -->
    <g transform="translate(410, 390)">
      <!-- Outer Archway Trim -->
      <path d="M 0 100 Q 130 10 260 100 L 260 520 L 0 520 Z" fill="#241814" stroke="${INK}" stroke-width="4.5"/>
      <!-- Inner Door Recess (where the animated door leaf is placed) -->
      <path d="M 12 106 Q 130 24 248 106 L 248 518 L 12 518 Z" fill="#0d0907"/>

      <!-- Wall Lantern on Right Side of Door -->
      <g transform="translate(280, 220)">
        <ellipse cx="0" cy="0" rx="90" ry="90" fill="url(#c6_lanternLight)"/>
        <!-- Forged Arm -->
        <path d="M -20 20 Q -5 0 10 15 L 10 35" stroke="#1c1f24" stroke-width="4" fill="none"/>
        <!-- Lantern Body -->
        <polygon points="0,35 20,35 25,65 -5,65" fill="#f9ca24" stroke="#1c1f24" stroke-width="2.5"/>
        <polygon points="-8,30 28,30 10,18" fill="#1c1f24"/>
        <polygon points="-5,65 25,65 10,80" fill="#1c1f24"/>
      </g>
    </g>

    <!-- ── STREET PAVEMENT & ASPHALT (y: 910 to 1280) ── -->
    <rect y="910" width="720" height="370" fill="url(#c6_wetStreet)"/>

    <!-- Sidewalk Curb Line -->
    <rect y="910" width="720" height="24" fill="#34495e" stroke="${INK}" stroke-width="2.5"/>
    <g stroke="#1b2631" stroke-width="2">
      <line x1="90" y1="910" x2="90" y2="934"/>
      <line x1="180" y1="910" x2="180" y2="934"/>
      <line x1="270" y1="910" x2="270" y2="934"/>
      <line x1="360" y1="910" x2="360" y2="934"/>
      <line x1="450" y1="910" x2="450" y2="934"/>
      <line x1="540" y1="910" x2="540" y2="934"/>
      <line x1="630" y1="910" x2="630" y2="934"/>
    </g>

    <!-- Wet Light Spills on Asphalt -->
    <ellipse cx="210" cy="1040" rx="180" ry="40" fill="url(#c6_puddleReflect)"/>
    <ellipse cx="540" cy="1010" rx="120" ry="30" fill="url(#c6_puddleReflect)"/>

    <!-- Rain Puddle Ripples -->
    <ellipse cx="160" cy="1080" rx="45" ry="12" fill="none" stroke="#74b9ff" stroke-width="1.5" opacity="0.45"/>
    <ellipse cx="160" cy="1080" rx="70" ry="18" fill="none" stroke="#74b9ff" stroke-width="1.0" opacity="0.3"/>

    <ellipse cx="510" cy="1110" rx="55" ry="14" fill="none" stroke="#74b9ff" stroke-width="1.5" opacity="0.45"/>
    <ellipse cx="510" cy="1110" rx="85" ry="20" fill="none" stroke="#74b9ff" stroke-width="1.0" opacity="0.25"/>

    <!-- Heavy Rain Overlay -->
    <g stroke="#a4b0be" stroke-width="1.8" opacity="0.4" stroke-linecap="round">
      <line x1="70" y1="750" x2="40" y2="850"/>
      <line x1="190" y1="820" x2="160" y2="920"/>
      <line x1="320" y1="780" x2="290" y2="880"/>
      <line x1="470" y1="840" x2="440" y2="940"/>
      <line x1="610" y1="790" x2="580" y2="890"/>
      <line x1="110" y1="980" x2="80" y2="1080"/>
      <line x1="280" y1="1020" x2="250" y2="1120"/>
      <line x1="430" y1="990" x2="400" y2="1090"/>
      <line x1="590" y1="1040" x2="560" y2="1140"/>
    </g>
    `;
}
sprite('c6_ext_bg', CW, CH, 1, buildExteriorBg());

// ══════════════════════════════════════════════════════════════════════════════
// 2. INTERIOR SANCTUARY BACKGROUND (720 x 1280)
// ══════════════════════════════════════════════════════════════════════════════
function buildInteriorBg() {
    return `
    <defs>
      <linearGradient id="c6_timberWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4a2818"/>
        <stop offset="50%" stop-color="#3d2013"/>
        <stop offset="100%" stop-color="#2a140a"/>
      </linearGradient>

      <radialGradient id="c6_ovenHearthGlow" cx="0.5" cy="0.5" r="0.55">
        <stop offset="0%" stop-color="#ffeaa7" stop-opacity="0.95"/>
        <stop offset="30%" stop-color="#fdcb6e" stop-opacity="0.85"/>
        <stop offset="60%" stop-color="#e17055" stop-opacity="0.55"/>
        <stop offset="85%" stop-color="#d63031" stop-opacity="0.25"/>
        <stop offset="100%" stop-color="#d63031" stop-opacity="0"/>
      </radialGradient>

      <linearGradient id="c6_ovenBrick" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#795548"/>
        <stop offset="50%" stop-color="#5d4037"/>
        <stop offset="100%" stop-color="#3e2723"/>
      </linearGradient>

      <linearGradient id="c6_floorPlanks" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3e2723"/>
        <stop offset="50%" stop-color="#2d1d17"/>
        <stop offset="100%" stop-color="#1b110c"/>
      </linearGradient>
    </defs>

    <!-- Warm Timber Wall Base -->
    <rect width="720" height="1280" fill="url(#c6_timberWall)"/>

    <!-- Horizontal Timber Logs with carved grain -->
    <g stroke="#1c0f07" stroke-width="3" opacity="0.75">
      <line x1="0" y1="90" x2="720" y2="90"/>
      <line x1="0" y1="180" x2="720" y2="180"/>
      <line x1="0" y1="270" x2="720" y2="270"/>
      <line x1="0" y1="360" x2="720" y2="360"/>
      <line x1="0" y1="450" x2="720" y2="450"/>
      <line x1="0" y1="540" x2="720" y2="540"/>
      <line x1="0" y1="630" x2="720" y2="630"/>
      <line x1="0" y1="720" x2="720" y2="720"/>
      <line x1="0" y1="810" x2="720" y2="810"/>
      <line x1="0" y1="900" x2="720" y2="900"/>
    </g>

    <!-- Warm Atmospheric Amber Wash -->
    <rect width="720" height="1280" fill="#f39c12" opacity="0.08"/>

    <!-- ── REAR WINDOW OVERLOOKING RAINY STORM (x: 40, y: 140) ── -->
    <g transform="translate(40, 140)">
      <rect x="0" y="0" width="180" height="240" rx="8" fill="#131926" stroke="${INK}" stroke-width="4"/>
      <!-- Distant dark blue rain -->
      <g stroke="#74b9ff" stroke-width="1.2" opacity="0.4" stroke-linecap="round">
        <line x1="20" y1="20" x2="10" y2="80"/>
        <line x1="70" y1="30" x2="60" y2="90"/>
        <line x1="120" y1="20" x2="110" y2="80"/>
        <line x1="160" y1="40" x2="150" y2="100"/>
        <line x1="40" y1="120" x2="30" y2="180"/>
        <line x1="90" y1="130" x2="80" y2="190"/>
        <line x1="140" y1="120" x2="130" y2="180"/>
      </g>
      <!-- Thick Wooden Window Crossbars -->
      <line x1="90" y1="0" x2="90" y2="240" stroke="#3e2723" stroke-width="8"/>
      <line x1="0" y1="120" x2="180" y2="120" stroke="#3e2723" stroke-width="8"/>
    </g>

    <!-- ── MASSIVE STONE / BRICK BAKERY OVEN (Right Side, x: 380, y: 320) ── -->
    <g transform="translate(380, 320)">
      <!-- Massive Brick Structure -->
      <rect x="0" y="0" width="310" height="580" rx="16" fill="url(#c6_ovenBrick)" stroke="${INK}" stroke-width="4"/>
      <!-- Chimney Pipe Extending Up -->
      <rect x="80" y="-120" width="60" height="120" fill="#2c3437" stroke="${INK}" stroke-width="3.5"/>
      <line x1="80" y1="-70" x2="140" y2="-70" stroke="#1b2123" stroke-width="4"/>

      <!-- Brick joints on Oven -->
      <g stroke="#261612" stroke-width="2.2" opacity="0.65">
        <line x1="0" y1="60" x2="310" y2="60"/><line x1="0" y1="120" x2="310" y2="120"/>
        <line x1="0" y1="180" x2="310" y2="180"/><line x1="0" y1="240" x2="310" y2="240"/>
        <line x1="0" y1="300" x2="310" y2="300"/><line x1="0" y1="360" x2="310" y2="360"/>
        <line x1="0" y1="420" x2="310" y2="420"/><line x1="0" y1="480" x2="310" y2="480"/>
      </g>

      <!-- Oven Arch Opening -->
      <path d="M 40 460 L 40 280 Q 155 180 270 280 L 270 460 Z" fill="#1e110c" stroke="${INK}" stroke-width="5"/>

      <!-- Fiery Oven Hearth Light Spill -->
      <ellipse cx="155" cy="360" rx="150" ry="120" fill="url(#c6_ovenHearthGlow)"/>

      <!-- Burning Embers & Logs inside Oven -->
      <ellipse cx="155" cy="420" rx="80" ry="24" fill="#d35400"/>
      <ellipse cx="155" cy="415" rx="55" ry="14" fill="#f39c12"/>
      <ellipse cx="155" cy="410" rx="30" ry="7" fill="#ffeaa7"/>
      <!-- Iron Baking Peel resting near hearth -->
      <line x1="30" y1="260" x2="-20" y2="520" stroke="#7f8c8d" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="-20" cy="520" rx="20" ry="12" fill="#95a5a6" stroke="${INK}" stroke-width="2"/>
    </g>

    <!-- ── BREAD SHELVES & ARTISAN LOAVES (Left Side, x: 30, y: 440) ── -->
    <g transform="translate(30, 440)">
      <!-- Heavy Timber Shelves -->
      <rect x="0" y="0" width="280" height="16" rx="2" fill="#5c3d2e" stroke="${INK}" stroke-width="2.5"/>
      <rect x="0" y="120" width="280" height="16" rx="2" fill="#5c3d2e" stroke="${INK}" stroke-width="2.5"/>
      <rect x="0" y="240" width="280" height="16" rx="2" fill="#5c3d2e" stroke="${INK}" stroke-width="2.5"/>

      <!-- Loaves on Shelf 1 (y: -15) -->
      <ellipse cx="45" cy="-12" rx="28" ry="18" fill="#d35400" stroke="${INK}" stroke-width="2"/>
      <path d="M 30 -16 Q 45 -22 60 -16" stroke="#f5cd79" stroke-width="2.5" fill="none"/>
      <ellipse cx="115" cy="-14" rx="32" ry="20" fill="#e67e22" stroke="${INK}" stroke-width="2"/>
      <path d="M 98 -18 Q 115 -25 132 -18" stroke="#f5cd79" stroke-width="2.8" fill="none"/>
      <ellipse cx="185" cy="-12" rx="26" ry="17" fill="#cd6133" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="240" cy="-10" rx="20" ry="14" fill="#d35400" stroke="${INK}" stroke-width="2"/>

      <!-- Loaves on Shelf 2 (y: 105) -->
      <ellipse cx="55" cy="106" rx="36" ry="20" fill="#e67e22" stroke="${INK}" stroke-width="2"/>
      <path d="M 35 102 Q 55 94 75 102" stroke="#f5cd79" stroke-width="2.8" fill="none"/>
      <ellipse cx="140" cy="108" rx="38" ry="22" fill="#d35400" stroke="${INK}" stroke-width="2"/>
      <path d="M 120 102 Q 140 94 160 102" stroke="#f5cd79" stroke-width="2.8" fill="none"/>
      <ellipse cx="225" cy="106" rx="34" ry="19" fill="#e67e22" stroke="${INK}" stroke-width="2"/>

      <!-- Baguettes in wicker basket on Shelf 3 (y: 220) -->
      <rect x="20" y="190" width="70" height="50" rx="6" fill="#8c5830" stroke="${INK}" stroke-width="2"/>
      <path d="M 35 190 L 50 90 Q 56 86 62 94 L 45 190 Z" fill="#f1c40f" stroke="${INK}" stroke-width="1.8"/>
      <path d="M 50 190 L 70 82 Q 78 80 82 88 L 65 190 Z" fill="#e67e22" stroke="${INK}" stroke-width="1.8"/>
      <path d="M 65 190 L 88 100 Q 94 96 98 104 L 78 190 Z" fill="#f39c12" stroke="${INK}" stroke-width="1.8"/>
    </g>

    <!-- ── FLOUR SACKS & WOODEN CASKS (x: 40, y: 760) ── -->
    <g transform="translate(40, 760)">
      <!-- Sack 1 (Bottom Left) -->
      <path d="M 10 160 C 0 80 20 40 70 35 C 120 40 140 80 135 160 Z" fill="#d5c7aa" stroke="${INK}" stroke-width="3"/>
      <!-- Sack Tie -->
      <ellipse cx="70" cy="35" rx="16" ry="6" fill="#b8a88a" stroke="${INK}" stroke-width="2"/>
      <path d="M 54 35 Q 70 25 86 35" stroke="#8c6d48" stroke-width="3" fill="none"/>
      <!-- Sack 1 Stamped Label "МУКА / 100% WHEAT" -->
      <rect x="35" y="80" width="70" height="42" rx="4" fill="#c4b494" stroke="#8c6d48" stroke-width="1.5"/>
      <text x="70" y="98" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="14" fill="#3e2723" text-anchor="middle">МУКА</text>
      <text x="70" y="114" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="9" fill="#5d4037" text-anchor="middle">100% PURE</text>

      <!-- Sack 2 (Resting against Sack 1, center) -->
      <path d="M 110 160 C 100 90 120 50 170 45 C 220 50 240 90 230 160 Z" fill="#e2d7be" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="170" cy="45" rx="16" ry="6" fill="#c4b494" stroke="${INK}" stroke-width="2"/>
      <path d="M 154 45 Q 170 35 186 45" stroke="#8c6d48" stroke-width="3" fill="none"/>
      <rect x="135" y="90" width="70" height="42" rx="4" fill="#cebf9f" stroke="#8c6d48" stroke-width="1.5"/>
      <text x="170" y="108" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="14" fill="#3e2723" text-anchor="middle">МУКА</text>
      <text x="170" y="124" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="9" fill="#5d4037" text-anchor="middle">FLOUR</text>

      <!-- Flour Dust Spill on floor -->
      <ellipse cx="120" cy="162" rx="100" ry="16" fill="#f8f4ea" opacity="0.6"/>
      <ellipse cx="120" cy="162" rx="60" ry="10" fill="#ffffff" opacity="0.75"/>
    </g>

    <!-- ── INNER DOORFRAME ON REAR WALL (x: 420, y: 240) ── -->
    <g transform="translate(420, 240)">
      <!-- Massive Timber Arch Frame -->
      <path d="M 0 80 Q 130 0 260 80 L 260 680 L 0 680 Z" fill="#2d170f" stroke="${INK}" stroke-width="4.5"/>
      <!-- Inner Door Plate Area (Dark Oak Planks) -->
      <rect x="16" y="84" width="228" height="588" fill="#422518" stroke="${INK}" stroke-width="3"/>
      <!-- Vertical Oak Board seams -->
      <g stroke="#26120a" stroke-width="3">
        <line x1="72" y1="84" x2="72" y2="672"/>
        <line x1="130" y1="84" x2="130" y2="672"/>
        <line x1="188" y1="84" x2="188" y2="672"/>
      </g>
      <!-- Heavy Iron Hinge Straps with Rivets -->
      <rect x="0" y="170" width="220" height="24" rx="3" fill="#1b1c20" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="25" cy="182" r="4.5" fill="#57606f"/><circle cx="85" cy="182" r="4.5" fill="#57606f"/><circle cx="155" cy="182" r="4.5" fill="#57606f"/>

      <rect x="0" y="520" width="220" height="24" rx="3" fill="#1b1c20" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="25" cy="532" r="4.5" fill="#57606f"/><circle cx="85" cy="532" r="4.5" fill="#57606f"/><circle cx="155" cy="532" r="4.5" fill="#57606f"/>

      <!-- Iron Deadbolt Brackets mounted on door and frame -->
      <rect x="-10" y="340" width="45" height="48" rx="4" fill="#2c3038" stroke="${INK}" stroke-width="2.8"/>
      <rect x="190" y="340" width="45" height="48" rx="4" fill="#2c3038" stroke="${INK}" stroke-width="2.8"/>
    </g>

    <!-- ── RUSTIC WOODEN FLOOR (y: 920 to 1280) ── -->
    <rect y="920" width="720" height="360" fill="url(#c6_floorPlanks)" stroke="${INK}" stroke-width="3"/>
    <g stroke="#160d08" stroke-width="3" opacity="0.8">
      <line x1="0" y1="990" x2="720" y2="990"/>
      <line x1="0" y1="1070" x2="720" y2="1070"/>
      <line x1="0" y1="1150" x2="720" y2="1150"/>
      <line x1="0" y1="1230" x2="720" y2="1230"/>
      <!-- Vertical plank offsets -->
      <line x1="160" y1="920" x2="160" y2="990"/><line x1="480" y1="920" x2="480" y2="990"/>
      <line x1="320" y1="990" x2="320" y2="1070"/><line x1="620" y1="990" x2="620" y2="1070"/>
      <line x1="190" y1="1070" x2="190" y2="1150"/><line x1="510" y1="1070" x2="510" y2="1150"/>
    </g>
    `;
}
sprite('c6_int_bg', CW, CH, 1, buildInteriorBg());

// ══════════════════════════════════════════════════════════════════════════════
// 3. ENTRANCE DOOR OVERLAYS (260 x 540)
// ══════════════════════════════════════════════════════════════════════════════
function buildDoor(state = 'closed') {
    if (state === 'open') {
        return `
        <!-- Door swung wide into warm bakery interior -->
        <defs>
          <radialGradient id="c6_doorSpill" cx="0.5" cy="0.5" r="0.6">
            <stop offset="0%" stop-color="#fff2cc" stop-opacity="0.95"/>
            <stop offset="60%" stop-color="#f39c12" stop-opacity="0.75"/>
            <stop offset="100%" stop-color="#d35400" stop-opacity="0.2"/>
          </radialGradient>
        </defs>
        <!-- Golden interior doorway glow -->
        <rect width="260" height="540" fill="url(#c6_doorSpill)"/>
        <!-- Door leaf angled open on left hinge -->
        <polygon points="10,40 60,70 60,510 10,530" fill="#3d2013" stroke="${INK}" stroke-width="3"/>
        <line x1="10" y1="140" x2="60" y2="160" stroke="#1b1c20" stroke-width="5"/>
        <line x1="10" y1="420" x2="60" y2="440" stroke="#1b1c20" stroke-width="5"/>
        `;
    }

    return `
    <!-- Solid Rustic Oak Door (Closed) -->
    <defs>
      <linearGradient id="c6_doorWood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#542e1b"/>
        <stop offset="50%" stop-color="#462515"/>
        <stop offset="100%" stop-color="#341b0f"/>
      </linearGradient>
    </defs>
    <!-- Door Leaf -->
    <rect width="260" height="540" rx="4" fill="url(#c6_doorWood)" stroke="${INK}" stroke-width="4"/>

    <!-- Vertical Oak Timber Planks -->
    <g stroke="#24130a" stroke-width="3.5">
      <line x1="65" y1="0" x2="65" y2="540"/>
      <line x1="130" y1="0" x2="130" y2="540"/>
      <line x1="195" y1="0" x2="195" y2="540"/>
    </g>

    <!-- Heavy Wrought Iron Strap Hinges with Bold Rivets -->
    <g fill="#1a1c22" stroke="${INK}" stroke-width="2.6">
      <rect x="0" y="80" width="220" height="26" rx="4"/>
      <circle cx="30" cy="93" r="5" fill="#57606f"/><circle cx="95" cy="93" r="5" fill="#57606f"/><circle cx="165" cy="93" r="5" fill="#57606f"/>

      <rect x="0" y="420" width="220" height="26" rx="4"/>
      <circle cx="30" cy="433" r="5" fill="#57606f"/><circle cx="95" cy="433" r="5" fill="#57606f"/><circle cx="165" cy="433" r="5" fill="#57606f"/>
    </g>

    <!-- Brass Round Handle & Iron Keyhole -->
    <circle cx="215" cy="270" r="14" fill="#f1c40f" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="215" cy="270" r="6" fill="#d68910"/>
    <rect x="207" y="300" width="16" height="28" rx="3" fill="#1b1c20" stroke="${INK}" stroke-width="2"/>
    <circle cx="215" cy="310" r="3.5" fill="#000000"/>
    <polygon points="213,310 217,310 219,322 211,322" fill="#000000"/>
    `;
}
sprite('c6_door_closed', 260, 540, 1, buildDoor('closed'));
sprite('c6_door_open', 260, 540, 1, buildDoor('open'));

// ══════════════════════════════════════════════════════════════════════════════
// 4. CAST-IRON DEADBOLT (200 x 60)
// ══════════════════════════════════════════════════════════════════════════════
function buildBolt(locked = false) {
    const barX = locked ? 10 : 80;
    return `
    <defs>
      <linearGradient id="c6_boltSteel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#57606f"/>
        <stop offset="50%" stop-color="#2f3542"/>
        <stop offset="100%" stop-color="#1e2227"/>
      </linearGradient>
    </defs>
    <!-- Left Iron Bracket -->
    <rect x="0" y="6" width="36" height="48" rx="4" fill="#2c3038" stroke="${INK}" stroke-width="2.6"/>
    <rect x="6" y="16" width="24" height="28" fill="#14171a"/>

    <!-- Right Iron Bracket -->
    <rect x="160" y="6" width="36" height="48" rx="4" fill="#2c3038" stroke="${INK}" stroke-width="2.6"/>
    <rect x="166" y="16" width="24" height="28" fill="#14171a"/>

    <!-- Sliding Solid Iron Bar with Knob -->
    <g transform="translate(${barX}, 14)">
      <rect x="0" y="0" width="115" height="32" rx="4" fill="url(#c6_boltSteel)" stroke="${INK}" stroke-width="2.6"/>
      <!-- Iron Handle Knob -->
      <rect x="50" y="-8" width="18" height="12" rx="3" fill="#747d8c" stroke="${INK}" stroke-width="2"/>
      <circle cx="59" cy="-8" r="8" fill="#a4b0be" stroke="${INK}" stroke-width="2"/>
    </g>
    `;
}
sprite('c6_bolt_unlocked', 200, 60, 1, buildBolt(false));
sprite('c6_bolt_locked', 200, 60, 1, buildBolt(true));

// ══════════════════════════════════════════════════════════════════════════════
// 5. BOB'S CANONICAL CHARACTER SPRITES
// ══════════════════════════════════════════════════════════════════════════════

// Head builder helper
function buildBobHead(expression = 'normal') {
    let eyesSvg = '';
    let browsSvg = '';
    let mouthSvg = '';

    if (expression === 'combat') {
        // Fierce combat determination: narrowing eyes, clenched teeth
        eyesSvg = `
          <ellipse cx="-18" cy="4" rx="10" ry="7.5" fill="#fff" stroke="${INK}" stroke-width="2.4"/>
          <circle cx="-16" cy="4" r="3.8" fill="#3d2616"/><circle cx="-16" cy="4" r="1.8" fill="#110b06"/>
          <circle cx="-13" cy="2" r="1.5" fill="#fff"/>

          <ellipse cx="18" cy="4" rx="10" ry="7.5" fill="#fff" stroke="${INK}" stroke-width="2.4"/>
          <circle cx="20" cy="4" r="3.8" fill="#3d2616"/><circle cx="20" cy="4" r="1.8" fill="#110b06"/>
          <circle cx="23" cy="2" r="1.5" fill="#fff"/>
        `;
        browsSvg = `
          <path d="M -30 -6 L -6 -1" stroke="${HAIR_D}" stroke-width="5" stroke-linecap="round"/>
          <path d="M 6 -1 L 30 -6" stroke="${HAIR_D}" stroke-width="5" stroke-linecap="round"/>
        `;
        mouthSvg = `
          <!-- Clenched teeth grimace -->
          <path d="M -16 22 L 16 22 Q 18 34 0 35 Q -18 34 -16 22 Z" fill="#2d1212" stroke="${INK}" stroke-width="2.4"/>
          <rect x="-12" y="22" width="24" height="6" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
          <line x1="-6" y1="22" x2="-6" y2="28" stroke="${INK}" stroke-width="1.2"/>
          <line x1="0" y1="22" x2="0" y2="28" stroke="${INK}" stroke-width="1.2"/>
          <line x1="6" y1="22" x2="6" y2="28" stroke="${INK}" stroke-width="1.2"/>
        `;
    } else if (expression === 'relief') {
        // Exhausted relief: closed content eyes, deep breath
        eyesSvg = `
          <path d="M -26 6 Q -18 14 -10 6" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <path d="M 10 6 Q 18 14 26 6" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <!-- Sweat drops -->
          <path d="M -32 -2 Q -38 6 -32 10 Q -26 6 -32 -2" fill="#74b9ff" stroke="${INK}" stroke-width="1.2"/>
        `;
        browsSvg = `
          <path d="M -28 -10 Q -18 -14 -8 -10" stroke="${HAIR_D}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
          <path d="M 8 -10 Q 18 -14 28 -10" stroke="${HAIR_D}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        `;
        mouthSvg = `
          <!-- Exhale mouth -->
          <ellipse cx="0" cy="24" rx="10" ry="12" fill="#2d1212" stroke="${INK}" stroke-width="2.2"/>
          <ellipse cx="0" cy="29" rx="6" ry="4" fill="#e84118"/>
        `;
    } else {
        // Urgent / Running
        eyesSvg = `
          <ellipse cx="-18" cy="4" rx="11" ry="12" fill="#fff" stroke="${INK}" stroke-width="2.4"/>
          <circle cx="-16" cy="4" r="4.2" fill="#3d2616"/><circle cx="-16" cy="4" r="1.8" fill="#110b06"/>
          <circle cx="-13" cy="2" r="1.6" fill="#fff"/>

          <ellipse cx="18" cy="4" rx="11" ry="12" fill="#fff" stroke="${INK}" stroke-width="2.4"/>
          <circle cx="20" cy="4" r="4.2" fill="#3d2616"/><circle cx="20" cy="4" r="1.8" fill="#110b06"/>
          <circle cx="23" cy="2" r="1.6" fill="#fff"/>
        `;
        browsSvg = `
          <path d="M -28 -12 Q -18 -20 -8 -12" stroke="${HAIR_D}" stroke-width="4.6" fill="none" stroke-linecap="round"/>
          <path d="M 8 -12 Q 18 -20 28 -12" stroke="${HAIR_D}" stroke-width="4.6" fill="none" stroke-linecap="round"/>
        `;
        mouthSvg = `
          <!-- Gasping / shouting mouth -->
          <ellipse cx="0" cy="24" rx="14" ry="14" fill="#2d1212" stroke="${INK}" stroke-width="2.4"/>
          <ellipse cx="0" cy="30" rx="8" ry="5" fill="#e84118"/>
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

    <!-- Chubby Cheek Bulges -->
    <path d="M -48 6 C -56 22 -36 48 0 49 C 36 48 56 22 48 6 C 54 -18 36 -46 0 -47 C -36 -46 -54 -18 -48 6 Z" fill="url(#c6_faceGrad)" stroke="${INK}" stroke-width="2.6"/>
    <!-- Double Chin Curve -->
    <path d="M -18 42 Q 0 50 18 42" stroke="${SKIN_D}" stroke-width="2.2" fill="none"/>
    <!-- Blush on Cheeks -->
    <ellipse cx="-26" cy="18" rx="14" ry="8" fill="#f07c6c" opacity="0.4"/>
    <ellipse cx="26" cy="18" rx="14" ry="8" fill="#f07c6c" opacity="0.4"/>

    <!-- Stubble on Jawline -->
    <g fill="#4d321d" opacity="0.45">
      <circle cx="-18" cy="34" r="1.2"/><circle cx="-12" cy="38" r="1.2"/><circle cx="-6" cy="41" r="1.3"/>
      <circle cx="0" cy="43" r="1.3"/><circle cx="6" cy="41" r="1.3"/><circle cx="12" cy="38" r="1.2"/><circle cx="18" cy="34" r="1.2"/>
    </g>

    <!-- Ears -->
    <ellipse cx="-48" cy="4" rx="7" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="48" cy="4" rx="7" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>

    <!-- Hair -->
    <path d="M -50 -12 Q -54 -46 0 -48 Q 54 -46 50 -12 Q 42 -26 30 -26 Q 16 -38 0 -36 Q -18 -38 -30 -26 Q -44 -26 -50 -12 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
    <path d="M -34 -30 Q -18 -39 0 -39 Q 18 -39 34 -30" stroke="${HAIR_L}" stroke-width="3" fill="none" opacity="0.75" stroke-linecap="round"/>

    <!-- Blue Headband -->
    <path d="M -48 -18 Q 0 -26 48 -18 L 46 -6 Q 0 -15 -46 -6 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2.2"/>
    <line x1="-44" y1="-12" x2="44" y2="-12" stroke="${BOB_BAND_L}" stroke-width="1.6" opacity="0.7"/>

    ${browsSvg}
    ${eyesSvg}

    <!-- Chubby Nose -->
    <path d="M -1 4 Q -3 13 0 15 Q 3 16 5 14" fill="none" stroke="${SKIN_D}" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="0" cy="12" rx="6" ry="3.5" fill="${SKIN_D}" opacity="0.28"/>

    ${mouthSvg}
    `;
}

// 5a. Bob Running (340 x 480)
function buildBobRun() {
    return `
    <!-- Contact Shadow -->
    <ellipse cx="170" cy="460" rx="90" ry="16" fill="#0c101a" opacity="0.55"/>

    <!-- Running Legs -->
    <path d="M 130 310 Q 90 380 70 440 L 105 450 Q 125 390 160 330 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
    <rect x="60" y="435" width="48" height="22" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>

    <path d="M 180 310 Q 230 370 260 415 L 235 435 Q 200 380 165 330 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
    <rect x="230" y="415" width="48" height="22" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>

    <!-- Dark Navy Shorts -->
    <path d="M 110 260 C 105 320 225 320 220 260 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="3"/>

    <!-- Chubby Torso & Cream Shirt -->
    <path d="M 85 140 C 60 210 70 280 170 280 C 270 280 280 210 255 140 Z" fill="${BOB_SHIRT}" stroke="${INK}" stroke-width="3.2"/>
    <!-- Potbelly Highlight and Creases -->
    <ellipse cx="170" cy="225" rx="55" ry="35" fill="#ffffff" opacity="0.35"/>
    <path d="M 125 210 Q 170 235 215 210" stroke="${BOB_SHIRT_D}" stroke-width="2.5" fill="none"/>

    <!-- Left Arm Holding Shotgun Forward -->
    <path d="M 100 160 Q 60 210 80 260" stroke="${SKIN}" stroke-width="26" stroke-linecap="round"/>
    <path d="M 100 160 Q 60 210 80 260" stroke="${INK}" stroke-width="3" fill="none"/>
    <!-- Double-Barrel Shotgun held in grip -->
    <g transform="translate(60, 240) rotate(-25)">
      <rect x="0" y="0" width="70" height="22" rx="3" fill="#6d3e1a" stroke="${INK}" stroke-width="2"/>
      <rect x="70" y="4" width="95" height="14" fill="#353b48" stroke="${INK}" stroke-width="2"/>
      <line x1="70" y1="11" x2="165" y2="11" stroke="#1e2227" stroke-width="1.5"/>
    </g>

    <!-- Head -->
    <g transform="translate(170, 95)">
      ${buildBobHead('urgent')}
    </g>
    `;
}
sprite('c6_bob_run', 340, 480, 1, buildBobRun());

// 5b. Bob Firing Shotgun (420 x 480)
function buildBobShotgunFire() {
    return `
    <!-- Contact Shadow -->
    <ellipse cx="190" cy="460" rx="110" ry="18" fill="#0c101a" opacity="0.6"/>

    <!-- Braced Combat Stance Legs -->
    <path d="M 120 310 L 90 440 L 130 445 L 155 330 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
    <rect x="80" y="435" width="52" height="22" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>

    <path d="M 220 310 L 270 435 L 310 425 L 255 320 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
    <rect x="270" y="420" width="52" height="22" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>

    <!-- Shorts -->
    <path d="M 100 260 C 95 320 255 320 250 260 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="3"/>

    <!-- Torso Leaning into recoil -->
    <path d="M 95 140 C 70 210 80 280 180 280 C 280 280 290 210 265 140 Z" fill="${BOB_SHIRT}" stroke="${INK}" stroke-width="3.2"/>
    <path d="M 135 210 Q 180 235 225 210" stroke="${BOB_SHIRT_D}" stroke-width="2.5" fill="none"/>

    <!-- Arms Aiming & Firing Double-Barrel Shotgun (Pointing Left towards burgers) -->
    <!-- Double-Barrel Shotgun -->
    <g transform="translate(140, 175) rotate(172)">
      <!-- Stock -->
      <path d="M 0 0 Q 70 -10 110 0 L 105 28 Q 60 35 0 20 Z" fill="#6d3e1a" stroke="${INK}" stroke-width="2.5"/>
      <!-- Receiver -->
      <rect x="105" y="2" width="40" height="22" rx="2" fill="#2f3542" stroke="${INK}" stroke-width="2.2"/>
      <!-- Double Steel Barrels -->
      <rect x="145" y="4" width="130" height="9" fill="#57606f" stroke="${INK}" stroke-width="2"/>
      <rect x="145" y="13" width="130" height="9" fill="#3d4451" stroke="${INK}" stroke-width="2"/>
      <line x1="145" y1="13" x2="275" y2="13" stroke="#111" stroke-width="1.8"/>

      <!-- Muzzle Flash Blast Wave directly from barrels -->
      <g transform="translate(285, 12)">
        <polygon points="0,-15 45,-35 25,-8 80,0 25,8 45,35 0,15" fill="#f1c40f" stroke="#e67e22" stroke-width="2"/>
        <circle cx="15" cy="0" r="14" fill="#ffffff"/>
        <!-- Spent Red Shotgun Shell flying out -->
        <g transform="translate(-140, -40) rotate(45)">
          <rect x="0" y="0" width="16" height="8" rx="2" fill="#e74c3c" stroke="${INK}" stroke-width="1.2"/>
          <rect x="0" y="0" width="4" height="8" fill="#f1c40f"/>
        </g>
      </g>
    </g>

    <!-- Arms Clamping Weapon -->
    <path d="M 230 160 Q 210 200 160 190" stroke="${SKIN}" stroke-width="24" stroke-linecap="round"/>
    <path d="M 230 160 Q 210 200 160 190" stroke="${INK}" stroke-width="3" fill="none"/>

    <!-- Head (Intense Combat) -->
    <g transform="translate(185, 95)">
      ${buildBobHead('combat')}
    </g>
    `;
}
sprite('c6_bob_shotgun', 420, 480, 1, buildBobShotgunFire());

// 5c. Bob Bolting the Door (340 x 480)
function buildBobBolting() {
    return `
    <ellipse cx="170" cy="460" rx="95" ry="16" fill="#0c101a" opacity="0.6"/>

    <!-- Solid Stance Legs -->
    <path d="M 120 310 L 105 440 L 145 445 L 155 330 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
    <rect x="100" y="435" width="48" height="22" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>

    <path d="M 185 310 L 210 440 L 250 435 L 220 320 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
    <rect x="210" y="430" width="48" height="22" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>

    <path d="M 95 260 C 90 320 245 320 240 260 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="3"/>

    <!-- Torso pressing forward against door -->
    <path d="M 90 140 C 70 210 80 280 170 280 C 260 280 270 210 250 140 Z" fill="${BOB_SHIRT}" stroke="${INK}" stroke-width="3.2"/>

    <!-- Arms Raised Forward Grasping the Iron Deadbolt -->
    <path d="M 115 160 Q 140 180 190 170" stroke="${SKIN}" stroke-width="24" stroke-linecap="round"/>
    <path d="M 115 160 Q 140 180 190 170" stroke="${INK}" stroke-width="3" fill="none"/>

    <path d="M 235 155 Q 220 185 180 180" stroke="${SKIN}" stroke-width="24" stroke-linecap="round"/>
    <path d="M 235 155 Q 220 185 180 180" stroke="${INK}" stroke-width="3" fill="none"/>

    <!-- Hands gripping the iron lever -->
    <circle cx="190" cy="175" r="14" fill="${SKIN}" stroke="${INK}" stroke-width="2.2"/>

    <!-- Head Grunting with Effort -->
    <g transform="translate(170, 95)">
      ${buildBobHead('combat')}
    </g>
    `;
}
sprite('c6_bob_bolting', 340, 480, 1, buildBobBolting());

// 5d. Bob Safe Relief (340 x 480)
function buildBobRelief() {
    return `
    <ellipse cx="170" cy="460" rx="90" ry="16" fill="#0c101a" opacity="0.6"/>

    <!-- Relaxed Legs Slumped Back -->
    <path d="M 125 310 L 105 440 L 145 445 L 155 330 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
    <rect x="100" y="435" width="48" height="22" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>

    <path d="M 185 310 L 205 440 L 245 435 L 215 320 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
    <rect x="205" y="430" width="48" height="22" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>

    <path d="M 95 260 C 90 320 245 320 240 260 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="3"/>
    <path d="M 90 140 C 70 210 80 280 170 280 C 260 280 270 210 250 140 Z" fill="${BOB_SHIRT}" stroke="${INK}" stroke-width="3.2"/>

    <!-- Right Arm Wiping Forehead Sweat -->
    <path d="M 230 160 Q 250 110 200 95" stroke="${SKIN}" stroke-width="22" stroke-linecap="round"/>
    <path d="M 230 160 Q 250 110 200 95" stroke="${INK}" stroke-width="3" fill="none"/>

    <!-- Left Arm Resting on Knee / Thigh -->
    <path d="M 110 160 Q 90 220 120 270" stroke="${SKIN}" stroke-width="22" stroke-linecap="round"/>
    <path d="M 110 160 Q 90 220 120 270" stroke="${INK}" stroke-width="3" fill="none"/>

    <!-- Head in Relief with Warm Glow -->
    <g transform="translate(170, 95)">
      ${buildBobHead('relief')}
    </g>
    `;
}
sprite('c6_bob_relief', 340, 480, 1, buildBobRelief());

// ══════════════════════════════════════════════════════════════════════════════
// 6. ENEMY BURGER HORDE & BLASTED SPRITES
// ══════════════════════════════════════════════════════════════════════════════

// 6a. Chasing Burger Horde (440 x 300)
function buildBurgerHorde() {
    return `
    <!-- Contact Shadows -->
    <ellipse cx="140" cy="270" rx="70" ry="14" fill="#0b0e14" opacity="0.6"/>
    <ellipse cx="320" cy="280" rx="80" ry="15" fill="#0b0e14" opacity="0.6"/>

    <!-- Rear Burger (Right side, elevated) -->
    <g transform="translate(320, 160) scale(0.95)">
      <!-- Legs -->
      <path d="M -30 60 L -45 105 L -25 110 L -10 65 Z" fill="#2d3436" stroke="${INK}" stroke-width="2.4"/>
      <path d="M 20 60 L 45 100 L 65 95 L 35 55 Z" fill="#2d3436" stroke="${INK}" stroke-width="2.4"/>
      <!-- Bottom Bun -->
      <path d="M -65 40 Q 0 55 65 40 Q 65 65 0 65 Q -65 65 -65 40 Z" fill="#c87a32" stroke="${INK}" stroke-width="3"/>
      <!-- Patty with Grill Marks -->
      <path d="M -70 20 Q 0 30 70 20 L 68 40 Q 0 48 -68 40 Z" fill="#4d2812" stroke="${INK}" stroke-width="3"/>
      <!-- Cheese Slices -->
      <polygon points="-50,30 -20,48 -10,32" fill="#f1c40f" stroke="${INK}" stroke-width="2"/>
      <polygon points="10,32 30,52 45,30" fill="#f1c40f" stroke="${INK}" stroke-width="2"/>
      <!-- Top Bun with Furious Eyes -->
      <path d="M -75 22 Q 0 -45 75 22 Q 40 28 0 28 Q -40 28 -75 22 Z" fill="#e67e22" stroke="${INK}" stroke-width="3.2"/>
      <circle cx="-25" cy="-2" r="5" fill="#f5cd79"/><circle cx="20" cy="-6" r="5" fill="#f5cd79"/>
      <!-- Angry Red Eyes -->
      <ellipse cx="-22" cy="10" rx="9" ry="11" fill="#c0392b" stroke="${INK}" stroke-width="2"/>
      <circle cx="-20" cy="10" r="3.5" fill="#f1c40f"/>
      <ellipse cx="22" cy="10" rx="9" ry="11" fill="#c0392b" stroke="${INK}" stroke-width="2"/>
      <circle cx="20" cy="10" r="3.5" fill="#f1c40f"/>
      <!-- Mouth with sharp jagged teeth -->
      <path d="M -30 24 Q 0 35 30 24 Z" fill="#2d1212" stroke="${INK}" stroke-width="2"/>
      <polygon points="-20,24 -15,30 -10,24" fill="#ffffff"/>
      <polygon points="10,24 15,30 20,24" fill="#ffffff"/>
    </g>

    <!-- Front Mutant Burger (Left, lunging forward) -->
    <g transform="translate(140, 140)">
      <!-- Lunging Legs -->
      <path d="M -25 70 Q -65 110 -80 125 L -60 135 Q -40 100 -5 70 Z" fill="#1e272e" stroke="${INK}" stroke-width="2.6"/>
      <path d="M 25 70 Q 55 105 80 120 L 95 110 Q 65 90 40 65 Z" fill="#1e272e" stroke="${INK}" stroke-width="2.6"/>
      <!-- Bottom Bun -->
      <path d="M -75 45 Q 0 62 75 45 Q 78 72 0 72 Q -78 72 -75 45 Z" fill="#c87a32" stroke="${INK}" stroke-width="3.2"/>
      <!-- Patty -->
      <path d="M -80 22 Q 0 34 80 22 L 78 45 Q 0 54 -78 45 Z" fill="#4d2812" stroke="${INK}" stroke-width="3.2"/>
      <!-- Lettuce frills -->
      <path d="M -75 24 Q -60 38 -45 25 Q -30 38 -15 25 Q 0 38 15 25 Q 30 38 45 25 Q 60 38 75 24" fill="#2ed573" stroke="${INK}" stroke-width="2"/>
      <!-- Top Bun -->
      <path d="M -85 24 Q 0 -55 85 24 Q 45 30 0 30 Q -45 30 -85 24 Z" fill="#e67e22" stroke="${INK}" stroke-width="3.4"/>
      <!-- Sesame seeds -->
      <ellipse cx="-45" cy="-6" rx="5" ry="3" fill="#f5cd79" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="-15" cy="-22" rx="5" ry="3" fill="#f5cd79" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="25" cy="-18" rx="5" ry="3" fill="#f5cd79" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="50" cy="-4" rx="5" ry="3" fill="#f5cd79" stroke="${INK}" stroke-width="1.2"/>
      <!-- Wild Monster Eyes with Slit Pupils -->
      <ellipse cx="-28" cy="8" rx="12" ry="14" fill="#e74c3c" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="-26" cy="8" r="4.5" fill="#f1c40f"/><ellipse cx="-26" cy="8" rx="2" ry="4.5" fill="#111"/>

      <ellipse cx="28" cy="8" rx="12" ry="14" fill="#e74c3c" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="26" cy="8" r="4.5" fill="#f1c40f"/><ellipse cx="26" cy="8" rx="2" ry="4.5" fill="#111"/>

      <!-- Wide snarling mouth with dripping green radioactive relish -->
      <path d="M -40 26 Q 0 45 40 26 Z" fill="#2d1212" stroke="${INK}" stroke-width="2.4"/>
      <polygon points="-28,26 -20,36 -12,26" fill="#ffffff"/>
      <polygon points="-4,26 0,38 4,26" fill="#ffffff"/>
      <polygon points="12,26 20,36 28,26" fill="#ffffff"/>
      <path d="M -15 35 Q -10 52 -12 55" stroke="#2ed573" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    </g>
    `;
}
sprite('c6_burger_horde', 440, 300, 1, buildBurgerHorde());

// 6b. Burgers Blasted Apart by Shotgun (460 x 340)
function buildBurgerBlast() {
    return `
    <!-- Flying Burger Parts tumbling backward -->
    <g transform="translate(230, 170)">
      <!-- Blown Apart Bun Top (Tumbling upper right) -->
      <g transform="translate(110, -60) rotate(45)">
        <path d="M -60 15 Q 0 -45 60 15 Z" fill="#e67e22" stroke="${INK}" stroke-width="3"/>
        <ellipse cx="-20" cy="-8" rx="4" ry="2" fill="#f5cd79"/>
        <ellipse cx="15" cy="-14" rx="4" ry="2" fill="#f5cd79"/>
      </g>

      <!-- Broken Patty Chunks (Center) -->
      <g transform="translate(-10, -10) rotate(-25)">
        <polygon points="-45,-15 10,-25 35,5 -20,25" fill="#4d2812" stroke="${INK}" stroke-width="3"/>
        <polygon points="20,-5 65,-18 55,25 15,18" fill="#5c341e" stroke="${INK}" stroke-width="2.5"/>
      </g>

      <!-- Flying Pickle Slice -->
      <g transform="translate(-90, -70) rotate(35)">
        <circle cx="0" cy="0" r="22" fill="#2ed573" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="0" cy="0" r="14" fill="#26af5f" stroke="#1b7a42" stroke-width="1.5" stroke-dasharray="3,3"/>
      </g>

      <!-- Flying Tomato Wedge -->
      <g transform="translate(80, 80) rotate(-60)">
        <path d="M -30 0 A 30 30 0 0 1 30 0 Z" fill="#e74c3c" stroke="${INK}" stroke-width="2.4"/>
        <ellipse cx="0" cy="10" rx="8" ry="5" fill="#c0392b"/>
      </g>

      <!-- Knocked Back Tumbling Burger Body (Lower Left) -->
      <g transform="translate(-110, 50) rotate(-40)">
        <path d="M -50 30 Q 0 45 50 30 Q 52 50 0 50 Q -52 50 -50 30 Z" fill="#c87a32" stroke="${INK}" stroke-width="2.8"/>
        <!-- Dizzy X Eyes -->
        <g stroke="#ffffff" stroke-width="3" stroke-linecap="round">
          <line x1="-24" y1="-5" x2="-12" y2="5"/><line x1="-12" y1="-5" x2="-24" y2="5"/>
          <line x1="12" y1="-5" x2="24" y2="5"/><line x1="24" y1="-5" x2="12" y2="5"/>
        </g>
      </g>

      <!-- Smoke & Blast Dust Puffs -->
      <circle cx="-30" cy="-20" r="35" fill="#ecf0f1" opacity="0.45"/>
      <circle cx="40" cy="-10" r="45" fill="#dfe6e9" opacity="0.5"/>
      <circle cx="10" cy="40" r="30" fill="#b2bec3" opacity="0.4"/>
    </g>
    `;
}
sprite('c6_burger_blast', 460, 340, 1, buildBurgerBlast());

// 6c. Burgers Pressed Against Window Pane (300 x 360)
function buildBurgerWindow() {
    return `
    <!-- Burgers smushed against exterior glass from outside -->
    <g transform="translate(150, 180)">
      <!-- Smushed Face 1 -->
      <g transform="translate(-40, -40)">
        <ellipse cx="0" cy="0" rx="65" ry="55" fill="#e67e22" stroke="${INK}" stroke-width="3"/>
        <!-- Patty rim -->
        <ellipse cx="0" cy="25" rx="55" ry="18" fill="#4d2812"/>
        <!-- Smushed Yellow Eyes against glass -->
        <ellipse cx="-20" cy="-8" rx="16" ry="14" fill="#f1c40f" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="-18" cy="-8" r="4" fill="#e74c3c"/>

        <ellipse cx="20" cy="-8" rx="16" ry="14" fill="#f1c40f" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="18" cy="-8" r="4" fill="#e74c3c"/>

        <!-- Smushed Mouth with Yellow Mustard splatter against glass -->
        <ellipse cx="0" cy="18" rx="26" ry="12" fill="#2d1212" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="4" cy="22" rx="18" ry="6" fill="#f39c12" opacity="0.8"/>
      </g>

      <!-- Smushed Face 2 (Behind/Right) -->
      <g transform="translate(50, 45)">
        <ellipse cx="0" cy="0" rx="55" ry="48" fill="#c87a32" stroke="${INK}" stroke-width="3"/>
        <ellipse cx="-15" cy="-6" rx="12" ry="11" fill="#e74c3c" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="18" cy="-6" rx="12" ry="11" fill="#e74c3c" stroke="${INK}" stroke-width="2.2"/>
        <polygon points="-12,12 0,22 12,12" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
      </g>
    </g>
    `;
}
sprite('c6_burger_window', 300, 360, 1, buildBurgerWindow());

// ══════════════════════════════════════════════════════════════════════════════
// 7. INTERACTIVE QTE BUTTONS & FX
// ══════════════════════════════════════════════════════════════════════════════

// 7a. Muzzle Flash Radial Burst (600 x 600)
function buildMuzzleFlash() {
    return `
    <defs>
      <radialGradient id="c6_flashGrad" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="35%" stop-color="#fff275"/>
        <stop offset="70%" stop-color="#ff9f1a"/>
        <stop offset="100%" stop-color="#ff3838" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g transform="translate(300, 300)">
      <!-- Outer Flame Spikes -->
      <polygon points="0,-270 40,-80 260,-120 75,-25 280,0 75,25 260,120 40,80 0,270 -40,80 -260,120 -75,25 -280,0 -75,-25 -260,-120 -40,-80" fill="url(#c6_flashGrad)"/>
      <!-- Inner White Star -->
      <polygon points="0,-160 25,-40 160,0 25,40 0,160 -25,40 -160,0 -25,-40" fill="#ffffff"/>
      <circle cx="0" cy="0" r="45" fill="#ffffff"/>
    </g>
    `;
}
sprite('c6_muzzle_flash', 600, 600, 1, buildMuzzleFlash());

// 7b. QTE Fire Prompt (360 x 100)
function buildQteFire() {
    return `
    <!-- Pulsating Tactical Fire Button -->
    <rect x="6" y="6" width="348" height="88" rx="22" fill="#1b0b0b" stroke="#e74c3c" stroke-width="4.5"/>
    <rect x="14" y="14" width="332" height="72" rx="16" fill="#c0392b" stroke="#f39c12" stroke-width="2"/>

    <!-- Crosshair / Reticle Icon on Left -->
    <g transform="translate(55, 50)" stroke="#ffffff" stroke-width="3" fill="none">
      <circle cx="0" cy="0" r="18"/>
      <circle cx="0" cy="0" r="6" fill="#ffffff"/>
      <line x1="-24" y1="0" x2="-18" y2="0"/><line x1="18" y1="0" x2="24" y2="0"/>
      <line x1="0" y1="-24" x2="0" y2="-18"/><line x1="0" y1="18" x2="0" y2="24"/>
    </g>

    <!-- Main Text "ТАП: ОГОНЬ!" -->
    <text x="210" y="58" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="28" fill="#ffffff" stroke="${INK}" stroke-width="1.5" text-anchor="middle" letter-spacing="2">ТАП: ОГОНЬ!</text>
    `;
}
sprite('c6_qte_fire', 360, 100, 1, buildQteFire());

// 7c. QTE Bolt Prompt (360 x 100)
function buildQteBolt() {
    return `
    <!-- Heavy Iron Bolt Slide Button -->
    <rect x="6" y="6" width="348" height="88" rx="22" fill="#0c121e" stroke="#3898ec" stroke-width="4.5"/>
    <rect x="14" y="14" width="332" height="72" rx="16" fill="#1e3799" stroke="#70a1ff" stroke-width="2"/>

    <!-- Padlock / Bolt Icon on Left -->
    <g transform="translate(55, 50)" stroke="#ffffff" stroke-width="2.8" fill="none">
      <rect x="-14" y="-4" width="28" height="24" rx="4" fill="#f1c40f" stroke="${INK}" stroke-width="2"/>
      <path d="M -9 -4 L -9 -14 Q 0 -22 9 -14 L 9 -4" stroke="#ffffff" stroke-width="3.5"/>
      <circle cx="0" cy="6" r="3.5" fill="#1e272e"/>
    </g>

    <!-- Main Text "ТАП: ЗАСОВ!" -->
    <text x="210" y="58" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="28" fill="#ffffff" stroke="${INK}" stroke-width="1.5" text-anchor="middle" letter-spacing="2">ТАП: ЗАСОВ!</text>
    `;
}
sprite('c6_qte_bolt', 360, 100, 1, buildQteBolt());

// ══════════════════════════════════════════════════════════════════════════════
// 8. DIALOGUE PANEL & ARROW (Clean Comic Vector)
// ══════════════════════════════════════════════════════════════════════════════
function buildPanel() {
    return `
    <rect width="660" height="150" rx="14" fill="#0b101c" fill-opacity="0.94" stroke="#3898ec" stroke-width="2.6"/>
    `;
}
sprite('c6_panel', 660, 150, 1, buildPanel());

function buildArrow() {
    return `
    <polygon points="4,6 24,28 44,6" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
    `;
}
sprite('c6_arrow', 48, 36, 1, buildArrow());

// ══════════════════════════════════════════════════════════════════════════════
// RENDER & ATLAS ASSEMBLY
// ══════════════════════════════════════════════════════════════════════════════
const atlasEntries = [];
const luaMeta = [];

console.log('Rendering Cutscene 6 visual assets at benchmark quality...');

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
    console.log(`Rendered: ${name.padEnd(25)} ${pngData.width}x${pngData.height}`);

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

console.log(`\nSuccessfully rendered ${Object.keys(sprites).length} sprites for Cutscene 6!`);
