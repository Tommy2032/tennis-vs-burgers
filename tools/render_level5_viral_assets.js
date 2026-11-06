// tools/render_level5_viral_assets.js
// Renders SVG sprites for Level 5 Viral Mobile Ad Shooter mechanics:
// - Holographic Choice Gates (+1 ПУЛЯ, +2 ПУЛИ, +СКОРОСТЬ, ++СКОРОСТЬ, +УРОН, ++УРОН, -1 ПУЛЯ, -2 ПУЛИ, -СКОРОСТЬ)
// - Red Explosive Barrels & Fiery Blast Shockwave
// - Floating Upgrade & Penalty Toasts & Enemy HP Badges

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const OUT = path.join(__dirname, '..', 'assets', 'level5');
fs.mkdirSync(OUT, { recursive: true });

function renderPng(name, svgStr, width, height) {
    const resvg = new Resvg(svgStr, {
        fitTo: { mode: 'width', value: width }
    });
    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();
    const filePath = path.join(OUT, `${name}.png`);
    fs.writeFileSync(filePath, pngBuffer);
    console.log(`Rendered: ${name}.png (${width}x${height})`);
}

// 1. GATE BUILDER
function buildGateSvg(colorHex, glowHex, title, subtext, iconSvg, isNegative = false) {
    const W = 240;
    const H = 86;
    const arrowD = isNegative ? "M 28 42 L 34 48 L 40 42 M 200 42 L 206 48 L 212 42" : "M 28 48 L 34 42 L 40 48 M 200 48 L 206 42 L 212 48";
    const bgOpacity = isNegative ? "0.93" : "0.88";
    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${colorHex}" stop-opacity="0.45"/>
          <stop offset="50%" stop-color="${colorHex}" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="${colorHex}" stop-opacity="0.55"/>
        </linearGradient>
        <linearGradient id="borderGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="25%" stop-color="${colorHex}"/>
          <stop offset="75%" stop-color="${glowHex}"/>
          <stop offset="100%" stop-color="#FFFFFF"/>
        </linearGradient>
        <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Holographic Body Backdrop -->
      <rect x="6" y="6" width="228" height="74" rx="14" fill="#060c18" fill-opacity="${bgOpacity}"/>
      <rect x="6" y="6" width="228" height="74" rx="14" fill="url(#bgGrad)"/>

      <!-- Glowing Cyber Side Pillars -->
      <path d="M 8 16 L 8 70 M 14 20 L 14 66" stroke="${glowHex}" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
      <path d="M 232 16 L 232 70 M 226 20 L 226 66" stroke="${glowHex}" stroke-width="3" stroke-linecap="round" opacity="0.85"/>

      <!-- Neon Border Frame -->
      <rect x="7" y="7" width="226" height="72" rx="13" fill="none" stroke="url(#borderGrad)" stroke-width="3.6" filter="url(#neonGlow)"/>

      <!-- Top Energy Arc -->
      <line x1="30" y1="9" x2="210" y2="9" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.95"/>

      <!-- Direction Arrow Chevrons -->
      <g stroke="${glowHex}" stroke-width="2.8" fill="none" opacity="0.9" stroke-linecap="round">
        <path d="${arrowD}"/>
      </g>

      <!-- Icon & Main Title -->
      <g filter="url(#neonGlow)">
        ${iconSvg}
        <!-- Shadow Outline -->
        <text x="120" y="44" font-family="'Impact', 'Arial Black', sans-serif" font-weight="900" font-size="25" fill="#000000" stroke="#000000" stroke-width="3" text-anchor="middle" letter-spacing="1">
          ${title}
        </text>
        <text x="120" y="44" font-family="'Impact', 'Arial Black', sans-serif" font-weight="900" font-size="25" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">
          ${title}
        </text>
      </g>

      <!-- Subtext / Hint -->
      <text x="120" y="66" font-family="'Arial Black', sans-serif" font-weight="800" font-size="12" fill="${isNegative ? '#FFA4A4' : glowHex}" text-anchor="middle" letter-spacing="1.5">
        ${subtext}
      </text>

      <!-- Shiny Glint Highlights -->
      <circle cx="20" cy="20" r="3" fill="#FFFFFF" opacity="0.9"/>
      <circle cx="220" cy="20" r="3" fill="#FFFFFF" opacity="0.9"/>
    </svg>
    `;
}

// 2. EXPLOSIVE BARREL
function buildBarrelSvg() {
    const W = 64;
    const H = 84;
    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="metalRed" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#7F0000"/>
          <stop offset="25%" stop-color="#D32F2F"/>
          <stop offset="60%" stop-color="#FF5252"/>
          <stop offset="85%" stop-color="#C62828"/>
          <stop offset="100%" stop-color="#4A0000"/>
        </linearGradient>
        <linearGradient id="lidGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#555"/>
          <stop offset="50%" stop-color="#222"/>
          <stop offset="100%" stop-color="#111"/>
        </linearGradient>
        <pattern id="hazardPattern" width="16" height="16" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="16" stroke="#FFD600" stroke-width="8"/>
          <line x1="8" y1="0" x2="8" y2="16" stroke="#212121" stroke-width="8"/>
        </pattern>
      </defs>

      <!-- Drop Shadow -->
      <ellipse cx="32" cy="78" rx="26" ry="5" fill="#000000" opacity="0.45"/>

      <!-- Barrel Body -->
      <rect x="6" y="8" width="52" height="68" rx="7" fill="url(#metalRed)"/>

      <!-- Metal Ribs (Top, Middle, Bottom) -->
      <path d="M 6 18 Q 32 21 58 18" stroke="#310000" stroke-width="2.5" fill="none"/>
      <path d="M 6 34 Q 32 37 58 34" stroke="#310000" stroke-width="2.5" fill="none"/>
      <path d="M 6 58 Q 32 61 58 58" stroke="#310000" stroke-width="2.5" fill="none"/>
      <path d="M 6 72 Q 32 75 58 72" stroke="#310000" stroke-width="2.5" fill="none"/>

      <!-- Yellow/Black Hazard Stripe Waistband -->
      <rect x="6" y="38" width="52" height="16" fill="url(#hazardPattern)" stroke="#111" stroke-width="1"/>

      <!-- Barrel Top Lid -->
      <ellipse cx="32" cy="9" rx="26" ry="6" fill="url(#lidGrad)" stroke="#1a1a1a" stroke-width="1.5"/>
      <ellipse cx="23" cy="9" rx="4" ry="2" fill="#888"/> <!-- Bung cap -->

      <!-- "TNT" Stencil Text in White on Red -->
      <text x="32" y="31" font-family="'Impact', 'Arial Black', sans-serif" font-weight="900" font-size="16" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.5" stroke="#111" stroke-width="0.8">
        TNT
      </text>

      <!-- Glossy Vertical Highlight -->
      <path d="M 14 12 L 14 72" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.32"/>
    </svg>
    `;
}

