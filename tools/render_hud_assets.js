// tools/render_hud_assets.js
// Renders premium high-DPI SVG assets for the unified in-game HUD:
// - Unified cockpit console bar background (9-sliced)
// - Combo badge background plate (9-sliced)
// - Vertical subtle neon/slate dividers
// - Recessed progress bar track and glossy fill (9-sliced)
// - Gold Star icon for score
// - Racing Flag icon for distance goal
// - Full and empty heart icons

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

function buildUnifiedBarSvg() {
    return `
    <svg width="128" height="80" viewBox="0 0 128 80" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1B2230" stop-opacity="0.95"/>
          <stop offset="40%" stop-color="#121722" stop-opacity="0.96"/>
          <stop offset="100%" stop-color="#0A0D14" stop-opacity="0.98"/>
        </linearGradient>
        <filter id="barShadow" x="-10%" y="-10%" width="120%" height="135%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#000000" flood-opacity="0.65"/>
        </filter>
      </defs>
      <!-- Main Cockpit Bar Frame -->
      <rect x="3" y="3" width="122" height="74" rx="20"
            fill="url(#barGrad)" stroke="#2B374A" stroke-width="2" filter="url(#barShadow)"/>
      <!-- Top Specular Highlight Edge -->
      <path d="M 22 5 L 106 5" stroke="#5C7090" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>
    </svg>
    `;
}

function buildComboBadgeSvg() {
    return `
    <svg width="128" height="48" viewBox="0 0 128 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="comboGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2D1A08" stop-opacity="0.96"/>
          <stop offset="100%" stop-color="#120A03" stop-opacity="0.98"/>
        </linearGradient>
        <linearGradient id="comboStroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFD54F"/>
          <stop offset="50%" stop-color="#FF9800"/>
          <stop offset="100%" stop-color="#FF3D00"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="124" height="44" rx="14"
            fill="url(#comboGrad)" stroke="url(#comboStroke)" stroke-width="2"/>
      <path d="M 18 4 L 110 4" stroke="#FFE082" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
    </svg>
    `;
}

function buildDividerSvg() {
    return `
    <svg width="4" height="48" viewBox="0 0 4 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="divGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3A485E" stop-opacity="0.05"/>
          <stop offset="50%" stop-color="#556E94" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="#3A485E" stop-opacity="0.05"/>
        </linearGradient>
      </defs>
      <line x1="2" y1="2" x2="2" y2="46" stroke="url(#divGrad)" stroke-width="2" stroke-linecap="round"/>
    </svg>
    `;
}

function buildCardBgSvg() {
    return `
    <svg width="96" height="96" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cardBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1E232E" stop-opacity="0.94"/>
          <stop offset="50%" stop-color="#141821" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#0D1017" stop-opacity="0.98"/>
        </linearGradient>
        <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.6"/>
        </filter>
      </defs>
      <rect x="4" y="4" width="88" height="88" rx="22"
            fill="url(#cardBg)" stroke="#333E52" stroke-width="2.2" filter="url(#cardShadow)"/>
      <path d="M 26 7 L 70 7" stroke="#607494" stroke-width="1.8" stroke-linecap="round" opacity="0.45"/>
    </svg>
    `;
}

function buildBarTrackSvg() {
    return `
    <svg width="64" height="24" viewBox="0 0 64 24" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="trackGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#080A0E" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#121720" stop-opacity="0.95"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="20" rx="10"
            fill="url(#trackGrad)" stroke="#222C3D" stroke-width="1.8"/>
      <path d="M 12 4 L 52 4" stroke="#000000" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
    </svg>
    `;
}

function buildBarFillSvg() {
    return `
    <svg width="64" height="24" viewBox="0 0 64 24" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="fillGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="60%" stop-color="#F0F0F0"/>
          <stop offset="100%" stop-color="#D8D8D8"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="20" rx="10"
            fill="url(#fillGrad)"/>
      <rect x="5" y="4" width="54" height="6" rx="3"
            fill="#FFFFFF" opacity="0.45"/>
    </svg>
    `;
}

function buildStarIconSvg() {
    return `
    <svg width="36" height="36" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="starGrad" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stop-color="#FFE066"/>
          <stop offset="40%" stop-color="#FFB300"/>
          <stop offset="100%" stop-color="#FF8F00"/>
        </linearGradient>
        <filter id="starGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" flood-color="#000000" flood-opacity="0.5"/>
        </filter>
      </defs>
      <polygon points="18,3 22.5,12.5 33,13.5 25,21 27.5,31.5 18,26 8.5,31.5 11,21 3,13.5 13.5,12.5"
               fill="url(#starGrad)" stroke="#B26A00" stroke-width="1.8" stroke-linejoin="round" filter="url(#starGlow)"/>
      <polygon points="18,5 21,12 28,13 22,18 18,24 18,5"
               fill="#FFFFFF" opacity="0.35"/>
    </svg>
    `;
}

