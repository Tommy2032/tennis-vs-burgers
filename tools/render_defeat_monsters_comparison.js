const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join('C:/Users/MadKalmar/.gemini/antigravity/brain/7fd65260-c38b-46ae-95a1-75d5add19831');

function toB64(rel) {
  const buf = fs.readFileSync(path.join(ROOT, rel));
  return 'data:image/png;base64,' + buf.toString('base64');
}

const street_bg = toB64('assets/level_bakery/l5_street_bg_cinematic.png');
const bob_disarmed = toB64('assets/level_bakery/l5_bob_disarmed.png');

const monsters = [
  { name: 'burger', title: 'БУРГЕР', desc: 'Бургер ворвался и вырвал ружьё из рук!', img: toB64('assets/level_bakery/l5_defeat_triumph_burger_01.png') },
  { name: 'pizza',  title: 'ПИЦЦА',  desc: 'Пицца проломила окно и повалила Боба!',   img: toB64('assets/level_bakery/l5_defeat_triumph_pizza_01.png') },
  { name: 'fries',  title: 'ФРИ',    desc: 'Картошка проскользнула на прилавок!',     img: toB64('assets/level_bakery/l5_defeat_triumph_fries_01.png') },
  { name: 'cola',   title: 'КОЛА',   desc: 'Шипящая кола залила витрину пекарни!',   img: toB64('assets/level_bakery/l5_defeat_triumph_cola_01.png') }
];

function makeCardSvg(m) {
  return `
  <g>
    <!-- Outer Card Background -->
    <rect x="0" y="0" width="656" height="960" rx="26" ry="26" fill="#0c101a" stroke="#ebaa42" stroke-width="3" stroke-opacity="0.65"/>
    <rect x="5" y="5" width="646" height="950" rx="22" ry="22" fill="none" stroke="#ebaa42" stroke-width="1.5" stroke-opacity="0.30"/>

    <!-- Header Title -->
    <text x="328" y="65" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="40" fill="#ff5247" letter-spacing="1.5">РУЖЬЁ ОТОБРАНО!</text>
    
    <!-- Subtitle (Per-monster defeat desc) -->
    <text x="328" y="108" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="700" font-size="20" fill="#dce3f2">
      ${m.desc}
    </text>

    <!-- Score Block -->
    <text x="328" y="156" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="20" fill="#f5c752" letter-spacing="2">ФИНАЛЬНЫЙ СЧЁТ</text>
    <text x="328" y="215" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="58" fill="#ffe259">2 611</text>

    <!-- Progress Bar -->
    <g transform="translate(98, 238)">
      <rect x="0" y="0" width="460" height="12" rx="6" ry="6" fill="#141a29"/>
      <rect x="0" y="0" width="375" height="12" rx="6" ry="6" fill="#ff9436"/>
      <text x="230" y="28" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="600" font-size="16" fill="#a4b0c7">ВРЕМЯ: 38s / 45s</text>
    </g>

    <!-- Hero Artwork Frame (604 x 300) -->
    <g transform="translate(26, 290)">
      <clipPath id="clip_${m.name}">
        <rect x="0" y="0" width="604" height="300" rx="20" ry="20"/>
      </clipPath>
      
      <rect x="0" y="0" width="604" height="300" rx="20" ry="20" fill="#05070a" stroke="#d89938" stroke-width="2" stroke-opacity="0.55"/>
      
      <g clip-path="url(#clip_${m.name})">
        <image href="${street_bg}" x="-50" y="-80" width="700" height="420" opacity="0.40"/>
        <rect x="0" y="0" width="604" height="300" fill="#000000" opacity="0.45"/>
        
        <!-- Bob Disarmed Flush with Bottom Border (y=50, h=250 -> bottom at 300) -->
        <image href="${bob_disarmed}" x="35" y="50" width="230" height="250"/>

        <!-- Monster Dancing with Shotgun (Right) -->
        <image href="${m.img}" x="330" y="42" width="240" height="250"/>
      </g>
    </g>

    <!-- Stats Row -->
    <text x="328" y="630" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="600" font-size="20" fill="#cdd7ea">УБИТО: 11  •  ТОЧНОСТЬ: 100%  •  СЕРИЯ: x13</text>
    <text x="328" y="668" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="22" fill="#ffd24a">★ НОВЫЙ РЕКОРД! ★</text>

    <!-- Buttons -->
    <g transform="translate(98, 710)">
      <rect x="0" y="0" width="460" height="80" rx="18" ry="18" fill="#e06810" stroke="#ffa34d" stroke-width="2"/>
      <text x="230" y="48" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="28" fill="#ffffff" letter-spacing="2">ПОВТОРИТЬ</text>
    </g>

    <g transform="translate(98, 810)">
      <rect x="0" y="0" width="460" height="70" rx="16" ry="16" fill="#222a3a" stroke="#3a4863" stroke-width="1.5"/>
      <text x="230" y="43" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="23" fill="#ffffff" letter-spacing="1">В ГЛАВНОЕ МЕНЮ</text>
    </g>
  </g>
  `;
}

const collageSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1380" height="2040" viewBox="0 0 1380 2040">
  <rect width="1380" height="2040" fill="#05070d"/>
  <text x="690" y="42" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="900" font-size="28" fill="#ffd24a">
    ЭКРАН СМЕРТИ: ДИНАМИЧЕСКИЙ МОНСТР С ВИНТОВКОЙ И БОБ ОТ НИЖНЕГО КРАЯ ХОЛСТА
  </text>
  
  <g transform="translate(25, 60)">
    ${makeCardSvg(monsters[0])}
  </g>
  <g transform="translate(695, 60)">
    ${makeCardSvg(monsters[1])}
  </g>
  <g transform="translate(25, 1040)">
    ${makeCardSvg(monsters[2])}
  </g>
  <g transform="translate(695, 1040)">
    ${makeCardSvg(monsters[3])}
  </g>
</svg>`;

const resvg = new Resvg(collageSvg, { fitTo: { mode: 'original' } });
const png = resvg.render().asPng();
const dest = path.join(OUT, 'level5_defeat_all_monsters_preview.png');
fs.writeFileSync(dest, png);
console.log('Successfully saved artifact:', dest);
