const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

function toBase64(filename) {
    const p = path.resolve(__dirname, '../assets/cutscenes/cutscene5', filename);
    const buf = fs.readFileSync(p);
    return `data:image/png;base64,${buf.toString('base64')}`;
}

const c5_bg_bedroom = toBase64('c5_bg_bedroom.png');
const c5_calendar_en = toBase64('c5_calendar_en.png');
const c5_bob_exercise = toBase64('c5_bob_exercise.png');
const c5_alarm_clock = toBase64('c5_alarm_clock.png');
const c5_briefcase = toBase64('c5_briefcase.png');
const c5_vignette = toBase64('c5_vignette.png');

const compositeSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <defs>
    <!-- Dark bottom gradient for UI dialogue readability -->
    <linearGradient id="ui_bottom_grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050308" stop-opacity="0"/>
      <stop offset="40%" stop-color="#060912" stop-opacity="0.80"/>
      <stop offset="100%" stop-color="#070c18" stop-opacity="0.96"/>
    </linearGradient>
  </defs>

  <!-- 1. Background (Bob's Morning Bedroom) -->
  <image href="${c5_bg_bedroom}" x="0" y="0" width="720" height="1280"/>

  <!-- 2. Localized Wall Calendar (English: NOVEMBER 13 / MONDAY) -->
  <image href="${c5_calendar_en}" x="110" y="170" width="150" height="180"/>

  <!-- 3. Retro Alarm Clock (on nightstand right) -->
  <image href="${c5_alarm_clock}" x="535" y="685" width="150" height="150"/>

  <!-- 4. Leather Briefcase (packed for work on floor) -->
  <image href="${c5_briefcase}" x="500" y="860" width="190" height="155"/>

  <!-- 5. Canonical High-Fidelity Full-Body Bob (No Coffee, Thumbs Up / Ready Pose) -->
  <image href="${c5_bob_exercise}" x="220" y="465" width="340" height="540"/>

  <!-- 6. Vignette Shadow Overlay -->
  <image href="${c5_vignette}" x="0" y="0" width="720" height="1280" opacity="0.45"/>

  <!-- 7. Dialogue UI (Bob's Blue Scheme #3898EC / #D6EEFF) -->
  <rect x="0" y="980" width="720" height="300" fill="url(#ui_bottom_grad)"/>
  <rect x="30" y="1045" width="660" height="148" rx="16" fill="#0b101d" fill-opacity="0.92" stroke="#3898EC" stroke-opacity="0.45" stroke-width="1.8"/>

  <!-- Speaker Badge: BOB -->
  <rect x="50" y="1027" width="120" height="36" rx="10" fill="#3898EC"/>
  <text x="110" y="1051" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="20" fill="#ffffff">BOB</text>

  <!-- Dialogue Text (English line) -->
  <text x="62" y="1105" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="19" fill="#D6EEFF">Alarm ringing, hot coffee, briefcase packed...</text>

  <!-- Continuation arrow ▼ -->
  <path d="M 645 1152 L 665 1152 L 655 1166 Z" fill="#ffffff" opacity="0.95"/>

  <!-- Skip hint top -->
  <text x="360" y="60" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#ffffff" opacity="0.45">Tap to skip</text>
</svg>`;

const resvg = new Resvg(compositeSvg);
const pngData = resvg.render();
const pngBuffer = pngData.asPng();
fs.writeFileSync(path.resolve(__dirname, 'preview_cutscene5.png'), pngBuffer);
const brainPath = 'C:/Users/Agate/.gemini/antigravity/brain/e42f0fcd-233b-45c0-ab19-5d1a1e4d9669/preview_cutscene5.png';
fs.writeFileSync(brainPath, pngBuffer);
console.log('Saved preview_cutscene5.png to tools and brain directory');
