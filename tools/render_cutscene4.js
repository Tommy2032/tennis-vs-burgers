// tools/render_cutscene4.js
// Visual asset generator for Cutscene 4: "Tea & Bob's Story in the Cabin"
// Generates all 25 sprites for Cutscene 4 at benchmark Cutscene 1 fidelity.
// Usage: node tools/render_cutscene4.js

const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const OUT = path.join(__dirname, '..', 'assets', 'cutscenes', 'cutscene4');
const LUA_DIR = path.join(__dirname, '..', 'main', 'cutscenes', 'cutscene4');
fs.mkdirSync(OUT, { recursive: true });

const CW = 720;
const CH = 1280;

const INK = '#140c06';
const ARM_OUTLINE = '#2B1B12';
const ARM_STROKE = 2.6;
const SKIN = '#f2c49b', SKIN_D = '#d79c72', SKIN_L = '#ffe0bf';
const SHIRT = '#ece8de', SHIRT_D = '#bdb5a5';
const HAIR = '#6e4426', HAIR_D = '#47291a', HAIR_L = '#9a6338';
const BOB_BAND = '#3898ec', BOB_SHIRT = '#f4f2ec';
const SLEEVE_SHADOW = '#d4b896';

const sprites = {};
function sprite(name, w, h, res, body) {
    sprites[name] = { w, h, res, body };
}

// ══════════════════════════════════════════════════════════════════════════════
// 1. COZY CABIN BACKGROUND (720 x 1280)
// ══════════════════════════════════════════════════════════════════════════════
function buildCutscene4Bg() {
    let logs = '';
    for (let y = 0; y < 1280; y += 48) {
        logs += `
        <rect y="${y}" width="720" height="48" fill="#3a2213"/>
        <line x1="0" y1="${y}" x2="720" y2="${y}" stroke="#1e1008" stroke-width="3"/>
        <line x1="0" y1="${y + 3}" x2="720" y2="${y + 3}" stroke="#52321c" stroke-width="1.8" opacity="0.6"/>
        <line x1="0" y1="${y + 46}" x2="720" y2="${y + 46}" stroke="#140804" stroke-width="2.5"/>
        `;
    }

    let bricks = '';
    for (let r = 0; r < 28; r++) {
        const by = 160 + r * 20;
        const offset = (r % 2) * 22;
        for (let bx = -15 + offset; bx < 115; bx += 40) {
            bricks += `<rect x="${bx}" y="${by}" width="36" height="17" rx="1.5" fill="#2a2422" stroke="#141110" stroke-width="1.4"/>
            <line x1="${bx + 2}" y1="${by + 2}" x2="${bx + 34}" y2="${by + 2}" stroke="#3d3430" stroke-width="1.2" opacity="0.6"/>`;
        }
    }

    return `
    <defs>
      <radialGradient id="c4_hearthGlow" cx="0.08" cy="0.52" r="0.45">
        <stop offset="0%" stop-color="#ff7a18" stop-opacity="0.55"/>
        <stop offset="35%" stop-color="#d64008" stop-opacity="0.30"/>
        <stop offset="70%" stop-color="#801c00" stop-opacity="0.10"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="c4_nightSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#050814"/>
        <stop offset="60%" stop-color="#0e172a"/>
        <stop offset="100%" stop-color="#18243d"/>
      </linearGradient>
      <!-- Deep shadow gradient on the wall behind the table so table contrast is high -->
      <linearGradient id="c4_wallShadowBehindTable" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000000" stop-opacity="0"/>
        <stop offset="40%" stop-color="#0a0503" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#080402" stop-opacity="0.95"/>
      </linearGradient>
    </defs>

    <!-- Warm Horizontal Timber Walls -->
    ${logs}

    <!-- Deep shadow band on wall immediately behind table -->
    <rect y="600" width="720" height="150" fill="url(#c4_wallShadowBehindTable)"/>

    <!-- Left Stone Fireplace -->
    <g id="fireplace">
      <rect x="0" y="140" width="115" height="600" fill="#1b1716" stroke="${INK}" stroke-width="3"/>
      ${bricks}
      <rect x="0" y="140" width="125" height="18" rx="2" fill="#3a2213" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="25" cy="132" rx="5" ry="8" fill="#eae4d4" stroke="${INK}" stroke-width="1.5"/>
      <polygon points="25,124 27,118 24,115 23,124" fill="#ffb424"/>
      <circle cx="25" cy="118" r="4" fill="#ffe066" opacity="0.4"/>
      <rect x="52" y="106" width="32" height="34" rx="4" fill="#5c381e" stroke="${INK}" stroke-width="2"/>
      <circle cx="68" cy="123" r="11" fill="#f4ebd0" stroke="${INK}" stroke-width="1.5"/>
      <line x1="68" y1="123" x2="68" y2="116" stroke="${INK}" stroke-width="1.8"/>
      <line x1="68" y1="123" x2="74" y2="123" stroke="${INK}" stroke-width="1.8"/>
      <path d="M 0 540 Q 55 510 105 540 L 105 740 L 0 740 Z" fill="#0f0703" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="48" cy="710" rx="38" ry="14" fill="#e23808" opacity="0.85"/>
      <ellipse cx="52" cy="705" rx="25" ry="9" fill="#ff9914" opacity="0.9"/>
      <polygon points="22,710 35,660 48,705" fill="#ff4008"/>
      <polygon points="40,705 54,640 68,700" fill="#ffc018"/>
      <polygon points="60,705 72,665 84,705" fill="#ff7008"/>
    </g>

    <!-- Warm Fireplace Ambient Glow on Left Wall -->
    <rect width="720" height="1280" fill="url(#c4_hearthGlow)"/>

    <!-- Double Window (centered at x = 330, y = 116..356) -->
    <g id="window">
      <rect x="200" y="116" width="260" height="240" rx="4" fill="#2d1a0e" stroke="${INK}" stroke-width="3.5"/>
      <rect x="210" y="126" width="240" height="220" rx="2" fill="url(#c4_nightSky)"/>
      <path d="M 210 346 L 230 295 L 240 315 L 260 260 L 274 285 L 294 230 L 312 305 L 334 250 L 357 310 L 380 220 L 400 275 L 422 210 L 444 280 L 450 250 L 450 346 Z" fill="#060c18"/>
      <circle cx="235" cy="155" r="1.8" fill="#ffffff" opacity="0.9"/>
      <circle cx="285" cy="140" r="2.2" fill="#ffffff" opacity="0.85"/>
      <circle cx="340" cy="168" r="1.6" fill="#ffffff" opacity="0.75"/>
      <circle cx="395" cy="145" r="2.4" fill="#ffffff" opacity="0.9"/>
      <circle cx="430" cy="180" r="1.5" fill="#ffffff" opacity="0.8"/>
      <path d="M 410 136 A 16 16 0 0 0 422 166 A 13 13 0 0 1 410 136 Z" fill="#f8eed2" opacity="0.9"/>
      <rect x="325" y="126" width="10" height="220" fill="#2d1a0e" stroke="${INK}" stroke-width="1.8"/>
      <rect x="210" y="231" width="240" height="10" fill="#2d1a0e" stroke="${INK}" stroke-width="1.8"/>
      <rect x="192" y="354" width="276" height="16" rx="3" fill="#422716" stroke="${INK}" stroke-width="2.4"/>
      <path d="M 200 122 Q 220 200 212 270 Q 204 260 200 260 Z" fill="#7a2a27" stroke="${INK}" stroke-width="2"/>
      <path d="M 200 265 Q 224 265 204 350 L 200 350 Z" fill="#7a2a27" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="212" cy="265" rx="5" ry="7" fill="#d99841" stroke="${INK}" stroke-width="1.2"/>
      <path d="M 460 122 Q 440 200 448 270 Q 456 260 460 260 Z" fill="#7a2a27" stroke="${INK}" stroke-width="2"/>
      <path d="M 460 265 Q 436 265 456 350 L 460 350 Z" fill="#7a2a27" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="448" cy="265" rx="5" ry="7" fill="#d99841" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- Shelf on Right -->
    <g id="shelf">
      <rect x="570" y="215" width="130" height="14" rx="2" fill="#4a2c17" stroke="${INK}" stroke-width="2.2"/>
      <polygon points="585,229 599,229 585,255" fill="#24140a" stroke="${INK}" stroke-width="1.5"/>
      <polygon points="675,229 689,229 675,255" fill="#24140a" stroke="${INK}" stroke-width="1.5"/>
      <rect x="587" y="182" width="24" height="33" rx="4" fill="#2d5226" stroke="${INK}" stroke-width="1.8"/>
      <rect x="590" y="176" width="18" height="6" rx="2" fill="#bf8f34" stroke="${INK}" stroke-width="1.2"/>
      <rect x="625" y="172" width="34" height="43" rx="2" fill="#704e2e" stroke="${INK}" stroke-width="2"/>
      <rect x="629" y="176" width="26" height="35" fill="#ded4be"/>
      <circle cx="642" cy="188" r="6" fill="#442a16"/>
    </g>

    <!-- Bob's Chair Backrest (Left: centered at x = 170, y = 380..680) -->
    <g id="bob_chair_back">
      <rect x="83" y="380" width="18" height="300" rx="4" fill="#3e2514" stroke="${INK}" stroke-width="2.5"/>
      <rect x="239" y="380" width="18" height="300" rx="4" fill="#3e2514" stroke="${INK}" stroke-width="2.5"/>
      <rect x="75" y="390" width="190" height="38" rx="5" fill="#52321a" stroke="${INK}" stroke-width="2.5"/>
      <rect x="89" y="445" width="162" height="28" rx="3" fill="#462a14" stroke="${INK}" stroke-width="2.2"/>
      <rect x="89" y="495" width="162" height="28" rx="3" fill="#462a14" stroke="${INK}" stroke-width="2.2"/>
    </g>

    <!-- Tom's Chair Backrest (Right: centered at x = 490, y = 380..680) -->
    <g id="tom_chair_back">
      <rect x="402" y="380" width="18" height="300" rx="4" fill="#3e2514" stroke="${INK}" stroke-width="2.5"/>
      <rect x="560" y="380" width="18" height="300" rx="4" fill="#3e2514" stroke="${INK}" stroke-width="2.5"/>
      <rect x="394" y="390" width="192" height="38" rx="5" fill="#52321a" stroke="${INK}" stroke-width="2.5"/>
      <rect x="408" y="445" width="164" height="28" rx="3" fill="#462a14" stroke="${INK}" stroke-width="2.2"/>
      <rect x="408" y="495" width="164" height="28" rx="3" fill="#462a14" stroke="${INK}" stroke-width="2.2"/>
    </g>
    `;
}
sprite('c4_bg', 720, 1280, 1, buildCutscene4Bg());

