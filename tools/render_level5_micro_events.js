// tools/render_level5_micro_events.js
// Renders SVG sprites for Level 5 Micro-Encounters:
// 1. Trash Tornado (4-frame swirling vortex of cups, pizza slices, cans, napkins)
// 2. Gangster Skater (2 run frames + 1 die frame)
// 3. Firecracker bundle, hazard warning circle, and blast burst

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
    console.log(`Saved: ${name}.png (${width}x${height})`);
}

// ==========================================
// 1. TRASH TORNADO (4-FRAME CYCLONE, 160x160)
// ==========================================
function buildTrashTornadoSvg(frame) {
    const W = 160;
    const H = 160;
    const cx = 80;
    const cy = 80;
    const baseRot = frame * 90;

    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="vortexCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#94a3b8" stop-opacity="0.35"/>
          <stop offset="60%" stop-color="#64748b" stop-opacity="0.2"/>
          <stop offset="100%" stop-color="#334155" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="cupGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ef4444"/>
          <stop offset="100%" stop-color="#b91c1c"/>
        </linearGradient>
        <linearGradient id="canGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3b82f6"/>
          <stop offset="100%" stop-color="#1d4ed8"/>
        </linearGradient>
      </defs>

      <!-- Semi-translucent swirling core -->
      <circle cx="${cx}" cy="${cy}" r="68" fill="url(#vortexCore)"/>

      <!-- Rotating Wind Spirals & Trash Layer -->
      <g transform="rotate(${baseRot}, ${cx}, ${cy})">
        <!-- Wind vortex trails -->
        <path d="M 25 80 A 55 55 0 0 1 135 80 A 55 45 0 0 1 45 105" fill="none" stroke="#cbd5e1" stroke-width="4.5" stroke-linecap="round" opacity="0.75"/>
        <path d="M 80 25 A 55 55 0 0 1 80 135 A 45 55 0 0 1 55 45" fill="none" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round" opacity="0.6"/>
        <path d="M 38 42 A 60 60 0 0 1 125 118" fill="none" stroke="#f8fafc" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
        <path d="M 122 38 A 60 60 0 0 1 35 122" fill="none" stroke="#e2e8f0" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>

        <!-- Flying Fast-Food Trash Objects in the Vortex -->
        <!-- 1. Crushed Soda Can -->
        <g transform="translate(32, 50) rotate(-25)">
          <rect x="-8" y="-12" width="16" height="24" rx="4" fill="url(#canGrad)" stroke="#1e3a8a" stroke-width="1.5"/>
          <ellipse cx="0" cy="-12" rx="7" ry="2.5" fill="#93c5fd"/>
          <ellipse cx="0" cy="12" rx="7" ry="2.5" fill="#1e40af"/>
          <path d="M -8 -2 L 8 4" stroke="#ffffff" stroke-width="2" opacity="0.8"/>
        </g>

        <!-- 2. Paper Drink Cup with Straw -->
        <g transform="translate(118, 48) rotate(35)">
          <polygon points="-10,-14 10,-14 7,14 -7,14" fill="url(#cupGrad)" stroke="#7f1d1d" stroke-width="1.5"/>
          <rect x="-11" y="-16" width="22" height="3" rx="1.5" fill="#f8fafc"/>
          <line x1="0" y1="-16" x2="4" y2="-24" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
        </g>

        <!-- 3. Pizza Slice Flying -->
        <g transform="translate(115, 110) rotate(-65)">
          <polygon points="0,-16 -12,12 12,12" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
          <path d="M -12 12 Q 0 16 12 12" fill="#b45309" stroke="#78350f" stroke-width="1.5"/>
          <circle cx="-2" cy="0" r="3" fill="#dc2626"/>
          <circle cx="3" cy="6" r="2.5" fill="#dc2626"/>
          <circle cx="0" cy="-6" r="2" fill="#15803d"/>
        </g>

        <!-- 4. Burger Wrapper / Foil Napkin -->
        <g transform="translate(45, 115) rotate(50)">
          <rect x="-9" y="-9" width="18" height="18" rx="2" fill="#f8fafc" stroke="#64748b" stroke-width="1.5"/>
          <path d="M -9 0 L 9 0 M 0 -9 L 0 9" stroke="#cbd5e1" stroke-width="1.5"/>
          <path d="M -9 -9 L 9 9" stroke="#ef4444" stroke-width="1"/>
        </g>

        <!-- 5. Flying French Fries -->
        <g transform="translate(78, 28) rotate(-15)">
          <rect x="-2" y="-10" width="4" height="20" rx="1" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>
        </g>
        <g transform="translate(85, 132) rotate(40)">
          <rect x="-2" y="-9" width="4" height="18" rx="1" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>
        </g>

        <!-- 6. Crumpled paper puffs & dust particles -->
        <circle cx="62" cy="68" r="4.5" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/>
        <circle cx="98" cy="74" r="5" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/>
        <circle cx="75" cy="95" r="3.5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1"/>
        <circle cx="85" cy="55" r="3" fill="#ffffff" stroke="#94a3b8" stroke-width="1"/>
      </g>
    </svg>`;
}

// ==========================================
// 2. GANGSTER SKATER (120x130)
// ==========================================
function buildGangsterSkaterSvg(frame) {
    const W = 120;
    const H = 130;
    const legOffset = (frame === 1) ? 6 : 0;
    const bounceY = (frame === 1) ? -3 : 0;

    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="scooterBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#10b981"/>
          <stop offset="100%" stop-color="#047857"/>
        </linearGradient>
        <linearGradient id="pizzaSkin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#d97706"/>
        </linearGradient>
      </defs>

      <!-- Speed smoke / spark under wheels -->
      <ellipse cx="28" cy="118" rx="14" ry="4" fill="#64748b" opacity="0.35"/>
      <ellipse cx="94" cy="118" rx="14" ry="4" fill="#64748b" opacity="0.35"/>
      <circle cx="18" cy="115" r="2.5" fill="#fbbf24"/>
      <circle cx="12" cy="112" r="1.5" fill="#f97316"/>

      <!-- KICK SCOOTER -->
      <!-- Wheels -->
      <circle cx="32" cy="116" r="9" fill="#18181b" stroke="#3f3f46" stroke-width="2.5"/>
      <circle cx="32" cy="116" r="3" fill="#a1a1aa"/>
      <circle cx="92" cy="116" r="9" fill="#18181b" stroke="#3f3f46" stroke-width="2.5"/>
      <circle cx="92" cy="116" r="3" fill="#a1a1aa"/>

      <!-- Scooter Deck -->
      <rect x="28" y="110" width="66" height="6" rx="3" fill="url(#scooterBody)" stroke="#064e3b" stroke-width="1.5"/>

      <!-- Steering Column & Handlebars -->
      <line x1="86" y1="110" x2="74" y2="60" stroke="#475569" stroke-width="4.5" stroke-linecap="round"/>
      <rect x="66" y="56" width="18" height="5" rx="2" fill="#0f172a"/>
      <circle cx="65" cy="58.5" r="3" fill="#ef4444"/>
      <circle cx="85" cy="58.5" r="3" fill="#ef4444"/>

      <!-- GANGSTER THUG (Aggressive Pizza Slice with shades & bandana) -->
      <g transform="translate(0, ${bounceY})">
        <!-- Back leg (pushing off or resting on deck) -->
        <path d="M 52 88 L ${38 - legOffset} ${106 + legOffset} L ${32 - legOffset} 112" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="${26 - legOffset}" y="108" width="12" height="5" rx="2" fill="#ef4444"/>

        <!-- Front leg on deck -->
        <path d="M 62 88 L 68 106 L 76 109" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="72" y="106" width="12" height="5" rx="2" fill="#ef4444"/>

        <!-- Torso: Black leather vest / hoodie -->
        <path d="M 44 68 Q 62 62 74 68 L 70 90 L 46 90 Z" fill="#1e1e24" stroke="#09090b" stroke-width="2"/>
        <line x1="58" y1="64" x2="58" y2="90" stroke="#ffffff" stroke-width="1.5" opacity="0.6"/>

        <!-- Arms holding handlebars -->
        <path d="M 54 70 L 68 62 L 74 60" fill="none" stroke="#d97706" stroke-width="5" stroke-linecap="round"/>

        <!-- Pizza Head -->
        <polygon points="56,22 36,64 78,64" fill="url(#pizzaSkin)" stroke="#78350f" stroke-width="2.5"/>
        <!-- Crust -->
        <path d="M 34 64 Q 57 70 80 64" fill="#b45309" stroke="#78350f" stroke-width="2.5"/>
        <!-- Pepperoni spots -->
        <circle cx="58" cy="54" r="5" fill="#dc2626"/>
        <circle cx="48" cy="42" r="3.5" fill="#dc2626"/>

        <!-- Red Gangster Bandana -->
        <path d="M 46 36 Q 57 32 68 36 L 69 42 Q 57 38 45 42 Z" fill="#dc2626" stroke="#991b1b" stroke-width="1.5"/>
        <!-- Bandana tails flutter behind -->
        <path d="M 45 38 Q 30 35 22 44 Q 30 46 44 42 Z" fill="#dc2626" stroke="#991b1b" stroke-width="1"/>

        <!-- Cool Black Sunglasses / Shades -->
        <polygon points="48,40 56,40 55,48 49,48" fill="#09090b" stroke="#38bdf8" stroke-width="1"/>
        <polygon points="58,40 66,40 65,48 59,48" fill="#09090b" stroke="#38bdf8" stroke-width="1"/>
        <line x1="55" y1="42" x2="58" y2="42" stroke="#09090b" stroke-width="2"/>
        <line x1="49" y1="42" x2="54" y2="46" stroke="#ffffff" stroke-width="1"/>
        <line x1="59" y1="42" x2="64" y2="46" stroke="#ffffff" stroke-width="1"/>

        <!-- Wicked smirk / cigar -->
        <path d="M 54 52 Q 58 56 63 53" fill="none" stroke="#451a03" stroke-width="2" stroke-linecap="round"/>
      </g>
    </svg>`;
}