function buildFlagIconSvg() {
    return `
    <svg width="36" height="36" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="flagShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1" flood-color="#000000" flood-opacity="0.5"/>
        </filter>
      </defs>
      <line x1="8" y1="5" x2="8" y2="33" stroke="#90A4AE" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="8" cy="5" r="2.5" fill="#FFD54F" stroke="#FFA000" stroke-width="1"/>
      <g filter="url(#flagShadow)">
        <rect x="9.5" y="7" width="22" height="15" rx="1.5" fill="#FFFFFF" stroke="#263238" stroke-width="1.5"/>
        <rect x="9.5" y="7" width="5.5" height="5" fill="#212121"/>
        <rect x="20.5" y="7" width="5.5" height="5" fill="#212121"/>
        <rect x="15" y="12" width="5.5" height="5" fill="#212121"/>
        <rect x="26" y="12" width="5.5" height="5" fill="#212121"/>
        <rect x="9.5" y="17" width="5.5" height="5" fill="#212121"/>
        <rect x="20.5" y="17" width="5.5" height="5" fill="#212121"/>
      </g>
    </svg>
    `;
}

function buildFullHeartSvg() {
    return `
    <svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="heartGrad" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stop-color="#FF3366"/>
          <stop offset="40%" stop-color="#FF1744"/>
          <stop offset="100%" stop-color="#B71C1C"/>
        </linearGradient>
        <filter id="heartShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" flood-color="#000000" flood-opacity="0.55"/>
        </filter>
      </defs>
      <path d="M 24 15.5 C 24 9, 13 4, 7 12 C 1 20.5, 4 29.5, 24 43.5 C 44 29.5, 47 20.5, 41 12 C 35 4, 24 9, 24 15.5 Z"
            fill="url(#heartGrad)" stroke="#3E000C" stroke-width="2.6" stroke-linejoin="round" filter="url(#heartShadow)"/>
      <path d="M 9.5 12 C 14 7, 21.5 10, 23 14"
            fill="none" stroke="#FFA4B6" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
      <ellipse cx="13" cy="14" rx="4.5" ry="2.5" transform="rotate(-35 13 14)" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="8.5" cy="18" r="1.3" fill="#FFFFFF" opacity="0.65"/>
    </svg>
    `;
}

function buildEmptyHeartSvg() {
    return `
    <svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="emptyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#263238" stop-opacity="0.85"/>
          <stop offset="100%" stop-color="#10171A" stop-opacity="0.95"/>
        </linearGradient>
        <filter id="emptyShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1" flood-color="#000000" flood-opacity="0.5"/>
        </filter>
      </defs>
      <path d="M 24 15.5 C 24 9, 13 4, 7 12 C 1 20.5, 4 29.5, 24 43.5 C 44 29.5, 47 20.5, 41 12 C 35 4, 24 9, 24 15.5 Z"
            fill="url(#emptyGrad)" stroke="#455A64" stroke-width="2.6" stroke-linejoin="round" filter="url(#emptyShadow)"/>
      <path d="M 24 18 C 24 13, 15 9, 10 15 C 5 21.5, 8 28.5, 24 39.5 C 40 28.5, 43 21.5, 38 15 C 33 9, 24 13, 24 18 Z"
            fill="none" stroke="#1A2328" stroke-width="1.8" stroke-dasharray="3 2" opacity="0.65"/>
    </svg>
    `;
}

function render(name, svg, width, height, outDirs) {
    const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: width } });
    const buf = resvg.render().asPng();
    for (const dir of outDirs) {
        fs.mkdirSync(dir, { recursive: true });
        const p = path.join(dir, `${name}.png`);
        fs.writeFileSync(p, buf);
        console.log(`Rendered: ${name}.png (${width}x${height}) -> ${p}`);
    }
}

const outDirs = [
    path.join(__dirname, '..', 'assets', 'icons'),
    path.join(__dirname, '..', 'assets', 'level5')
];

render('hud_unified_bar', buildUnifiedBarSvg(), 128, 80, outDirs);
render('combo_badge_bg', buildComboBadgeSvg(), 128, 48, outDirs);
render('hud_divider', buildDividerSvg(), 4, 48, outDirs);
render('hud_card_bg', buildCardBgSvg(), 96, 96, outDirs);
render('hud_bar_track', buildBarTrackSvg(), 64, 24, outDirs);
render('hud_bar_fill', buildBarFillSvg(), 64, 24, outDirs);
render('icon_star', buildStarIconSvg(), 36, 36, outDirs);
render('icon_flag', buildFlagIconSvg(), 36, 36, outDirs);
render('heart_full', buildFullHeartSvg(), 48, 48, outDirs);
render('heart_empty', buildEmptyHeartSvg(), 48, 48, outDirs);

console.log('All HUD assets rendered successfully!');