// ══════════════════════════════════════════════════════════════════════════════
// 2. LEGS UNDER THE TABLE (720 x 280)
// ══════════════════════════════════════════════════════════════════════════════
function buildCutscene4Legs() {
    return `
    <defs>
      <linearGradient id="c4_legsShadow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#050201" stop-opacity="0.96"/>
        <stop offset="35%" stop-color="#0c0604" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="#0c0604" stop-opacity="0.35"/>
      </linearGradient>
    </defs>

    <!-- Bob's Legs on Left (centered at x = 170) -->
    <g id="bob_legs" opacity="0.88">
      <path d="M 110 10 Q 165 2 230 10 L 235 75 Q 210 85 185 80 L 170 70 L 155 80 Q 130 85 105 75 Z" fill="#203554" stroke="${INK}" stroke-width="2.4"/>
      <path d="M 118 78 Q 140 75 156 78 L 152 175 L 122 175 Z" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>
      <path d="M 184 78 Q 205 75 222 78 L 218 175 L 188 175 Z" fill="${SKIN_D}" stroke="${INK}" stroke-width="2"/>
      <path d="M 110 175 L 160 175 L 165 220 Q 155 230 120 230 Q 105 225 110 175 Z" fill="#3a2213" stroke="${INK}" stroke-width="2.4"/>
      <path d="M 176 175 L 226 175 L 231 220 Q 221 230 186 230 Q 171 225 176 175 Z" fill="#3a2213" stroke="${INK}" stroke-width="2.4"/>
      <rect x="108" y="220" width="56" height="8" rx="2" fill="#180e07"/>
      <rect x="174" y="220" width="56" height="8" rx="2" fill="#180e07"/>
      <path d="M 125 185 L 145 185 M 126 195 L 144 195 M 128 205 L 142 205" stroke="#180e07" stroke-width="2"/>
      <path d="M 191 185 L 211 185 M 192 195 L 210 195 M 194 205 L 208 205" stroke="#180e07" stroke-width="2"/>
    </g>

    <!-- Tom's Legs on Right (centered at x = 490) -->
    <g id="tom_legs" opacity="0.88">
      <path d="M 430 10 Q 490 2 550 10 L 555 80 Q 530 90 505 85 L 490 75 L 475 85 Q 450 90 425 80 Z" fill="#288c42" stroke="${INK}" stroke-width="2.4"/>
      <path d="M 432 14 L 430 76" stroke="#ffffff" stroke-width="3" fill="none"/>
      <path d="M 548 14 L 550 76" stroke="#ffffff" stroke-width="3" fill="none"/>

      <path d="M 438 82 Q 460 80 474 82 L 470 170 L 442 170 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M 506 82 Q 526 80 542 82 L 538 170 L 510 170 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M 456 110 Q 452 135 456 155" stroke="${SKIN_D}" stroke-width="1.6" fill="none"/>
      <path d="M 524 110 Q 520 135 524 155" stroke="${SKIN_D}" stroke-width="1.6" fill="none"/>

      <rect x="440" y="170" width="32" height="30" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <rect x="440" y="178" width="32" height="5" fill="#d83a2a"/>
      <rect x="508" y="170" width="32" height="30" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <rect x="508" y="178" width="32" height="5" fill="#d83a2a"/>

      <path d="M 432 200 L 480 200 L 485 225 Q 475 235 440 235 Q 425 230 432 200 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
      <path d="M 500 200 L 548 200 L 553 225 Q 543 235 508 235 Q 493 230 500 200 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
      <rect x="430" y="225" width="56" height="8" rx="2" fill="#2d2218"/>
      <rect x="498" y="225" width="56" height="8" rx="2" fill="#2d2218"/>
      <path d="M 445 204 L 465 204 M 446 212 L 464 212" stroke="#d83a2a" stroke-width="2.2"/>
      <path d="M 513 204 L 533 204 M 514 212 L 532 212" stroke="#d83a2a" stroke-width="2.2"/>
    </g>

    <!-- Deep Ambient Under-Table Shadow Overlay -->
    <rect width="720" height="280" fill="url(#c4_legsShadow)"/>
    `;
}
sprite('c4_legs', 720, 280, 1, buildCutscene4Legs());