function buildGangsterSkaterDieSvg() {
    const W = 120;
    const H = 130;
    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <!-- Broken Scooter spinning away -->
      <g transform="translate(85, 95) rotate(45)">
        <line x1="-20" y1="0" x2="20" y2="0" stroke="#047857" stroke-width="4"/>
        <circle cx="-18" cy="0" r="7" fill="#18181b"/>
        <circle cx="18" cy="0" r="7" fill="#18181b"/>
      </g>

      <!-- Broken Handlebar -->
      <line x1="20" y1="30" x2="35" y2="15" stroke="#475569" stroke-width="3.5" stroke-linecap="round"/>

      <!-- Tumbled Pizza Thug flying backward -->
      <g transform="translate(48, 62) rotate(-35)">
        <polygon points="0,-24 -18,18 18,18" fill="#f59e0b" stroke="#78350f" stroke-width="2.5"/>
        <circle cx="-4" cy="2" r="4.5" fill="#dc2626"/>
        <circle cx="6" cy="8" r="3.5" fill="#dc2626"/>

        <!-- Dizzy X Eyes -->
        <g stroke="#000000" stroke-width="2" stroke-linecap="round">
          <line x1="-9" y1="-8" x2="-3" y2="-2"/>
          <line x1="-3" y1="-8" x2="-9" y2="-2"/>
          <line x1="3" y1="-8" x2="9" y2="-2"/>
          <line x1="9" y1="-8" x2="3" y2="-2"/>
        </g>
        <!-- Shocked open mouth -->
        <ellipse cx="0" cy="8" rx="4" ry="6" fill="#7f1d1d" stroke="#451a03" stroke-width="1.5"/>
      </g>

      <!-- Flying Sunglasses -->
      <g transform="translate(88, 38) rotate(30)">
        <rect x="-8" y="-4" width="16" height="8" rx="2" fill="#09090b" stroke="#38bdf8" stroke-width="1"/>
      </g>

      <!-- Comic hit stars / sparks -->
      <polygon points="25,50 28,42 36,44 30,52 35,58 27,56 22,62 23,54 15,50 23,46" fill="#fbbf24"/>
      <polygon points="95,70 98,64 104,66 100,72 103,78 97,76 93,81 94,74 88,71 94,68" fill="#f97316"/>
    </svg>`;
}

// ==========================================
// 3. FIRECRACKER BUNDLE (64x64)
// ==========================================
function buildFirecrackerSvg() {
    const W = 64;
    const H = 64;
    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="dynamiteRed" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ef4444"/>
          <stop offset="40%" stop-color="#dc2626"/>
          <stop offset="80%" stop-color="#b91c1c"/>
          <stop offset="100%" stop-color="#991b1b"/>
        </linearGradient>
      </defs>

      <!-- Drop Shadow -->
      <ellipse cx="32" cy="56" rx="20" ry="5" fill="#09090b" opacity="0.4"/>

      <!-- Tied Bundle of Red Firecrackers / TNT -->
      <!-- Stick 1 (Left) -->
      <rect x="14" y="22" width="10" height="30" rx="3" fill="url(#dynamiteRed)" stroke="#7f1d1d" stroke-width="1.5"/>
      <ellipse cx="19" cy="22" rx="5" ry="2" fill="#f87171"/>

      <!-- Stick 2 (Right) -->
      <rect x="40" y="22" width="10" height="30" rx="3" fill="url(#dynamiteRed)" stroke="#7f1d1d" stroke-width="1.5"/>
      <ellipse cx="45" cy="22" rx="5" ry="2" fill="#f87171"/>

      <!-- Stick 3 (Center) -->
      <rect x="26" y="19" width="12" height="33" rx="3.5" fill="url(#dynamiteRed)" stroke="#7f1d1d" stroke-width="1.5"/>
      <ellipse cx="32" cy="19" rx="6" ry="2.5" fill="#fca5a5"/>

      <!-- Golden Tie Ribbon / Tape -->
      <rect x="13" y="32" width="38" height="5" fill="#fbbf24" stroke="#b45309" stroke-width="1"/>
      <rect x="13" y="43" width="38" height="4" fill="#fbbf24" stroke="#b45309" stroke-width="1"/>

      <!-- Sparkling Fuse -->
      <path d="M 32 19 Q 34 11 42 8" fill="none" stroke="#78350f" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Fuse Sparks -->
      <circle cx="43" cy="7" r="3.5" fill="#fbbf24"/>
      <polygon points="43,2 45,6 49,7 45,8 43,12 41,8 37,7 41,6" fill="#f97316"/>
    </svg>`;
}