// 3. EXPLOSION BLAST
function buildExplosionSvg() {
    const W = 180;
    const H = 180;
    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="blastGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="25%" stop-color="#FFF176"/>
          <stop offset="55%" stop-color="#FF9800"/>
          <stop offset="80%" stop-color="#E65100"/>
          <stop offset="100%" stop-color="#DD2C00" stop-opacity="0"/>
        </radialGradient>
        <filter id="blastGlow">
          <feGaussianBlur stdDeviation="4" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Outer Spikes / Flames -->
      <path d="M 90 6 L 105 55 L 155 25 L 130 75 L 178 90 L 132 108 L 160 155 L 110 132 L 90 176 L 72 130 L 22 158 L 48 108 L 2 90 L 48 72 L 20 22 L 72 52 Z"
            fill="url(#blastGrad)" filter="url(#blastGlow)"/>

      <!-- Shockwave Ring -->
      <circle cx="90" cy="90" r="68" fill="none" stroke="#FFAB00" stroke-width="4.5" opacity="0.75" filter="url(#blastGlow)"/>
      <circle cx="90" cy="90" r="42" fill="#FFFFFF" opacity="0.9"/>
      <circle cx="90" cy="90" r="24" fill="#FFFF8D"/>
    </svg>
    `;
}

// 4. FLOATING TOAST BADGES (Popups over Bob)
function buildToastSvg(colorHex, text) {
    const W = 160;
    const H = 42;
    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="toastGlow">
          <feGaussianBlur stdDeviation="2.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <!-- Pill Backdrop -->
      <rect x="4" y="4" width="152" height="34" rx="17" fill="#080e1a" stroke="${colorHex}" stroke-width="3" filter="url(#toastGlow)"/>
      <!-- Text -->
      <text x="80" y="27" font-family="'Impact', 'Arial Black', sans-serif" font-weight="900" font-size="18" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.2">
        ${text}
      </text>
    </svg>
    `;
}

