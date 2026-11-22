// tools/build_all_monster_triumph_animations.js
const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const OUT_DIR = path.resolve(__dirname, '../assets/level_bakery');
const BRAIN_DIR = 'C:/Users/MadKalmar/.gemini/antigravity/brain/7fd65260-c38b-46ae-95a1-75d5add19831';

const gunPng = fs.readFileSync(path.join(OUT_DIR, 'l5_detailed_shotgun.png'));
const gunB64 = 'data:image/png;base64,' + gunPng.toString('base64');

function loadMonsterBase(cleanName) {
    const p = path.resolve(__dirname, cleanName + '.png');
    return 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
}

const burgerBaseB64 = loadMonsterBase('l5_burger_run_01_clean');
const pizzaBaseB64  = loadMonsterBase('l5_pizza_walk_01_clean');
const friesBaseB64  = loadMonsterBase('l5_fries_run_01_clean');
const colaBaseB64   = loadMonsterBase('l5_cola_rush_01_clean');

function getDefs() {
    return `
  <defs>
    <linearGradient id="armYellow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="45%" stop-color="#f59e0b"/>
      <stop offset="90%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>

    <linearGradient id="armMuscular" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="45%" stop-color="#f59e0b"/>
      <stop offset="85%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#92400e"/>
    </linearGradient>

    <linearGradient id="armCola" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="50%" stop-color="#451a03"/>
      <stop offset="100%" stop-color="#1f0901"/>
    </linearGradient>

    <linearGradient id="bunPatchGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>

    <linearGradient id="cheeseGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#eab308"/>
    </linearGradient>
  </defs>
`;
}

function getGlove(x, y, gradId = 'armYellow') {
    return `
  <g transform="translate(${x}, ${y})">
    <circle cx="10" cy="12" r="10" fill="url(#${gradId})" stroke="#151922" stroke-width="3.5"/>
    <path d="M 3 6 C 5 -1, 11 -1, 12 6 C 13 13, 5 13, 3 6 Z" fill="url(#${gradId})" stroke="#151922" stroke-width="2.5"/>
    <path d="M 9 6 C 11 -1, 17 -1, 18 6 C 19 13, 11 13, 9 6 Z" fill="url(#${gradId})" stroke="#151922" stroke-width="2.5"/>
    <path d="M 15 8 C 17 1, 23 1, 24 8 C 25 15, 17 15, 15 8 Z" fill="url(#${gradId})" stroke="#151922" stroke-width="2.5"/>
  </g>
`;
}

function getSparkle(x, y, scale = 1.0) {
    return `
  <g transform="translate(${x}, ${y}) scale(${scale})">
    <path d="M 0 -15 L 3.5 -4.5 L 14.5 0 L 3.5 4.5 L 0 15 L -3.5 4.5 L -14.5 0 L -3.5 -4.5 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="1.5"/>
    <circle cx="0" cy="0" r="2.8" fill="#ffffff"/>
  </g>
`;
}

