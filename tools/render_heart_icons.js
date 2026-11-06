const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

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
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" flood-color="#000000" flood-opacity="0.45"/>
        </filter>
      </defs>

      <!-- Outer Heart Shape -->
      <path d="M 24 15.5 C 24 9, 13 4, 7 12 C 1 20.5, 4 29.5, 24 43.5 C 44 29.5, 47 20.5, 41 12 C 35 4, 24 9, 24 15.5 Z"
            fill="url(#heartGrad)" stroke="#3E000C" stroke-width="2.6" stroke-linejoin="round" filter="url(#heartShadow)"/>

      <!-- Inner Top Rim Highlight -->
      <path d="M 9.5 12 C 14 7, 21.5 10, 23 14"
            fill="none" stroke="#FFA4B6" stroke-width="2" stroke-linecap="round" opacity="0.8"/>

      <!-- Gloss Specular Highlight on Left Lobe -->
      <ellipse cx="13" cy="14" rx="4.5" ry="2.5" transform="rotate(-35 13 14)" fill="#FFFFFF" opacity="0.75"/>
      <circle cx="8.5" cy="18" r="1.3" fill="#FFFFFF" opacity="0.6"/>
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

      <!-- Outer Empty Container Shape -->
      <path d="M 24 15.5 C 24 9, 13 4, 7 12 C 1 20.5, 4 29.5, 24 43.5 C 44 29.5, 47 20.5, 41 12 C 35 4, 24 9, 24 15.5 Z"
            fill="url(#emptyGrad)" stroke="#455A64" stroke-width="2.6" stroke-linejoin="round" filter="url(#emptyShadow)"/>

      <!-- Inner recessed groove -->
      <path d="M 24 18 C 24 13, 15 9, 10 15 C 5 21.5, 8 28.5, 24 39.5 C 40 28.5, 43 21.5, 38 15 C 33 9, 24 13, 24 18 Z"
            fill="none" stroke="#1A2328" stroke-width="1.8" stroke-dasharray="3 2" opacity="0.65"/>
    </svg>
    `;
}

function render(name, svg, outDirs) {
    const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 48 } });
    const buf = resvg.render().asPng();
    for (const dir of outDirs) {
        fs.mkdirSync(dir, { recursive: true });
        const p = path.join(dir, `${name}.png`);
        fs.writeFileSync(p, buf);
        console.log(`Saved: ${p}`);
    }
}

const dirs = [
    path.join(__dirname, '..', 'assets', 'icons'),
    path.join(__dirname, '..', 'assets', 'level5')
];

render('heart_full', buildFullHeartSvg(), dirs);
render('heart_empty', buildEmptyHeartSvg(), dirs);
console.log('Heart icons rendered successfully!');