// ══════════════════════════════════════════════════════════════════════════════
// 3. BOB CHARACTER BODY (HEAD + TORSO: 260 x 280)
// ══════════════════════════════════════════════════════════════════════════════
function buildBobBody(pose) {
    const isTalk = pose === 'talk';
    const isSerious = pose === 'serious';
    const isSip = pose === 'sip';

    const eyeR = isSerious ? 4.2 : 4.6;
    const eyeDown = isSip ? 2 : 0;

    const brows = isSerious ? `
      <!-- Deep Troubled / Furrowed Eyebrows -->
      <path d="M -34 -8 Q -20 -18 -6 -10" stroke="${HAIR_D}" stroke-width="4.8" fill="none" stroke-linecap="round"/>
      <path d="M 6 -10 Q 20 -18 34 -8" stroke="${HAIR_D}" stroke-width="4.8" fill="none" stroke-linecap="round"/>
      <path d="M -7 -14 L -4 -7 M 4 -7 L 7 -14" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
    ` : `
      <!-- Serious Attentive Eyebrows -->
      <path d="M -32 -9 Q -18 -15 -8 -11" stroke="${HAIR_D}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M 8 -11 Q 18 -15 32 -9" stroke="${HAIR_D}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    `;

    // Solemn, non-smiling mouth
    const mouth = isTalk ? `
      <!-- Weary, calm parted talking mouth (NO big smile!) -->
      <path d="M -10 22 Q 0 20 10 22 Q 8 26 0 26 Q -8 26 -10 22 Z" fill="#2d1212" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="0" cy="24" rx="4" ry="1.5" fill="#a0444c"/>
      <path d="M -12 22 L -14 24 M 12 22 L 14 24" stroke="${SKIN_D}" stroke-width="1.6" stroke-linecap="round"/>
    ` : (isSerious ? `
      <!-- Somber, weary downturned line -->
      <path d="M -13 24 Q 0 21 13 24" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M -8 28 Q 0 26 8 28" fill="none" stroke="${SKIN_D}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M -14 24 L -16 27 M 14 24 L 16 27" stroke="${SKIN_D}" stroke-width="1.8" stroke-linecap="round"/>
    ` : `
      <ellipse cx="0" cy="23" rx="5" ry="3.5" fill="#2d100d" stroke="${INK}" stroke-width="2"/>
    `);

    return `
    <defs>
      <linearGradient id="c4_bobShirt_${pose}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#f8f6f0"/>
        <stop offset="50%" stop-color="${BOB_SHIRT}"/>
        <stop offset="100%" stop-color="#ded8cb"/>
      </linearGradient>
      <radialGradient id="c4_bobFace_${pose}" cx="0.45" cy="0.45" r="0.6">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="60%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </radialGradient>
    </defs>

    <!-- Muscular Neck (drawn FIRST, seamlessly joins head to collar with zero horizontal gap) -->
    <path d="M 102 96 L 100 142 L 160 142 L 158 96 Z" fill="${SKIN_D}"/>
    <line x1="102" y1="96" x2="100" y2="132" stroke="${INK}" stroke-width="2.2"/>
    <line x1="158" y1="96" x2="160" y2="132" stroke="${INK}" stroke-width="2.2"/>
    <path d="M 112 112 Q 130 126 148 112" fill="none" stroke="${SKIN}" stroke-width="2" opacity="0.6"/>

    <!-- Broad Athletic Torso & Unified Sleeves Mesh (Cutscene 1 Benchmark Replica) -->
    <!-- Upper Arm Skin emerging under sleeve openings -->
    <path d="M 48 196 L 48 220 L 86 220 L 86 196 Z" fill="${SKIN}"/>
    <path d="M 174 196 L 174 220 L 212 220 L 212 196 Z" fill="${SKIN}"/>

    <!-- Unified T-shirt Torso and Sleeves Contour (seamless flow from collar to sleeves) -->
    <path d="M 74 280 L 82 178 L 86 206 L 48 206 Q 46 170 54 140 Q 76 126 98 122 Q 130 134 162 122 Q 184 126 206 140 Q 214 170 212 206 L 174 206 L 178 178 L 186 280 Z" fill="url(#c4_bobShirt_${pose})" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>

    <!-- Shoulder Highlights -->
    <path d="M 56 140 Q 76 126 94 124" stroke="#ffffff" stroke-width="3.0" fill="none" opacity="0.75" stroke-linecap="round"/>
    <path d="M 204 140 Q 184 126 166 124" stroke="#ffffff" stroke-width="3.0" fill="none" opacity="0.75" stroke-linecap="round"/>

    <!-- Blue chest stripe wrapped cleanly across chest and sleeves -->
    <path d="M 47 169 Q 130 153 213 169 L 212 192 Q 130 176 48 192 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>

    <!-- Bold Black #7 on Chest (proudly visible above tabletop) -->
    <text x="130" y="232" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="36" fill="#14161f" stroke="#ffffff" stroke-width="1.6">7</text>

    <!-- Collar Trim around neck -->
    <path d="M 98 122 Q 130 144 162 122 Q 130 134 98 122 Z" fill="#e2ded4" stroke="${INK}" stroke-width="2"/>

    <!-- Bob's Head (lowered slightly so jaw cleanly overlaps collar, eliminating neck gap) -->
    <g transform="translate(130 76)">
      <!-- Head Ellipse -->
      <ellipse cx="0" cy="0" rx="52" ry="48" fill="url(#c4_bobFace_${pose})" stroke="${INK}" stroke-width="2.4"/>
      <ellipse cx="-28" cy="12" rx="16" ry="8" fill="#e87060" opacity="0.32"/>
      <ellipse cx="28" cy="12" rx="16" ry="8" fill="#e87060" opacity="0.32"/>
      <!-- Stubble on jawline -->
      <g fill="#4d321d" opacity="0.45">
        <circle cx="-20" cy="28" r="1.2"/><circle cx="-14" cy="32" r="1.2"/><circle cx="-7" cy="35" r="1.3"/>
        <circle cx="0" cy="37" r="1.3"/><circle cx="7" cy="35" r="1.3"/><circle cx="14" cy="32" r="1.2"/><circle cx="20" cy="28" r="1.2"/>
        <circle cx="-16" cy="24" r="1.1"/><circle cx="16" cy="24" r="1.1"/><circle cx="0" cy="32" r="1.2"/>
      </g>

      <!-- Ears -->
      <ellipse cx="-52" cy="-2" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="52" cy="-2" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>

      <!-- Wild brown hair with volume -->
      <path d="M -54 -18 Q -58 -54 0 -56 Q 58 -54 54 -18 Q 45 -32 32 -32 Q 18 -45 0 -43 Q -20 -45 -32 -32 Q -47 -32 -54 -18 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
      <path d="M -38 -38 Q -20 -47 0 -47 Q 20 -47 38 -38" stroke="${HAIR_L}" stroke-width="3" fill="none" opacity="0.75" stroke-linecap="round"/>

      <!-- Blue Headband -->
      <path d="M -52 -14 Q 0 -22 52 -14 L 50 -2 Q 0 -11 -50 -2 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2.2"/>

      <!-- Eyebrows -->
      ${brows}

      <!-- Detailed Eyes matching Cutscene 1 style -->
      <ellipse cx="-20" cy="${-2 + eyeDown}" rx="10.5" ry="10" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="-18" cy="${-1 + eyeDown}" r="${eyeR}" fill="#3d2616"/><circle cx="-18" cy="${-1 + eyeDown}" r="2.2" fill="#110b06"/>
      <circle cx="-15" cy="${-3 + eyeDown}" r="1.6" fill="#fff"/>
      <path d="M -30 -5 Q -20 -9 -10 -5" stroke="${INK}" stroke-width="2.2" fill="none"/>
      <path d="M -28 9 Q -19 12 -10 9" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>

      <ellipse cx="20" cy="${-2 + eyeDown}" rx="10.5" ry="10" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="22" cy="${-1 + eyeDown}" r="${eyeR}" fill="#3d2616"/><circle cx="22" cy="${-1 + eyeDown}" r="2.2" fill="#110b06"/>
      <circle cx="25" cy="${-3 + eyeDown}" r="1.6" fill="#fff"/>
      <path d="M 10 -5 Q 20 -9 30 -5" stroke="${INK}" stroke-width="2.2" fill="none"/>
      <path d="M 10 9 Q 19 12 28 9" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>

      <!-- Nose with soft bridge -->
      <path d="M -1 -2 Q -3 8 0 10 Q 3 11 6 9" fill="none" stroke="${SKIN_D}" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="0" cy="7" rx="7" ry="4" fill="${SKIN_D}" opacity="0.28"/>

      <!-- Mouth -->
      ${mouth}
    </g>
    `;
}
sprite('c4_bob_body_talk', 260, 280, 1.5, buildBobBody('talk'));
sprite('c4_bob_body_serious', 260, 280, 1.5, buildBobBody('serious'));
sprite('c4_bob_body_sip', 260, 280, 1.5, buildBobBody('sip'));