// ── 1. BURGER TRIUMPH ────────────────────────────────────────────────────────
function buildBurgerSvg(frameIdx) {
    const dy = [0, -12, -18, -6][frameIdx];
    const tilt = [-5, -8, -11, -7][frameIdx];
    const mouthOpen = [16, 26, 24, 18][frameIdx];
    const hasSparkle = (frameIdx === 1 || frameIdx === 2);

    return `
<svg width="320" height="360" viewBox="0 0 320 360" xmlns="http://www.w3.org/2000/svg">
  ${getDefs()}

  <!-- Authentic Burger Body with clean contours -->
  <g transform="translate(32, ${110 + dy})">
    <image href="${burgerBaseB64}" x="0" y="0" width="256" height="256"/>

    <!-- Patch old mouth seamlessly -->
    <path d="M 70 110 C 90 106, 166 106, 186 110 C 188 135, 180 152, 165 156 C 130 160, 90 160, 70 146 Z" fill="url(#bunPatchGrad)"/>
    <path d="M 68 138 C 90 148, 105 136, 120 152 C 135 162, 150 142, 188 142 L 188 152 C 150 156, 130 168, 115 156 C 95 152, 78 160, 68 150 Z" fill="url(#cheeseGrad)" stroke="#151922" stroke-width="2.5"/>

    <!-- Triumphant Evil Laughing Mouth -->
    <path d="M 80 114 Q 128 122 176 114 Q 182 ${114 + mouthOpen + 18} 152 ${114 + mouthOpen + 24} Q 128 ${114 + mouthOpen + 28} 104 ${114 + mouthOpen + 24} Q 74 ${114 + mouthOpen + 18} 80 114 Z" 
          fill="#240c0c" stroke="#151922" stroke-width="4.5" stroke-linejoin="round"/>
    <!-- Tongue -->
    <path d="M 102 ${114 + mouthOpen + 10} Q 128 ${114 + mouthOpen} 154 ${114 + mouthOpen + 10} Q 146 ${114 + mouthOpen + 24} 128 ${114 + mouthOpen + 24} Q 110 ${114 + mouthOpen + 24} 102 ${114 + mouthOpen + 10} Z" fill="#ef4444"/>
    <!-- Sharp Teeth -->
    <path d="M 88 116 L 94 125 L 100 116 L 108 126 L 116 117 M 140 117 L 148 126 L 156 116 L 162 125 L 168 116" 
          fill="#f8fafc" stroke="#151922" stroke-width="2.5" stroke-linejoin="round"/>
    <!-- Laugh creases -->
    <path d="M 74 108 Q 78 114 83 118" fill="none" stroke="#151922" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M 182 108 Q 178 114 173 118" fill="none" stroke="#151922" stroke-width="3.5" stroke-linecap="round"/>
  </g>

  <!-- Left Arm: powerful curved contour from bun side to stock -->
  <path d="M 94 ${210 + dy} C 78 ${170 + dy}, 72 ${130 + dy}, 102 ${86 + dy}" 
        fill="none" stroke="#151922" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 94 ${210 + dy} C 78 ${170 + dy}, 72 ${130 + dy}, 102 ${86 + dy}" 
        fill="none" stroke="url(#armYellow)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Right Arm: from bun side up to forend -->
  <path d="M 226 ${210 + dy} C 242 ${170 + dy}, 248 ${130 + dy}, 208 ${74 + dy}" 
        fill="none" stroke="#151922" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 226 ${210 + dy} C 242 ${170 + dy}, 248 ${130 + dy}, 208 ${74 + dy}" 
        fill="none" stroke="url(#armYellow)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- High-Detail Double-Barrel Shotgun -->
  <g transform="translate(25, ${40 + dy}) rotate(${tilt}, 140, 40)">
    <image href="${gunB64}" x="0" y="0" width="270" height="93"/>
  </g>

  <!-- Hands Gripping Gun -->
  ${getGlove(94, 68 + dy, 'armYellow')}
  ${getGlove(198, 56 + dy, 'armYellow')}

  ${hasSparkle ? getSparkle(284, 32 + dy, 1.1) : ''}
  ${hasSparkle ? getSparkle(135, 42 + dy, 0.75) : ''}
</svg>
`;
}

// ── 2. PIZZA TRIUMPH ────────────────────────────────────────────────────────
function buildPizzaSvg(frameIdx) {
    const dy = [0, -12, -18, -6][frameIdx];
    const tilt = [12, 17, 21, 15][frameIdx];
    const mouthOpen = [14, 22, 20, 16][frameIdx];
    const hasSparkle = (frameIdx === 1 || frameIdx === 2);

    return `
<svg width="320" height="360" viewBox="0 0 320 360" xmlns="http://www.w3.org/2000/svg">
  ${getDefs()}

  <!-- Pizza Body with Crust & Pepperoni -->
  <g transform="translate(32, ${110 + dy})">
    <image href="${pizzaBaseB64}" x="0" y="0" width="256" height="256"/>

    <!-- Patch small frown on cheese -->
    <path d="M 104 105 C 120 102, 145 102, 158 105 C 160 125, 145 135, 128 135 C 112 135, 102 125, 104 105 Z" fill="#facc15"/>

    <!-- Smug, Arrogant Wicked Smirk -->
    <path d="M 106 108 Q 130 114 156 106 Q 160 ${106 + mouthOpen + 12} 142 ${106 + mouthOpen + 16} Q 128 ${106 + mouthOpen + 18} 115 ${106 + mouthOpen + 14} Q 104 ${106 + mouthOpen + 10} 106 108 Z" 
          fill="#240c0c" stroke="#151922" stroke-width="4" stroke-linejoin="round"/>
    <!-- Sharp Teeth -->
    <path d="M 114 110 L 122 118 L 130 111 L 138 118 L 146 109" fill="#f8fafc" stroke="#151922" stroke-width="2.2"/>
    <!-- Smug smirk corners -->
    <path d="M 102 104 Q 105 108 108 112" fill="none" stroke="#151922" stroke-width="3" stroke-linecap="round"/>
    <path d="M 160 102 Q 156 107 152 110" fill="none" stroke="#151922" stroke-width="3" stroke-linecap="round"/>
  </g>

  <!-- Left Arm: muscular curve to receiver -->
  <path d="M 92 ${195 + dy} C 78 ${160 + dy}, 78 ${125 + dy}, 102 ${92 + dy}" 
        fill="none" stroke="#151922" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 92 ${195 + dy} C 78 ${160 + dy}, 78 ${125 + dy}, 102 ${92 + dy}" 
        fill="none" stroke="url(#armMuscular)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Right Arm: thrusting barrels high -->
  <path d="M 228 ${195 + dy} C 242 ${155 + dy}, 242 ${105 + dy}, 208 ${56 + dy}" 
        fill="none" stroke="#151922" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 228 ${195 + dy} C 242 ${155 + dy}, 242 ${105 + dy}, 208 ${56 + dy}" 
        fill="none" stroke="url(#armMuscular)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Shotgun Hoisted Diagonally -->
  <g transform="translate(25, ${35 + dy}) rotate(${tilt}, 140, 50)">
    <image href="${gunB64}" x="0" y="0" width="270" height="93"/>
  </g>

  <!-- Hands Gripping Gun -->
  ${getGlove(96, 75 + dy, 'armMuscular')}
  ${getGlove(200, 42 + dy, 'armMuscular')}

  ${hasSparkle ? getSparkle(282, 18 + dy, 1.2) : ''}
  ${hasSparkle ? getSparkle(85, 65 + dy, 0.75) : ''}
</svg>
`;
}