// ==========================================
// 4. HAZARD WARNING CIRCLE (180x180, R=90)
// ==========================================
function buildHazardWarningCircleSvg() {
    const W = 180;
    const H = 180;
    const cx = 90;
    const cy = 90;
    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="dangerFill" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ef4444" stop-opacity="0.45"/>
          <stop offset="70%" stop-color="#dc2626" stop-opacity="0.25"/>
          <stop offset="95%" stop-color="#b91c1c" stop-opacity="0.6"/>
          <stop offset="100%" stop-color="#7f1d1d" stop-opacity="0.9"/>
        </radialGradient>
      </defs>

      <!-- Danger Radius Disc (R=85, fits inside 180x180) -->
      <circle cx="${cx}" cy="${cy}" r="82" fill="url(#dangerFill)"/>

      <!-- Pulsating Dashed Danger Ring -->
      <circle cx="${cx}" cy="${cy}" r="82" fill="none" stroke="#f87171" stroke-width="4" stroke-dasharray="8 6"/>
      <circle cx="${cx}" cy="${cy}" r="74" fill="none" stroke="#ef4444" stroke-width="1.5" opacity="0.6"/>

      <!-- Inner Danger Stripes -->
      <path d="M 35 90 L 145 90 M 90 35 L 90 145" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="4 6" opacity="0.4"/>

      <!-- Center Warning Exclamation Sign -->
      <circle cx="${cx}" cy="${cy}" r="20" fill="#7f1d1d" stroke="#fca5a5" stroke-width="2"/>
      <rect x="88" y="78" width="4" height="15" rx="2" fill="#ffffff"/>
      <circle cx="90" cy="99" r="2.5" fill="#ffffff"/>
    </svg>`;
}

// ==========================================
// 5. FIRECRACKER BLAST BURST (180x180)
// ==========================================
function buildFirecrackerBlastSvg() {
    const W = 180;
    const H = 180;
    const cx = 90;
    const cy = 90;
    return `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="blastCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="30%" stop-color="#fef08a"/>
          <stop offset="60%" stop-color="#f97316"/>
          <stop offset="85%" stop-color="#dc2626"/>
          <stop offset="100%" stop-color="#7f1d1d" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <!-- Fiery Blast Fireball -->
      <circle cx="${cx}" cy="${cy}" r="75" fill="url(#blastCore)"/>

      <!-- Jagged Comic Flash Starburst -->
      <polygon points="90,12 108,60 162,42 128,84 175,108 122,120 135,170 94,136 60,172 70,122 15,114 58,86 24,45 74,58" fill="#fef08a" stroke="#f59e0b" stroke-width="2.5" opacity="0.95"/>
      <polygon points="90,28 102,66 142,54 116,84 150,104 112,112 122,150 92,126 66,152 74,114 32,108 65,86 40,56 78,66" fill="#ffffff" opacity="0.9"/>

      <!-- Exploding Flying Spark Embers -->
      <circle cx="28" cy="32" r="3" fill="#facc15"/>
      <circle cx="155" cy="35" r="3.5" fill="#facc15"/>
      <circle cx="160" cy="148" r="4" fill="#f97316"/>
      <circle cx="25" cy="150" r="3.5" fill="#f97316"/>
      <circle cx="90" cy="172" r="3" fill="#ef4444"/>
      <circle cx="90" cy="8" r="3" fill="#ef4444"/>

      <!-- Red Dynamite Paper Shrapnel bits -->
      <rect x="52" y="38" width="6" height="4" rx="1" fill="#dc2626" transform="rotate(25 52 38)"/>
      <rect x="132" y="68" width="7" height="4" rx="1" fill="#dc2626" transform="rotate(-35 132 68)"/>
      <rect x="44" y="128" width="6" height="4" rx="1" fill="#dc2626" transform="rotate(45 44 128)"/>
      <rect x="124" y="132" width="7" height="4" rx="1" fill="#dc2626" transform="rotate(-15 124 132)"/>
    </svg>`;
}

// ==========================================
// RENDER ALL ASSETS
// ==========================================
console.log('Rendering Level 5 Micro-Encounters Assets...');

// 1. Trash Tornado Frames (0..3)
for (let i = 0; i < 4; i++) {
    renderPng(`trash_tornado_${i}`, buildTrashTornadoSvg(i), 160, 160);
}

// 2. Gangster Skater Frames
renderPng('gangster_skater_0', buildGangsterSkaterSvg(0), 120, 130);
renderPng('gangster_skater_1', buildGangsterSkaterSvg(1), 120, 130);
renderPng('gangster_skater_die', buildGangsterSkaterDieSvg(), 120, 130);

// 3. Firecracker Hazards
renderPng('firecracker', buildFirecrackerSvg(), 64, 64);
renderPng('hazard_warning_circle', buildHazardWarningCircleSvg(), 180, 180);
renderPng('firecracker_blast', buildFirecrackerBlastSvg(), 180, 180);

console.log('All Micro-Encounters sprites rendered successfully!');

