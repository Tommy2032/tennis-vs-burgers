// tools/render_cutscene5.js
// Visual asset generator for Cutscene 5: "Bob's Flashback: Nov 13"
// Built directly from the canonical Cutscene 4 & Cutscene 1 benchmark art model.
// Complete full-body Bob with realistic comic anatomy, unified style across all frames,
// localized wall calendars (EN/RU), and absolutely zero coffee in hand.
// Usage: node tools/render_cutscene5.js

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const OUT = path.join(__dirname, '..', 'assets', 'cutscenes', 'cutscene5');
const LUA_DIR = path.join(__dirname, '..', 'main', 'cutscenes', 'cutscene5');
fs.mkdirSync(OUT, { recursive: true });

const CW = 720;
const CH = 1280;

// Canonical palette matching Cutscene 4 (tools/render_cutscene4.js)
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
// 1. BOB'S BEDROOM BACKGROUND (720 x 1280)
// ══════════════════════════════════════════════════════════════════════════════
function buildBedroomBg() {
    return `
    <defs>
      <linearGradient id="c5_morningSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#70c4ff"/>
        <stop offset="50%" stop-color="#ffe6b0"/>
        <stop offset="100%" stop-color="#ffd599"/>
      </linearGradient>

      <linearGradient id="c5_wallGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#dfd0be"/>
        <stop offset="70%" stop-color="#cebda7"/>
        <stop offset="100%" stop-color="#bcaa94"/>
      </linearGradient>

      <linearGradient id="c5_sunbeam" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff8db" stop-opacity="0.55"/>
        <stop offset="50%" stop-color="#ffea9f" stop-opacity="0.25"/>
        <stop offset="100%" stop-color="#ffea9f" stop-opacity="0"/>
      </linearGradient>

      <linearGradient id="c5_floorGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5a341e"/>
        <stop offset="50%" stop-color="#482713"/>
        <stop offset="100%" stop-color="#321a0a"/>
      </linearGradient>

      <radialGradient id="c5_floorShadow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#140a05" stop-opacity="0.75"/>
        <stop offset="100%" stop-color="#140a05" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- Warm Bedroom Wall -->
    <rect width="720" height="960" fill="url(#c5_wallGrad)"/>

    <g opacity="0.12">
      ${Array.from({ length: 18 }, (_, i) => `<rect x="${i * 40}" y="0" width="20" height="960" fill="#ffffff"/>`).join('')}
    </g>

    <!-- Baseboard Molding -->
    <rect y="940" width="720" height="24" fill="#6d4628" stroke="${INK}" stroke-width="2"/>
    <rect y="942" width="720" height="4" fill="#8c5d37"/>

    <!-- Hardwood Parquet Floor -->
    <rect y="960" width="720" height="320" fill="url(#c5_floorGrad)"/>
    <g opacity="0.35">
      ${Array.from({ length: 8 }, (_, i) => `
        <line x1="0" y1="${960 + i * 40}" x2="720" y2="${960 + i * 40}" stroke="#221106" stroke-width="2"/>
        <line x1="0" y1="${960 + i * 40 + 2}" x2="720" y2="${960 + i * 40 + 2}" stroke="#7b4b29" stroke-width="1.2"/>
      `).join('')}
    </g>

    <!-- Window -->
    <g id="window">
      <rect x="360" y="140" width="280" height="340" rx="6" fill="#8c5830" stroke="${INK}" stroke-width="3"/>
      <rect x="372" y="152" width="256" height="316" rx="3" fill="url(#c5_morningSky)"/>

      <path d="M 372 468 L 372 380 L 400 380 L 400 360 L 430 360 L 430 400 L 470 400 L 470 340 L 510 340 L 510 375 L 540 375 L 540 350 L 580 350 L 580 395 L 628 395 L 628 468 Z" fill="#b8c9d9" opacity="0.75"/>
      <circle cx="560" cy="220" r="32" fill="#fff7d6" opacity="0.9"/>
      <circle cx="560" cy="220" r="50" fill="#ffeaa7" opacity="0.35"/>

      <rect x="495" y="152" width="10" height="316" fill="#8c5830" stroke="${INK}" stroke-width="1.8"/>
      <rect x="372" y="300" width="256" height="10" fill="#8c5830" stroke="${INK}" stroke-width="1.8"/>
      <rect x="344" y="474" width="312" height="18" rx="4" fill="#a46d3e" stroke="${INK}" stroke-width="2.5"/>

      <path d="M 350 135 Q 385 280 365 480 L 335 480 Q 345 280 345 135 Z" fill="#325b8c" stroke="${INK}" stroke-width="2"/>
      <path d="M 650 135 Q 615 280 635 480 L 665 480 Q 655 280 655 135 Z" fill="#325b8c" stroke="${INK}" stroke-width="2"/>
    </g>

    <!-- Morning Sunbeams -->
    <polygon points="380,200 620,160 720,700 200,900" fill="url(#c5_sunbeam)"/>

    <!-- Small Brass Wall Hook for Calendar -->
    <circle cx="185" cy="162" r="5" fill="#d9a84e" stroke="${INK}" stroke-width="1.8"/>

    <!-- Tennis Poster on Wall -->
    <g id="tennis_poster">
      <rect x="115" y="390" width="140" height="170" rx="4" fill="#ffffff" stroke="#523824" stroke-width="4"/>
      <rect x="122" y="397" width="126" height="156" fill="#2b5078"/>
      <circle cx="185" cy="460" r="30" fill="none" stroke="#f6c344" stroke-width="4"/>
      <line x1="165" y1="480" x2="140" y2="520" stroke="#f6c344" stroke-width="6" stroke-linecap="round"/>
      <circle cx="205" cy="445" r="10" fill="#a4df3b" stroke="${INK}" stroke-width="1.5"/>
      <text x="185" y="540" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="11" fill="#ffffff" letter-spacing="1">CHAMPIONSHIP</text>
    </g>

    <ellipse cx="260" cy="1040" rx="240" ry="40" fill="url(#c5_floorShadow)"/>
    <ellipse cx="610" cy="1020" rx="80" ry="25" fill="url(#c5_floorShadow)"/>

    <!-- Bob's Bed -->
    <g id="bed">
      <rect x="40" y="680" width="30" height="300" rx="4" fill="#6d4223" stroke="${INK}" stroke-width="3"/>
      <rect x="30" y="660" width="50" height="24" rx="4" fill="#8c5830" stroke="${INK}" stroke-width="3"/>
      <rect x="70" y="820" width="370" height="150" rx="6" fill="#8c5830" stroke="${INK}" stroke-width="3"/>
      <rect x="420" y="800" width="20" height="200" rx="4" fill="#6d4223" stroke="${INK}" stroke-width="3"/>
      <rect x="74" y="790" width="350" height="90" rx="8" fill="#eae8e2" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="140" cy="780" rx="55" ry="30" fill="#fdfcf8" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="130" cy="775" rx="35" ry="18" fill="#f0ece1" opacity="0.6"/>
      <path d="M 180 790 Q 230 780 420 790 L 420 910 Q 280 930 180 900 Z" fill="#29558a" stroke="${INK}" stroke-width="3"/>
      <path d="M 180 790 Q 230 775 320 785 L 310 815 Q 220 800 180 810 Z" fill="#4b7cb5" stroke="${INK}" stroke-width="2"/>
    </g>

    <!-- Bedside Nightstand -->
    <g id="nightstand">
      <rect x="555" y="860" width="14" height="150" fill="#4d2c14" stroke="${INK}" stroke-width="2"/>
      <rect x="655" y="860" width="14" height="150" fill="#4d2c14" stroke="${INK}" stroke-width="2"/>
      <rect x="540" y="770" width="140" height="110" rx="4" fill="#754722" stroke="${INK}" stroke-width="3"/>
      <rect x="530" y="756" width="160" height="18" rx="4" fill="#915a2e" stroke="${INK}" stroke-width="2.8"/>
      <rect x="550" y="785" width="120" height="40" rx="2" fill="#623a19" stroke="${INK}" stroke-width="2"/>
      <circle cx="610" cy="805" r="5" fill="#d9a84e" stroke="${INK}" stroke-width="1.5"/>
      <rect x="604" y="680" width="12" height="76" fill="#bda780" stroke="${INK}" stroke-width="2"/>
      <path d="M 580 680 L 640 680 L 625 610 L 595 610 Z" fill="#f6eed6" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="610" cy="610" rx="15" ry="5" fill="#eae0c0"/>
      <ellipse cx="610" cy="650" rx="50" ry="40" fill="#ffeaa7" opacity="0.3"/>
    </g>
    `;
}
sprite('c5_bg_bedroom', 720, 1280, 1, buildBedroomBg());

// ══════════════════════════════════════════════════════════════════════════════
// 2. LOCALIZED WALL CALENDARS: NOVEMBER 13 / 13 НОЯБРЯ
// ══════════════════════════════════════════════════════════════════════════════
function buildCalendar(lang) {
    const isEn = lang === 'en';
    const monthText = isEn ? 'NOVEMBER 13' : '13 НОЯБРЯ';
    const dayText = isEn ? 'MONDAY' : 'ПОНЕДЕЛЬНИК';

    return `
    <defs>
      <linearGradient id="c5_calRed" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#d63031"/>
        <stop offset="100%" stop-color="#991d1e"/>
      </linearGradient>
      <linearGradient id="c5_calPaper" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#f5efe6"/>
      </linearGradient>
    </defs>

    <rect x="14" y="18" width="176" height="206" rx="8" fill="#140a05" opacity="0.35"/>
    <rect x="10" y="10" width="180" height="210" rx="8" fill="#3e2514" stroke="${INK}" stroke-width="3"/>

    <path d="M 60 12 L 100 2 L 140 12" stroke="#8c6239" stroke-width="3" fill="none"/>
    <circle cx="100" cy="2" r="3.5" fill="#d9a84e" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="60" cy="18" r="5" fill="#d9a84e" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="140" cy="18" r="5" fill="#d9a84e" stroke="${INK}" stroke-width="1.8"/>

    <rect x="18" y="24" width="164" height="188" rx="4" fill="url(#c5_calPaper)" stroke="${INK}" stroke-width="2.5"/>

    <g fill="#140c06" opacity="0.3">
      ${Array.from({ length: 15 }, (_, i) => `<circle cx="${28 + i * 10.5}" cy="60" r="1.5"/>`).join('')}
    </g>

    <path d="M 18 24 L 182 24 L 182 58 L 18 58 Z" fill="url(#c5_calRed)" stroke="${INK}" stroke-width="2"/>
    <text x="100" y="47" text-anchor="middle" font-family="Arial Black, Impact, Arial, sans-serif" font-weight="900" font-size="14" fill="#ffffff" letter-spacing="1.5">${monthText}</text>

    <text x="100" y="142" text-anchor="middle" font-family="Arial Black, Impact, Arial, sans-serif" font-weight="900" font-size="78" fill="#15171e" letter-spacing="-2">13</text>
    <text x="100" y="184" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="12" fill="#585c66" letter-spacing="1.5">${dayText}</text>
    `;
}
sprite('c5_calendar_ru', 200, 238, 1.2, buildCalendar('ru'));
sprite('c5_calendar_en', 200, 238, 1.2, buildCalendar('en'));