// ── 3. FRIES TRIUMPH ────────────────────────────────────────────────────────
function buildFriesSvg(frameIdx) {
    const dy = [0, -14, -20, -7][frameIdx];
    const tilt = [-1, 4, 7, 2][frameIdx];
    const mouthOpen = [16, 26, 24, 18][frameIdx];
    const hasSparkle = (frameIdx === 1 || frameIdx === 2);

    return `
<svg width="320" height="360" viewBox="0 0 320 360" xmlns="http://www.w3.org/2000/svg">
  ${getDefs()}

  <!-- Fry Carton Body & Crispy Fries -->
  <g transform="translate(32, ${100 + dy})">
    <image href="${friesBaseB64}" x="0" y="0" width="256" height="256"/>

    <!-- Patch old grimace on red box -->
    <path d="M 92 128 C 110 124, 150 124, 168 128 C 172 152, 160 166, 142 168 C 122 170, 98 165, 92 145 Z" fill="#dc2626"/>

    <!-- Manic Evil Laughing Mouth -->
    <path d="M 94 130 Q 130 138 166 130 Q 172 ${130 + mouthOpen + 18} 148 ${130 + mouthOpen + 24} Q 130 ${130 + mouthOpen + 28} 112 ${130 + mouthOpen + 24} Q 88 ${130 + mouthOpen + 18} 94 130 Z" 
          fill="#240c0c" stroke="#151922" stroke-width="4.5" stroke-linejoin="round"/>
    <!-- Tongue -->
    <path d="M 112 ${130 + mouthOpen + 10} Q 130 ${130 + mouthOpen + 2} 148 ${130 + mouthOpen + 10} Q 142 ${130 + mouthOpen + 24} 130 ${130 + mouthOpen + 24} Q 118 ${130 + mouthOpen + 24} 112 ${130 + mouthOpen + 10} Z" fill="#ef4444"/>
    <!-- Sharp Teeth -->
    <path d="M 102 132 L 109 141 L 116 132 M 144 132 L 151 141 L 158 132" fill="#f8fafc" stroke="#151922" stroke-width="2.5"/>
  </g>

  <!-- Left Arm: slender cartoon arm -->
  <path d="M 92 ${205 + dy} C 74 ${165 + dy}, 74 ${125 + dy}, 96 ${82 + dy}" 
        fill="none" stroke="#151922" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 92 ${205 + dy} C 74 ${165 + dy}, 74 ${125 + dy}, 96 ${82 + dy}" 
        fill="none" stroke="url(#armYellow)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Right Arm: slender cartoon arm -->
  <path d="M 228 ${205 + dy} C 246 ${165 + dy}, 246 ${125 + dy}, 210 ${72 + dy}" 
        fill="none" stroke="#151922" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 228 ${205 + dy} C 246 ${165 + dy}, 246 ${125 + dy}, 210 ${72 + dy}" 
        fill="none" stroke="url(#armYellow)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Shotgun Hoisted Overhead -->
  <g transform="translate(25, ${38 + dy}) rotate(${tilt}, 140, 45)">
    <image href="${gunB64}" x="0" y="0" width="270" height="93"/>
  </g>

  <!-- Hands Gripping Gun -->
  ${getGlove(88, 64 + dy, 'armYellow')}
  ${getGlove(202, 54 + dy, 'armYellow')}

  ${hasSparkle ? getSparkle(284, 28 + dy, 1.1) : ''}
  ${hasSparkle ? getSparkle(145, 36 + dy, 0.75) : ''}
</svg>
`;
}