// 5. HP BADGES
function buildHpBadgeSvg(val) {
    const W = 50;
    const H = 26;
    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="46" height="22" rx="11" fill="#D32F2F" stroke="#FFFFFF" stroke-width="2"/>
      <text x="25" y="18" font-family="'Impact', 'Arial Black', sans-serif" font-weight="900" font-size="16" fill="#FFFFFF" text-anchor="middle">
        ${val}
      </text>
    </svg>
    `;
}

// ICONS
const bulletIcon = `<circle cx="48" cy="38" r="4" fill="#00E5FF"/>`;
const speedIcon = `<path d="M 44 26 L 36 40 L 46 40 L 40 54 L 56 38 L 46 38 Z" fill="#00FF66"/>`;
const dmgIcon = `<path d="M 46 28 L 49 37 L 58 37 L 51 43 L 53 52 L 46 46 L 39 52 L 41 43 L 34 37 L 43 37 Z" fill="#FFB300"/>`;
const minusIcon = `<rect x="36" y="35" width="20" height="6" rx="3" fill="#FF1744"/>`;
const skullMinusIcon = `
  <rect x="34" y="35" width="22" height="6" rx="3" fill="#FF5252"/>
  <circle cx="45" cy="27" r="5" fill="#FF5252"/>
`;
const slowIcon = `<path d="M 37 32 L 46 41 L 55 32 M 37 41 L 46 50 L 55 41" stroke="#FF4081" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;

// RENDER ALL ASSETS
// Positive Gates
renderPng('gate_blue_1', buildGateSvg('#00B0FF', '#00E5FF', '+1 ПУЛЯ', 'СТРЕЛЬБА ×2', bulletIcon), 240, 86);
renderPng('gate_blue_2', buildGateSvg('#00E5FF', '#80D8FF', '+2 ПУЛИ', 'СТРЕЛЬБА ×3', bulletIcon), 240, 86);
renderPng('gate_blue_3', buildGateSvg('#00E5FF', '#FFFFFF', '+3 ПУЛИ', 'ВЕЕР ×4', bulletIcon), 240, 86);

renderPng('gate_green_1', buildGateSvg('#00E676', '#69F0AE', '+СКОРОСТЬ', 'ПУЛЕМЁТ', speedIcon), 240, 86);
renderPng('gate_green_2', buildGateSvg('#69F0AE', '#B9F6CA', '++СКОРОСТЬ', 'ТУРБО ТЕМП', speedIcon), 240, 86);

renderPng('gate_gold_1', buildGateSvg('#FF9100', '#FFD180', '+УРОН', 'ПРОБИВАНИЕ', dmgIcon), 240, 86);
renderPng('gate_gold_2', buildGateSvg('#FF6D00', '#FFE57F', '++УРОН', 'СУПЕР УДАР', dmgIcon), 240, 86);

// Negative Gates (Viral Ad mechanics)
renderPng('gate_red_1', buildGateSvg('#D50000', '#FF1744', '-1 ПУЛЯ', 'ШТРАФ ОГНЯ', minusIcon, true), 240, 86);
renderPng('gate_red_2', buildGateSvg('#B71C1C', '#FF5252', '-2 ПУЛИ', 'ТЯЖЁЛАЯ ПОТЕРЯ', skullMinusIcon, true), 240, 86);
renderPng('gate_red_speed', buildGateSvg('#C2185B', '#FF4081', '-СКОРОСТЬ', 'ЗАМЕДЛЕНИЕ', slowIcon, true), 240, 86);

renderPng('barrel_red', buildBarrelSvg(), 64, 84);
renderPng('barrel_blast', buildExplosionSvg(), 180, 180);

renderPng('toast_bullet', buildToastSvg('#00E5FF', '+1 ПУЛЯ!'), 160, 42);
renderPng('toast_speed', buildToastSvg('#00E676', 'СКОРОСТЬ UP!'), 160, 42);
renderPng('toast_damage', buildToastSvg('#FF9100', '+УРОН!'), 160, 42);

// Negative Toasts
renderPng('toast_penalty_bullet', buildToastSvg('#FF1744', '-1 ПУЛЯ!'), 160, 42);
renderPng('toast_penalty_speed', buildToastSvg('#FF4081', 'МЕДЛЕННЕЕ!'), 160, 42);

renderPng('badge_hp_3', buildHpBadgeSvg('3'), 50, 26);
renderPng('badge_hp_2', buildHpBadgeSvg('2'), 50, 26);
renderPng('badge_hp_1', buildHpBadgeSvg('1'), 50, 26);
renderPng('badge_hp_boss', buildHpBadgeSvg('15'), 56, 26);

console.log('All Level 5 Viral Mobile Shooter assets rendered successfully!');