// ══════════════════════════════════════════════════════════════════════════════
// 3. CHAOTIC CITY STREET BACKGROUND (720 x 1280)
// Dynamic comic action: Burgers with legs chasing panicked citizens!
// ══════════════════════════════════════════════════════════════════════════════
function buildRunningBurger(x, y, scale = 1, flip = false) {
    const t = `transform="translate(${x}, ${y}) scale(${flip ? -scale : scale}, ${scale})"`;
    return `
    <g ${t}>
      <!-- Shadow -->
      <ellipse cx="0" cy="115" rx="55" ry="12" fill="#0c0e14" opacity="0.6"/>

      <!-- Running Legs -->
      <!-- Back Leg -->
      <path d="M 15 50 Q 35 75 55 90 L 70 85 Q 50 68 25 45 Z" fill="#2d3436" stroke="${INK}" stroke-width="2.5"/>
      <path d="M 70 85 L 85 92 L 68 98 Z" fill="#1e272e" stroke="${INK}" stroke-width="2"/>
      <!-- Front Leg -->
      <path d="M -15 50 Q -30 80 -45 105 L -30 112 Q -15 85 5 45 Z" fill="#353b48" stroke="${INK}" stroke-width="2.8"/>
      <path d="M -45 105 L -62 110 L -42 118 Z" fill="#1e272e" stroke="${INK}" stroke-width="2"/>

      <!-- Burger Body -->
      <!-- Bottom Bun -->
      <path d="M -60 42 Q 0 54 60 42 Q 62 60 0 62 Q -62 60 -60 42 Z" fill="#c87a32" stroke="${INK}" stroke-width="3"/>
      
      <!-- Beef Patty -->
      <path d="M -65 24 Q 0 32 65 24 L 64 42 Q 0 48 -64 42 Z" fill="#4d2812" stroke="${INK}" stroke-width="3"/>
      <!-- Patty Grill Marks -->
      <line x1="-40" y1="28" x2="-20" y2="38" stroke="#2b1408" stroke-width="2.5"/>
      <line x1="-10" y1="28" x2="10" y2="38" stroke="#2b1408" stroke-width="2.5"/>
      <line x1="20" y1="28" x2="40" y2="38" stroke="#2b1408" stroke-width="2.5"/>

      <!-- Dripping Melted Cheese -->
      <polygon points="-58,26 -45,38 -32,26 -18,42 -4,26 12,40 28,26 44,42 58,26" fill="#f39c12" stroke="${INK}" stroke-width="2"/>

      <!-- Lettuce leaves with wavy edge -->
      <path d="M -68 18 Q -50 26 -35 18 Q -20 28 -5 18 Q 10 28 25 18 Q 45 28 68 18 Q 60 10 0 10 Q -60 10 -68 18 Z" fill="#27ae60" stroke="${INK}" stroke-width="2.5"/>

      <!-- Top Bun (Dome) -->
      <path d="M -65 14 Q -70 -50 0 -52 Q 70 -50 65 14 Q 0 24 -65 14 Z" fill="#e08f43" stroke="${INK}" stroke-width="3.5"/>
      <path d="M -50 6 Q -55 -40 0 -42 Q 55 -40 50 6" fill="#f5af64" opacity="0.35"/>

      <!-- Sesame Seeds -->
      <ellipse cx="-30" cy="-32" rx="3.5" ry="1.8" fill="#fff7d6" transform="rotate(-15, -30, -32)"/>
      <ellipse cx="0" cy="-38" rx="3.5" ry="1.8" fill="#fff7d6"/>
      <ellipse cx="32" cy="-30" rx="3.5" ry="1.8" fill="#fff7d6" transform="rotate(20, 32, -30)"/>
      <ellipse cx="-15" cy="-22" rx="3.5" ry="1.8" fill="#fff7d6" transform="rotate(10, -15, -22)"/>
      <ellipse cx="18" cy="-24" rx="3.5" ry="1.8" fill="#fff7d6" transform="rotate(-10, 18, -24)"/>

      <!-- Menacing Burger Face -->
      <!-- Angry Red Eyes -->
      <ellipse cx="-24" cy="-8" rx="13" ry="15" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="-20" cy="-6" r="6" fill="#e74c3c"/>
      <circle cx="-19" cy="-6" r="2.5" fill="#1b1c20"/>
      <circle cx="-17" cy="-9" r="1.5" fill="#ffffff"/>

      <ellipse cx="24" cy="-8" rx="13" ry="15" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="28" cy="-6" r="6" fill="#e74c3c"/>
      <circle cx="29" cy="-6" r="2.5" fill="#1b1c20"/>
      <circle cx="31" cy="-9" r="1.5" fill="#ffffff"/>

      <!-- Angry Eyebrows -->
      <polygon points="-38,-22 -8,-12 -12,-16 -36,-24" fill="${INK}"/>
      <polygon points="38,-22 8,-12 12,-16 36,-24" fill="${INK}"/>

      <!-- Wide Open Chomping Maw with Sharp Fangs! -->
      <path d="M -42 6 Q 0 -2 42 6 Q 35 26 0 28 Q -35 26 -42 6 Z" fill="#24070a" stroke="${INK}" stroke-width="2.5"/>
      <!-- Fangs Top -->
      <polygon points="-32,6 -26,18 -20,6" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="-16,5 -10,20 -4,5" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="4,5 10,20 16,5" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="20,6 26,18 32,6" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <!-- Fangs Bottom -->
      <polygon points="-24,24 -18,14 -12,25" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="-6,26 0,12 6,26" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="12,25 18,14 24,24" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
    </g>
    `;
}

function buildVictimRunning(x, y, scale = 1) {
    return `
    <g transform="translate(${x}, ${y}) scale(${scale})">
      <!-- Shadow -->
      <ellipse cx="0" cy="110" rx="35" ry="8" fill="#0c0e14" opacity="0.5"/>

      <!-- Legs sprinting -->
      <path d="M -8 40 L -35 75 L -60 70" fill="none" stroke="#2c3e50" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M -8 40 L -35 75 L -60 70" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 8 40 L 25 75 L 50 108" fill="none" stroke="#2c3e50" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 8 40 L 25 75 L 50 108" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="56" cy="110" rx="14" ry="6" fill="#111"/>

      <!-- Torso in panic (leaning forward) -->
      <path d="M -12 0 L 20 -8 L 14 42 L -18 38 Z" fill="#e74c3c" stroke="${INK}" stroke-width="2.5"/>
      <!-- Tie flying backwards horizontally in wind -->
      <path d="M -6 6 L -35 -2 L -50 8 L -42 2 L -6 10 Z" fill="#3498db" stroke="${INK}" stroke-width="1.5"/>

      <!-- Arms flailing forward -->
      <path d="M -4 5 Q 15 -15 35 -10 Q 55 -5 65 -20" fill="none" stroke="${SKIN}" stroke-width="10" stroke-linecap="round"/>
      <path d="M -4 5 Q 15 -15 35 -10 Q 55 -5 65 -20" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>

      <!-- Terrified Head -->
      <circle cx="16" cy="-26" r="18" fill="${SKIN}" stroke="${INK}" stroke-width="2.2"/>
      <path d="M 2 -40 Q 22 -44 32 -26 Q 22 -34 2 -32 Z" fill="#4a2d18" stroke="${INK}" stroke-width="2"/>
      <circle cx="20" cy="-28" r="4.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="21" cy="-28" r="1.8" fill="#000"/>
      <ellipse cx="24" cy="-18" rx="5" ry="8" fill="#24070a" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="0" cy="-38" r="2.5" fill="#74b9ff"/>
      <circle cx="-12" cy="-28" r="2" fill="#74b9ff"/>
    </g>
    `;
}

function buildVictimFalling(x, y, scale = 1) {
    return `
    <g transform="translate(${x}, ${y}) scale(${scale})">
      <!-- Shadow -->
      <ellipse cx="0" cy="40" rx="45" ry="10" fill="#0c0e14" opacity="0.6"/>

      <!-- Fallen on back -->
      <path d="M -30 15 L -60 -15 L -85 -5" fill="none" stroke="#34495e" stroke-width="14" stroke-linecap="round"/>
      <path d="M -15 20 L -35 -5 L -55 -25" fill="none" stroke="#34495e" stroke-width="14" stroke-linecap="round"/>

      <!-- Torso flat on ground -->
      <path d="M -25 30 L 25 25 L 20 40 L -28 40 Z" fill="#9b59b6" stroke="${INK}" stroke-width="2.5"/>

      <!-- Head recoiling back -->
      <circle cx="42" cy="18" r="18" fill="${SKIN}" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="40" cy="12" rx="4" ry="5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="41" cy="12" r="1.8" fill="#000"/>
      <ellipse cx="45" cy="22" rx="6" ry="7" fill="#24070a" stroke="${INK}" stroke-width="1.5"/>

      <!-- Hands shielding face -->
      <path d="M 10 25 L 25 0 L 35 -10" fill="none" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/>
      <path d="M 20 28 L 35 5 L 48 -5" fill="none" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/>

      <!-- Dropped Briefcase Tumbling -->
      <g transform="translate(-50, -40) rotate(-35)">
        <rect x="0" y="0" width="36" height="24" rx="3" fill="#804e28" stroke="${INK}" stroke-width="2"/>
        <line x1="0" y1="9" x2="36" y2="9" stroke="#4a2810" stroke-width="2"/>
        <rect x="14" y="-5" width="8" height="5" fill="none" stroke="#d9a84e" stroke-width="2"/>
        <!-- Flying documents -->
        <polygon points="-15,-10 -5,-12 -2,-2 -12,0" fill="#fff" stroke="${INK}" stroke-width="1"/>
        <polygon points="40,-8 50,-12 55,-2 45,2" fill="#fff" stroke="${INK}" stroke-width="1"/>
        <polygon points="15,-20 28,-18 25,-8 12,-10" fill="#fff" stroke="${INK}" stroke-width="1"/>
      </g>
    </g>
    `;
}

