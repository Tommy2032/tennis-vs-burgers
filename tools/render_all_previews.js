// tools/render_all_previews.js
// Renders keyframe composite previews for all 5 acts of Cutscene 6

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

function toBase64(filename) {
    const p = path.resolve(__dirname, '../assets/cutscenes/cutscene_bakery', filename);
    const buf = fs.readFileSync(p);
    return `data:image/png;base64,${buf.toString('base64')}`;
}

const assets = {
    c6_ext_bg: toBase64('c6_ext_bg.png'),
    c6_int_bg: toBase64('c6_int_bg.png'),
    c6_door_closed: toBase64('c6_door_closed.png'),
    c6_door_open: toBase64('c6_door_open.png'),
    c6_bolt_unlocked: toBase64('c6_bolt_unlocked.png'),
    c6_bolt_locked: toBase64('c6_bolt_locked.png'),
    c6_bob_run: toBase64('c6_bob_run.png'),
    c6_bob_shotgun: toBase64('c6_bob_shotgun.png'),
    c6_bob_bolting: toBase64('c6_bob_bolting.png'),
    c6_bob_relief: toBase64('c6_bob_relief.png'),
    c6_burger_horde: toBase64('c6_burger_horde.png'),
    c6_burger_blast: toBase64('c6_burger_blast.png'),
    c6_burger_window: toBase64('c6_burger_window.png'),
    c6_muzzle_flash: toBase64('c6_muzzle_flash.png'),
    c6_qte_fire: toBase64('c6_qte_fire.png'),
    c6_qte_bolt: toBase64('c6_qte_bolt.png'),
};

function renderDialogue(speaker, text, subtext) {
    return `
    <rect x="0" y="980" width="720" height="300" fill="url(#ui_grad)"/>
    <rect x="30" y="1045" width="660" height="148" rx="16" fill="#0b101d" fill-opacity="0.92" stroke="#3898EC" stroke-opacity="0.5" stroke-width="2"/>
    <rect x="50" y="1027" width="120" height="36" rx="10" fill="#3898EC"/>
    <text x="110" y="1052" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="20" fill="#ffffff">${speaker}</text>
    <text x="62" y="1100" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="20" fill="#D6EEFF">${text}</text>
    ${subtext ? `<text x="62" y="1135" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="17" fill="#D6EEFF">${subtext}</text>` : ''}
    <polygon points="650,1150 670,1150 660,1165" fill="#ffffff" opacity="0.95"/>
    `;
}

const defs = `
  <defs>
    <linearGradient id="ui_grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050308" stop-opacity="0"/>
      <stop offset="40%" stop-color="#060912" stop-opacity="0.80"/>
      <stop offset="100%" stop-color="#070c18" stop-opacity="0.96"/>
    </linearGradient>
  </defs>
`;

// Scene 1: ext_run
const svg1 = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  ${defs}
  <image href="${assets.c6_ext_bg}" x="0" y="0" width="720" height="1280"/>
  <image href="${assets.c6_door_closed}" x="410" y="390" width="260" height="540"/>
  <image href="${assets.c6_burger_horde}" x="20" y="650" width="440" height="300"/>
  <image href="${assets.c6_bob_run}" x="280" y="520" width="340" height="480"/>
  ${renderDialogue('БОБ', 'Вот она... Старая городская пекарня!', 'Дверь, откройся же!')}
</svg>`;

// Scene 2: ext_standoff
const svg2 = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  ${defs}
  <image href="${assets.c6_ext_bg}" x="0" y="0" width="720" height="1280"/>
  <image href="${assets.c6_door_open}" x="410" y="390" width="260" height="540"/>
  <image href="${assets.c6_burger_horde}" x="60" y="620" width="440" height="300"/>
  <image href="${assets.c6_bob_shotgun}" x="290" y="520" width="420" height="480"/>
  ${renderDialogue('БОБ', 'Они прямо за мной...', 'Придётся задержать их на пороге!')}
</svg>`;

// Scene 3: ext_blast
const svg3 = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  ${defs}
  <image href="${assets.c6_ext_bg}" x="0" y="0" width="720" height="1280"/>
  <image href="${assets.c6_door_open}" x="410" y="390" width="260" height="540"/>
  <image href="${assets.c6_muzzle_flash}" x="40" y="340" width="600" height="600"/>
  <image href="${assets.c6_burger_blast}" x="30" y="580" width="460" height="340"/>
  <image href="${assets.c6_bob_shotgun}" x="290" y="520" width="420" height="480"/>
  <image href="${assets.c6_qte_fire}" x="180" y="880" width="360" height="100"/>
  ${renderDialogue('БОБ', 'Назад, куски горелого фарша!')}
</svg>`;

// Scene 4: int_bolt
const svg4 = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  ${defs}
  <image href="${assets.c6_int_bg}" x="0" y="0" width="720" height="1280"/>
  <image href="${assets.c6_bolt_unlocked}" x="420" y="580" width="200" height="60"/>
  <image href="${assets.c6_bob_bolting}" x="310" y="550" width="340" height="480"/>
  <image href="${assets.c6_qte_bolt}" x="180" y="880" width="360" height="100"/>
  ${renderDialogue('БОБ', 'Засов! Скорее, пока они не выбили дверь!')}
</svg>`;

// Scene 5: int_relief
const svg5 = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  ${defs}
  <image href="${assets.c6_int_bg}" x="0" y="0" width="720" height="1280"/>
  <image href="${assets.c6_burger_window}" x="40" y="140" width="220" height="264"/>
  <image href="${assets.c6_bolt_locked}" x="420" y="580" width="200" height="60"/>
  <image href="${assets.c6_bob_relief}" x="310" y="550" width="340" height="480"/>
  ${renderDialogue('БОБ', 'Настоящий хлеб, мука и чистые дрожжи...', 'В этом месте есть то, чего они боятся больше всего на свете.')}
</svg>`;

const scenes = [
    { svg: svg1, name: 'preview_scene1_run.png' },
    { svg: svg2, name: 'preview_scene2_standoff.png' },
    { svg: svg3, name: 'preview_scene3_blast.png' },
    { svg: svg4, name: 'preview_scene4_bolt.png' },
    { svg: svg5, name: 'preview_scene5_relief.png' },
];

for (const s of scenes) {
    const resvg = new Resvg(s.svg);
    const outPath = path.resolve(__dirname, s.name);
    fs.writeFileSync(outPath, resvg.render().asPng());
    console.log(`Rendered ${s.name}`);
}