// ══════════════════════════════════════════════════════════════════════════════
// 4. TOM CHARACTER BODY (HEAD + TORSO: 260 x 280)
// ══════════════════════════════════════════════════════════════════════════════
function buildTomBody(pose) {
    const isListen = pose === 'listen';
    const isSerious = pose === 'serious';
    const isSip = pose === 'sip';

    const eyeRy = isSerious ? 13 : 11;
    const irisR = isSerious ? 5.0 : 4.6;
    const browLift = isSerious ? -4 : 0;

    const mouth = isListen ? `
      <!-- Weary, calm attentive parted lips (NO SMILE, NO GAPING O) -->
      <path d="M -9 18 Q 0 16 9 18" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M -6 22 Q 0 23 6 22" fill="none" stroke="${SKIN_D}" stroke-width="1.8" stroke-linecap="round"/>
    ` : (isSerious ? `
      <!-- Parted lips in dread / shock (subtle, solemn) -->
      <path d="M -9 18 Q 0 16 9 18" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="21" rx="4" ry="2.2" fill="#240a0a" stroke="${INK}" stroke-width="1.4"/>
    ` : `
      <path d="M -7 18 Q 0 17 7 18" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    `);

    return `
    <defs>
      <linearGradient id="c4_tomShirt_${pose}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#f8f6f0"/>
        <stop offset="55%" stop-color="${SHIRT}"/>
        <stop offset="100%" stop-color="${SHIRT_D}"/>
      </linearGradient>
      <radialGradient id="c4_tomFace_${pose}" cx="0.45" cy="0.45" r="0.6">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="60%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </radialGradient>
      <filter id="c4_hb3"><feGaussianBlur stdDeviation="3"/></filter>
    </defs>

    <!-- Tom's Neck (drawn FIRST, seamlessly joins head to collar with zero horizontal gap) -->
    <path d="M 110 96 L 108 142 L 152 142 L 150 96 Z" fill="${SKIN_D}"/>
    <line x1="110" y1="96" x2="108" y2="132" stroke="${INK}" stroke-width="2.2"/>
    <line x1="150" y1="96" x2="152" y2="132" stroke="${INK}" stroke-width="2.2"/>
    <path d="M 116 112 Q 130 126 144 112" fill="none" stroke="${SKIN}" stroke-width="1.8" opacity="0.6"/>

    <!-- Athletic Torso & Unified Sleeves Mesh (Cutscene 1 Benchmark Replica) -->
    <!-- Upper Arm Skin emerging under sleeve openings -->
    <path d="M 48 196 L 48 220 L 86 220 L 86 196 Z" fill="${SKIN}"/>
    <path d="M 174 196 L 174 220 L 212 220 L 212 196 Z" fill="${SKIN}"/>

    <!-- Unified T-shirt Torso and Sleeves Contour (seamless flow from collar to sleeves) -->
    <path d="M 74 280 L 82 178 L 86 206 L 48 206 Q 46 170 54 140 Q 76 126 98 122 Q 130 134 162 122 Q 184 126 206 140 Q 214 170 212 206 L 174 206 L 178 178 L 186 280 Z" fill="url(#c4_tomShirt_${pose})" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>

    <!-- Shoulder Highlights -->
    <path d="M 56 140 Q 76 126 94 124" stroke="#ffffff" stroke-width="3.0" fill="none" opacity="0.75" stroke-linecap="round"/>
    <path d="M 204 140 Q 184 126 166 124" stroke="#ffffff" stroke-width="3.0" fill="none" opacity="0.75" stroke-linecap="round"/>

    <!-- Soft Fabric Folds on Chest (Cutscene 1 replica) -->
    <g stroke="#b3ab99" stroke-width="2" fill="none" opacity=".65" stroke-linecap="round">
      <path d="M 88 185 Q 94 215 90 265"/>
      <path d="M 172 185 Q 166 215 170 265"/>
      <path d="M 104 225 Q 130 235 156 225"/>
    </g>

    <!-- Collar Trim around neck -->
    <path d="M 98 122 Q 130 144 162 122 Q 130 134 98 122 Z" fill="#cfc8b6" stroke="${INK}" stroke-width="2"/>

    <!-- Tom's Head (lowered slightly so chin cleanly overlaps collar, eliminating neck gap) -->
    <g transform="translate(130 78)">
      <!-- Ears -->
      <ellipse cx="-44" cy="4" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -45 -2 q -3 6 1 10" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
      <ellipse cx="44" cy="4" rx="8" ry="12" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M 45 -2 q 3 6 -1 10" stroke="${SKIN_D}" stroke-width="2" fill="none"/>

      <!-- Face Contoured Oval -->
      <ellipse cx="0" cy="2" rx="44" ry="47" fill="url(#c4_tomFace_${pose})" stroke="${INK}" stroke-width="2.4"/>
      <path d="M -22 43 Q 0 53 22 43" stroke="${SKIN_D}" stroke-width="2.5" fill="none" opacity=".8"/>
      <ellipse cx="-26" cy="19" rx="10" ry="6" fill="#f07c6c" opacity=".38" filter="url(#c4_hb3)"/>
      <ellipse cx="26" cy="19" rx="10" ry="6" fill="#f07c6c" opacity=".38" filter="url(#c4_hb3)"/>
      <path d="M -24 7 q 7 3 14 0 M 10 7 q 7 3 14 0" stroke="#b47a5a" stroke-width="1.8" fill="none" opacity=".55"/>
      <path d="M -2 3 Q -5 12 -3 15 Q 1 18 5 14" stroke="${SKIN_D}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="9" rx="2.5" ry="1.5" fill="#fff" opacity=".45"/>
      <g fill="#b9764e" opacity=".6">
        <circle cx="-15" cy="13" r="1.3"/><circle cx="-19" cy="16" r="1.1"/><circle cx="-12" cy="17" r="1.0"/>
        <circle cx="15" cy="13" r="1.3"/><circle cx="19" cy="16" r="1.1"/><circle cx="12" cy="17" r="1.0"/>
      </g>
      <path d="M 30 -12 q 3 5 1.5 7 q -2 2 -3 -0.5 q -1 -3 1.5 -6.5 Z" fill="#bfe4ff" stroke="#3a6a8a" stroke-width="1.0"/>

      <!-- Back hair -->
      <path d="M -45 -4 Q -49 -38 -20 -53 Q 0 -64 22 -55 Q 50 -44 46 -6 Q 41 -22 34 -26 Q 37 -13 27 -11 Q 23 -29 8 -31 Q 12 -19 2 -17 Q -7 -31 -22 -27 Q -18 -15 -26 -13 Q -34 -25 -40 -10 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>

      <!-- Eyes (Cutscene 1 style) -->
      <ellipse cx="-16" cy="-2" rx="10" ry="${eyeRy}" fill="#fbfbf6" stroke="${INK}" stroke-width="2"/>
      <circle cx="-18" cy="-1" r="${irisR}" fill="#6a4426" stroke="#2c1a0c" stroke-width="1.4"/>
      <circle cx="-18" cy="-1" r="2.2" fill="#140b06"/>
      <circle cx="-16" cy="-3" r="1.6" fill="#fff"/>

      <ellipse cx="16" cy="-2" rx="10" ry="${eyeRy}" fill="#fbfbf6" stroke="${INK}" stroke-width="2"/>
      <circle cx="14" cy="-1" r="${irisR}" fill="#6a4426" stroke="#2c1a0c" stroke-width="1.4"/>
      <circle cx="14" cy="-1" r="2.2" fill="#140b06"/>
      <circle cx="16" cy="-3" r="1.6" fill="#fff"/>

      <!-- Eyebrows -->
      <path d="M -28 ${-14 + browLift} Q -16 ${-19 + browLift} -4 ${-14 + browLift}" stroke="${HAIR_D}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
      <path d="M 4 ${-14 + browLift} Q 16 ${-19 + browLift} 28 ${-14 + browLift}" stroke="${HAIR_D}" stroke-width="4.2" fill="none" stroke-linecap="round"/>

      <!-- Mouth -->
      ${mouth}

      <!-- Front Lush Wavy Hair with cowlick tuft (Cutscene 1 replica) -->
      <path d="M -44 -4 Q -48 -46 -20 -58 Q 0 -66 24 -57 Q 48 -46 44 -4 Q 39 -20 32 -24 Q 35 -11 25 -9 Q 21 -27 6 -29 Q 10 -17 0 -15 Q -9 -29 -24 -25 Q -20 -13 -28 -11 Q -36 -23 -44 -4 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
      <path d="M -34 -34 Q -15 -47 10 -45 M -24 -26 Q 0 -38 20 -34 M -12 -20 Q 4 -28 16 -24" stroke="${HAIR_L}" stroke-width="2.8" fill="none" stroke-linecap="round" opacity="0.85"/>
      <path d="M -4 -58 Q 0 -68 9 -66 Q 3 -63 4 -57" fill="${HAIR}" stroke="${INK}" stroke-width="2"/>
    </g>
    `;
}
sprite('c4_tom_body_listen', 260, 280, 1.5, buildTomBody('listen'));
sprite('c4_tom_body_serious', 260, 280, 1.5, buildTomBody('serious'));
sprite('c4_tom_body_sip', 260, 280, 1.5, buildTomBody('sip'));