// ── 4. COLA TRIUMPH ─────────────────────────────────────────────────────────
function buildColaSvg(frameIdx) {
    const dy = [0, -14, -18, -6][frameIdx];
    const tilt = [-5, -10, -13, -7][frameIdx];
    const mouthOpen = [12, 20, 18, 14][frameIdx];
    const hasSparkle = (frameIdx === 1 || frameIdx === 2);

    return `
<svg width="320" height="360" viewBox="0 0 320 360" xmlns="http://www.w3.org/2000/svg">
  ${getDefs()}

  <!-- Glass Bottle with Fizzing Liquid -->
  <g transform="translate(32, ${105 + dy})">
    <image href="${colaBaseB64}" x="0" y="0" width="256" height="256"/>

    <!-- Patch small line on red label -->
    <path d="M 102 125 C 115 122, 140 122, 154 125 C 158 142, 145 152, 128 152 C 112 152, 100 142, 102 125 Z" fill="#dc2626"/>

    <!-- Sly Villain Grin on Bottle Label -->
    <path d="M 104 128 Q 128 135 152 128 Q 158 ${128 + mouthOpen + 12} 140 ${128 + mouthOpen + 16} Q 128 ${128 + mouthOpen + 18} 116 ${128 + mouthOpen + 14} Q 100 ${128 + mouthOpen + 10} 104 128 Z" 
          fill="#240c0c" stroke="#151922" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 112 129 L 118 136 L 124 129 M 132 129 L 138 136 L 144 129" fill="#f8fafc" stroke="#151922" stroke-width="2"/>

    <!-- Celebratory Fizzing Foam Head Bubbles -->
    <circle cx="115" cy="18" r="9" fill="#ffffff" stroke="#151922" stroke-width="2.5"/>
    <circle cx="138" cy="12" r="12" fill="#ffffff" stroke="#151922" stroke-width="2.5"/>
    <circle cx="152" cy="22" r="8" fill="#ffffff" stroke="#151922" stroke-width="2.5"/>
    <circle cx="100" cy="26" r="6" fill="#ffffff" stroke="#151922" stroke-width="2"/>
    <circle cx="146" cy="4" r="5" fill="#ffffff" stroke="#151922" stroke-width="1.8"/>
  </g>

  <!-- Left Arm: Fizzy Liquid Splash Arm -->
  <path d="M 94 ${200 + dy} C 74 ${160 + dy}, 74 ${120 + dy}, 98 ${80 + dy}" 
        fill="none" stroke="#151922" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 94 ${200 + dy} C 74 ${160 + dy}, 74 ${120 + dy}, 98 ${80 + dy}" 
        fill="none" stroke="url(#armCola)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Right Arm: Fizzy Liquid Splash Arm -->
  <path d="M 226 ${200 + dy} C 246 ${160 + dy}, 246 ${120 + dy}, 206 ${70 + dy}" 
        fill="none" stroke="#151922" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 226 ${200 + dy} C 246 ${160 + dy}, 246 ${120 + dy}, 206 ${70 + dy}" 
        fill="none" stroke="url(#armCola)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Shotgun Above Cap -->
  <g transform="translate(25, ${38 + dy}) rotate(${tilt}, 140, 42)">
    <image href="${gunB64}" x="0" y="0" width="270" height="93"/>
  </g>

  <!-- Hands Gripping Gun -->
  ${getGlove(90, 62 + dy, 'armCola')}
  ${getGlove(194, 50 + dy, 'armCola')}

  ${hasSparkle ? getSparkle(280, 24 + dy, 1.1) : ''}
  ${hasSparkle ? getSparkle(130, 36 + dy, 0.75) : ''}
</svg>
`;
}

