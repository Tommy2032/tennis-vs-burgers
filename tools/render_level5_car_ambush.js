// tools/render_level5_car_ambush.js
// Renders SVG sprites for Level 5 Car Ambush Event:
// - Mafia Car (Top-down oncoming black gangster sedan)
// - Pizza Gunner Enemies (Mafia Pizza with shades and pistol: aim & fire frames)
// - Pizza Molten Pepperoni Bullet
// - Laser Aim Warning Line

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const OUT = path.join(__dirname, '..', 'assets', 'level5');
fs.mkdirSync(OUT, { recursive: true });

function renderPng(name, svgStr, width, height) {
    const resvg = new Resvg(svgStr, {
        fitTo: { mode: 'width', value: width }
    });
    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();
    const filePath = path.join(OUT, `${name}.png`);
    fs.writeFileSync(filePath, pngBuffer);
    console.log(`Rendered: ${name}.png (${width}x${height})`);
}

// 1. MAFIA CAR (140 x 250 px, Facing DOWN towards Bob)
function buildMafiaCarSvg() {
    const W = 140;
    const H = 250;
    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="carBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#18181b"/>
          <stop offset="18%" stop-color="#27272a"/>
          <stop offset="50%" stop-color="#3f3f46"/>
          <stop offset="82%" stop-color="#27272a"/>
          <stop offset="100%" stop-color="#18181b"/>
        </linearGradient>
        <linearGradient id="roofGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#09090b"/>
          <stop offset="30%" stop-color="#18181b"/>
          <stop offset="70%" stop-color="#18181b"/>
          <stop offset="100%" stop-color="#09090b"/>
        </linearGradient>
        <linearGradient id="glassGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <filter id="shadowBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5"/>
        </filter>
        <filter id="lightGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Drop Shadow -->
      <rect x="14" y="16" width="112" height="224" rx="24" fill="#000000" opacity="0.6" filter="url(#shadowBlur)"/>

      <!-- Wheels (4 tires peeking out) -->
      <rect x="6" y="44" width="14" height="34" rx="4" fill="#09090b" stroke="#000" stroke-width="1.5"/>
      <rect x="120" y="44" width="14" height="34" rx="4" fill="#09090b" stroke="#000" stroke-width="1.5"/>
      <rect x="6" y="166" width="14" height="34" rx="4" fill="#09090b" stroke="#000" stroke-width="1.5"/>
      <rect x="120" y="166" width="14" height="34" rx="4" fill="#09090b" stroke="#000" stroke-width="1.5"/>

      <!-- Main Car Chassis / Outer Body -->
      <rect x="16" y="14" width="108" height="222" rx="22" fill="url(#carBody)" stroke="#09090b" stroke-width="2.8"/>

      <!-- Rear Bumper & Trunk (Top side since car is driving DOWN) -->
      <path d="M 24 16 Q 70 12 116 16 L 114 36 Q 70 32 26 36 Z" fill="#18181b" stroke="#000" stroke-width="1.5"/>
      <!-- Red Taillights -->
      <rect x="22" y="16" width="22" height="7" rx="3" fill="#dc2626" stroke="#991b1b" stroke-width="1"/>
      <rect x="96" y="16" width="22" height="7" rx="3" fill="#dc2626" stroke="#991b1b" stroke-width="1"/>

      <!-- Rear Window (Slanted dark glass) -->
      <path d="M 32 50 L 108 50 L 100 82 L 40 82 Z" fill="url(#glassGrad)" stroke="#09090b" stroke-width="1.8"/>
      <!-- Rear window white reflection streak -->
      <line x1="48" y1="54" x2="42" y2="78" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.35"/>

      <!-- Cabin Roof -->
      <rect x="36" y="82" width="68" height="72" rx="10" fill="url(#roofGrad)" stroke="#09090b" stroke-width="2"/>
      <!-- Sunroof / Vinyl detail -->
      <rect x="44" y="94" width="52" height="48" rx="6" fill="#09090b" stroke="#27272a" stroke-width="1.5"/>

      <!-- Front Windshield (Facing downwards) -->
      <path d="M 40 154 L 100 154 L 110 188 L 30 188 Z" fill="url(#glassGrad)" stroke="#09090b" stroke-width="1.8"/>
      <!-- Front windshield reflection streak -->
      <line x1="50" y1="160" x2="38" y2="182" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.45"/>
      <line x1="86" y1="160" x2="78" y2="182" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.25"/>

      <!-- Hood (Front Bonnet) -->
      <path d="M 28 190 Q 70 192 112 190 L 114 228 Q 70 234 26 228 Z" fill="#27272a" stroke="#09090b" stroke-width="1.8"/>
      <!-- Hood dual power bulges / intake vents -->
      <rect x="48" y="202" width="8" height="20" rx="3" fill="#18181b"/>
      <rect x="84" y="202" width="8" height="20" rx="3" fill="#18181b"/>

      <!-- Front Bumper & Chrome Grille (Bottom edge) -->
      <path d="M 20 228 Q 70 238 120 228 L 118 235 Q 70 242 22 235 Z" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
      <!-- Grille vents -->
      <line x1="45" y1="233" x2="95" y2="233" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>

      <!-- Blazing Headlights (Bright halogen glow pointing DOWN) -->
      <g filter="url(#lightGlow)">
        <ellipse cx="28" cy="231" rx="8" ry="4.5" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
        <ellipse cx="28" cy="231" rx="4" ry="2" fill="#ffffff"/>
        
        <ellipse cx="112" cy="231" rx="8" ry="4.5" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
        <ellipse cx="112" cy="231" rx="4" ry="2" fill="#ffffff"/>
      </g>

      <!-- Side Mirrors -->
      <ellipse cx="14" cy="154" rx="4.5" ry="7" fill="#18181b" stroke="#000" stroke-width="1.2"/>
      <ellipse cx="126" cy="154" rx="4.5" ry="7" fill="#18181b" stroke="#000" stroke-width="1.2"/>
    </svg>
    `;
}

// 2. PIZZA GUNNER (140 x 140 px, Mafia hitman with shades & pistol)
function buildPizzaGunnerSvg(isFiring = false) {
    const W = 140;
    const H = 140;
    const cx = W / 2; // 70
    const cy = 64;

    const muzzleFlash = isFiring ? `
      <!-- Muzzle Flash Starburst & Smoke -->
      <g filter="url(#flashGlow)">
        <polygon points="122,88 134,84 126,92 138,94 126,98 132,106 122,100 118,110 116,98 106,100 114,93 104,87 116,88 116,76"
                 fill="#fef08a" stroke="#f59e0b" stroke-width="1.5"/>
        <circle cx="122" cy="93" r="5" fill="#ffffff"/>
      </g>
    ` : '';

    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="crustGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#eab308"/>
          <stop offset="35%" stop-color="#ca8a04"/>
          <stop offset="75%" stop-color="#a16207"/>
          <stop offset="100%" stop-color="#713f12"/>
        </linearGradient>
        <linearGradient id="cheeseGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="35%" stop-color="#facc15"/>
          <stop offset="80%" stop-color="#eab308"/>
          <stop offset="100%" stop-color="#ca8a04"/>
        </linearGradient>
        <linearGradient id="pepGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f87171"/>
          <stop offset="40%" stop-color="#dc2626"/>
          <stop offset="85%" stop-color="#991b1b"/>
          <stop offset="100%" stop-color="#450a0a"/>
        </linearGradient>
        <filter id="flashGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <radialGradient id="shadowG" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#000000" stop-opacity="0.5"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <!-- Drop Shadow -->
      <ellipse cx="${cx}" cy="116" rx="46" ry="13" fill="url(#shadowG)"/>

      <!-- Braced Combat Feet (Black Mafia Dress Shoes) -->
      <g stroke="#111" stroke-width="2.2">
        <ellipse cx="52" cy="112" rx="9" ry="6" fill="#18181b"/>
        <ellipse cx="52" cy="114" rx="8" ry="2" fill="#52525b"/>

        <ellipse cx="88" cy="112" rx="9" ry="6" fill="#18181b"/>
        <ellipse cx="88" cy="114" rx="8" ry="2" fill="#52525b"/>
      </g>

      <!-- Baked Golden Outer Crust -->
      <ellipse cx="${cx}" cy="${cy}" rx="48" ry="43" fill="url(#crustGrad)" stroke="#111" stroke-width="2.8"/>
      <!-- Crust blister spots -->
      <circle cx="34" cy="50" r="2.2" fill="#713f12" opacity="0.6"/>
      <circle cx="106" cy="52" r="2.5" fill="#713f12" opacity="0.6"/>
      <circle cx="70" cy="27" r="2.8" fill="#713f12" opacity="0.6"/>

      <!-- Marinara Sauce Rim -->
      <ellipse cx="${cx}" cy="${cy + 1}" rx="43" ry="38" fill="#b91c1c" stroke="#111" stroke-width="1.8"/>

      <!-- Melted Cheesy Core -->
      <ellipse cx="${cx}" cy="${cy + 2}" rx="39" ry="34" fill="url(#cheeseGrad)"/>
      <path d="M 38 86 Q 36 96 40 100 Q 43 96 42 87" fill="#facc15" stroke="#111" stroke-width="1.6"/>
      <path d="M 98 84 Q 102 94 99 98 Q 96 94 96 85" fill="#facc15" stroke="#111" stroke-width="1.6"/>

      <!-- Pepperoni Slices -->
      <ellipse cx="70" cy="38" rx="8" ry="6.5" fill="url(#pepGrad)" stroke="#111" stroke-width="1.8"/>
      <ellipse cx="44" cy="54" rx="8" ry="6.5" fill="url(#pepGrad)" stroke="#111" stroke-width="1.8"/>
      <ellipse cx="50" cy="86" rx="8" ry="6.5" fill="url(#pepGrad)" stroke="#111" stroke-width="1.8"/>
      <ellipse cx="90" cy="85" rx="8" ry="6.5" fill="url(#pepGrad)" stroke="#111" stroke-width="1.8"/>

      <!-- Cool Mafia Sunglasses (Pitch Black with White Razor Reflection) -->
      <g stroke="#09090b" stroke-width="2.5">
        <!-- Frame Bridge -->
        <path d="M 64 56 Q 70 54 76 56" fill="none" stroke="#09090b" stroke-width="3"/>
        <!-- Left Lens (Curved Wayfarer/Aviator) -->
        <path d="M 46 54 L 66 54 L 64 68 Q 55 72 48 68 Z" fill="#09090b"/>
        <!-- Right Lens -->
        <path d="M 74 54 L 94 54 L 92 68 Q 85 72 76 68 Z" fill="#09090b"/>
        <!-- Lens Crisp Highlights -->
        <line x1="50" y1="56" x2="48" y2="66" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
        <line x1="78" y1="56" x2="76" y2="66" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
      </g>

      <!-- Determined Angry Mouth with Cigar or Cigarette -->
      <path d="M 58 84 Q 70 90 82 84" fill="none" stroke="#111" stroke-width="2.4" stroke-linecap="round"/>

      <!-- Left Hand (Support hand) -->
      <circle cx="34" cy="74" r="7" fill="#ebb860" stroke="#111" stroke-width="2"/>

      <!-- Right Hand Extended Holding Pistol -->
      <!-- Arm reaching out -->
      <path d="M 94 72 L 108 82" stroke="#ebb860" stroke-width="8" stroke-linecap="round"/>
      <circle cx="106" cy="83" r="6.5" fill="#ebb860" stroke="#111" stroke-width="1.8"/>

      <!-- Black Mafia Pistol / Revolver -->
      <g stroke="#09090b" stroke-width="1.6" stroke-linejoin="round">
        <!-- Grip -->
        <rect x="102" y="82" width="7" height="15" rx="2" fill="#78350f" transform="rotate(-15 105 89)"/>
        <!-- Gun Body / Receiver -->
        <rect x="100" y="78" width="22" height="9" rx="2" fill="#3f3f46"/>
        <!-- Gun Barrel -->
        <rect x="114" y="80" width="12" height="5" rx="1" fill="#27272a"/>
        <!-- Trigger Guard -->
        <path d="M 106 87 Q 109 91 112 87" fill="none" stroke="#27272a" stroke-width="1.5"/>
      </g>

      <!-- Firing Muzzle Flash if shooting -->
      ${muzzleFlash}
    </svg>
    `;
}