// ══════════════════════════════════════════════════════════════════════════════
// 5. TIMBER DINING TABLE (720 x 400)
// ══════════════════════════════════════════════════════════════════════════════
function buildCutscene4Table() {
    return `
    <defs>
      <!-- Warm, rich wood tones on tabletop -->
      <linearGradient id="c4_tableWood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#9e6e46"/>
        <stop offset="35%" stop-color="#885b34"/>
        <stop offset="75%" stop-color="#724524"/>
        <stop offset="100%" stop-color="#543015"/>
      </linearGradient>
      <!-- Golden pool of light from kerosene lantern (centered at x = 370, y = 45) -->
      <radialGradient id="c4_tableHighlight" cx="0.51" cy="0.40" r="0.45">
        <stop offset="0%" stop-color="#ffe699" stop-opacity="0.85"/>
        <stop offset="30%" stop-color="#ffb833" stop-opacity="0.50"/>
        <stop offset="65%" stop-color="#d97a1e" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#543015" stop-opacity="0"/>
      </radialGradient>
      <!-- Deep dark shadow under front overhang -->
      <linearGradient id="c4_underTableShadow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#080402"/>
        <stop offset="100%" stop-color="#050201" stop-opacity="0.90"/>
      </linearGradient>
    </defs>

    <!-- Heavy Timber Table Legs -->
    <polygon points="55,95 105,95 120,385 45,385" fill="#24140b" stroke="${INK}" stroke-width="3"/>
    <rect x="60" y="105" width="38" height="270" fill="#3a2212"/>
    <polygon points="615,95 665,95 675,385 600,385" fill="#24140b" stroke="${INK}" stroke-width="3"/>
    <rect x="620" y="105" width="38" height="270" fill="#3a2212"/>
    <!-- Crossbeam -->
    <rect x="65" y="295" width="590" height="32" rx="4" fill="#1c0e06" stroke="${INK}" stroke-width="2.6"/>

    <!-- Under-table deep dark shadow apron -->
    <rect x="25" y="90" width="670" height="42" fill="url(#c4_underTableShadow)"/>

    <!-- Table Top Planks (80px depth from y = 0 to y = 80) -->
    <polygon points="0,80 30,0 690,0 720,80" fill="url(#c4_tableWood)" stroke="${INK}" stroke-width="2.5"/>
    <polygon points="0,80 30,0 690,0 720,80" fill="url(#c4_tableHighlight)"/>

    <!-- Rim Light: Back Far Edge -->
    <line x1="30" y1="1" x2="690" y2="1" stroke="#ffebaa" stroke-width="2.2" opacity="0.9"/>

    <!-- Front Beveled Edge (Deep dark contrast #24140B) -->
    <polygon points="0,80 720,80 720,102 0,102" fill="#24140b" stroke="${INK}" stroke-width="2"/>
    <!-- Rim Light: Front Near Edge -->
    <line x1="0" y1="80" x2="720" y2="80" stroke="#ffe090" stroke-width="2.6" opacity="0.95"/>

    <!-- Wood plank seams -->
    <line x1="165" y1="0" x2="140" y2="80" stroke="${INK}" stroke-width="1.8" opacity="0.65"/>
    <line x1="555" y1="0" x2="580" y2="80" stroke="${INK}" stroke-width="1.8" opacity="0.65"/>

    <!-- Table Runner Cloth (centered at x = 330, between Bob and Tom) -->
    <polygon points="245,0 415,0 428,92 232,92" fill="#ded7c4" stroke="${INK}" stroke-width="2"/>
    <polygon points="255,0 405,0 416,92 244,92" fill="#ece5d4"/>
    <line x1="246" y1="8" x2="234" y2="90" stroke="#a43328" stroke-width="2.2" stroke-dasharray="4 2"/>
    <line x1="414" y1="8" x2="426" y2="90" stroke="#a43328" stroke-width="2.2" stroke-dasharray="4 2"/>
    `;
}
sprite('c4_table', 720, 400, 1, buildCutscene4Table());