function buildStreetBg() {
    return `
    <defs>
      <linearGradient id="c5_apocSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2d120c"/>
        <stop offset="35%" stop-color="#5a2014"/>
        <stop offset="70%" stop-color="#963d1a"/>
        <stop offset="100%" stop-color="#d36829"/>
      </linearGradient>

      <linearGradient id="c5_asphalt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3a3c42"/>
        <stop offset="45%" stop-color="#26272c"/>
        <stop offset="100%" stop-color="#141518"/>
      </linearGradient>

      <radialGradient id="c5_fireGlow" cx="0.5" cy="0.45" r="0.6">
        <stop offset="0%" stop-color="#ff793f" stop-opacity="0.55"/>
        <stop offset="50%" stop-color="#d63031" stop-opacity="0.25"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </radialGradient>

      <radialGradient id="c5_explosion" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#ffeaa7"/>
        <stop offset="40%" stop-color="#fab1a0"/>
        <stop offset="75%" stop-color="#d63031" stop-opacity="0.8"/>
        <stop offset="100%" stop-color="#2d3436" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- Apocalyptic Blood Orange Sky -->
    <rect width="720" height="740" fill="url(#c5_apocSky)"/>

    <!-- Distant City Skyline in Smoke & Fire -->
    <path d="M 0 540 L 40 480 L 80 480 L 100 420 L 150 420 L 160 360 L 220 360 L 230 460 L 280 460 L 300 400 L 360 400 L 380 440 L 420 440 L 440 380 L 500 380 L 520 450 L 580 450 L 600 390 L 660 390 L 680 470 L 720 470 L 720 740 L 0 740 Z" fill="#1c0b08"/>
    <path d="M 0 620 L 50 580 L 110 580 L 130 520 L 180 520 L 210 590 L 290 590 L 320 510 L 390 510 L 430 570 L 510 570 L 540 500 L 610 500 L 640 580 L 720 580 L 720 740 L 0 740 Z" fill="#2d130d" opacity="0.95"/>

    <!-- Smoke Plumes -->
    <circle cx="160" cy="380" r="95" fill="#24100c" opacity="0.85"/>
    <circle cx="250" cy="310" r="115" fill="#190a07" opacity="0.9"/>
    <circle cx="490" cy="350" r="105" fill="#24100c" opacity="0.85"/>
    <circle cx="580" cy="290" r="125" fill="#150805" opacity="0.9"/>

    <!-- Distance Fire / Explosion in City -->
    <ellipse cx="360" cy="510" rx="140" ry="80" fill="url(#c5_explosion)"/>

    <!-- ── BACKGROUND CHASE (Small scale in street distance) ── -->
    ${buildVictimRunning(340, 595, 0.42)}
    ${buildRunningBurger(260, 580, 0.45, false)}

    <!-- Sidewalk Curb & Street Surface -->
    <rect y="720" width="720" height="560" fill="url(#c5_asphalt)"/>
    <rect y="706" width="720" height="28" fill="#636e72" stroke="${INK}" stroke-width="2.5"/>
    <line x1="0" y1="708" x2="720" y2="708" stroke="#b2bec3" stroke-width="2"/>

    <!-- Road Markings & Dramatic Tire Skid Marks -->
    <g opacity="0.8">
      <line x1="0" y1="1020" x2="720" y2="1020" stroke="#f1c40f" stroke-width="6"/>
      <line x1="0" y1="1034" x2="720" y2="1034" stroke="#f1c40f" stroke-width="6"/>
      <line x1="50" y1="840" x2="160" y2="840" stroke="#ffffff" stroke-width="8"/>
      <line x1="280" y1="840" x2="390" y2="840" stroke="#ffffff" stroke-width="8"/>
      <line x1="510" y1="840" x2="620" y2="840" stroke="#ffffff" stroke-width="8"/>
      <!-- Black skid marks from braking cars -->
      <path d="M 80 880 Q 220 890 340 850" stroke="#111" stroke-width="12" fill="none" opacity="0.65"/>
      <path d="M 90 895 Q 230 905 350 865" stroke="#111" stroke-width="12" fill="none" opacity="0.65"/>
      <path d="M 440 920 Q 560 910 680 940" stroke="#111" stroke-width="14" fill="none" opacity="0.7"/>
    </g>

    <!-- Broken Street Lamp hanging on left -->
    <g transform="translate(60, 480)">
      <path d="M 0 240 L 0 0 Q 0 -40 40 -40 L 70 -40" fill="none" stroke="#2d3436" stroke-width="10"/>
      <polygon points="65,-45 85,-45 92,-25 58,-25" fill="#636e72" stroke="${INK}" stroke-width="2"/>
      <circle cx="75" cy="-18" r="8" fill="#ffeaa7" opacity="0.7"/>
      <line x1="72" y1="-10" x2="68" y2="5" stroke="#e17055" stroke-width="2"/>
      <line x1="78" y1="-10" x2="84" y2="2" stroke="#fdcb6e" stroke-width="2"/>
    </g>

    <!-- Abandoned Damaged Car on Right edge -->
    <g transform="translate(600, 700)">
      <path d="M -80 70 L -40 20 L 70 20 L 110 70 Z" fill="#2c3e50" stroke="${INK}" stroke-width="3"/>
      <rect x="-85" y="70" width="200" height="45" rx="6" fill="#c0392b" stroke="${INK}" stroke-width="3"/>
      <polygon points="-35,24 65,24 95,68 -70,68" fill="#74b9ff" stroke="${INK}" stroke-width="2"/>
      <path d="M 0 35 L 25 55 M 25 35 L -5 58 M 15 45 L 35 40" stroke="#fff" stroke-width="2"/>
      <ellipse cx="-45" cy="115" rx="26" ry="14" fill="#1e272e"/>
      <ellipse cx="65" cy="115" rx="26" ry="14" fill="#1e272e"/>
    </g>

    <!-- ── FOREGROUND DYNAMIC COMIC ACTION: BURGERS CHASING & CATCHING PEOPLE! ── -->

    <!-- ACTION 1: LEFT FOREGROUND - Fast Leaping Burger POUNCING on a Fallen Citizen! -->
    ${buildVictimFalling(140, 960, 1.05)}
    ${buildRunningBurger(230, 850, 1.15, true)}
    <!-- Comic Action Dust & Impact Sparks -->
    <circle cx="210" cy="940" r="14" fill="#dfe6e9" opacity="0.7"/>
    <circle cx="240" cy="955" r="18" fill="#dfe6e9" opacity="0.6"/>
    <circle cx="170" cy="950" r="12" fill="#dfe6e9" opacity="0.7"/>
    <path d="M 190 910 L 160 880 M 230 890 L 260 860 M 200 930 L 170 950" stroke="#f1c40f" stroke-width="3"/>

    <!-- ACTION 2: RIGHT FOREGROUND - Terrified Citizen Sprinting, Big Burger Right on His Heels! -->
    ${buildVictimRunning(560, 880, 1.1)}
    ${buildRunningBurger(410, 840, 1.25, false)}

    <!-- Dynamic Comic Speedlines across street -->
    <g stroke="#ffffff" stroke-width="2.5" opacity="0.45" stroke-linecap="round">
      <line x1="320" y1="840" x2="370" y2="840"/>
      <line x1="300" y1="870" x2="360" y2="870"/>
      <line x1="470" y1="850" x2="520" y2="850"/>
      <line x1="480" y1="910" x2="530" y2="910"/>
    </g>

    <!-- Atmospheric Red/Orange Vignette & Glow -->
    <rect width="720" height="1280" fill="url(#c5_fireGlow)" pointer-events="none"/>
    `;
}
sprite('c5_bg_street', 720, 1280, 1, buildStreetBg());

// ══════════════════════════════════════════════════════════════════════════════
// 3B. PULSING COLORFUL SAFE BACKGROUND (720 x 1280)
// High-energy comic/arcade emergency backdrop for the interactive safe minigame
// ══════════════════════════════════════════════════════════════════════════════
function buildSafeBg() {
    const cx = 360;
    const cy = 600;
    
    // 32 radial comic rays
    const rayCount = 32;
    const rays = [];
    const radius = 1200;
    for (let i = 0; i < rayCount; i++) {
        if (i % 2 === 0) continue;
        const a1 = (i * 2 * Math.PI) / rayCount;
        const a2 = ((i + 1) * 2 * Math.PI) / rayCount;
        const x1 = cx + radius * Math.cos(a1);
        const y1 = cy + radius * Math.sin(a1);
        const x2 = cx + radius * Math.cos(a2);
        const y2 = cy + radius * Math.sin(a2);
        rays.push(`<polygon points="${cx},${cy} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" fill="url(#c5_rayGrad)" opacity="0.85"/>`);
    }

    return `
    <defs>
      <!-- Deep Energetic Base Gradient -->
      <radialGradient id="c5_safeBgBase" cx="50%" cy="47%" r="65%">
        <stop offset="0%" stop-color="#ff2a6d"/>
        <stop offset="35%" stop-color="#9b00e8"/>
        <stop offset="70%" stop-color="#3d007a"/>
        <stop offset="100%" stop-color="#0f051d"/>
      </radialGradient>

      <!-- Ray Gradient radiating outwards -->
      <radialGradient id="c5_rayGrad" cx="50%" cy="47%" r="60%">
        <stop offset="0%" stop-color="#ffe600" stop-opacity="0.95"/>
        <stop offset="25%" stop-color="#ff5e00" stop-opacity="0.85"/>
        <stop offset="65%" stop-color="#d6006e" stop-opacity="0.50"/>
        <stop offset="100%" stop-color="#550080" stop-opacity="0.10"/>
      </radialGradient>

      <!-- Central Energy Glow -->
      <radialGradient id="c5_centerGlow" cx="50%" cy="47%" r="35%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
        <stop offset="25%" stop-color="#fffa65" stop-opacity="0.80"/>
        <stop offset="55%" stop-color="#ff3838" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#ff3838" stop-opacity="0"/>
      </radialGradient>

      <!-- Halftone Comic Pattern -->
      <pattern id="c5_comicDots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
        <circle cx="12" cy="12" r="3.2" fill="#ffffff" opacity="0.12"/>
      </pattern>

      <!-- Vignette Shadow -->
      <radialGradient id="c5_vignetteDark" cx="50%" cy="50%" r="70%">
        <stop offset="40%" stop-color="#000000" stop-opacity="0"/>
        <stop offset="85%" stop-color="#05010a" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#05010a" stop-opacity="0.92"/>
      </radialGradient>
    </defs>

    <!-- 1. Deep Space Base Background -->
    <rect width="720" height="1280" fill="url(#c5_safeBgBase)"/>

    <!-- 2. Radial Comic Rays -->
    <g>
      ${rays.join('\n      ')}
    </g>

    <!-- 3. Concentric Pulse Rings -->
    <circle cx="${cx}" cy="${cy}" r="170" fill="none" stroke="#fffb96" stroke-width="4.5" opacity="0.6" stroke-dasharray="14 10"/>
    <circle cx="${cx}" cy="${cy}" r="260" fill="none" stroke="#ff9f43" stroke-width="4" opacity="0.5" stroke-dasharray="20 12"/>
    <circle cx="${cx}" cy="${cy}" r="360" fill="none" stroke="#ee5253" stroke-width="3.5" opacity="0.45"/>
    <circle cx="${cx}" cy="${cy}" r="480" fill="none" stroke="#ff3838" stroke-width="3" opacity="0.35" stroke-dasharray="28 14"/>
    <circle cx="${cx}" cy="${cy}" r="620" fill="none" stroke="#00d2d3" stroke-width="2.5" opacity="0.30"/>

    <!-- 4. Halftone Overlay -->
    <rect width="720" height="1280" fill="url(#c5_comicDots)"/>

    <!-- 5. Central High-Intensity Shockwave Glow -->
    <circle cx="${cx}" cy="${cy}" r="320" fill="url(#c5_centerGlow)"/>

    <!-- 6. Corner/Edge Vignette -->
    <rect width="720" height="1280" fill="url(#c5_vignetteDark)"/>

    <!-- Top and Bottom Warning Caution Bars -->
    <g opacity="0.85">
      <rect x="0" y="0" width="720" height="28" fill="#111111"/>
      ${Array.from({ length: 24 }, (_, i) => `<polygon points="${i * 35},0 ${i * 35 + 18},0 ${i * 35 + 8},28 ${i * 35 - 10},28" fill="#ffd32a"/>`).join('')}
      <rect x="0" y="1252" width="720" height="28" fill="#111111"/>
      ${Array.from({ length: 24 }, (_, i) => `<polygon points="${i * 35},1252 ${i * 35 + 18},1252 ${i * 35 + 8},1280 ${i * 35 - 10},1280" fill="#ffd32a"/>`).join('')}
    </g>
    `;
}
sprite('c5_bg_safe', 720, 1280, 1, buildSafeBg());