// 3. PIZZA BULLET (28 x 36 px, Molten Pepperoni / Fiery Plasma bolt)
function buildPizzaBulletSvg() {
    const W = 28;
    const H = 36;
    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="plasmaGrad" cx="50%" cy="60%" r="50%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="25%" stop-color="#fef08a"/>
          <stop offset="55%" stop-color="#f97316"/>
          <stop offset="85%" stop-color="#dc2626"/>
          <stop offset="100%" stop-color="#7f1d1d" stop-opacity="0"/>
        </radialGradient>
        <filter id="bulletGlow">
          <feGaussianBlur stdDeviation="2.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Trailing Fiery Tail (pointing UP since bullet flies DOWN) -->
      <path d="M 7 14 Q 14 0 21 14 L 20 24 Q 14 34 8 24 Z" fill="#ea580c" opacity="0.65" filter="url(#bulletGlow)"/>

      <!-- Molten Pepperoni Core -->
      <ellipse cx="14" cy="22" rx="10" ry="11" fill="url(#plasmaGrad)" filter="url(#bulletGlow)"/>

      <!-- Pepperoni Char specks -->
      <circle cx="11" cy="19" r="1.5" fill="#7f1d1d"/>
      <circle cx="17" cy="21" r="1.3" fill="#7f1d1d"/>

      <!-- Blazing Core -->
      <circle cx="14" cy="23" r="4.5" fill="#ffffff"/>
    </svg>
    `;
}

// 4. LASER AIM TELEGRAPH (12 x 120 px, Red aiming beam warning)
function buildLaserAimSvg() {
    const W = 12;
    const H = 160;
    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="laserGlow">
          <feGaussianBlur stdDeviation="2"/>
        </filter>
      </defs>
      <!-- Outer Red Glow -->
      <line x1="6" y1="0" x2="6" y2="${H}" stroke="#ef4444" stroke-width="4.5" stroke-dasharray="8 6" opacity="0.7" filter="url(#laserGlow)"/>
      <!-- Inner Sharp Line -->
      <line x1="6" y1="0" x2="6" y2="${H}" stroke="#ffffff" stroke-width="1.8" stroke-dasharray="8 6" opacity="0.95"/>
    </svg>
    `;
}

// RENDER ALL ASSETS
renderPng('mafia_car', buildMafiaCarSvg(), 140, 250);
renderPng('pizza_gunner_0', buildPizzaGunnerSvg(false), 140, 140);
renderPng('pizza_gunner_1', buildPizzaGunnerSvg(true), 140, 140);
renderPng('pizza_bullet', buildPizzaBulletSvg(), 28, 36);
renderPng('laser_aim', buildLaserAimSvg(), 12, 160);

console.log('Level 5 Car Ambush assets rendered successfully!');