// ══════════════════════════════════════════════════════════════════════════════
// 6. BOB & TOM ARMS & MUG ON THE TABLE (280 x 130 or 180 for sip)
// ══════════════════════════════════════════════════════════════════════════════
// Unified anatomical arms emerging seamlessly from inside sleeve cuffs,
// rounded organic elbows resting on the timber table with soft drop shadows,
// smooth continuous forearms resting on tabletop surface to the ceramic mug.
// NO 90° pipe bends! No detached floating sleeves!
function buildArms(character, pose) {
    const isBob = character === 'bob';
    const isSip = pose === 'sip';
    const mugColor = isBob ? '#294d7a' : '#9c482b';
    const mugRim = isBob ? '#3b689e' : '#b85936';
    const shirtColor = isBob ? BOB_SHIRT : SHIRT;
    const shirtD = isBob ? '#ded8cb' : SHIRT_D;
    const gradId = `c4_${character}ArmGrad_${pose}`;

    if (isSip) {
        const tilt = isBob ? -8 : 8;
        return `
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${SKIN_L}"/>
            <stop offset="45%" stop-color="${SKIN}"/>
            <stop offset="100%" stop-color="${SKIN_D}"/>
          </linearGradient>
        </defs>

        <!-- Left arm lifting mug: smooth continuous curves with rounded elbow -->
        <path d="M 54 14 Q 28 50 30 96 Q 32 112 48 108 Q 80 84 122 52 L 122 36 Q 66 74 48 90 Q 44 55 70 14 Z" fill="url(#${gradId})" stroke="${ARM_OUTLINE}" stroke-width="${ARM_STROKE}" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M 38 106 Q 74 84 120 48" stroke="${SKIN_D}" stroke-width="3.6" fill="none" stroke-linecap="round" opacity="0.8"/>
        <!-- Sleeve Cuff at shoulder in sip pose with inner shadow -->
        <path d="M 52 10 L 74 10 L 72 20 Q 62 25 52 20 Z" fill="${shirtColor}"/>
        <path d="M 52 10 L 52 20 Q 62 25 72 20 L 74 10" fill="none" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M 53 21 Q 62 26 71 21" stroke="${SLEEVE_SHADOW}" stroke-width="4.0" fill="none" stroke-linecap="round" opacity="0.85"/>

        <!-- Right arm lifting mug: mirrored -->
        <g transform="translate(280 0) scale(-1 1)">
          <path d="M 54 14 Q 28 50 30 96 Q 32 112 48 108 Q 80 84 122 52 L 122 36 Q 66 74 48 90 Q 44 55 70 14 Z" fill="url(#${gradId})" stroke="${ARM_OUTLINE}" stroke-width="${ARM_STROKE}" stroke-linejoin="round" stroke-linecap="round"/>
          <path d="M 38 106 Q 74 84 120 48" stroke="${SKIN_D}" stroke-width="3.6" fill="none" stroke-linecap="round" opacity="0.8"/>
          <!-- Sleeve Cuff at shoulder in sip pose with inner shadow -->
          <path d="M 52 10 L 74 10 L 72 20 Q 62 25 52 20 Z" fill="${shirtColor}"/>
          <path d="M 52 10 L 52 20 Q 62 25 72 20 L 74 10" fill="none" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round" stroke-linecap="round"/>
          <path d="M 53 21 Q 62 26 71 21" stroke="${SLEEVE_SHADOW}" stroke-width="4.0" fill="none" stroke-linecap="round" opacity="0.85"/>
        </g>

        <!-- Ceramic mug tilted near mouth with hands gripping sides -->
        <g transform="translate(140 48) rotate(${tilt})">
          <rect x="-18" y="-18" width="36" height="36" rx="4" fill="${mugColor}" stroke="${ARM_OUTLINE}" stroke-width="2.2"/>
          <ellipse cx="0" cy="-18" rx="18" ry="6" fill="${mugRim}" stroke="${ARM_OUTLINE}" stroke-width="1.8"/>
          <ellipse cx="0" cy="-17" rx="14" ry="4" fill="#2c1409"/>
          <!-- Hands gripping tilted mug -->
          <ellipse cx="-18" cy="2" rx="7.5" ry="11" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.8"/>
          <ellipse cx="18" cy="2" rx="7.5" ry="11" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.8"/>
        </g>
        `;
    }

    // Benchmark Cutscene 1 Arms Resting on Wooden Tabletop:
    // Continuous anatomical arm emerging from inside sleeve cuff with soft inner shadow (#d4b896),
    // rounded organic elbow joint on table wood, gentle continuous forearm resting on tabletop to mug,
    // semi-transparent soft drop shadow under elbow and forearm onto the wooden surface.
    // Right arm is a 100% symmetric mirror via scale(-1 1).
    return `
    <defs>
      <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="40%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </linearGradient>
    </defs>

    <!-- 1. Soft Semi-Transparent Drop Shadows on Wooden Tabletop -->
    <!-- Left Arm Shadow -->
    <ellipse cx="48" cy="76" rx="14" ry="4" fill="#0c0402" opacity="0.55"/>
    <ellipse cx="46" cy="77.5" rx="20" ry="7" fill="#140804" opacity="0.4"/>
    <path d="M 44 76.5 Q 82 78.5 120 79" stroke="#140804" stroke-width="12" fill="none" opacity="0.32" stroke-linecap="round"/>
    <path d="M 50 76 Q 84 77.2 118 78" stroke="#0c0402" stroke-width="4.0" fill="none" opacity="0.5" stroke-linecap="round"/>

    <!-- Right Arm Shadow (Mirrored) -->
    <g transform="translate(280 0) scale(-1 1)">
      <ellipse cx="48" cy="76" rx="14" ry="4" fill="#0c0402" opacity="0.55"/>
      <ellipse cx="46" cy="77.5" rx="20" ry="7" fill="#140804" opacity="0.4"/>
      <path d="M 44 76.5 Q 82 78.5 120 79" stroke="#140804" stroke-width="12" fill="none" opacity="0.32" stroke-linecap="round"/>
      <path d="M 50 76 Q 84 77.2 118 78" stroke="#0c0402" stroke-width="4.0" fill="none" opacity="0.5" stroke-linecap="round"/>
    </g>

    <!-- 2. Left Arm: Continuous Anatomical Solid Volume -->
    <!-- Upper arm emerges under cuff at (58..96, 6), curves along tricep to rounded elbow (38..58, 76), forearm rests on table to wrist (118..122, 56..78) -->
    <path d="M 58 6 Q 46 36 38 56 Q 34 76 58 76 Q 88 77.5 118 78 L 122 56 Q 92 54 70 50 Q 74 28 96 6 Z" fill="url(#${gradId})" stroke="${ARM_OUTLINE}" stroke-width="${ARM_STROKE}" stroke-linejoin="round" stroke-linecap="round"/>

    <!-- Inner elbow crease line -->
    <path d="M 72 48 Q 77 44 82 47" stroke="${SKIN_D}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.65"/>
    <!-- Forearm top light reflection -->
    <path d="M 62 53 Q 90 54 116 57" stroke="${SKIN_L}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.7"/>
    <!-- Tricep & outer elbow highlight -->
    <path d="M 54 20 Q 42 40 40 58" stroke="${SKIN_L}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.5"/>
    <!-- Forearm bottom contact shading -->
    <path d="M 56 75 Q 86 77 116 77" stroke="${SKIN_D}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.75"/>

    <!-- T-shirt Sleeve Cuff wrapping over upper arm with soft inner shadow (#d4b896) -->
    <path d="M 58 -2 L 96 -2 L 88 12 Q 70 18 53 12 Z" fill="${shirtColor}"/>
    <path d="M 58 -2 L 53 12 Q 70 18 88 12 L 96 -2" fill="none" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 54 11 Q 70 17 87 11" stroke="${shirtD}" stroke-width="2.0" fill="none"/>
    <path d="M 55 5 Q 70 10 86 5" stroke="#ffffff" stroke-width="2.2" fill="none" opacity="0.8" stroke-linecap="round"/>

    <!-- Soft inner shadow (#d4b896) under cuff on beige arm skin -->
    <path d="M 54 14 Q 70 20 87 14" stroke="${SLEEVE_SHADOW}" stroke-width="5.0" fill="none" stroke-linecap="round" opacity="0.88"/>
    <path d="M 56 17 Q 70 22 85 17" stroke="${SLEEVE_SHADOW}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.55"/>

    <!-- 3. Right Arm (100% Symmetric Mirror of Left Arm via center x = 140) -->
    <g transform="translate(280 0) scale(-1 1)">
      <!-- Right Arm Continuous Anatomical Volume -->
      <path d="M 58 6 Q 46 36 38 56 Q 34 76 58 76 Q 88 77.5 118 78 L 122 56 Q 92 54 70 50 Q 74 28 96 6 Z" fill="url(#${gradId})" stroke="${ARM_OUTLINE}" stroke-width="${ARM_STROKE}" stroke-linejoin="round" stroke-linecap="round"/>

      <!-- Inner elbow crease line -->
      <path d="M 72 48 Q 77 44 82 47" stroke="${SKIN_D}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.65"/>
      <!-- Forearm top light reflection -->
      <path d="M 62 53 Q 90 54 116 57" stroke="${SKIN_L}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.7"/>
      <!-- Tricep & outer elbow highlight -->
      <path d="M 54 20 Q 42 40 40 58" stroke="${SKIN_L}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.5"/>
      <!-- Forearm bottom contact shading -->
      <path d="M 56 75 Q 86 77 116 77" stroke="${SKIN_D}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.75"/>

      <!-- T-shirt Sleeve Cuff wrapping over upper arm with soft inner shadow (#d4b896) -->
      <path d="M 58 -2 L 96 -2 L 88 12 Q 70 18 53 12 Z" fill="${shirtColor}"/>
      <path d="M 58 -2 L 53 12 Q 70 18 88 12 L 96 -2" fill="none" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 54 11 Q 70 17 87 11" stroke="${shirtD}" stroke-width="2.0" fill="none"/>
      <path d="M 55 5 Q 70 10 86 5" stroke="#ffffff" stroke-width="2.2" fill="none" opacity="0.8" stroke-linecap="round"/>

      <!-- Soft inner shadow (#d4b896) under cuff on beige arm skin -->
      <path d="M 54 14 Q 70 20 87 14" stroke="${SLEEVE_SHADOW}" stroke-width="5.0" fill="none" stroke-linecap="round" opacity="0.88"/>
      <path d="M 56 17 Q 70 22 85 17" stroke="${SLEEVE_SHADOW}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.55"/>
    </g>

    <!-- 4. Ceramic Tea Mug Centered at (140, 70) with Tabletop Cast Shadow -->
    <ellipse cx="140" cy="87" rx="18" ry="4.5" fill="#140a04" opacity="0.55"/>
    <rect x="126" y="52" width="28" height="34" rx="4" fill="${mugColor}" stroke="${ARM_OUTLINE}" stroke-width="2"/>
    <path d="M 131 58 L 131 82" stroke="#ffffff" stroke-width="1.8" opacity="0.4" stroke-linecap="round"/>
    <ellipse cx="140" cy="52" rx="14" ry="4.5" fill="${mugRim}" stroke="${ARM_OUTLINE}" stroke-width="1.8"/>
    <ellipse cx="140" cy="53" rx="11" ry="3.2" fill="#2c1409"/>
    <!-- Mug Handle on right -->
    <path d="M 154 58 Q 165 60 164 72 Q 161 76 154 74" stroke="${ARM_OUTLINE}" stroke-width="3.5" fill="none"/>
    <path d="M 154 58 Q 165 60 164 72 Q 161 76 154 74" stroke="${mugRim}" stroke-width="1.8" fill="none"/>

    <!-- 5. Left Hand: Palm and wrapped knuckles -->
    <ellipse cx="122" cy="70" rx="9" ry="12" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.8"/>
    <path d="M 124 61 Q 133 60 137 63 Q 139 66 135 68 Q 127 68 124 66" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
    <path d="M 124 67 Q 134 66 138 69 Q 139 72 135 74 Q 127 74 124 72" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
    <path d="M 124 73 Q 133 72 137 75 Q 138 78 134 80 Q 126 80 124 78" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
    <ellipse cx="123" cy="56" rx="5" ry="3.8" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
    <path d="M 116 63 q 4 7 0 14" stroke="${SKIN_D}" stroke-width="1.4" fill="none"/>
    <ellipse cx="122" cy="81" rx="10" ry="4.5" fill="#140804" opacity="0.45"/>

    <!-- Right Hand: Palm and wrapped knuckles (Mirrored) -->
    <g transform="translate(280 0) scale(-1 1)">
      <ellipse cx="122" cy="70" rx="9" ry="12" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.8"/>
      <path d="M 124 61 Q 133 60 137 63 Q 139 66 135 68 Q 127 68 124 66" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
      <path d="M 124 67 Q 134 66 138 69 Q 139 72 135 74 Q 127 74 124 72" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
      <path d="M 124 73 Q 133 72 137 75 Q 138 78 134 80 Q 126 80 124 78" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
      <ellipse cx="123" cy="56" rx="5" ry="3.8" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
      <path d="M 116 63 q 4 7 0 14" stroke="${SKIN_D}" stroke-width="1.4" fill="none"/>
      <ellipse cx="122" cy="81" rx="10" ry="4.5" fill="#140804" opacity="0.45"/>
    </g>

    <!-- 4. Ceramic Tea Mug Centered at (140, 70) with Tabletop Cast Shadow -->
    <ellipse cx="140" cy="88" rx="18" ry="4.5" fill="#140a04" opacity="0.5"/>
    <rect x="126" y="52" width="28" height="34" rx="4" fill="${mugColor}" stroke="${ARM_OUTLINE}" stroke-width="2"/>
    <path d="M 131 58 L 131 82" stroke="#ffffff" stroke-width="1.8" opacity="0.4" stroke-linecap="round"/>
    <ellipse cx="140" cy="52" rx="14" ry="4.5" fill="${mugRim}" stroke="${ARM_OUTLINE}" stroke-width="1.8"/>
    <ellipse cx="140" cy="53" rx="11" ry="3.2" fill="#2c1409"/>
    <!-- Mug Handle on right -->
    <path d="M 154 58 Q 165 60 164 72 Q 161 76 154 74" stroke="${ARM_OUTLINE}" stroke-width="3.5" fill="none"/>
    <path d="M 154 58 Q 165 60 164 72 Q 161 76 154 74" stroke="${mugRim}" stroke-width="1.8" fill="none"/>

    <!-- 5. Left Hand: Palm and wrapped knuckles -->
    <ellipse cx="121" cy="70" rx="9" ry="13" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.8"/>
    <path d="M 124 61 Q 133 60 137 63 Q 139 66 135 68 Q 127 68 124 66" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
    <path d="M 124 67 Q 134 66 138 69 Q 139 72 135 74 Q 127 74 124 72" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
    <path d="M 124 73 Q 133 72 137 75 Q 138 78 134 80 Q 126 80 124 78" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
    <ellipse cx="123" cy="56" rx="5" ry="3.8" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
    <path d="M 116 63 q 4 7 0 14" stroke="${SKIN_D}" stroke-width="1.4" fill="none"/>

    <!-- Right Hand: Palm and wrapped knuckles (Mirrored) -->
    <g transform="translate(280 0) scale(-1 1)">
      <ellipse cx="121" cy="70" rx="9" ry="13" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.8"/>
      <path d="M 124 61 Q 133 60 137 63 Q 139 66 135 68 Q 127 68 124 66" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
      <path d="M 124 67 Q 134 66 138 69 Q 139 72 135 74 Q 127 74 124 72" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
      <path d="M 124 73 Q 133 72 137 75 Q 138 78 134 80 Q 126 80 124 78" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
      <ellipse cx="123" cy="56" rx="5" ry="3.8" fill="${SKIN}" stroke="${ARM_OUTLINE}" stroke-width="1.5"/>
      <path d="M 116 63 q 4 7 0 14" stroke="${SKIN_D}" stroke-width="1.4" fill="none"/>
    </g>
    `;
}

