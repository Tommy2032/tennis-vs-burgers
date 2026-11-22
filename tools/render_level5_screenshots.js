// tools/render_level5_screenshots.js
// Renders 3 gameplay screenshots of Level 5: Bakery Defense
// using exact game assets, scales, positions and UI styling.

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const ASSETS_DIR = path.resolve(__dirname, '../assets/level_bakery');
const OUT_DIR = path.resolve(__dirname, '../docs');

function toBase64(filename) {
    const p = path.join(ASSETS_DIR, filename);
    if (!fs.existsSync(p)) {
        console.error("Missing asset:", p);
        return "";
    }
    const buf = fs.readFileSync(p);
    return `data:image/png;base64,${buf.toString('base64')}`;
}

// Pre-load required assets
const street_bg = toBase64('l5_street_bg_cinematic.png');
const bakery_frame = toBase64('l5_bakery_frame.png');
const windowsill = toBase64('l5_windowsill_broken.png');

const bob_aim = toBase64('l5_bob_aim_center.png');
const bob_shoot = toBase64('l5_bob_shoot.png');
const bob_reload = toBase64('l5_bob_reload_08.png');
const muzzle_flash = toBase64('l5_muzzle_flash.png');

const burger_run = toBase64('l5_burger_run_01.png');
const burger_slow = toBase64('l5_burger_slowed.png');
const fries_run = toBase64('l5_fries_run_01.png');
const pizza_walk = toBase64('l5_pizza_walk_01.png');
const pizza_splat = toBase64('l5_pizza_splat.png');
const pizza_crack = toBase64('l5_pizza_crack.png');
const cola_run = toBase64('l5_cola_rush_01.png');
const cola_burst = toBase64('l5_cola_burst.png');
const cola_puddle = toBase64('l5_cola_puddle.png');
const hit_impact = toBase64('l5_hit_impact.png');
const danger_ring = toBase64('l5_danger_ring.png');

const reload_track = toBase64('l5_reload_track.png');
const reload_slider = toBase64('l5_reload_slider.png');
const shell_hud = toBase64('l5_shell_hud.png');

function renderShot(svg, outName) {
    const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
    const png = resvg.render().asPng();
    const dest = path.join(OUT_DIR, outName);
    fs.writeFileSync(dest, png);
    console.log(`Rendered: ${dest} (${png.length} bytes)`);
}

// ─────────────────────────────────────────────────────────────────────────────
// Screenshot 1: Active Gameplay & Advancing Horde with Tactical Spawns
// ─────────────────────────────────────────────────────────────────────────────
const shot1_svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <defs>
    <linearGradient id="vignette" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050811" stop-opacity="0.25"/>
      <stop offset="60%" stop-color="#050811" stop-opacity="0.0"/>
      <stop offset="100%" stop-color="#050811" stop-opacity="0.30"/>
    </linearGradient>
  </defs>

  <!-- 1. Cinematic Street Background -->
  <image href="${street_bg}" x="0" y="0" width="720" height="1280"/>

  <!-- 2. Advancing Fast Food Horde outside -->
  <!-- Distant Burger in Left Lane -->
  <g transform="translate(180, 520) scale(0.52) translate(-110, -110)">
    <image href="${burger_run}" x="0" y="0" width="220" height="220"/>
  </g>

  <!-- Pizza Tank in Center Lane -->
  <g transform="translate(360, 610) scale(0.68) translate(-110, -110)">
    <image href="${pizza_walk}" x="0" y="0" width="220" height="220"/>
  </g>

  <!-- Sprinting Fries in Right Lane -->
  <g transform="translate(540, 660) scale(0.80) translate(-110, -110)">
    <image href="${fries_run}" x="0" y="0" width="220" height="220"/>
  </g>

  <!-- Danger Zone Monster approaching sill -->
  <g transform="translate(200, 700) scale(0.92) translate(-110, -110)">
    <image href="${danger_ring}" x="-20" y="-20" width="260" height="260" opacity="0.85"/>
    <image href="${burger_run}" x="0" y="0" width="220" height="220"/>
  </g>

  <!-- 3. Bakery Storefront Arch & Broken Window Frame -->
  <image href="${bakery_frame}" x="0" y="0" width="720" height="1280"/>

  <!-- 4. Bob Grounded OTS with Double Barrel Leveled at Window -->
  <image href="${bob_aim}" x="120" y="760" width="480" height="520"/>

  <!-- 5. Vignette Overlay -->
  <rect x="0" y="0" width="720" height="1280" fill="url(#vignette)"/>

  <!-- 6. HUD Symmetrical Top Cards -->
  <!-- Left Timer Card -->
  <g transform="translate(25, 30)">
    <rect x="0" y="0" width="220" height="58" rx="14" fill="#141a24" fill-opacity="0.92" stroke="#253245" stroke-width="2"/>
    <rect x="15" y="38" width="190" height="8" rx="4" fill="#2d3b4e"/>
    <rect x="15" y="38" width="165" height="8" rx="4" fill="#40d966"/>
    <text x="110" y="27" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="24" fill="#ffffff">39s</text>
  </g>

  <!-- Right Score Card -->
  <g transform="translate(475, 30)">
    <rect x="0" y="0" width="220" height="58" rx="14" fill="#141a24" fill-opacity="0.92" stroke="#253245" stroke-width="2"/>
    <text x="110" y="36" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="22" fill="#ffd54f">СЧЁТ: 650</text>
  </g>

  <!-- Ammo Shells Counter (Upper Right above reload) -->
  <g transform="translate(605, 1030)">
    <rect x="0" y="0" width="105" height="92" rx="12" fill="#141a24" fill-opacity="0.85" stroke="#253245" stroke-width="2"/>
    <image href="${shell_hud}" x="10" y="5" width="38" height="82"/>
    <image href="${shell_hud}" x="55" y="5" width="38" height="82"/>
  </g>

  <!-- Bottom Reload Console (Ergonomic Touch Zone) -->
  <g transform="translate(130, 1170)">
    <image href="${reload_track}" x="0" y="0" width="460" height="68"/>
    <rect x="35" y="21" width="15" height="26" rx="6" fill="#d93834" fill-opacity="0.75"/>
    <image href="${reload_slider}" x="30" y="6" width="110" height="56"/>
  </g>
