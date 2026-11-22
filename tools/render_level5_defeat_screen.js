const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'docs');

function toBase64(rel) {
    const p = path.isAbsolute(rel) ? rel : path.join(ROOT, rel);
    if (!fs.existsSync(p)) {
        console.error("Missing asset:", p);
        return "";
    }
    const buf = fs.readFileSync(p);
    return `data:image/png;base64,${buf.toString('base64')}`;
}

const bakery_frame = toBase64('assets/level_bakery/l5_bakery_frame.png');
const street_bg = toBase64('assets/level_bakery/l5_street_bg_cinematic.png');
const bob_disarmed = toBase64('assets/level_bakery/l5_bob_disarmed.png');
const triumph_burger = toBase64('assets/level_bakery/l5_defeat_triumph_burger.png');
const hud_bar = toBase64('assets/icons/hud_unified_bar.png');

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#000000" flood-opacity="0.85"/>
    </filter>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="8" flood-color="#ffd24a" flood-opacity="0.4"/>
    </filter>
    <radialGradient id="vignette" cx="50%" cy="50%" r="50%">
      <stop offset="60%" stop-color="#000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0.85"/>
    </radialGradient>
    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#121624"/>
      <stop offset="100%" stop-color="#080a12"/>
    </linearGradient>
    <linearGradient id="btnAmber" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ff9436"/>
      <stop offset="100%" stop-color="#e06810"/>
    </linearGradient>
    <linearGradient id="btnSlate" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#2a3348"/>
      <stop offset="100%" stop-color="#161c28"/>
    </linearGradient>
    <linearGradient id="pbarFill" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffb732"/>
      <stop offset="100%" stop-color="#ff7b1a"/>
    </linearGradient>
  </defs>

  <!-- 1. Dim In-game Background Scene -->
  <image href="${street_bg}" x="0" y="0" width="720" height="1280"/>
  <image href="${bakery_frame}" x="0" y="0" width="720" height="1280"/>
  
  <!-- 2. Screen Darkness Overlay (Dark Navy 92% opacity) -->
  <rect x="0" y="0" width="720" height="1280" fill="#060810" opacity="0.92"/>
  <rect x="0" y="0" width="720" height="200" fill="#020104" opacity="0.65"/>
  <rect x="0" y="1080" width="720" height="200" fill="#020104" opacity="0.65"/>

  <!-- 3. Modal Card (656 x 1000) -->
  <g transform="translate(32, 140)">
    <!-- Outer Card Background -->
    <rect x="0" y="0" width="656" height="1000" rx="26" ry="26" fill="url(#cardGrad)" stroke="#ebaa42" stroke-width="3" stroke-opacity="0.65" filter="url(#shadow)"/>
    
    <!-- Inner Accent Border -->
    <rect x="5" y="5" width="646" height="990" rx="22" ry="22" fill="none" stroke="#ebaa42" stroke-width="1.5" stroke-opacity="0.30"/>

    <!-- Header Title -->
    <text x="328" y="74" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="44" fill="#ff5247" filter="url(#shadow)" letter-spacing="1.5">РУЖЬЁ ОТОБРАНО!</text>
    
    <!-- Subtitle (Cause of Defeat) -->
    <text x="328" y="118" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="600" font-size="22" fill="#dce3f2" opacity="0.95">Бургер ворвался и вырвал ружьё из рук!</text>

    <!-- Score Block -->
    <text x="328" y="172" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="22" fill="#f5c752" letter-spacing="2">ФИНАЛЬНЫЙ СЧЁТ</text>
    <text x="328" y="235" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="64" fill="#ffe259" filter="url(#glow)">2 611</text>

    <!-- Progress Bar (Time Survived) -->
    <g transform="translate(98, 260)">
      <rect x="0" y="0" width="460" height="14" rx="7" ry="7" fill="#141a29"/>
      <rect x="0" y="0" width="375" height="14" rx="7" ry="7" fill="url(#pbarFill)"/>
      <text x="230" y="32" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="600" font-size="17" fill="#a4b0c7">ВРЕМЯ: 38s / 45s</text>
    </g>

    <!-- 4. Hero Artwork Frame (604 x 300) -->
    <g transform="translate(26, 320)">
      <clipPath id="heroClip">
        <rect x="0" y="0" width="604" height="300" rx="20" ry="20"/>
      </clipPath>
      
      <!-- Frame Border & Shadow -->
      <rect x="0" y="0" width="604" height="300" rx="20" ry="20" fill="#05070a" stroke="#d89938" stroke-width="2" stroke-opacity="0.55"/>
      
      <!-- Diarama Scene with Clip -->
      <g clip-path="url(#heroClip)">
        <image href="${street_bg}" x="-50" y="-80" width="700" height="420" opacity="0.45"/>
        <rect x="0" y="0" width="604" height="300" fill="url(#vignette)"/>
        
        <!-- Bob Disarmed on Floor (Left) -->
        <image href="${bob_disarmed}" x="30" y="45" width="230" height="250"/>

        <!-- Triumphant Burger with Shotgun (Right) -->
        <image href="${triumph_burger}" x="330" y="40" width="240" height="250"/>
      </g>
    </g>

    <!-- 5. Stats Row & High Score -->
    <text x="328" y="655" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="600" font-size="21" fill="#cdd7ea">УБИТО: 11  •  ТОЧНОСТЬ: 100%  •  СЕРИЯ: x13</text>
    <text x="328" y="694" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="24" fill="#ffd24a" filter="url(#glow)">★ НОВЫЙ РЕКОРД! ★</text>

    <!-- 6. Action Buttons -->
    <!-- Primary Button: ПОВТОРИТЬ (Amber-Orange, h=84) -->
    <g transform="translate(98, 735)" filter="url(#shadow)">
      <rect x="0" y="0" width="460" height="84" rx="20" ry="20" fill="url(#btnAmber)" stroke="#ffa34d" stroke-width="2"/>
      <text x="230" y="52" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="30" fill="#ffffff" letter-spacing="2">ПОВТОРИТЬ</text>
    </g>

    <!-- Secondary Button: В ГЛАВНОЕ МЕНЮ (Slate-Navy, h=72) -->
    <g transform="translate(98, 840)" filter="url(#shadow)">
      <rect x="0" y="0" width="460" height="72" rx="18" ry="18" fill="url(#btnSlate)" stroke="#3a4863" stroke-width="1.5"/>
      <text x="230" y="45" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="24" fill="#ffffff" letter-spacing="1">В ГЛАВНОЕ МЕНЮ</text>
    </g>
  </g>
</svg>`;

const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
const png = resvg.render().asPng();
const dest = path.join(OUT_DIR, 'level5_defeat_preview.png');
fs.writeFileSync(dest, png);
console.log(`Rendered: ${dest} (${png.length} bytes)`);
