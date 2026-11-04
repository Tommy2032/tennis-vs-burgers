const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

function toBase64(filename) {
    const p = path.resolve(__dirname, '../assets/cutscenes/cutscene4', filename);
    const buf = fs.readFileSync(p);
    return `data:image/png;base64,${buf.toString('base64')}`;
}

const c4_bg = toBase64('c4_bg.png');
const c4_legs = toBase64('c4_legs.png');
const c4_bob_body = toBase64('c4_bob_body_talk.png');
const c4_tom_body = toBase64('c4_tom_body_listen.png');
const c4_table = toBase64('c4_table.png');
const c4_bob_arms = toBase64('c4_bob_arms_talk.png');
const c4_tom_arms = toBase64('c4_tom_arms_listen.png');
const c4_teapot = toBase64('c4_teapot.png');
const c4_lantern = toBase64('c4_table_lantern.png');
const c4_lamp_glow = toBase64('c4_lamp_glow.png');
const c4_steam_0 = toBase64('c4_steam_0.png');
const c4_steam_1 = toBase64('c4_steam_1.png');
const c4_steam_2 = toBase64('c4_steam_2.png');
const c4_vignette = toBase64('c4_vignette.png');

const compositeSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <defs>
    <!-- Dark bottom gradient for UI readability -->
    <linearGradient id="ui_bottom_grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050308" stop-opacity="0"/>
      <stop offset="40%" stop-color="#060912" stop-opacity="0.80"/>
      <stop offset="100%" stop-color="#070c18" stop-opacity="0.96"/>
    </linearGradient>
  </defs>

  <!-- 1. Background (Log walls, starry night window, hearth in corner, shelf, centered chairs) -->
  <image href="${c4_bg}" x="0" y="0" width="720" height="1280"/>

  <!-- 2. Legs under table in deep ambient shadow -->
  <image href="${c4_legs}" x="0" y="740" width="720" height="280"/>

  <!-- 3. Characters' Bodies (Heads & Torsos - seated behind the tabletop) -->
  <!-- Bob centered at x = 170 -->
  <image href="${c4_bob_body}" x="40" y="440" width="260" height="280"/>

  <!-- Tom centered at x = 490 (Cutscene 1 replica, ample right margin!) -->
  <image href="${c4_tom_body}" x="360" y="440" width="260" height="280"/>

  <!-- 4. High-Contrast Timber Dining Table (warm luminous top, deep dark apron) -->
  <image href="${c4_table}" x="0" y="660" width="720" height="400"/>

  <!-- 5. Characters' Anatomical Arms resting ON the table -->
  <!-- Bob's arms: upper arm angles out from sleeve cuff, elbow on table, angled inward 18° to cobalt blue mug -->
  <image href="${c4_bob_arms}" x="30" y="645" width="280" height="130"/>

  <!-- Tom's arms: upper arm angles out from sleeve cuff, elbow on table, angled inward 18° to terracotta mug -->
  <image href="${c4_tom_arms}" x="350" y="645" width="280" height="130"/>

  <!-- 6. Tabletop Props (Centered between characters at x = 330) -->
  <!-- Radial Lamp Glow -->
  <image href="${c4_lamp_glow}" x="230" y="540" width="280" height="280" opacity="0.90"/>

  <!-- Cast-iron Teapot (shifted right and deeper to clear Bob's arm) -->
  <image href="${c4_teapot}" x="245" y="641" width="100" height="85"/>

  <!-- Kerosene Table Lantern (centered at x = 370) -->
  <image href="${c4_lantern}" x="335" y="620" width="70" height="120"/>

  <!-- Billowing Steam wisps -->
  <image href="${c4_steam_0}" x="275" y="551" width="70" height="100"/>
  <image href="${c4_steam_1}" x="140" y="640" width="60" height="80"/>
  <image href="${c4_steam_2}" x="460" y="640" width="60" height="80"/>

  <!-- 7. Vignette overlay -->
  <image href="${c4_vignette}" x="0" y="0" width="720" height="1280" opacity="0.65"/>

  <!-- 8. Dialogue UI (Exact Cutscene 1 Standard with Blue Scheme for Bob) -->
  <!-- Bottom Gradient -->
  <rect x="0" y="980" width="720" height="300" fill="url(#ui_bottom_grad)"/>

  <!-- Dialogue Panel with subtle blue accent glow for Bob -->
  <rect x="30" y="1045" width="660" height="148" rx="16" fill="#0b101d" fill-opacity="0.92" stroke="#3898EC" stroke-opacity="0.45" stroke-width="1.8"/>

  <!-- Bob's Speaker Badge: Bright Blue (#3898EC) with crisp white text -->
  <rect x="50" y="1027" width="120" height="36" rx="10" fill="#3898EC"/>
  <text x="110" y="1051" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="20" fill="#ffffff">БОБ</text>

  <!-- Paginated Dialogue Text: Step 1 (Reduced scale ~20%, crisp light-blue #D6EEFF) -->
  <text x="62" y="1105" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="19" fill="#D6EEFF">13 ноября, как все, я собирался на работу...</text>

  <!-- Continuation arrow ▼ (pulsing indicator for next paginated step) -->
  <path d="M 645 1152 L 665 1152 L 655 1166 Z" fill="#ffffff" opacity="0.95"/>

  <!-- Skip hint top -->
  <text x="360" y="60" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#ffffff" opacity="0.45">Нажми, чтобы пропустить</text>
</svg>`;

const resvg = new Resvg(compositeSvg);
const pngData = resvg.render();
const outPath = path.resolve(__dirname, 'preview_cutscene4.png');
fs.writeFileSync(outPath, pngData.asPng());
console.log('Successfully created tools/preview_cutscene4.png with embedded layers, size:', pngData.asPng().length);