// ══════════════════════════════════════════════════════════════════════════════
// 4. CANONICAL BOB HEAD COMPONENT (EXACT BENCHMARK FROM CUTSCENE 4)
// Head rx=52, ry=48. Headband at y = -20..-8 on upper forehead.
// Eyes at cy = 4, nose at y = 14, mouth at y = 26.
// ══════════════════════════════════════════════════════════════════════════════
function buildCanonicalBobHead(expression = 'normal') {
    const isWake = expression === 'wake';
    const isShock = expression === 'shock';

    let eyesSvg = '';
    let browsSvg = '';
    let mouthSvg = '';

    if (isWake) {
        eyesSvg = `
          <path d="M -28 4 Q -18 12 -8 4" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <path d="M 8 4 Q 18 12 28 4" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <path d="M -24 -2 Q -18 -5 -12 -2" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
          <path d="M 12 -2 Q 18 -5 24 -2" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
        `;
        browsSvg = `
          <path d="M -30 -8 Q -18 -14 -8 -9" stroke="${HAIR_D}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
          <path d="M 8 -9 Q 18 -14 30 -8" stroke="${HAIR_D}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        `;
        mouthSvg = `
          <ellipse cx="0" cy="25" rx="14" ry="16" fill="#2d1212" stroke="${INK}" stroke-width="2.4"/>
          <ellipse cx="0" cy="32" rx="8" ry="6" fill="#c05c65"/>
          <path d="M -9 16 Q 0 14 9 16" stroke="#ffffff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        `;
    } else if (isShock) {
        eyesSvg = `
          <ellipse cx="-18" cy="4" rx="13" ry="15" fill="#fff" stroke="${INK}" stroke-width="2.6"/>
          <circle cx="-17" cy="5" r="4.0" fill="#3d2616"/><circle cx="-17" cy="5" r="1.8" fill="#110b06"/>
          <circle cx="-14" cy="1" r="1.6" fill="#fff"/>

          <ellipse cx="18" cy="4" rx="13" ry="15" fill="#fff" stroke="${INK}" stroke-width="2.6"/>
          <circle cx="19" cy="5" r="4.0" fill="#3d2616"/><circle cx="19" cy="5" r="1.8" fill="#110b06"/>
          <circle cx="22" cy="1" r="1.6" fill="#fff"/>
        `;
        browsSvg = `
          <path d="M -32 -16 Q -18 -26 -6 -16" stroke="${HAIR_D}" stroke-width="4.8" fill="none" stroke-linecap="round"/>
          <path d="M 6 -16 Q 18 -26 32 -16" stroke="${HAIR_D}" stroke-width="4.8" fill="none" stroke-linecap="round"/>
        `;
        mouthSvg = `
          <path d="M -16 20 Q 0 16 16 20 Q 18 36 0 38 Q -18 36 -16 20 Z" fill="#24070a" stroke="${INK}" stroke-width="2.6"/>
          <rect x="-10" y="20" width="20" height="5" rx="1.5" fill="#ffffff"/>
          <ellipse cx="0" cy="33" rx="8" ry="4" fill="#e84118"/>
        `;
    } else {
        eyesSvg = `
          <ellipse cx="-18" cy="4" rx="10" ry="9.5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="-16" cy="5" r="4.4" fill="#3d2616"/><circle cx="-16" cy="5" r="2.0" fill="#110b06"/>
          <circle cx="-13" cy="3" r="1.6" fill="#fff"/>
          <path d="M -26 1 Q -18 -3 -10 1" stroke="${INK}" stroke-width="2.2" fill="none"/>
          <path d="M -24 14 Q -17 17 -10 14" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>

          <ellipse cx="18" cy="4" rx="10" ry="9.5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="20" cy="5" r="4.4" fill="#3d2616"/><circle cx="20" cy="5" r="2.0" fill="#110b06"/>
          <circle cx="23" cy="3" r="1.6" fill="#fff"/>
          <path d="M 10 1 Q 18 -3 26 1" stroke="${INK}" stroke-width="2.2" fill="none"/>
          <path d="M 10 14 Q 17 17 24 14" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
        `;
        browsSvg = `
          <path d="M -28 -8 Q -16 -14 -6 -10" stroke="${HAIR_D}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
          <path d="M 6 -10 Q 16 -14 28 -8" stroke="${HAIR_D}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        `;
        mouthSvg = `
          <!-- Jovial, friendly fat Bob smile -->
          <path d="M -12 23 Q 0 31 12 23" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M -10 23 Q 0 29 10 23 L 8 25 Q 0 31 -8 25 Z" fill="#2d1212"/>
          <path d="M -6 24 Q 0 27 6 24" stroke="#ffffff" stroke-width="1.6" fill="none"/>
        `;
    }

    return `
    <!-- Chubby Cheek Bulges (Double-Cheek / Full Face Contour) -->
    <path d="M -48 6 C -56 22 -36 48 0 49 C 36 48 56 22 48 6 C 54 -18 36 -46 0 -47 C -36 -46 -54 -18 -48 6 Z" fill="url(#c5_bobFaceGrad)" stroke="${INK}" stroke-width="2.6"/>

    <!-- Double Chin Curve -->
    <path d="M -18 42 Q 0 50 18 42" stroke="${SKIN_D}" stroke-width="2.2" fill="none"/>

    <!-- Blush on Chubby Cheeks -->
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

    <!-- Headband -->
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

// ══════════════════════════════════════════════════════════════════════════════
// 5. BOB EXERCISE / READY: FULL STANDING POT-BELLY BOB (360 x 540)
// ══════════════════════════════════════════════════════════════════════════════
function buildBobExercise() {
    return `
    <defs>
      <linearGradient id="c5_bobBellyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="60%" stop-color="#f5f2ea"/>
        <stop offset="100%" stop-color="#d5cec0"/>
      </linearGradient>
      <radialGradient id="c5_bobFaceGrad" cx="0.45" cy="0.45" r="0.6">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="60%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </radialGradient>
      <linearGradient id="c5_skinGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="50%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </linearGradient>
      <radialGradient id="c5_contactShadow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#0b1020" stop-opacity="0.6"/>
        <stop offset="100%" stop-color="#0b1020" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- Ground Contact Shadow -->
    <ellipse cx="180" cy="522" rx="125" ry="15" fill="url(#c5_contactShadow)"/>

    <!-- ── 1. LEGS ── -->
    <g id="left_leg">
      <path d="M 115 345 C 98 385 102 435 110 460 C 104 480 110 498 114 510 L 148 510 C 154 498 156 480 152 460 C 158 435 158 385 155 345 Z" fill="url(#c5_skinGrad)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M 124 445 Q 133 452 142 445" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
      <rect x="110" y="498" width="38" height="15" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <line x1="110" y1="503" x2="148" y2="503" stroke="${BOB_BAND}" stroke-width="2.5"/>
      <path d="M 102 513 L 154 513 L 158 525 C 146 531 110 531 98 521 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <path d="M 96 523 C 114 529 146 529 160 523 L 160 527 C 146 533 114 533 96 527 Z" fill="#182438"/>
      <path d="M 114 516 L 132 521 L 142 514" stroke="${BOB_BAND}" stroke-width="2.6" fill="none"/>
    </g>

    <g id="right_leg">
      <path d="M 205 345 C 202 385 202 435 208 460 C 204 480 206 498 212 510 L 246 510 C 250 498 256 480 250 460 C 258 435 262 385 245 345 Z" fill="url(#c5_skinGrad)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M 218 445 Q 227 452 236 445" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
      <rect x="212" y="498" width="38" height="15" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <line x1="212" y1="503" x2="250" y2="503" stroke="${BOB_BAND}" stroke-width="2.5"/>
      <path d="M 206 513 L 258 513 L 262 525 C 250 531 214 531 202 521 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <path d="M 200 523 C 218 529 250 529 264 523 L 264 527 C 250 533 218 533 200 527 Z" fill="#182438"/>
      <path d="M 218 516 L 236 521 L 246 514" stroke="${BOB_BAND}" stroke-width="2.6" fill="none"/>
    </g>

    <!-- ── 2. BLUE SHORTS ── -->
    <path d="M 98 285 Q 180 270 262 285 L 272 355 Q 224 368 196 358 L 180 348 L 164 358 Q 136 368 88 355 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="2.8"/>
    <path d="M 180 290 L 180 348" stroke="${BOB_SHORTS_D}" stroke-width="2.6"/>
    <path d="M 98 290 L 92 350" stroke="#ffffff" stroke-width="3" fill="none"/>
    <path d="M 262 290 L 268 350" stroke="#ffffff" stroke-width="3" fill="none"/>

    <!-- ── 3. WIDE SOLID NECK ── -->
    <path d="M 148 115 L 144 165 L 216 165 L 212 115 Z" fill="${SKIN_D}" stroke="${INK}" stroke-width="2.2"/>

    <!-- ── 4. MASSIVE POT-BELLY TORSO & SHOULDERS ── -->
    <path d="M 144 160 Q 180 172 216 160 L 276 195 C 298 240 286 300 252 316 Q 180 328 108 316 C 74 300 62 240 84 195 Z" fill="url(#c5_bobBellyGrad)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 82 198 Q 180 182 278 198 L 279 222 Q 180 206 81 222 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8"/>
    <text x="180" y="278" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="48" fill="#14161f" stroke="#ffffff" stroke-width="1.6">7</text>
    <path d="M 144 158 Q 180 172 216 158 Q 180 164 144 158 Z" fill="#e2ded4" stroke="${INK}" stroke-width="2"/>

    <!-- ── 5. CHUBBY ARMS ── -->
    <path d="M 86 210 C 66 235 64 265 72 290 C 76 302 96 304 116 294 L 110 272 C 96 278 90 266 96 242 C 100 230 102 220 104 210 Z" fill="url(#c5_skinGrad)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(112 288)">
      <ellipse cx="0" cy="0" rx="14" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -6 -5 Q 2 -7 8 -4 M -6 0 Q 3 -2 9 1" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
    </g>

    <path d="M 274 210 C 294 235 296 265 288 290 C 284 302 264 304 244 294 L 250 272 C 264 278 270 266 264 242 C 260 230 258 220 256 210 Z" fill="url(#c5_skinGrad)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(248 288)">
      <circle cx="0" cy="0" r="14" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M 4 -6 L 2 -19 Q -4 -24 -8 -18 L -6 -6" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M 5 -2 Q -2 -2 -6 2" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
      <path d="M 5 4 Q -2 4 -6 8" stroke="${SKIN_D}" stroke-width="2" fill="none"/>
    </g>

    <!-- ── 6. HEAD ── -->
    <g transform="translate(180 106)">
      ${buildCanonicalBobHead('normal')}
    </g>
    `;
}
sprite('c5_bob_exercise', 360, 540, 1.2, buildBobExercise());

// ══════════════════════════════════════════════════════════════════════════════
// 6. BOB WAKING UP: NO WINGS! (360 x 500)
// ══════════════════════════════════════════════════════════════════════════════
function buildBobWake() {
    return `
    <defs>
      <linearGradient id="c5_bobBellyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="60%" stop-color="#f5f2ea"/>
        <stop offset="100%" stop-color="#d5cec0"/>
      </linearGradient>
      <radialGradient id="c5_bobFaceGrad" cx="0.45" cy="0.45" r="0.6">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="60%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </radialGradient>
      <linearGradient id="c5_skinGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="60%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </linearGradient>
    </defs>

    <!-- Bed Backrest Planks (NO WINGS! Clean wooden headboard behind Bob) -->
    <rect x="50" y="160" width="260" height="120" rx="6" fill="#6d4223" stroke="${INK}" stroke-width="3"/>
    <rect x="65" y="175" width="230" height="24" rx="3" fill="#52321a" stroke="${INK}" stroke-width="2"/>
    <rect x="65" y="210" width="230" height="24" rx="3" fill="#52321a" stroke="${INK}" stroke-width="2"/>

    <!-- Plump arms stretching up/out in waking yawn -->
    <path d="M 112 210 C 72 175 64 125 82 85 C 92 64 112 70 110 95 C 106 125 124 165 140 205 Z" fill="url(#c5_skinGrad)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(90 80)">
      <circle cx="0" cy="0" r="14" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -7 -6 L -9 -20 Q -6 -23 -3 -19 L -2 -6" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M -2 -8 L -2 -24 Q 1 -27 4 -23 L 4 -8" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M 5 -7 L 7 -22 Q 10 -25 13 -21 L 9 -6" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M -10 2 Q -16 -2 -14 -10 Q -10 -12 -6 -5" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
    </g>

    <path d="M 248 210 C 288 175 296 125 278 85 C 268 64 248 70 250 95 C 254 125 236 165 220 205 Z" fill="url(#c5_skinGrad)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(270 80)">
      <circle cx="0" cy="0" r="14" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -8 -6 L -10 -21 Q -7 -25 -4 -21 L -2 -6" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M -3 -8 L -3 -24 Q 0 -28 3 -24 L 3 -8" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M 4 -6 L 6 -20 Q 9 -23 12 -19 L 8 -6" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M 10 2 Q 16 -2 14 -10 Q 10 -12 6 -5" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
    </g>

    <!-- Wide Solid Neck connecting Head to Torso (Zero Gaps!) -->
    <path d="M 148 115 L 142 165 L 218 165 L 212 115 Z" fill="${SKIN_D}" stroke="${INK}" stroke-width="2.2"/>

    <!-- ROUND POT-BELLY TORSO -->
    <path d="M 142 162 Q 180 174 218 162 L 260 188 C 285 230 280 290 260 340 Q 180 360 100 340 C 80 290 75 230 100 188 Z" fill="url(#c5_bobBellyGrad)" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M 96 195 Q 180 180 264 195 L 266 220 Q 180 205 94 220 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8"/>
    <text x="180" y="278" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="44" fill="#14161f" stroke="#ffffff" stroke-width="1.6">7</text>
    <path d="M 142 158 Q 180 172 218 158 Q 180 164 142 158 Z" fill="#e2ded4" stroke="${INK}" stroke-width="2"/>

    <!-- Head -->
    <g transform="translate(180 106)">
      ${buildCanonicalBobHead('wake')}
    </g>

    <!-- Warm Blue Duvet draped over belly & lap (NO coffee mug!) -->
    <path d="M 10 320 Q 180 280 350 320 L 355 500 L 5 500 Z" fill="#29558a" stroke="${INK}" stroke-width="3.5"/>
    <path d="M 10 320 Q 180 280 350 320 L 342 355 Q 180 315 18 355 Z" fill="#4b7cb5" stroke="${INK}" stroke-width="2.5"/>
    <path d="M 60 380 Q 180 345 300 380" stroke="#1c3968" stroke-width="3" fill="none"/>
    `;
}
sprite('c5_bob_wake', 360, 500, 1.2, buildBobWake());

// ══════════════════════════════════════════════════════════════════════════════
// 7. BOB IN SHOCK: DYNAMIC TERROR CLOSE-UP (480 x 480)
// ══════════════════════════════════════════════════════════════════════════════
function buildBobShock() {
    return `
    <defs>
      <linearGradient id="c5_bobBellyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="60%" stop-color="#f5f2ea"/>
        <stop offset="100%" stop-color="#d5cec0"/>
      </linearGradient>
      <radialGradient id="c5_bobFaceGrad" cx="0.45" cy="0.45" r="0.6">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="60%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </radialGradient>
      <linearGradient id="c5_skinGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="50%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </linearGradient>
      <linearGradient id="c5_sweat" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#74b9ff"/>
      </linearGradient>
      <radialGradient id="c5_shockAura" cx="0.5" cy="0.4" r="0.55">
        <stop offset="0%" stop-color="#3898ec" stop-opacity="0.25"/>
        <stop offset="100%" stop-color="#0b1020" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <rect width="480" height="480" fill="url(#c5_shockAura)"/>

    <!-- Wide Solid Neck connecting Head to Torso (Zero Gaps!) -->
    <path d="M 200 130 L 195 200 L 285 200 L 280 130 Z" fill="${SKIN_D}" stroke="${INK}" stroke-width="2.2"/>
    <path d="M 215 145 L 230 195 M 265 145 L 250 195" stroke="${SKIN}" stroke-width="2.5" fill="none" opacity="0.8"/>

    <!-- Massive Pot-Belly Chest & Upper Body (Fat Bob!) -->
    <path d="M 195 195 Q 240 210 285 195 L 390 230 C 425 285 435 385 425 480 L 55 480 C 45 385 55 285 90 230 Z" fill="url(#c5_bobBellyGrad)" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    
    <!-- Blue chest stripe -->
    <path d="M 85 240 Q 240 215 395 240 L 398 275 Q 240 250 82 275 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2"/>
    <text x="240" y="360" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="54" fill="#14161f" stroke="#ffffff" stroke-width="1.8">7</text>

    <!-- Collar Trim around neck -->
    <path d="M 195 195 Q 240 212 285 195 Q 240 202 195 195 Z" fill="#e2ded4" stroke="${INK}" stroke-width="2.2"/>

    <!-- Panicked Arms Clutching Chubby Cheeks -->
    <!-- Left Arm -->
    <path d="M 90 270 C 65 210 95 160 180 155 L 186 172 C 125 178 95 215 125 270 Z" fill="url(#c5_skinGrad)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(182 152)">
      <circle cx="0" cy="0" r="16" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -6 -10 L -10 -2 Q -12 6 -6 8 M 0 -10 L -2 0 Q -2 6 4 8 M 6 -8 L 4 0 Q 4 6 9 7" stroke="${SKIN_D}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </g>

    <!-- Right Arm -->
    <path d="M 390 270 C 415 210 385 160 300 155 L 294 172 C 355 178 385 215 355 270 Z" fill="url(#c5_skinGrad)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(298 152)">
      <circle cx="0" cy="0" r="16" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M 6 -10 L 10 -2 Q 12 6 6 8 M 0 -10 L 2 0 Q 2 6 -4 8 M -6 -8 L -4 0 Q -4 6 -9 7" stroke="${SKIN_D}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </g>

    <!-- Head in Shock -->
    <g transform="translate(240 135)">
      ${buildCanonicalBobHead('shock')}
    </g>

    <!-- Flying Sweat Beads -->
    <path d="M 120 70 C 110 95, 132 95, 120 70" fill="url(#c5_sweat)" stroke="${INK}" stroke-width="2"/>
    <path d="M 360 70 C 350 95, 372 95, 360 70" fill="url(#c5_sweat)" stroke="${INK}" stroke-width="2"/>
    <path d="M 130 135 C 120 155, 140 155, 130 135" fill="url(#c5_sweat)" stroke="${INK}" stroke-width="1.8"/>
    <path d="M 350 135 C 340 155, 360 155, 350 135" fill="url(#c5_sweat)" stroke="${INK}" stroke-width="1.8"/>
    `;
}
sprite('c5_bob_shock', 480, 480, 1.2, buildBobShock());

// ══════════════════════════════════════════════════════════════════════════════
// 8. BOB AT DOORWAY WITH SHOTGUN: HEROIC COMBAT STANCE (400 x 640)
// Dynamic combat stance, organic arms securely holding double-barrel shotgun
// ══════════════════════════════════════════════════════════════════════════════
function buildBobDoorShotgun() {
    return `
    <defs>
      <linearGradient id="c5_bobShirtGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#f8f6f0"/>
        <stop offset="50%" stop-color="${BOB_SHIRT}"/>
        <stop offset="100%" stop-color="${BOB_SHIRT_D}"/>
      </linearGradient>

      <radialGradient id="c5_bobFaceGrad" cx="0.45" cy="0.45" r="0.6">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="60%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </radialGradient>

      <linearGradient id="c5_skinGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${SKIN_L}"/>
        <stop offset="50%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="${SKIN_D}"/>
      </linearGradient>

      <radialGradient id="c5_heroBacklight" cx="0.5" cy="0.4" r="0.55">
        <stop offset="0%" stop-color="#ff793f" stop-opacity="0.8"/>
        <stop offset="60%" stop-color="#d63031" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#2d3436" stop-opacity="0"/>
      </radialGradient>

      <radialGradient id="c5_contactShadowDoor" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#0b1020" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#0b1020" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <rect width="400" height="640" fill="url(#c5_heroBacklight)"/>
    <ellipse cx="200" cy="615" rx="140" ry="18" fill="url(#c5_contactShadowDoor)"/>

    <!-- Wood Splinters -->
    <polygon points="45,460 65,450 60,475" fill="#8c5830" stroke="${INK}" stroke-width="1.5"/>
    <polygon points="340,430 365,415 355,445" fill="#6d4223" stroke="${INK}" stroke-width="1.5"/>
    <polygon points="330,520 350,510 345,530" fill="#a0683a" stroke="${INK}" stroke-width="1.5"/>
    <polygon points="60,560 80,555 70,575" fill="#6d4223" stroke="${INK}" stroke-width="1.5"/>

    <!-- ── 1. COMBAT POWER STANCE LEGS ── -->
    <g id="combat_left_leg">
      <path d="M 134 380 C 114 425 110 475 114 535 L 150 535 C 154 475 158 425 166 380 Z" fill="url(#c5_skinGrad)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <ellipse cx="130" cy="475" rx="10" ry="7" fill="${SKIN_L}" opacity="0.6"/>
      <path d="M 122 475 Q 130 481 138 475" stroke="${SKIN_D}" stroke-width="2.0" fill="none"/>
      <rect x="110" y="530" width="38" height="24" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <line x1="110" y1="538" x2="148" y2="538" stroke="${BOB_BAND}" stroke-width="3"/>
      <path d="M 100 554 L 152 554 L 156 592 C 144 600 110 600 96 558 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <rect x="94" y="592" width="64" height="8" rx="2" fill="#182438"/>
      <path d="M 116 560 L 138 560 M 118 568 L 136 568" stroke="${BOB_BAND}" stroke-width="2.5"/>
    </g>

    <g id="combat_right_leg">
      <path d="M 234 380 C 246 425 258 475 264 535 L 300 535 C 294 475 284 425 266 380 Z" fill="url(#c5_skinGrad)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <ellipse cx="276" cy="475" rx="10" ry="7" fill="${SKIN_L}" opacity="0.6"/>
      <path d="M 268 475 Q 276 481 284 475" stroke="${SKIN_D}" stroke-width="2.0" fill="none"/>
      <rect x="264" y="530" width="38" height="24" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <line x1="264" y1="538" x2="302" y2="538" stroke="${BOB_BAND}" stroke-width="3"/>
      <path d="M 254 554 L 306 554 L 310 592 C 298 600 264 600 250 558 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
      <rect x="248" y="592" width="64" height="8" rx="2" fill="#182438"/>
      <path d="M 270 560 L 292 560 M 272 568 L 290 568" stroke="${BOB_BAND}" stroke-width="2.5"/>
    </g>

    <!-- ── 2. SHORTS ── -->
    <path d="M 116 330 Q 195 316 274 330 L 288 395 Q 195 415 104 395 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="2.8"/>
    <path d="M 195 332 L 195 400" stroke="${BOB_SHORTS_D}" stroke-width="2.8"/>
    <path d="M 118 335 L 112 392" stroke="#ffffff" stroke-width="2.8" fill="none"/>
    <path d="M 272 335 L 278 392" stroke="#ffffff" stroke-width="2.8" fill="none"/>

    <!-- ── 3. MUSCULAR PROPORTIONAL NECK & TORSO ── -->
    <!-- Chin at y=132, collar at y=124 Q 195 136 226 -->
    <path d="M 166 75 L 164 145 L 226 145 L 224 75 Z" fill="${SKIN_D}"/>
    <line x1="166" y1="85" x2="164" y2="132" stroke="${INK}" stroke-width="2.2"/>
    <line x1="224" y1="85" x2="226" y2="132" stroke="${INK}" stroke-width="2.2"/>

    <!-- Broad Athletic Torso & Sleeves (Cutscene 4 Benchmark contour) -->
    <path d="M 134 340 L 142 220 L 148 245 L 108 245 Q 106 200 118 165 Q 140 148 164 144 Q 195 158 226 144 Q 250 148 272 165 Q 284 200 282 245 L 242 245 L 248 220 L 256 340 Z" fill="url(#c5_bobShirtGrad)" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>

    <path d="M 112 195 Q 195 178 278 195 L 276 222 Q 195 205 114 222 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8"/>
    <text x="195" y="270" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="36" fill="#14161f" stroke="#ffffff" stroke-width="1.6">7</text>

    <!-- Collar Trim -->
    <path d="M 164 144 Q 195 168 226 144 Q 195 158 164 144 Z" fill="#e2ded4" stroke="${INK}" stroke-width="2"/>

    <!-- Heavy Leather Bandolier across Chest with 3D Shotgun Shells -->
    <path d="M 148 150 L 270 340 L 245 356 L 123 166 Z" fill="#54260a" stroke="${INK}" stroke-width="3"/>
    ${[
        [150, 185], [175, 222], [200, 260], [225, 298], [250, 335]
    ].map(([x, y]) => `
      <g transform="rotate(33, ${x}, ${y})">
        <rect x="${x - 7}" y="${y - 8}" width="14" height="20" rx="2" fill="#d63031" stroke="${INK}" stroke-width="1.6"/>
        <rect x="${x - 7}" y="${y + 6}" width="14" height="6" rx="1" fill="#f1c40f" stroke="${INK}" stroke-width="1.2"/>
        <line x1="${x - 8}" y1="${y + 12}" x2="${x + 8}" y2="${y + 12}" stroke="${INK}" stroke-width="1.4"/>
      </g>
    `).join('')}

    <!-- ── 4. DOUBLE-BARREL SHOTGUN & CONTROLLING ARMS ── -->
    <g id="combat_shotgun">
      <path d="M 330 305 L 260 275 L 255 295 L 320 330 Z" fill="#5c381e" stroke="${INK}" stroke-width="3"/>
      <rect x="220" y="260" width="45" height="24" rx="2" fill="#718093" stroke="${INK}" stroke-width="3" transform="rotate(-20, 240, 270)"/>
      <circle cx="230" cy="265" r="3" fill="#2d3436"/>
      <rect x="65" y="200" width="175" height="16" fill="#2d3436" stroke="${INK}" stroke-width="3.5" transform="rotate(-20, 150, 205)"/>
      <line x1="70" y1="215" x2="235" y2="155" stroke="#b2bec3" stroke-width="2"/>
      <circle cx="68" cy="216" r="2.5" fill="#f1c40f"/>
    </g>

    <!-- Left Arm & Hand supporting forend (natural curve) -->
    <path d="M 125 185 C 95 220 85 260 106 284 C 124 286 142 278 156 274 L 146 250 C 122 250 114 240 120 220 C 124 205 135 195 142 190 Z" fill="url(#c5_skinGrad)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(150 274)">
      <ellipse cx="0" cy="0" rx="14" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -8 -4 Q -2 -6 4 -4 M -8 0 Q -2 -2 5 0 M -7 4 Q -2 2 4 4" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
    </g>

    <!-- Right Arm & Hand on trigger grip (natural curve) -->
    <path d="M 264 185 C 290 215 304 250 294 280 C 280 286 264 282 254 276 L 264 252 C 276 258 284 250 276 225 C 270 210 260 200 252 195 Z" fill="url(#c5_skinGrad)" stroke="${INK}" stroke-width="${ARM_STROKE}" stroke-linejoin="round"/>
    <g transform="translate(256 278)">
      <circle cx="0" cy="0" r="14" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
      <path d="M -6 -5 Q 0 -6 6 -3 M -6 0 Q 0 -1 6 2 M -5 5 Q 0 4 6 7" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
    </g>

    <!-- Head -->
    <g transform="translate(195 84)">
      ${buildCanonicalBobHead('serious')}
      <path d="M -50 -14 Q -95 -26 -120 -6 Q -90 -3 -50 -8 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2.2"/>
      <line x1="-50" y1="-11" x2="-110" y2="-10" stroke="${BOB_BAND_L}" stroke-width="1.6" opacity="0.7"/>
    </g>
    `;
}
sprite('c5_bob_door_shotgun', 400, 640, 1.2, buildBobDoorShotgun());

// ══════════════════════════════════════════════════════════════════════════════
// 9. PROPS: ALARM CLOCK, BRIEFCASE, SAFE, SHOTGUN, BYSTANDER, DOOR
// ══════════════════════════════════════════════════════════════════════════════
function buildAlarmClock() {
    return `
    <defs>
      <linearGradient id="c5_bellGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff1c4"/>
        <stop offset="40%" stop-color="#f5c242"/>
        <stop offset="100%" stop-color="#a47214"/>
      </linearGradient>
      <radialGradient id="c5_clockRed" cx="0.4" cy="0.3" r="0.7">
        <stop offset="0%" stop-color="#ff4b3e"/>
        <stop offset="60%" stop-color="#d92418"/>
        <stop offset="100%" stop-color="#80100a"/>
      </radialGradient>
    </defs>

    <g stroke="#ff3823" stroke-width="3" fill="none" stroke-linecap="round">
      <path d="M 24 35 Q 12 55 24 75"/>
      <path d="M 14 25 Q -2 55 14 85"/>
      <path d="M 156 35 Q 168 55 156 75"/>
      <path d="M 166 25 Q 182 55 166 85"/>
    </g>

    <polygon points="50,150 40,174 54,174 62,150" fill="url(#c5_bellGold)" stroke="${INK}" stroke-width="2.5"/>
    <polygon points="130,150 140,174 126,174 118,150" fill="url(#c5_bellGold)" stroke="${INK}" stroke-width="2.5"/>

    <g transform="rotate(-28, 48, 44)">
      <path d="M 30 44 A 22 22 0 0 1 66 44 Z" fill="url(#c5_bellGold)" stroke="${INK}" stroke-width="2.8"/>
      <rect x="45" y="44" width="6" height="10" fill="#a47214" stroke="${INK}" stroke-width="2"/>
    </g>
    <g transform="rotate(28, 132, 44)">
      <path d="M 114 44 A 22 22 0 0 1 150 44 Z" fill="url(#c5_bellGold)" stroke="${INK}" stroke-width="2.8"/>
      <rect x="129" y="44" width="6" height="10" fill="#a47214" stroke="${INK}" stroke-width="2"/>
    </g>

    <path d="M 72 26 C 72 14, 108 14, 108 26" fill="none" stroke="url(#c5_bellGold)" stroke-width="4" stroke-linecap="round"/>
    <rect x="88" y="24" width="4" height="14" fill="#a47214" stroke="${INK}" stroke-width="2"/>
    <circle cx="90" cy="22" r="5" fill="url(#c5_bellGold)" stroke="${INK}" stroke-width="2"/>

    <circle cx="90" cy="100" r="62" fill="url(#c5_clockRed)" stroke="${INK}" stroke-width="4"/>
    <circle cx="90" cy="100" r="54" fill="#d9a441" stroke="${INK}" stroke-width="2"/>
    <circle cx="90" cy="100" r="48" fill="#fcfbf7" stroke="${INK}" stroke-width="2.5"/>

    <text x="90" y="68" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#1b1c20">12</text>
    <text x="126" y="105" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#1b1c20">3</text>
    <text x="90" y="140" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#1b1c20">6</text>
    <text x="54" y="105" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#1b1c20">9</text>
    <text x="70" y="134" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="13" fill="#d92418">7</text>

    <!-- Hands fixed at 07:00 -->
    <line x1="90" y1="100" x2="90" y2="66" stroke="#15171c" stroke-width="3.5" stroke-linecap="round"/>
    <line x1="90" y1="100" x2="74" y2="124" stroke="#15171c" stroke-width="5" stroke-linecap="round"/>
    <line x1="90" y1="100" x2="72" y2="128" stroke="#d92418" stroke-width="2" stroke-linecap="round"/>
    <circle cx="90" cy="100" r="4.5" fill="url(#c5_bellGold)" stroke="${INK}" stroke-width="1.8"/>
    `;
}
sprite('c5_alarm_clock', 180, 180, 1.2, buildAlarmClock());

function buildBriefcase() {
    return `
    <defs>
      <linearGradient id="c5_leather" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#804e28"/>
        <stop offset="50%" stop-color="#643b1c"/>
        <stop offset="100%" stop-color="#4a2810"/>
      </linearGradient>
    </defs>

    <rect x="20" y="50" width="180" height="120" rx="8" fill="url(#c5_leather)" stroke="${INK}" stroke-width="3.5"/>
    <path d="M 20 95 L 200 95" stroke="#321a0a" stroke-width="2.5"/>

    <path d="M 85 50 Q 85 24 110 24 Q 135 24 135 50" fill="none" stroke="#522f16" stroke-width="7" stroke-linecap="round"/>
    <path d="M 85 50 Q 85 24 110 24 Q 135 24 135 50" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>

    <!-- Straps & Buckles -->
    <rect x="55" y="48" width="16" height="124" fill="#4d2912" stroke="${INK}" stroke-width="1.8"/>
    <rect x="149" y="48" width="16" height="124" fill="#4d2912" stroke="${INK}" stroke-width="1.8"/>
    <rect x="52" y="90" width="22" height="18" rx="2" fill="#d9a84e" stroke="${INK}" stroke-width="1.8"/>
    <rect x="146" y="90" width="22" height="18" rx="2" fill="#d9a84e" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="110" cy="98" r="4.5" fill="#d9a84e" stroke="${INK}" stroke-width="1.5"/>
    `;
}
sprite('c5_briefcase', 220, 180, 1.2, buildBriefcase());

function buildContrastingSafe(isOpen) {
    const ledIndicators = (litCount) => `
      <g transform="translate(186, 114)">
        <rect x="-4" y="-3" width="70" height="16" rx="3" fill="#0d1117" stroke="#2f3542" stroke-width="1.5"/>
        ${[0, 1, 2, 3, 4].map(i => {
          const lit = i < litCount;
          const fill = lit ? '#2ecc71' : '#3d444e';
          const glow = lit ? `<circle cx="${i * 13 + 4}" cy="5" r="4.5" fill="#2ecc71" opacity="0.4"/>` : '';
          return `
            ${glow}
            <circle cx="${i * 13 + 4}" cy="5" r="2.8" fill="${fill}" stroke="#111" stroke-width="0.8"/>
          `;
        }).join('')}
      </g>
    `;

    const keypad = (litLeds = 0) => `
      <rect x="175" y="102" width="90" height="110" rx="6" fill="#181a1f" stroke="#2d3436" stroke-width="2.5"/>
      <rect x="180" y="106" width="80" height="26" rx="3" fill="#23272e"/>
      ${ledIndicators(litLeds)}
      <text x="220" y="148" text-anchor="middle" font-family="Courier New, monospace" font-weight="900" font-size="10" fill="#00d2d3" letter-spacing="1">TAP 5x</text>
      ${[0, 1, 2].map(r => [0, 1, 2].map(c => `
        <rect x="${186 + c * 23}" y="${154 + r * 16}" width="18" height="12" rx="2" fill="#353b48" stroke="#1e272e" stroke-width="1"/>
        <circle cx="${195 + c * 23}" cy="${160 + r * 16}" r="1.5" fill="#718093"/>
      `).join('')).join('')}
    `;

    const backplate = `
      <rect x="6" y="6" width="348" height="388" rx="10" fill="#1e222a" stroke="#000000" stroke-width="4"/>
      <rect x="14" y="14" width="332" height="372" rx="6" fill="#2c323d" stroke="#3e4756" stroke-width="2"/>
      <g clip-path="url(#c5_hazardClipTop)">
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `
          <polygon points="${i * 32 - 20},14 ${i * 32},14 ${i * 32 - 16},26 ${i * 32 - 36},26" fill="#f1c40f"/>
          <polygon points="${i * 32},14 ${i * 32 + 20},14 ${i * 32 + 4},26 ${i * 32 - 16},26" fill="#2c3e50"/>
        `).join('')}
      </g>
      <g clip-path="url(#c5_hazardClipBottom)">
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `
          <polygon points="${i * 32 - 20},374 ${i * 32},374 ${i * 32 - 16},386 ${i * 32 - 36},386" fill="#f1c40f"/>
          <polygon points="${i * 32},374 ${i * 32 + 20},374 ${i * 32 + 4},386 ${i * 32 - 16},386" fill="#2c3e50"/>
        `).join('')}
      </g>
      <circle cx="24" cy="24" r="5" fill="#95a5a6" stroke="#111" stroke-width="1.5"/>
      <circle cx="336" cy="24" r="5" fill="#95a5a6" stroke="#111" stroke-width="1.5"/>
      <circle cx="24" cy="376" r="5" fill="#95a5a6" stroke="#111" stroke-width="1.5"/>
      <circle cx="336" cy="376" r="5" fill="#95a5a6" stroke="#111" stroke-width="1.5"/>
      <rect x="120" y="32" width="120" height="16" rx="3" fill="#f1c40f" stroke="${INK}" stroke-width="1.5"/>
      <text x="180" y="44" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="10" fill="#111" letter-spacing="1">ARMORY SAFE</text>
    `;

    if (!isOpen) {
        return `
        <defs>
          <clipPath id="c5_hazardClipTop">
            <rect x="14" y="14" width="332" height="12"/>
          </clipPath>
          <clipPath id="c5_hazardClipBottom">
            <rect x="14" y="374" width="332" height="12"/>
          </clipPath>
          <linearGradient id="c5_safeDoorSteel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#57606f"/>
            <stop offset="45%" stop-color="#474f5d"/>
            <stop offset="100%" stop-color="#2f3542"/>
          </linearGradient>
        </defs>

        ${backplate}

        <rect x="36" y="56" width="288" height="310" rx="8" fill="#1a1e24" stroke="${INK}" stroke-width="3.5"/>
        <rect x="46" y="66" width="268" height="290" rx="5" fill="url(#c5_safeDoorSteel)" stroke="${INK}" stroke-width="2.5"/>

        <rect x="38" y="90" width="12" height="32" rx="3" fill="#747d8c" stroke="${INK}" stroke-width="2"/>
        <rect x="38" y="300" width="12" height="32" rx="3" fill="#747d8c" stroke="${INK}" stroke-width="2"/>

        ${keypad(0)}

        <g transform="translate(105, 205)">
          <circle cx="0" cy="0" r="38" fill="#57606f" stroke="${INK}" stroke-width="3"/>
          <circle cx="0" cy="0" r="16" fill="#1e2227" stroke="${INK}" stroke-width="2"/>
          <line x1="0" y1="-44" x2="0" y2="44" stroke="#dcdde1" stroke-width="7" stroke-linecap="round"/>
          <line x1="-38" y1="-22" x2="38" y2="22" stroke="#dcdde1" stroke-width="7" stroke-linecap="round"/>
          <line x1="-38" y1="22" x2="38" y2="-22" stroke="#dcdde1" stroke-width="7" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="6" fill="#f1c40f"/>
        </g>

        <g transform="translate(180, 275)">
          <rect x="-65" y="-12" width="130" height="24" rx="4" fill="#00d2d3" stroke="${INK}" stroke-width="2"/>
          <text x="0" y="4" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="11" fill="#0a3d62" letter-spacing="1">CLICK TO UNLOCK</text>
        </g>
        `;
    }

    return `
    <defs>
      <clipPath id="c5_hazardClipTop">
        <rect x="14" y="14" width="332" height="12"/>
      </clipPath>
      <clipPath id="c5_hazardClipBottom">
        <rect x="14" y="374" width="332" height="12"/>
      </clipPath>
      <linearGradient id="c5_safeDoorSteel" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#57606f"/>
        <stop offset="45%" stop-color="#474f5d"/>
        <stop offset="100%" stop-color="#2f3542"/>
      </linearGradient>
    </defs>

    ${backplate}

    <rect x="36" y="56" width="288" height="310" rx="8" fill="#1a1e24" stroke="${INK}" stroke-width="3.5"/>
    <rect x="46" y="66" width="268" height="290" rx="4" fill="#0c0e12" stroke="${INK}" stroke-width="2.5"/>
    <rect x="46" y="180" width="268" height="12" fill="#353b48" stroke="#1e2227" stroke-width="1.5"/>

    <g transform="translate(65, 110)">
      <rect x="0" y="0" width="60" height="70" rx="3" fill="#c0392b" stroke="${INK}" stroke-width="2"/>
      <rect x="4" y="4" width="52" height="16" fill="#e74c3c"/>
      <text x="30" y="16" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="10" fill="#f1c40f">12 GAUGE</text>
      <text x="30" y="52" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="18" fill="#ffffff">00</text>
      <text x="30" y="64" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="8" fill="#ffeaa7">BUCKSHOT</text>
    </g>

    <g transform="translate(135, 118)">
      <rect x="0" y="0" width="64" height="62" rx="3" fill="#2980b9" stroke="${INK}" stroke-width="2"/>
      <rect x="4" y="4" width="56" height="14" fill="#3498db"/>
      <text x="32" y="15" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="9" fill="#ffffff">MAGNUM</text>
      <text x="32" y="45" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="15" fill="#f1c40f">SHELLS</text>
    </g>

    <g transform="translate(220, 160)">
      <rect x="0" y="0" width="10" height="20" rx="1.5" fill="#e74c3c" stroke="${INK}" stroke-width="1"/>
      <rect x="0" y="14" width="10" height="6" fill="#f1c40f" stroke="${INK}" stroke-width="1"/>
      <rect x="14" y="2" width="10" height="18" rx="1.5" fill="#e74c3c" stroke="${INK}" stroke-width="1"/>
      <rect x="14" y="14" width="10" height="6" fill="#f1c40f" stroke="${INK}" stroke-width="1"/>
      <rect x="28" y="0" width="10" height="20" rx="1.5" fill="#e74c3c" stroke="${INK}" stroke-width="1"/>
      <rect x="28" y="14" width="10" height="6" fill="#f1c40f" stroke="${INK}" stroke-width="1"/>
    </g>

    <path d="M 90 230 Q 90 255 110 255" fill="none" stroke="#747d8c" stroke-width="5" stroke-linecap="round"/>
    <path d="M 230 230 Q 230 255 250 255" fill="none" stroke="#747d8c" stroke-width="5" stroke-linecap="round"/>

    <g transform="matrix(0.36 0 -0.22 1 10 0)">
      <rect x="36" y="56" width="288" height="310" rx="8" fill="#1a1e24" stroke="${INK}" stroke-width="3.5"/>
      <rect x="46" y="66" width="268" height="290" rx="5" fill="url(#c5_safeDoorSteel)" stroke="${INK}" stroke-width="2.5"/>
      ${keypad(5)}
      <circle cx="105" cy="205" r="38" fill="#57606f" stroke="${INK}" stroke-width="3"/>
      <circle cx="105" cy="205" r="16" fill="#2ecc71" stroke="${INK}" stroke-width="2"/>
    </g>
    `;
}
sprite('c5_safe_closed', 360, 400, 1, buildContrastingSafe(false));
sprite('c5_safe_open', 360, 400, 1, buildContrastingSafe(true));

function buildShotgun() {
    return `
    <defs>
      <linearGradient id="c5_wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#6d3e1a"/>
        <stop offset="50%" stop-color="#542e12"/>
        <stop offset="100%" stop-color="#3b1d07"/>
      </linearGradient>
      <linearGradient id="c5_steel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#57606f"/>
        <stop offset="50%" stop-color="#2f3542"/>
        <stop offset="100%" stop-color="#1e2227"/>
      </linearGradient>
    </defs>

    <path d="M 20 80 Q 80 50 140 60 L 160 88 L 130 115 Q 60 120 20 80 Z" fill="url(#c5_wood)" stroke="${INK}" stroke-width="3"/>
    <path d="M 18 78 L 22 84" stroke="#111" stroke-width="6" stroke-linecap="round"/>

    <rect x="140" y="58" width="60" height="34" rx="3" fill="url(#c5_steel)" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="170" cy="74" r="4" fill="#c49339"/>
    <path d="M 148 58 Q 144 48 152 46" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/>

    <path d="M 130 92 Q 142 108 155 92" fill="none" stroke="#222" stroke-width="2.5"/>
    <line x1="142" y1="94" x2="144" y2="102" stroke="#222" stroke-width="2"/>

    <path d="M 200 70 L 290 70 L 285 86 L 200 86 Z" fill="url(#c5_wood)" stroke="${INK}" stroke-width="2.5"/>

    <rect x="200" y="58" width="250" height="15" fill="url(#c5_steel)" stroke="${INK}" stroke-width="3"/>
    <line x1="205" y1="61" x2="445" y2="61" stroke="#8395a7" stroke-width="1.8"/>
    <circle cx="448" cy="56" r="2.5" fill="#f1c40f"/>
    `;
}
sprite('c5_shotgun', 460, 150, 1.2, buildShotgun());

function buildBystanderRun() {
    return `
    <circle cx="140" cy="90" r="32" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
    <path d="M 115 80 Q 90 70 80 85 Q 100 95 118 95" fill="#2c1e13" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="152" cy="85" rx="7" ry="10" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <circle cx="154" cy="86" r="2.5" fill="#000"/>
    <ellipse cx="140" cy="106" rx="9" ry="13" fill="#24070a" stroke="${INK}" stroke-width="2"/>

    <path d="M 115 125 L 175 110 L 155 230 L 105 210 Z" fill="#b33927" stroke="${INK}" stroke-width="3"/>

    <path d="M 115 215 L 70 290 L 40 280" fill="none" stroke="#2f3542" stroke-width="20" stroke-linecap="round"/>
    <path d="M 145 220 L 195 280 L 240 330" fill="none" stroke="#2f3542" stroke-width="20" stroke-linecap="round"/>

    <g transform="translate(195 160) rotate(45)">
      <polygon points="0,0 20,0 16,30 4,30" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <path d="M 6 -10 Q 10 -25 15 -10 Q 22 -30 24 -5" stroke="#6f4e37" stroke-width="3" fill="none"/>
    </g>
    `;
}
sprite('c5_bystander_run', 300, 420, 1.2, buildBystanderRun());

function buildBrokenDoor() {
    return `
    <g transform="rotate(22, 190, 270)">
      <rect x="60" y="40" width="220" height="420" rx="6" fill="#52321a" stroke="${INK}" stroke-width="4"/>
      <rect x="78" y="58" width="184" height="170" fill="#3a2211" stroke="${INK}" stroke-width="2.5"/>
      <rect x="78" y="250" width="184" height="190" fill="#3a2211" stroke="${INK}" stroke-width="2.5"/>

      <path d="M 60 230 L 140 250 L 170 210 L 220 260 L 280 235" stroke="#ffeaa7" stroke-width="4" fill="none"/>
      <polygon points="135,225 145,260 165,230" fill="#24140a"/>
      <polygon points="180,240 195,210 205,255" fill="#24140a"/>

      <circle cx="85" cy="245" r="9" fill="#111" stroke="#333" stroke-width="2"/>
      <rect x="80" y="245" width="28" height="9" rx="2" fill="#111"/>
    </g>

    <polygon points="310,260 340,245 325,275" fill="#8c5830" stroke="${INK}" stroke-width="1.5"/>
    <polygon points="290,190 320,170 305,200" fill="#8c5830" stroke="${INK}" stroke-width="1.5"/>
    <polygon points="20,310 45,335 15,345" fill="#8c5830" stroke="${INK}" stroke-width="1.5"/>
    `;
}
sprite('c5_broken_door', 380, 540, 1, buildBrokenDoor());

// ══════════════════════════════════════════════════════════════════════════════
// 10. OVERLAYS & UI
// ══════════════════════════════════════════════════════════════════════════════
function buildSpeedlines() {
    const lines = [];
    const count = 48;
    const cx = CW / 2, cy = CH / 2;
    for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const innerR = 190 + Math.random() * 80;
        const outerR = 820;
        const x1 = cx + Math.cos(angle) * innerR;
        const y1 = cy + Math.sin(angle) * innerR;
        const x2 = cx + Math.cos(angle) * outerR;
        const y2 = cy + Math.sin(angle) * outerR;
        const sw = 2 + Math.random() * 5;
        const op = 0.45 + Math.random() * 0.45;
        lines.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#ffffff" stroke-width="${sw.toFixed(1)}" opacity="${op.toFixed(2)}" stroke-linecap="round"/>`);
    }
    return lines.join('\n');
}
sprite('c5_speedlines', 720, 1280, 1, buildSpeedlines());