function buildBobArms(pose) {
    return buildArms('bob', pose);
}
sprite('c4_bob_arms_talk', 280, 130, 1.5, buildBobArms('talk'));
sprite('c4_bob_arms_serious', 280, 130, 1.5, buildBobArms('serious'));
sprite('c4_bob_arms_sip', 280, 180, 1.5, buildBobArms('sip'));

function buildTomArms(pose) {
    return buildArms('tom', pose);
}
sprite('c4_tom_arms_listen', 280, 130, 1.5, buildTomArms('listen'));
sprite('c4_tom_arms_serious', 280, 130, 1.5, buildTomArms('serious'));
sprite('c4_tom_arms_sip', 280, 180, 1.5, buildTomArms('sip'));

// ══════════════════════════════════════════════════════════════════════════════
// 8. TABLETOP PROPS
// ══════════════════════════════════════════════════════════════════════════════
function buildTeapot() {
    return `
    <ellipse cx="50" cy="80" rx="36" ry="8" fill="#120804" opacity="0.65"/>
    <ellipse cx="50" cy="56" rx="30" ry="22" fill="#222328" stroke="${INK}" stroke-width="2.2"/>
    <ellipse cx="50" cy="50" rx="26" ry="16" fill="#30323a"/>
    <path d="M 28 54 Q 50 42 72 54" stroke="#545864" stroke-width="2" fill="none" opacity="0.6"/>
    <ellipse cx="50" cy="36" rx="16" ry="5.5" fill="#1e1f24" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="50" cy="33" rx="12" ry="3.5" fill="#3c3e48"/>
    <circle cx="50" cy="28" r="4.2" fill="#c49a45" stroke="${INK}" stroke-width="1.4"/>
    <path d="M 25 60 Q 12 56 8 42 Q 4 32 10 32 Q 14 32 16 38 Q 20 48 25 52 Z" fill="#222328" stroke="${INK}" stroke-width="2"/>
    <path d="M 76 46 Q 96 46 96 62 Q 96 76 76 72" fill="none" stroke="#222328" stroke-width="5.5"/>
    <path d="M 76 46 Q 96 46 96 62 Q 96 76 76 72" fill="none" stroke="${INK}" stroke-width="1.8"/>
    `;
}
sprite('c4_teapot', 100, 85, 2, buildTeapot());

