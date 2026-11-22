// tools/test_svg_burger.js
const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

// Load clean burger body
const bodyPng = fs.readFileSync('C:/Users/MadKalmar/.gemini/antigravity/brain/7fd65260-c38b-46ae-95a1-75d5add19831/test_clean_burger_body.png');
const bodyB64 = 'data:image/png;base64,' + bodyPng.toString('base64');

// Load detailed shotgun
const gunPng = fs.readFileSync(path.resolve(__dirname, '../assets/level_bakery/l5_detailed_shotgun.png'));
const gunB64 = 'data:image/png;base64,' + gunPng.toString('base64');

const svg = `
<svg width="320" height="360" viewBox="0 0 320 360" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Yellow Arm Gradient -->
    <linearGradient id="armGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="50%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>

    <!-- Bun Tone to patch mouth -->
    <linearGradient id="bunPatch" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e28318"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>

    <!-- Cheese drape -->
    <linearGradient id="cheeseDrape" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#eab308"/>
    </linearGradient>
  </defs>

  <!-- 1. Authentic Burger Body -->
  <g transform="translate(32, 110)">
    <image href="${bodyB64}" x="0" y="0" width="256" height="256"/>

    <!-- Patch old mouth area: y: 110..148 -->
    <path d="M 72 112 C 90 108, 166 108, 184 112 C 188 135, 180 152, 165 155 C 130 158, 90 158, 72 145 Z" fill="url(#bunPatch)"/>
    <!-- Cheese melt drape -->
    <path d="M 70 138 C 90 148, 105 136, 120 152 C 135 162, 150 142, 185 142 L 185 152 C 150 156, 130 168, 115 156 C 95 152, 80 160, 70 150 Z" fill="url(#cheeseDrape)" stroke="#151922" stroke-width="2.5"/>

    <!-- New Triumphant Evil Laughing Mouth -->
    <path d="M 82 115 Q 128 122 174 115 Q 180 145 150 152 Q 128 156 106 152 Q 76 145 82 115 Z" 
          fill="#280f0f" stroke="#151922" stroke-width="4" stroke-linejoin="round"/>
    <!-- Tongue -->
    <path d="M 104 142 Q 128 132 152 142 Q 145 154 128 154 Q 111 154 104 142 Z" fill="#ef4444"/>
    <!-- Sharp Cartoon Teeth -->
    <path d="M 90 116 L 96 125 L 102 117 L 110 126 L 118 117 M 138 117 L 146 126 L 154 117 L 160 125 L 166 116" 
          fill="#f8fafc" stroke="#151922" stroke-width="2.5" stroke-linejoin="round"/>
    <!-- Smirk Smile Creases -->
    <path d="M 76 110 Q 80 116 85 120" fill="none" stroke="#151922" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M 180 110 Q 176 116 171 120" fill="none" stroke="#151922" stroke-width="3.5" stroke-linecap="round"/>
  </g>

  <!-- 2. Dynamic Bent Cartoon Arms Reaching Up to Shotgun -->
  <!-- Left Arm: shoulder (88, 220) -> elbow (55, 150) -> hand at stock (105, 95) -->
  <path d="M 88 220 C 65 200, 48 165, 56 142 C 64 120, 88 105, 105 95" 
        fill="none" stroke="#151922" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 88 220 C 65 200, 48 165, 56 142 C 64 120, 88 105, 105 95" 
        fill="none" stroke="url(#armGrad)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Right Arm: shoulder (232, 220) -> elbow (265, 150) -> hand at forend (210, 80) -->
  <path d="M 232 220 C 255 200, 272 165, 264 142 C 256 120, 230 95, 210 80" 
        fill="none" stroke="#151922" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 232 220 C 255 200, 272 165, 264 142 C 256 120, 230 95, 210 80" 
        fill="none" stroke="url(#armGrad)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- 3. High-Detail Double-Barrel Shotgun Tilted in Triumph -->
  <g transform="translate(25, 45) rotate(-6, 140, 40)">
    <image href="${gunB64}" x="0" y="0" width="270" height="93"/>
  </g>

  <!-- 4. Cartoon Hands / Gloves Gripping the Shotgun -->
  <!-- Left Hand wrapping over stock (x: 100, y: 78) -->
  <g transform="translate(96, 75)">
    <circle cx="10" cy="12" r="10" fill="url(#armGrad)" stroke="#151922" stroke-width="3.5"/>
    <path d="M 3 6 C 5 0, 11 0, 12 6 C 13 12, 5 12, 3 6 Z" fill="url(#armGrad)" stroke="#151922" stroke-width="2.5"/>
    <path d="M 9 6 C 11 0, 17 0, 18 6 C 19 12, 11 12, 9 6 Z" fill="url(#armGrad)" stroke="#151922" stroke-width="2.5"/>
    <path d="M 15 8 C 17 2, 23 2, 24 8 C 25 14, 17 14, 15 8 Z" fill="url(#armGrad)" stroke="#151922" stroke-width="2.5"/>
  </g>

  <!-- Right Hand wrapping over forend (x: 202, y: 64) -->
  <g transform="translate(198, 62)">
    <circle cx="10" cy="12" r="10" fill="url(#armGrad)" stroke="#151922" stroke-width="3.5"/>
    <path d="M 3 6 C 5 0, 11 0, 12 6 C 13 12, 5 12, 3 6 Z" fill="url(#armGrad)" stroke="#151922" stroke-width="2.5"/>
    <path d="M 9 6 C 11 0, 17 0, 18 6 C 19 12, 11 12, 9 6 Z" fill="url(#armGrad)" stroke="#151922" stroke-width="2.5"/>
    <path d="M 15 8 C 17 2, 23 2, 24 8 C 25 14, 17 14, 15 8 Z" fill="url(#armGrad)" stroke="#151922" stroke-width="2.5"/>
  </g>

  <!-- 5. Golden Victory Sparkles -->
  <g transform="translate(282, 38)">
    <path d="M 0 -14 L 3 -4 L 13 0 L 3 4 L 0 14 L -3 4 L -13 0 L -3 -4 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="1.5"/>
    <circle cx="0" cy="0" r="2.5" fill="#ffffff"/>
  </g>
</svg>
`;

const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
const png = resvg.render().asPng();
fs.writeFileSync('C:/Users/MadKalmar/.gemini/antigravity/brain/7fd65260-c38b-46ae-95a1-75d5add19831/test_svg_burger.png', png);
console.log('Saved test SVG burger successfully!');