function buildVignette() {
    return `
    <defs>
      <radialGradient id="vg" cx="0.5" cy="0.5" r="0.5">
        <stop offset="50%" stop-color="#000" stop-opacity="0"/>
        <stop offset="85%" stop-color="#000" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0.85"/>
      </radialGradient>
    </defs>
    <rect width="256" height="256" fill="url(#vg)"/>
    `;
}
sprite('c5_vignette', 256, 256, 1, buildVignette());

function buildPanel() {
    return `<rect width="48" height="48" rx="14" fill="#0b101d" fill-opacity="0.94" stroke="#3898EC" stroke-width="2"/>`;
}
sprite('c5_panel', 48, 48, 1, buildPanel());

function buildGrad() {
    return `
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000" stop-opacity="0"/>
        <stop offset="50%" stop-color="#000" stop-opacity="0.4"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0.92"/>
      </linearGradient>
    </defs>
    <rect width="8" height="128" fill="url(#g)"/>
    `;
}
sprite('c5_grad', 8, 128, 1, buildGrad());

function buildArrow() {
    return `<path d="M 4 8 L 28 30 L 52 8 Z" fill="#ffffff" opacity="0.95"/>`;
}
sprite('c5_arrow', 56, 36, 1, buildArrow());

// ══════════════════════════════════════════════════════════════════════════════
// RENDER & ATLAS ASSEMBLY
// ══════════════════════════════════════════════════════════════════════════════
const atlasEntries = [];
const luaMeta = [];

console.log('Rendering Cutscene 5 visual assets at Cutscene 4 benchmark fidelity...');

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
  image: "/assets/cutscenes/cutscene5/${name}.png"
  sprite_trim_mode: SPRITE_TRIM_MODE_OFF
}`);

    luaMeta.push(`    ${name} = { w = ${pngData.width}, h = ${pngData.height} },`);
}

// Generate Atlas
const atlasContent = `${atlasEntries.join('\n')}
margin: 2
extrude_borders: 2
inner_padding: 0
`;
fs.writeFileSync(path.join(LUA_DIR, 'cutscene5.atlas'), atlasContent);

// Generate Lua metadata
const luaContent = `-- Generated Art Metadata for Cutscene 5
local M = {
${luaMeta.join('\n')}
}
return M
`;
fs.writeFileSync(path.join(LUA_DIR, 'cutscene5_art.lua'), luaContent);

console.log(`\nSuccessfully rendered ${Object.keys(sprites).length} sprites for Cutscene 5!`);

// Generate preview
require('./render_preview_c5.js');