</svg>`;

// ─────────────────────────────────────────────────────────────────────────────
// Screenshot 2: Recoil Blast & Cola Slow Splash Reaction
// ─────────────────────────────────────────────────────────────────────────────
const shot2_svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <defs>
    <linearGradient id="vignette2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050811" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#050811" stop-opacity="0.30"/>
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- 1. Street Background -->
  <image href="${street_bg}" x="0" y="0" width="720" height="1280"/>

  <!-- 2. Enemies in Action -->
  <!-- Distant Pizza Hit with Crack Overlay & Splat -->
  <g transform="translate(340, 580) scale(0.65) translate(-110, -110)">
    <image href="${pizza_walk}" x="0" y="0" width="220" height="220"/>
    <image href="${pizza_crack}" x="0" y="0" width="220" height="220"/>
  </g>
  <image href="${pizza_splat}" x="300" y="540" width="110" height="110"/>
  <text x="355" y="525" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="28" fill="#ffd54f" filter="url(#glow)">ПОПАЛ!</text>

  <!-- Sticky Cola Puddle & Exploding Blast -->
  <image href="${cola_puddle}" x="60" y="700" width="240" height="120"/>
  <image href="${cola_burst}" x="60" y="580" width="240" height="240"/>

  <!-- Slowed Burger drenched in Fizzy Soda -->
  <g transform="translate(190, 710) scale(0.88) translate(-110, -110)">
    <image href="${burger_slow}" x="0" y="0" width="220" height="220"/>
  </g>
  <text x="190" y="640" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="26" fill="#64b5f6" filter="url(#glow)">ЛИПНЕТ!</text>

  <!-- Fast Fries sprinting on right -->
  <g transform="translate(540, 680) scale(0.85) translate(-110, -110)">
    <image href="${fries_run}" x="0" y="0" width="220" height="220"/>
  </g>

  <!-- 3. Bakery Storefront Arch & Broken Window Frame -->
  <image href="${bakery_frame}" x="0" y="0" width="720" height="1280"/>

  <!-- 4. Bob Recoil Kick & Crisp Calibrated Muzzle Flash -->
  <image href="${bob_shoot}" x="120" y="775" width="480" height="520"/>
  <image href="${muzzle_flash}" x="280" y="720" width="160" height="160"/>

  <!-- 5. Floating Score & Hit Effect -->
  <image href="${hit_impact}" x="310" y="620" width="80" height="80"/>
  <text x="120" y="600" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="34" fill="#ffffff" filter="url(#glow)">+150</text>

  <!-- 6. Vignette Overlay -->
  <rect x="0" y="0" width="720" height="1280" fill="url(#vignette2)"/>

  <!-- 7. HUD Symmetrical Top Cards -->
  <!-- Left Timer Card -->
  <g transform="translate(25, 30)">
    <rect x="0" y="0" width="220" height="58" rx="14" fill="#141a24" fill-opacity="0.92" stroke="#253245" stroke-width="2"/>
    <rect x="15" y="38" width="190" height="8" rx="4" fill="#2d3b4e"/>
    <rect x="15" y="38" width="135" height="8" rx="4" fill="#ffb74d"/>
    <text x="110" y="27" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="24" fill="#ffffff">28s</text>
  </g>

  <!-- Right Score & Combo Card -->
  <g transform="translate(475, 30)">
    <rect x="0" y="0" width="220" height="58" rx="14" fill="#141a24" fill-opacity="0.92" stroke="#253245" stroke-width="2"/>
    <text x="110" y="28" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="20" fill="#ffd54f">СЧЁТ: 1,450</text>
    <text x="110" y="48" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="14" fill="#ff7043">СЕРИЯ x4 (x1.25)</text>
  </g>

  <!-- Ammo Shells Counter (1 spent, 1 loaded) -->
  <g transform="translate(605, 1030)">
    <rect x="0" y="0" width="105" height="92" rx="12" fill="#141a24" fill-opacity="0.85" stroke="#253245" stroke-width="2"/>
    <image href="${shell_hud}" x="10" y="5" width="38" height="82"/>
    <image href="${shell_hud}" x="55" y="5" width="38" height="82" opacity="0.25"/>
  </g>

  <!-- Bottom Reload Console -->
  <g transform="translate(130, 1170)">
    <image href="${reload_track}" x="0" y="0" width="460" height="68"/>
    <rect x="35" y="21" width="15" height="26" rx="6" fill="#d93834" fill-opacity="0.75"/>
    <image href="${reload_slider}" x="30" y="6" width="110" height="56"/>
  </g>
</svg>`;

