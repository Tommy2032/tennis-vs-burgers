const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

function toBase64(filename) {
    const p = path.resolve(__dirname, '../assets/cutscenes/cutscene_bakery', filename);
    const buf = fs.readFileSync(p);
    return `data:image/png;base64,${buf.toString('base64')}`;
}

const c6_ext_bg = toBase64('c6_ext_bg.png');
const c6_int_bg = toBase64('c6_int_bg.png');
const c6_door_open = toBase64('c6_door_open.png');
const c6_door_closed = toBase64('c6_door_closed.png');
const c6_bob_shotgun = toBase64('c6_bob_shotgun.png');
const c6_bob_relief = toBase64('c6_bob_relief.png');
const c6_burger_blast = toBase64('c6_burger_blast.png');
const c6_burger_window = toBase64('c6_burger_window.png');
const c6_bolt_locked = toBase64('c6_bolt_locked.png');
const c6_qte_fire = toBase64('c6_qte_fire.png');

// Preview 1: Exterior Shotgun Blast & QTE Fire
const previewExtSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <defs>
    <linearGradient id="ui_grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050308" stop-opacity="0"/>
      <stop offset="40%" stop-color="#060912" stop-opacity="0.80"/>
      <stop offset="100%" stop-color="#070c18" stop-opacity="0.96"/>
    </linearGradient>
  </defs>

  <!-- 1. Background -->
  <image href="${c6_ext_bg}" x="0" y="0" width="720" height="1280"/>

  <!-- 2. Door Open -->
  <image href="${c6_door_open}" x="410" y="390" width="260" height="540"/>

  <!-- 3. Blasted Burgers -->
  <image href="${c6_burger_blast}" x="30" y="580" width="460" height="340"/>

  <!-- 4. Bob Firing Shotgun -->
  <image href="${c6_bob_shotgun}" x="290" y="520" width="420" height="480"/>

  <!-- 5. QTE Button -->
  <image href="${c6_qte_fire}" x="180" y="880" width="360" height="100"/>

  <!-- 6. Dialogue UI -->
  <rect x="0" y="980" width="720" height="300" fill="url(#ui_grad)"/>
  <rect x="30" y="1045" width="660" height="148" rx="16" fill="#0b101d" fill-opacity="0.92" stroke="#3898EC" stroke-opacity="0.5" stroke-width="2"/>

  <!-- Speaker Badge: БОБ -->
  <rect x="50" y="1027" width="120" height="36" rx="10" fill="#3898EC"/>
  <text x="110" y="1052" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="20" fill="#ffffff">БОБ</text>

  <!-- Dialogue Text -->
  <text x="62" y="1110" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="20" fill="#D6EEFF">Назад, куски горелого фарша!</text>

  <!-- Continuation arrow -->
  <polygon points="650,1150 670,1150 660,1165" fill="#ffffff" opacity="0.95"/>
</svg>`;

const resvg1 = new Resvg(previewExtSvg);
fs.writeFileSync(path.resolve(__dirname, 'preview_cutscene6_exterior.png'), resvg1.render().asPng());
console.log('Saved preview_cutscene6_exterior.png');

// Preview 2: Interior Sanctuary & Bolted Door
const previewIntSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <defs>
    <linearGradient id="ui_grad2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050308" stop-opacity="0"/>
      <stop offset="40%" stop-color="#060912" stop-opacity="0.80"/>
      <stop offset="100%" stop-color="#070c18" stop-opacity="0.96"/>
    </linearGradient>
  </defs>

  <!-- 1. Interior Sanctuary Background -->
  <image href="${c6_int_bg}" x="0" y="0" width="720" height="1280"/>

  <!-- 2. Window Burgers Outside -->
  <image href="${c6_burger_window}" x="40" y="140" width="180" height="240"/>

  <!-- 3. Bolted Lock -->
  <image href="${c6_bolt_locked}" x="420" y="580" width="200" height="60"/>

  <!-- 4. Bob Resting in Relief -->
  <image href="${c6_bob_relief}" x="310" y="550" width="340" height="480"/>

  <!-- 5. Dialogue UI -->
  <rect x="0" y="980" width="720" height="300" fill="url(#ui_grad2)"/>
  <rect x="30" y="1045" width="660" height="148" rx="16" fill="#0b101d" fill-opacity="0.92" stroke="#3898EC" stroke-opacity="0.5" stroke-width="2"/>

  <!-- Speaker Badge: БОБ -->
  <rect x="50" y="1027" width="120" height="36" rx="10" fill="#3898EC"/>
  <text x="110" y="1052" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="20" fill="#ffffff">БОБ</text>

  <!-- Dialogue Text -->
  <text x="62" y="1095" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="17" fill="#D6EEFF">Настоящий хлеб, мука и чистые дрожжи...</text>
  <text x="62" y="1125" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="17" fill="#D6EEFF">В этом месте есть то, чего эти чудовища боятся больше всего на свете.</text>

  <!-- Continuation arrow -->
  <polygon points="650,1150 670,1150 660,1165" fill="#ffffff" opacity="0.95"/>
</svg>`;

const resvg2 = new Resvg(previewIntSvg);
fs.writeFileSync(path.resolve(__dirname, 'preview_cutscene6_interior.png'), resvg2.render().asPng());
console.log('Saved preview_cutscene6_interior.png');