// ── 5. SNATCH SPRITES GENERATOR (340 x 220) ──────────────────────────────────
function buildSnatchSvg(baseB64, armGrad) {
    return `
<svg width="340" height="220" viewBox="0 0 340 220" xmlns="http://www.w3.org/2000/svg">
  ${getDefs()}

  <!-- Windowsill sill line / breach backdrop -->
  <path d="M 0 175 L 340 175 L 340 220 L 0 220 Z" fill="#2d1305" stroke="#151922" stroke-width="3"/>
  <rect x="0" y="172" width="340" height="6" fill="#5c260b"/>

  <!-- Monster lunging forward over sill -->
  <g transform="translate(70, 20) scale(0.78)">
    <image href="${baseB64}" x="0" y="0" width="256" height="256"/>
  </g>

  <!-- Tilted Shotgun being snatched -->
  <g transform="translate(35, 75) rotate(-14, 150, 45)">
    <image href="${gunB64}" x="0" y="0" width="260" height="89"/>
  </g>

  <!-- Claws / Hands reaching forward aggressively over sill to seize barrel -->
  <g transform="translate(130, 95)">
    <circle cx="12" cy="14" r="13" fill="url(#${armGrad})" stroke="#151922" stroke-width="4"/>
    <path d="M 4 8 C 6 -2, 14 -2, 16 8 C 17 16, 6 16, 4 8 Z" fill="url(#${armGrad})" stroke="#151922" stroke-width="3"/>
    <path d="M 12 8 C 14 -2, 22 -2, 24 8 C 25 16, 14 16, 12 8 Z" fill="url(#${armGrad})" stroke="#151922" stroke-width="3"/>
  </g>

  <g transform="translate(205, 75)">
    <circle cx="12" cy="14" r="13" fill="url(#${armGrad})" stroke="#151922" stroke-width="4"/>
    <path d="M 4 8 C 6 -2, 14 -2, 16 8 C 17 16, 6 16, 4 8 Z" fill="url(#${armGrad})" stroke="#151922" stroke-width="3"/>
    <path d="M 12 8 C 14 -2, 22 -2, 24 8 C 25 16, 14 16, 12 8 Z" fill="url(#${armGrad})" stroke="#151922" stroke-width="3"/>
  </g>

  <!-- Action Speed Lines -->
  <line x1="20" y1="95" x2="65" y2="90" stroke="#fef08a" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>
  <line x1="15" y1="120" x2="55" y2="116" stroke="#fef08a" stroke-width="2.5" stroke-linecap="round" opacity="0.85"/>
  <line x1="270" y1="65" x2="325" y2="55" stroke="#fef08a" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>
</svg>
`;
}

// ── Main Execution ───────────────────────────────────────────────────────────
function renderAll() {
    const monsters = [
        { name: 'burger', builder: buildBurgerSvg, baseB64: burgerBaseB64, armGrad: 'armYellow' },
        { name: 'pizza',  builder: buildPizzaSvg,  baseB64: pizzaBaseB64,  armGrad: 'armMuscular' },
        { name: 'fries',  builder: buildFriesSvg,  baseB64: friesBaseB64,  armGrad: 'armYellow' },
        { name: 'cola',   builder: buildColaSvg,   baseB64: colaBaseB64,   armGrad: 'armCola' }
    ];

    monsters.forEach(m => {
        // Render 4 Triumph Animation Frames
        for (let i = 0; i < 4; i++) {
            const svg = m.builder(i);
            const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
            const png = resvg.render().asPng();

            const fn = `l5_defeat_triumph_${m.name}_0${i + 1}.png`;
            fs.writeFileSync(path.join(OUT_DIR, fn), png);
            console.log(`[OK] Rendered ${fn}`);

            if (i === 0) {
                fs.writeFileSync(path.join(OUT_DIR, `l5_defeat_triumph_${m.name}.png`), png);
                console.log(`[OK] Updated static l5_defeat_triumph_${m.name}.png`);
            }
        }

        // Render Snatch Sprite (340 x 220)
        const snatchSvg = buildSnatchSvg(m.baseB64, m.armGrad);
        const snatchResvg = new Resvg(snatchSvg, { fitTo: { mode: 'original' } });
        const snatchPng = snatchResvg.render().asPng();
        const snatchFn = `l5_defeat_snatch_${m.name}.png`;
        fs.writeFileSync(path.join(OUT_DIR, snatchFn), snatchPng);
        console.log(`[OK] Rendered ${snatchFn}`);
    });

    console.log('All defeat triumph animations and snatch sprites rendered!');
}

renderAll();