// ─────────────────────────────────────────────────────────────────────────────
// Screenshot 3: Interactive 1:1 Swipe-Scrub Reload Animation
// ─────────────────────────────────────────────────────────────────────────────
const shot3_svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <defs>
    <linearGradient id="vignette3" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050811" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#050811" stop-opacity="0.30"/>
    </linearGradient>
    <filter id="glow3">
      <feGaussianBlur stdDeviation="6" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- 1. Street Background -->
  <image href="${street_bg}" x="0" y="0" width="720" height="1280"/>

  <!-- 2. Advancing Monsters while player reloads -->
  <g transform="translate(230, 630) scale(0.72) translate(-110, -110)">
    <image href="${burger_run}" x="0" y="0" width="220" height="220"/>
  </g>
  <g transform="translate(480, 650) scale(0.78) translate(-110, -110)">
    <image href="${fries_run}" x="0" y="0" width="220" height="220"/>
  </g>
  <g transform="translate(340, 560) scale(0.58) translate(-110, -110)">
    <image href="${pizza_walk}" x="0" y="0" width="220" height="220"/>
  </g>

  <!-- 3. Bakery Storefront Arch & Broken Window Frame -->
  <image href="${bakery_frame}" x="0" y="0" width="720" height="1280"/>

  <!-- 4. Bob Mid-Reload: Barrels broken open, reaching for fresh shells -->
  <image href="${bob_reload}" x="120" y="760" width="480" height="520"/>

  <!-- 5. Vignette Overlay -->
  <rect x="0" y="0" width="720" height="1280" fill="url(#vignette3)"/>

  <!-- 6. HUD Symmetrical Top Cards -->
  <!-- Left Timer Card -->
  <g transform="translate(25, 30)">
    <rect x="0" y="0" width="220" height="58" rx="14" fill="#141a24" fill-opacity="0.92" stroke="#253245" stroke-width="2"/>
    <rect x="15" y="38" width="190" height="8" rx="4" fill="#2d3b4e"/>
    <rect x="15" y="38" width="95" height="8" rx="4" fill="#ff7043"/>
    <text x="110" y="27" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="24" fill="#ffffff">22s</text>
  </g>

  <!-- Right Score & Combo Card -->
  <g transform="translate(475, 30)">
    <rect x="0" y="0" width="220" height="58" rx="14" fill="#141a24" fill-opacity="0.92" stroke="#253245" stroke-width="2"/>
    <text x="110" y="36" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="22" fill="#ffd54f">СЧЁТ: 2,100</text>
  </g>

  <!-- Ammo Shells Counter (Both empty / reloading) -->
  <g transform="translate(605, 1030)">
    <rect x="0" y="0" width="105" height="92" rx="12" fill="#141a24" fill-opacity="0.85" stroke="#253245" stroke-width="2"/>
    <image href="${shell_hud}" x="10" y="5" width="38" height="82" opacity="0.25"/>
    <image href="${shell_hud}" x="55" y="5" width="38" height="82" opacity="0.25"/>
  </g>

  <!-- Reload Swipe Banner Prompt -->
  <text x="360" y="1150" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="20" fill="#ffd54f" filter="url(#glow3)">&gt;&gt;&gt; ТЯНИ БЕГУНОК ДЛЯ ПЕРЕЗАРЯДКИ &gt;&gt;&gt;</text>

  <!-- Bottom Reload Console with 50% Dragged Slider & Red Progress Fill -->
  <g transform="translate(130, 1170)">
    <image href="${reload_track}" x="0" y="0" width="460" height="68"/>
    <!-- 50% Red Fill Gauge -->
    <rect x="35" y="21" width="200" height="26" rx="6" fill="#e53935" fill-opacity="0.85"/>
    <!-- Slider Grip dragged to 50% -->
    <image href="${reload_slider}" x="180" y="6" width="110" height="56"/>
  </g>
</svg>`;

renderShot(shot1_svg, 'level5_gameplay_aim.png');
renderShot(shot2_svg, 'level5_gameplay_shoot.png');
renderShot(shot3_svg, 'level5_gameplay_reload.png');
console.log("All Level 5 screenshots rendered successfully!");
