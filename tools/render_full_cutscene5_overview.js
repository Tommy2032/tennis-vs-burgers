// tools/render_full_cutscene5_overview.js
const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

function toBase64(filename) {
    const p = path.resolve(__dirname, '../assets/cutscenes/cutscene5', filename);
    const buf = fs.readFileSync(p);
    return `data:image/png;base64,${buf.toString('base64')}`;
}

const c5_bg_bedroom = toBase64('c5_bg_bedroom.png');
const c5_bg_street = toBase64('c5_bg_street.png');
const c5_bg_safe = toBase64('c5_bg_safe.png');
const c5_calendar_en = toBase64('c5_calendar_en.png');
const c5_bob_wake = toBase64('c5_bob_wake.png');
const c5_bob_exercise = toBase64('c5_bob_exercise.png');
const c5_bob_shock = toBase64('c5_bob_shock.png');
const c5_alarm_clock = toBase64('c5_alarm_clock.png');
const c5_briefcase = toBase64('c5_briefcase.png');
const c5_safe_closed = toBase64('c5_safe_closed.png');
const c5_safe_open = toBase64('c5_safe_open.png');
const c5_shotgun = toBase64('c5_shotgun.png');
const c5_speedlines = toBase64('c5_speedlines.png');
const c5_vignette = toBase64('c5_vignette.png');

function renderDialog(speaker, text) {
    return `
      <rect x="20" y="1030" width="680" height="150" rx="16" fill="#0b101d" fill-opacity="0.94" stroke="#3898EC" stroke-width="2"/>
      <rect x="40" y="1010" width="120" height="36" rx="10" fill="#3898EC"/>
      <text x="100" y="1035" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="20" fill="#ffffff">${speaker}</text>
      <text x="50" y="1095" font-family="Arial, sans-serif" font-weight="bold" font-size="20" fill="#D6EEFF">${text}</text>
      <path d="M 660 1145 L 680 1145 L 670 1160 Z" fill="#ffffff"/>
    `;
}

// Frame 1: Morning Wake (Fat Bob in bed, NO WINGS!)
const f1 = `
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <image href="${c5_bg_bedroom}" width="720" height="1280"/>
  <image href="${c5_calendar_en}" x="110" y="170" width="150" height="180"/>
  <image href="${c5_alarm_clock}" x="535" y="685" width="150" height="150"/>
  <image href="${c5_bob_wake}" x="100" y="520" width="360" height="500"/>
  <image href="${c5_vignette}" width="720" height="1280" opacity="0.4"/>
  ${renderDialog("BOB", "November 13th, 07:00 AM. Just a regular morning.")}
</svg>`;

// Frame 2: Exercise & Ready (Full Body Fat Bob, NO COFFEE)
const f2 = `
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <image href="${c5_bg_bedroom}" width="720" height="1280"/>
  <image href="${c5_calendar_en}" x="110" y="170" width="150" height="180"/>
  <image href="${c5_alarm_clock}" x="535" y="685" width="150" height="150"/>
  <image href="${c5_briefcase}" x="500" y="860" width="190" height="155"/>
  <image href="${c5_bob_exercise}" x="220" y="465" width="340" height="540"/>
  <image href="${c5_vignette}" width="720" height="1280" opacity="0.4"/>
  ${renderDialog("BOB", "Alarm ringing, hot coffee, briefcase packed...")}
</svg>`;

// Frame 3: Street Apocalypse (Burgers with legs chasing & catching people)
const f3 = `
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <image href="${c5_bg_street}" width="720" height="1280"/>
  <image href="${c5_vignette}" width="720" height="1280" opacity="0.5"/>
  ${renderDialog("BOB", "The street swarmed with them... Giant burgers!")}
</svg>`;

// Frame 4: Shock Close-up (Fat Bob terror face with speedlines)
const f4 = `
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <image href="${c5_bg_street}" width="720" height="1280"/>
  <image href="${c5_speedlines}" width="720" height="1280" opacity="0.8"/>
  <image href="${c5_bob_shock}" x="120" y="320" width="480" height="480"/>
  <image href="${c5_vignette}" width="720" height="1280" opacity="0.6"/>
  ${renderDialog("BOB", "Screeching tires and screams of terror everywhere!")}
</svg>`;

// Frame 5: Interactive 5-Tap Safe on Pulsating Colorful Background
const f5 = `
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <image href="${c5_bg_safe}" width="720" height="1280"/>
  
  <!-- Interactive Safe & Shotgun -->
  <image href="${c5_safe_open}" x="180" y="360" width="360" height="400"/>
  <image href="${c5_shotgun}" x="130" y="740" width="460" height="150"/>
  
  <!-- Tap prompt badge -->
  <rect x="230" y="290" width="260" height="46" rx="23" fill="#2ecc71" stroke="#ffffff" stroke-width="2.5"/>
  <text x="360" y="320" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="20" fill="#ffffff">SAFE UNLOCKED! 5/5</text>

  <image href="${c5_vignette}" width="720" height="1280" opacity="0.3"/>
  ${renderDialog("BOB", "My trusty old double-barrel. Never lets me down.")}
</svg>`;

async function run() {
    const p1 = new Resvg(f1, { fitTo: { mode: 'width', value: 360 } }).render().asPng();
    const p2 = new Resvg(f2, { fitTo: { mode: 'width', value: 360 } }).render().asPng();
    const p3 = new Resvg(f3, { fitTo: { mode: 'width', value: 360 } }).render().asPng();
    const p4 = new Resvg(f4, { fitTo: { mode: 'width', value: 360 } }).render().asPng();
    const p5 = new Resvg(f5, { fitTo: { mode: 'width', value: 360 } }).render().asPng();

    const composite = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1900" height="740" viewBox="0 0 1900 740">
      <rect width="1900" height="740" fill="#0d1117"/>
      
      <text x="180" y="40" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="18" fill="#58a6ff">1. Bob Wake (NO Wings!)</text>
      <text x="560" y="40" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="18" fill="#58a6ff">2. Bob Standing (Fat Bob, No Cup)</text>
      <text x="940" y="40" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="18" fill="#58a6ff">3. Street (Running Burgers Chasing)</text>
      <text x="1320" y="40" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="18" fill="#58a6ff">4. Bob Shock (Terror Close-up)</text>
      <text x="1700" y="40" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="18" fill="#58a6ff">5. Contrasting Safe (5 Taps -> Shotgun)</text>

      <g transform="translate(10, 60)">
        <image href="data:image/png;base64,${p1.toString('base64')}" width="360" height="640"/>
      </g>
      <g transform="translate(390, 60)">
        <image href="data:image/png;base64,${p2.toString('base64')}" width="360" height="640"/>
      </g>
      <g transform="translate(770, 60)">
        <image href="data:image/png;base64,${p3.toString('base64')}" width="360" height="640"/>
      </g>
      <g transform="translate(1150, 60)">
        <image href="data:image/png;base64,${p4.toString('base64')}" width="360" height="640"/>
      </g>
      <g transform="translate(1530, 60)">
        <image href="data:image/png;base64,${p5.toString('base64')}" width="360" height="640"/>
      </g>
    </svg>
    `;

    const outPng = new Resvg(composite, { fitTo: { mode: 'width', value: 1900 } }).render().asPng();
    const dest = 'C:/Users/Agate/.gemini/antigravity/brain/e42f0fcd-233b-45c0-ab19-5d1a1e4d9669/cutscene5_all_frames_review.png';
    fs.writeFileSync(dest, outPng);
    console.log("Saved cutscene5_all_frames_review.png successfully!");
}

run().catch(console.error);