function buildTableLantern() {
    return `
    <defs>
      <radialGradient id="c4_lampFlame" cx="0.5" cy="0.6" r="0.5">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="30%" stop-color="#ffe680"/>
        <stop offset="70%" stop-color="#ff9900"/>
        <stop offset="100%" stop-color="#cc3300" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="35" cy="112" rx="26" ry="6" fill="#120804" opacity="0.7"/>
    <path d="M 15 110 L 55 110 L 51 98 L 19 98 Z" fill="#543818" stroke="${INK}" stroke-width="2"/>
    <rect x="22" y="93" width="26" height="6" rx="2" fill="#8c5e28" stroke="${INK}" stroke-width="1.5"/>
    <ellipse cx="35" cy="68" rx="17" ry="26" fill="#ffeec2" fill-opacity="0.35" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="35" cy="74" rx="7" ry="12" fill="url(#c4_lampFlame)"/>
    <circle cx="35" cy="74" r="3.5" fill="#ffffff"/>
    <path d="M 22 44 L 48 44 L 44 32 L 26 32 Z" fill="#543818" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="35" cy="30" rx="14" ry="4" fill="#8c5e28" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="35" cy="22" r="5" fill="none" stroke="#543818" stroke-width="2.4"/>
    <path d="M 12 76 Q 8 40 26 32 M 58 76 Q 62 40 44 32" fill="none" stroke="${INK}" stroke-width="2"/>
    `;
}
sprite('c4_table_lantern', 70, 120, 2, buildTableLantern());

function buildLampGlow() {
    return `
    <defs>
      <radialGradient id="c4_radialGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#ffe082" stop-opacity="0.95"/>
        <stop offset="20%" stop-color="#ffb74d" stop-opacity="0.75"/>
        <stop offset="50%" stop-color="#ff9800" stop-opacity="0.35"/>
        <stop offset="75%" stop-color="#f57c00" stop-opacity="0.10"/>
        <stop offset="100%" stop-color="#e65100" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="280" height="280" fill="url(#c4_radialGlow)"/>
    `;
}
sprite('c4_lamp_glow', 280, 280, 1, buildLampGlow());

// Steam Puffs (3 cycling animation frames)
function buildSteam(frame) {
    const paths = [
        `M 35 90 Q 24 65 38 46 Q 48 30 35 10 Q 28 26 24 48 Q 28 68 35 90 Z`,
        `M 35 90 Q 46 68 32 48 Q 22 30 35 8 Q 42 24 44 48 Q 40 70 35 90 Z`,
        `M 35 90 Q 26 70 40 50 Q 46 32 36 12 Q 30 28 26 50 Q 30 72 35 90 Z`
    ];
    return `
    <defs>
      <linearGradient id="c4_steamGrad" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.45"/>
        <stop offset="45%" stop-color="#ffffff" stop-opacity="0.30"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
      <filter id="c4_blurSteam"><feGaussianBlur stdDeviation="2.5"/></filter>
    </defs>
    <path d="${paths[frame % 3]}" fill="url(#c4_steamGrad)" filter="url(#c4_blurSteam)"/>
    `;
}
sprite('c4_steam_0', 70, 100, 1.5, buildSteam(0));
sprite('c4_steam_1', 60, 80, 1.5, buildSteam(1));
sprite('c4_steam_2', 60, 80, 1.5, buildSteam(2));

// ══════════════════════════════════════════════════════════════════════════════
// 9. UI & DIALOGUE ELEMENTS (Cutscene 1 Benchmark Replica)
// ══════════════════════════════════════════════════════════════════════════════
sprite('c4_panel', 48, 48, 1, `<rect width="48" height="48" rx="14" fill="#ffffff"/>`);
sprite('c4_grad', 8, 128, 1, `
  <defs><linearGradient id="c4_g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0"/><stop offset="100%" stop-color="#ffffff"/></linearGradient></defs>
  <rect width="8" height="128" fill="url(#c4_g)"/>
`);
sprite('c4_vignette', 256, 256, 1, `
  <defs><radialGradient id="c4_v" cx="0.5" cy="0.5" r="0.72"><stop offset="50%" stop-color="#000000" stop-opacity="0"/><stop offset="100%" stop-color="#000000"/></radialGradient></defs>
  <rect width="256" height="256" fill="url(#c4_v)"/>
`);
sprite('c4_arrow', 28, 18, 2, `<path d="M 2 2 L 26 2 L 14 16 Z" fill="#ffffff"/>`);

// ══════════════════════════════════════════════════════════════════════════════
// RENDER & ATLAS EXPORT
// ══════════════════════════════════════════════════════════════════════════════
function svgDoc(w, h, body) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
${body}
</svg>`;
}

const lua = [];
for (const [name, s] of Object.entries(sprites)) {
    const w = Math.round(s.w * s.res);
    const h = Math.round(s.h * s.res);
    const svgText = svgDoc(s.w, s.h, s.body);
    const png = new Resvg(svgText, { font: { loadSystemFonts: true }, background: 'rgba(0,0,0,0)' }).render().asPng();
    fs.writeFileSync(path.join(OUT, name + '.png'), png);
    lua.push(`        ${name.padEnd(24)} = { w = ${s.w}, h = ${s.h}, res = ${s.res} },`);
    console.log(`Rendered: ${name.padEnd(24)} ${w}x${h}`);
}

// Defold atlas definition
const atlas = Object.keys(sprites).map(n => `images {\n  image: "/assets/cutscenes/cutscene4/${n}.png"\n}\n`).join('') +
    'margin: 0\nextrude_borders: 2\ninner_padding: 0\n';
fs.writeFileSync(path.join(LUA_DIR, 'cutscene4.atlas'), atlas);

// Layout metadata file
fs.writeFileSync(path.join(LUA_DIR, 'cutscene4_art.lua'),
`-- GENERATED by tools/render_cutscene4.js — do not edit by hand.
return {
    canvas = { w = ${CW}, h = ${CH} },
    sprites = {
${lua.join('\n')}
    },
}
`);

console.log(`\nSuccessfully rendered ${Object.keys(sprites).length} sprites for Cutscene 4!`);

// Automatically generate tools/preview_cutscene4.png
try {
    const { execSync } = require('child_process');
    execSync('node ' + path.join(__dirname, 'render_preview_c4.js'), { stdio: 'inherit' });
} catch (e) {
    console.warn('Could not auto-generate preview_cutscene4.png:', e.message);
}
