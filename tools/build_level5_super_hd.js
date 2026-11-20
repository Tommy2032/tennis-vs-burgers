// tools/build_level5_super_hd.js
// Master Ultra-HD Asset Renderer for Level 5: Bakery Defense
// Renders all game sprites in canonical comic-noir art style (@resvg/resvg-js):
// - Bob OTS: 23 frames (aim, left, right, shoot, smoke, disarmed, 16 reload scrub frames, reload snap)
// - Fast Food Monsters: Burger, Fries, Pizza Tank, Cola Rocket (run cycles, slowed, splats, burst)
// - HUD & FX: 12-gauge shells, reload track/slider, muzzle flash, defeat claws & triumph, broken windowsill

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const OUT_DIR = path.resolve(__dirname, '../assets/level_bakery');
if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
}

function saveSvg(svg, filename) {
    try {
        const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
        const pngData = resvg.render().asPng();
        const dest = path.join(OUT_DIR, filename);
        fs.writeFileSync(dest, pngData);
        console.log(`[HD OK] ${filename} (${pngData.length} bytes)`);
    } catch (e) {
        console.error(`ERROR rendering ${filename}:`, e);
        process.exit(1);
    }
}

// ── Canonical Art Style Constants (docs/art_style.md) ─────────────────────────
const INK = '#1c1f2e';       // Navy ink outline (never pure black)
const INK_SW = '3.5';        // Silhouette stroke width
const INK_MID = '2.4';       // Part boundary stroke width
const INK_THIN = '1.6';      // Inner fold/detail stroke width

// Shared Gradients & Filters
function getCommonDefs() {
    return `<defs>
        <!-- Shading: Light from Upper-Left ([-0.55, 0.25, 0.8]) -->
        <linearGradient id="poloGrad" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="50%" stop-color="#f3f1ec"/>
            <stop offset="85%" stop-color="#cbd5e1"/>
            <stop offset="100%" stop-color="#94a3b8"/>
        </linearGradient>
        <linearGradient id="poloShadow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#94a3b8"/>
            <stop offset="50%" stop-color="#cbd5e1" stop-opacity="0"/>
            <stop offset="100%" stop-color="#94a3b8"/>
        </linearGradient>
        <linearGradient id="collarGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#2563eb"/>
            <stop offset="50%" stop-color="#1d4ed8"/>
            <stop offset="100%" stop-color="#1e3a8a"/>
        </linearGradient>
        <linearGradient id="skinGrad" x1="10%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stop-color="#fed7aa"/>
            <stop offset="35%" stop-color="#f6ad55"/>
            <stop offset="75%" stop-color="#ea580c"/>
            <stop offset="100%" stop-color="#9a3412"/>
        </linearGradient>
        <linearGradient id="hairGrad" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stop-color="#92400e"/>
            <stop offset="30%" stop-color="#78350f"/>
            <stop offset="75%" stop-color="#451a03"/>
            <stop offset="100%" stop-color="#270e02"/>
        </linearGradient>
        <!-- Steel Gun Barrels -->
        <linearGradient id="steelBarrelL" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="22%" stop-color="#475569"/>
            <stop offset="50%" stop-color="#cbd5e1"/>
            <stop offset="78%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <linearGradient id="steelBarrelR" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="22%" stop-color="#475569"/>
            <stop offset="50%" stop-color="#cbd5e1"/>
            <stop offset="78%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <!-- Walnut Wood -->
        <linearGradient id="walnutGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#271004"/>
            <stop offset="30%" stop-color="#5a270f"/>
            <stop offset="65%" stop-color="#7c3716"/>
            <stop offset="100%" stop-color="#240f05"/>
        </linearGradient>
        <!-- Brass Caps -->
        <linearGradient id="brassHead" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#b45309"/>
            <stop offset="35%" stop-color="#fef08a"/>
            <stop offset="70%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#92400e"/>
        </linearGradient>
        <!-- 12-Gauge Crimson Hull -->
        <linearGradient id="redShellHull" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#7f1d1d"/>
            <stop offset="35%" stop-color="#ef4444"/>
            <stop offset="70%" stop-color="#dc2626"/>
            <stop offset="100%" stop-color="#991b1b"/>
        </linearGradient>
        <!-- Monster Bun -->
        <linearGradient id="bunGrad" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stop-color="#fbbf24"/>
            <stop offset="40%" stop-color="#e8952e"/>
            <stop offset="80%" stop-color="#c26e15"/>
            <stop offset="100%" stop-color="#8c4708"/>
        </linearGradient>
        <linearGradient id="pattyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#6e3b1f"/>
            <stop offset="50%" stop-color="#4e2711"/>
            <stop offset="100%" stop-color="#2e1509"/>
        </linearGradient>
        <linearGradient id="cheeseGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fff066"/>
            <stop offset="40%" stop-color="#ffc632"/>
            <stop offset="100%" stop-color="#d99b00"/>
        </linearGradient>
        <!-- Pizza Crust -->
        <linearGradient id="crustGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fcd34d"/>
            <stop offset="40%" stop-color="#d97706"/>
            <stop offset="100%" stop-color="#78350f"/>
        </linearGradient>
        <!-- French Fries Carton -->
        <linearGradient id="cartonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#991b1b"/>
            <stop offset="30%" stop-color="#dc2626"/>
            <stop offset="60%" stop-color="#ef4444"/>
            <stop offset="100%" stop-color="#7f1d1d"/>
        </linearGradient>
        <!-- Soda Can Red -->
        <linearGradient id="colaCanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#7f1d1d"/>
            <stop offset="25%" stop-color="#b91c1c"/>
            <stop offset="50%" stop-color="#ef4444"/>
            <stop offset="75%" stop-color="#b91c1c"/>
            <stop offset="100%" stop-color="#450a0a"/>
        </linearGradient>
    </defs>`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 1. BOB THE HERO - OVER-THE-SHOULDER MASTER BODY
// ═══════════════════════════════════════════════════════════════════════════════
function renderBobBody(opts = {}) {
    const angle = opts.angle || 0;
    const recoilY = opts.recoilY || 0;
    const isDisarmed = opts.isDisarmed || false;

    return `<g transform="translate(240, ${340 + recoilY}) rotate(${angle})">
        <!-- 0. Athletic Blue Shorts extending solidly beyond bottom edge (240px depth) -->
        <path d="M -150,115 L -165,240 L 165,240 L 150,115 Z" fill="#1e3a8a" stroke="${INK}" stroke-width="${INK_SW}"/>
        <line x1="0" y1="130" x2="0" y2="240" stroke="${INK}" stroke-width="${INK_MID}"/>
        <path d="M -155,200 L -165,240 L -90,240" fill="none" stroke="#0f172a" stroke-width="2"/>
        <path d="M 155,200 L 165,240 L 90,240" fill="none" stroke="#0f172a" stroke-width="2"/>

        <!-- 1. Broad Athletic Torso (Viewed from Behind) -->
        <path d="M -155,145 Q -175,50 -125,-40 C -100,-75 -50,-90 0,-90 C 50,-90 100,-75 125,-40 Q 175,50 155,145 Z" fill="url(#poloGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
        
        <!-- Muscular Fabric Contours & Scapula Folds -->
        <path d="M -90,-20 Q -40,10 -20,60" fill="none" stroke="#cbd5e1" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M 90,-20 Q 40,10 20,60" fill="none" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M -40,10 Q 0,25 40,10" fill="none" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>

        <!-- Athletic Royal Blue Side Stripes -->
        <path d="M -152,145 Q -170,50 -120,-35" fill="none" stroke="#1d4ed8" stroke-width="9"/>
        <path d="M 152,145 Q 170,50 120,-35" fill="none" stroke="#1d4ed8" stroke-width="9"/>

        <!-- Iconic Dark Blue Number "7" on Bob's Back -->
        <g transform="translate(0, 35) scale(1.15)">
            <path d="M -32,-45 L 32,-45 L 8,38 L -14,38 L 10,-27 L -32,-27 Z" fill="#1e3a8a" stroke="${INK}" stroke-width="3"/>
            <path d="M -26,-40 L 26,-40 L 6,34 L -8,34 L 14,-22 L -26,-22 Z" fill="#2563eb" opacity="0.6"/>
        </g>

        <!-- Polo Ribbed Collar (V-Trim) -->
        <polygon points="-75,-78 75,-78 50,-55 -50,-55" fill="url(#collarGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>

        <!-- 2. Muscular Neck -->
        <rect x="-35" y="-120" width="70" height="50" rx="6" fill="url(#skinGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>

        <!-- 3. Head with Curly Hair & Athletic Headband -->
        <ellipse cx="0" cy="-145" rx="62" ry="54" fill="url(#hairGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
        <!-- Curly hair clumps for 3D depth -->
        <circle cx="-42" cy="-155" r="22" fill="url(#hairGrad)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <circle cx="0" cy="-175" r="25" fill="url(#hairGrad)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <circle cx="42" cy="-155" r="22" fill="url(#hairGrad)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <circle cx="-20" cy="-180" r="18" fill="#92400e" opacity="0.4"/>
        <circle cx="20" cy="-180" r="18" fill="#92400e" opacity="0.4"/>
        
        <!-- Bright Athletic Cyan/Blue Headband -->
        <rect x="-60" y="-148" width="120" height="24" rx="6" fill="#0284c7" stroke="${INK}" stroke-width="${INK_SW}"/>
        <!-- Tied Ribbon Knot on Back of Head with Fluttering Tails -->
        <circle cx="0" cy="-136" r="10" fill="#0369a1" stroke="${INK}" stroke-width="2.5"/>
        <path d="M -8,-136 Q -28,-115 -20,-95 Q -10,-115 -2,-132" fill="#0284c7" stroke="${INK}" stroke-width="2.5"/>
        <path d="M 8,-136 Q 28,-115 20,-95 Q 10,-115 2,-132" fill="#0284c7" stroke="${INK}" stroke-width="2.5"/>

        <!-- 4. Arms & Forearms -->
        ${isDisarmed ? `
            <g transform="translate(-130, -30) rotate(-45)">
                <rect x="-24" y="0" width="48" height="110" rx="18" fill="url(#skinGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <ellipse cx="0" cy="125" rx="26" ry="22" fill="url(#skinGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <line x1="-12" y1="125" x2="-12" y2="155" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
                <line x1="0" y1="125" x2="0" y2="160" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
                <line x1="12" y1="125" x2="12" y2="155" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
            </g>
            <g transform="translate(130, -30) rotate(45)">
                <rect x="-24" y="0" width="48" height="110" rx="18" fill="url(#skinGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <ellipse cx="0" cy="125" rx="26" ry="22" fill="url(#skinGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <line x1="-12" y1="125" x2="-12" y2="155" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
                <line x1="0" y1="125" x2="0" y2="160" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
                <line x1="12" y1="125" x2="12" y2="155" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
            </g>
        ` : `
            <!-- Left Arm Cradling Forend -->
            <path d="M -130,-30 C -150,20 -110,80 -50,55" fill="none" stroke="url(#skinGrad)" stroke-width="44" stroke-linecap="round"/>
            <rect x="-85" y="42" width="28" height="34" rx="7" transform="rotate(25 -85 42)" fill="#0284c7" stroke="${INK}" stroke-width="3"/>

            <!-- Right Arm on Trigger Grip -->
            <path d="M 130,-30 C 150,20 110,80 50,55" fill="none" stroke="url(#skinGrad)" stroke-width="44" stroke-linecap="round"/>
            <rect x="65" y="42" width="28" height="34" rx="7" transform="rotate(-25 65 42)" fill="#0284c7" stroke="${INK}" stroke-width="3"/>
        `}
    </g>`;
}

// ── Bob Aim States ────────────────────────────────────────────────────────────
function renderBobAimCenter() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        ${renderBobBody({ angle: 0 })}

        <!-- Double-Barrel Shotgun (Centred Straight Forward into Window Breach) -->
        <g transform="translate(240, 375)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Checkered Texture -->
            <line x1="-18" y1="-10" x2="18" y2="-10" stroke="#1d0a03" stroke-width="2"/>
            <line x1="-22" y1="10" x2="22" y2="10" stroke="#1d0a03" stroke-width="2"/>

            <!-- Receiver & Break Lever -->
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <polygon points="-5,-70 5,-70 8,-85 -8,-85" fill="#64748b" stroke="${INK}" stroke-width="2"/>

            <!-- Twin Heavy Steel Barrels (Straight Up Ahead) -->
            <rect x="-26" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="-14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="-14" cy="-235" rx="6" ry="4" fill="#1e293b"/>

            <rect x="2" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="14" cy="-235" rx="6" ry="4" fill="#1e293b"/>

            <!-- Solid Steel Connecting Rib with Brass Bead Sight -->
            <rect x="-3" y="-235" width="6" height="165" fill="#1e293b"/>
            <circle cx="0" cy="-233" r="4.5" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>

            <!-- Hands Gripping Weapon -->
            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(-15 -32 -45)"/>
            <ellipse cx="32" cy="-25" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(15 32 -25)"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_aim_center.png');
}

function renderBobAimLeft() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        ${renderBobBody({ angle: -6 })}
        <g transform="translate(215, 380) rotate(-14)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-26" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="-14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <rect x="2" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="-233" r="4.5" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3"/>
            <ellipse cx="32" cy="-25" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_aim_left.png');
}

function renderBobAimRight() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        ${renderBobBody({ angle: 6 })}
        <g transform="translate(265, 380) rotate(14)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-26" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="-14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <rect x="2" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="-233" r="4.5" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3"/>
            <ellipse cx="32" cy="-25" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_aim_right.png');
}

function renderBobShoot() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        ${renderBobBody({ angle: 0, recoilY: 16 })}
        <g transform="translate(240, 365)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-26" y="-210" width="24" height="150" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="2" y="-210" width="24" height="150" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Gunpowder Smoke -->
            <ellipse cx="-15" cy="-215" rx="28" ry="18" fill="#e2e8f0" opacity="0.75"/>
            <ellipse cx="15" cy="-215" rx="28" ry="18" fill="#cbd5e1" opacity="0.75"/>
            <ellipse cx="0" cy="-235" rx="40" ry="24" fill="#f8fafc" opacity="0.90"/>
            <line x1="-70" y1="-180" x2="-45" y2="-120" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
            <line x1="70" y1="-180" x2="45" y2="-120" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_shoot.png');
}

function renderBobAimSmoke() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        ${renderBobBody({ angle: 0 })}
        <g transform="translate(240, 375)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-26" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="-14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <rect x="2" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="-233" r="4.5" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
            <path d="M -14,-240 Q -24,-270 -12,-300 Q 0,-330 -8,-360" fill="none" stroke="#e2e8f0" stroke-width="3" opacity="0.6"/>
            <path d="M 14,-240 Q 24,-270 12,-300 Q 0,-330 8,-360" fill="none" stroke="#cbd5e1" stroke-width="3" opacity="0.6"/>
            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(-15 -32 -45)"/>
            <ellipse cx="32" cy="-25" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(15 32 -25)"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_aim_smoke.png');
}

function renderBobDisarmed() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        ${renderBobBody({ angle: 0, recoilY: 30, isDisarmed: true })}
    </svg>`;
    saveSvg(svg, 'l5_bob_disarmed.png');
}

// ── 16-Frame Reload Scrubbing ─────────────────────────────────────────────────
function renderBobReload(frameIdx) {
    const W = 480, H = 520;
    const t = (frameIdx - 1) / 15.0; // 0.0 to 1.0

    let hingeAngle = 0;
    if (t < 0.25) {
        hingeAngle = (t / 0.25) * 20.0;
    } else {
        hingeAngle = 20.0 + Math.min(1.0, (t - 0.25) / 0.20) * 18.0;
    }

    const leverOffset = t < 0.15 ? t / 0.15 * 10 : 10;

    let hullSvg = '';
    if (t >= 0.30 && t <= 0.60) {
        const u = (t - 0.30) / 0.30;
        const hx1 = -40 - u * 35;
        const hy1 = -85 - u * 55;
        const rot1 = -30 - u * 45;
        const hx2 = 40 + u * 35;
        const hy2 = -80 - u * 55;
        const rot2 = 30 + u * 45;

        hullSvg = `
        <g transform="translate(${hx1}, ${hy1}) rotate(${rot1})">
            <rect x="-7" y="-22" width="14" height="22" rx="2" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
            <path d="M 0,-25 Q -10,-45 -5,-65" fill="none" stroke="#e2e8f0" stroke-width="3" opacity="0.7"/>
        </g>
        <g transform="translate(${hx2}, ${hy2}) rotate(${rot2})">
            <rect x="-7" y="-22" width="14" height="22" rx="2" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
            <path d="M 0,-25 Q 10,-45 5,-65" fill="none" stroke="#e2e8f0" stroke-width="3" opacity="0.7"/>
        </g>`;
    }

    let freshShellsSvg = '';
    if (t >= 0.55) {
        const u = Math.min(1.0, (t - 0.55) / 0.40);
        const shellY = 35 - u * 35;
        freshShellsSvg = `
        <g transform="translate(-13, ${shellY})">
            <rect x="-8" y="-28" width="16" height="28" rx="2" fill="url(#redShellHull)" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="0" cy="0" r="8" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="0" r="2.5" fill="#78350f"/>
        </g>
        <g transform="translate(13, ${shellY})">
            <rect x="-8" y="-28" width="16" height="28" rx="2" fill="url(#redShellHull)" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="0" cy="0" r="8" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="0" r="2.5" fill="#78350f"/>
        </g>
        <ellipse cx="18" cy="${shellY - 5}" rx="24" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(-15 18 ${shellY - 5})"/>`;
    }

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        ${renderBobBody({ angle: 0 })}
        <g transform="translate(240, 380)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <polygon points="-5,-70 ${5 + leverOffset},-70 ${8 + leverOffset},-85 -5,-85" fill="#64748b" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="-65" r="7" fill="#64748b" stroke="${INK}" stroke-width="2"/>
            <g transform="translate(0, -65) rotate(${hingeAngle})">
                <rect x="-24" y="-150" width="22" height="150" rx="6" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <rect x="2" y="-150" width="22" height="150" rx="6" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <ellipse cx="-13" cy="2" rx="9" ry="6" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
                <ellipse cx="13" cy="2" rx="9" ry="6" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
                ${freshShellsSvg}
            </g>
            ${hullSvg}
            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(-15 -32 -45)"/>
        </g>
    </svg>`;
    const name = `l5_bob_reload_${String(frameIdx).padStart(2, '0')}.png`;
    saveSvg(svg, name);
}

function renderBobReloadSnap() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        ${renderBobBody({ angle: 0, recoilY: -10 })}
        <g transform="translate(240, 375)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-26" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="2" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <polygon points="0,-72 -14,-88 -6,-72" fill="#facc15"/>
            <polygon points="0,-72 14,-88 6,-72" fill="#facc15"/>
            <circle cx="0" cy="-70" r="6" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
            <line x1="-35" y1="-120" x2="-35" y2="-170" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
            <line x1="35" y1="-120" x2="35" y2="-170" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(-15 -32 -45)"/>
            <ellipse cx="32" cy="-25" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(15 32 -25)"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_reload_snap.png');
}

// ═══════════════════════════════════════════════════════════════════════════════
// 2. MONSTERS - ULTRA-HD COMIC NOIR (256 x 256 each)
// ═══════════════════════════════════════════════════════════════════════════════

// A. BURGER BERSERK
function renderBurgerHd(frame = 0, state = 'normal') {
    const W = 256, H = 256;
    const isSlowed = (state === 'slowed');
    const isGrab = (state === 'grab');

    const strides = [
        { lY: 195, rY: 170, lX: 95,  rX: 160, rot: -3 },
        { lY: 180, rY: 180, lX: 102, rX: 154, rot: 0 },
        { lY: 170, rY: 195, lX: 110, rX: 148, rot: 3 },
        { lY: 180, rY: 180, lX: 102, rX: 154, rot: 0 },
    ];
    const s = strides[frame % 4];

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        <g transform="translate(0, ${isGrab ? -12 : 0}) rotate(${s.rot} 128 128)">
            <!-- Running Legs with High-Top Red Sneakers -->
            <path d="M 102,168 L ${s.lX},${s.lY}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
            <ellipse cx="${s.lX - 10}" cy="${s.lY + 12}" rx="22" ry="13" fill="#dc2626" stroke="${INK}" stroke-width="${INK_MID}"/>
            <polygon points="${s.lX - 28},${s.lY + 18} ${s.lX + 8},${s.lY + 18} ${s.lX + 10},${s.lY + 25} ${s.lX - 28},${s.lY + 25}" fill="#ffffff" stroke="${INK}" stroke-width="2"/>

            <path d="M 154,168 L ${s.rX},${s.rY}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
            <ellipse cx="${s.rX + 10}" cy="${s.rY + 12}" rx="22" ry="13" fill="#dc2626" stroke="${INK}" stroke-width="${INK_MID}"/>
            <polygon points="${s.rX - 8},${s.rY + 18} ${s.rX + 28},${s.rY + 18} ${s.rX + 28},${s.rY + 25} ${s.rX - 10},${s.rY + 25}" fill="#ffffff" stroke="${INK}" stroke-width="2"/>

            <!-- Bottom Bun -->
            <path d="M 50,152 C 50,180 206,180 206,152 Z" fill="url(#bunGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Grilled Beef Patty -->
            <rect x="38" y="130" width="180" height="28" rx="12" fill="url(#pattyGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Grill char lines -->
            <line x1="60" y1="136" x2="80" y2="152" stroke="#1c0b03" stroke-width="3" stroke-linecap="round"/>
            <line x1="100" y1="136" x2="120" y2="152" stroke="#1c0b03" stroke-width="3" stroke-linecap="round"/>
            <line x1="140" y1="136" x2="160" y2="152" stroke="#1c0b03" stroke-width="3" stroke-linecap="round"/>
            <line x1="180" y1="136" x2="198" y2="150" stroke="#1c0b03" stroke-width="3" stroke-linecap="round"/>

            <!-- Melted Cheese Fangs -->
            <polygon points="42,132 214,132 200,162 176,140 152,165 128,140 104,164 80,140 56,162" fill="url(#cheeseGrad)" stroke="${INK}" stroke-width="${INK_MID}"/>

            <!-- Fresh Crisp Lettuce Ruffles -->
            <path d="M 36,124 Q 56,134 76,124 Q 98,134 120,124 Q 142,134 164,124 Q 186,134 220,124 L 220,114 L 36,114 Z" fill="#22c55e" stroke="${INK}" stroke-width="${INK_MID}"/>

            <!-- Plump Top Bun -->
            <path d="M 38,114 C 38,38 218,38 218,114 Z" fill="url(#bunGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Glossy Highlight Curve -->
            <path d="M 60,65 C 80,48 140,44 175,52" fill="none" stroke="#fef08a" stroke-width="5" stroke-linecap="round" opacity="0.6"/>

            <!-- Golden Sesame Seeds -->
            <ellipse cx="88" cy="68" rx="6" ry="4" fill="#fef3c7" stroke="${INK}" stroke-width="1.2" transform="rotate(-15 88 68)"/>
            <ellipse cx="128" cy="56" rx="6" ry="4" fill="#fef3c7" stroke="${INK}" stroke-width="1.2"/>
            <ellipse cx="168" cy="68" rx="6" ry="4" fill="#fef3c7" stroke="${INK}" stroke-width="1.2" transform="rotate(15 168 68)"/>
            <ellipse cx="110" cy="78" rx="6" ry="4" fill="#fef3c7" stroke="${INK}" stroke-width="1.2" transform="rotate(-5 110 78)"/>
            <ellipse cx="148" cy="78" rx="6" ry="4" fill="#fef3c7" stroke="${INK}" stroke-width="1.2" transform="rotate(5 148 78)"/>

            <!-- Berserk Angry Eyes -->
            <circle cx="98" cy="92" r="22" fill="#ffffff" stroke="${INK}" stroke-width="${INK_SW}"/>
            <circle cx="98" cy="92" r="9" fill="${isSlowed ? '#854d0e' : '#dc2626'}"/>
            <circle cx="101" cy="89" r="4" fill="#ffffff"/>

            <circle cx="158" cy="92" r="22" fill="#ffffff" stroke="${INK}" stroke-width="${INK_SW}"/>
            <circle cx="158" cy="92" r="9" fill="${isSlowed ? '#854d0e' : '#dc2626'}"/>
            <circle cx="161" cy="89" r="4" fill="#ffffff"/>

            <!-- Angry Eyebrows -->
            <line x1="76" y1="68" x2="118" y2="84" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
            <line x1="180" y1="68" x2="138" y2="84" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>

            <!-- Snarling Mouth with Sharp Teeth -->
            <path d="M 88,110 Q 128,128 168,110" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
            <polygon points="108,110 116,122 124,110" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <polygon points="132,110 140,122 148,110" fill="#ffffff" stroke="${INK}" stroke-width="2"/>

            ${isGrab ? `
                <ellipse cx="48" cy="64" rx="28" ry="18" fill="#d97706" stroke="${INK}" stroke-width="${INK_SW}"/>
                <ellipse cx="208" cy="64" rx="28" ry="18" fill="#d97706" stroke="${INK}" stroke-width="${INK_SW}"/>
            ` : ''}

            ${isSlowed ? `
                <circle cx="70" cy="80" r="12" fill="#451a03" opacity="0.85"/>
                <circle cx="185" cy="80" r="14" fill="#451a03" opacity="0.85"/>
                <path d="M 70,92 Q 74,115 70,128" stroke="#78350f" stroke-width="6" stroke-linecap="round"/>
            ` : ''}
        </g>
    </svg>`;
    return svg;
}

// B. FRIES RUNNER
function renderFriesHd(frame = 0, isSlowed = false) {
    const W = 256, H = 256;
    const strides = [
        { lY: 200, rY: 175, lX: 100, rX: 156, rot: -4 },
        { lY: 186, rY: 186, lX: 108, rX: 148, rot: 0 },
        { lY: 175, rY: 200, lX: 116, rX: 140, rot: 4 },
        { lY: 186, rY: 186, lX: 108, rX: 148, rot: 0 },
    ];
    const s = strides[frame % 4];

    function fryStick(x, y, len, ang) {
        const w = 15;
        return `<g transform="translate(${x} ${y}) rotate(${ang})">
            <rect x="${-w/2}" y="${-len}" width="${w}" height="${len}" rx="3" fill="#c26e15" stroke="${INK}" stroke-width="2.5"/>
            <rect x="${-w/2 + 2}" y="${-len + 2}" width="${w - 4}" height="${len - 4}" rx="2" fill="#facc15"/>
            <rect x="${-w/2 + 2}" y="${-len + 2}" width="${(w - 4) * 0.45}" height="${len - 5}" rx="1.5" fill="#fef08a"/>
            <rect x="${-w/2 + 2}" y="${-len}" width="${w - 4}" height="10" rx="2" fill="#a16207" opacity="0.85"/>
        </g>`;
    }

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        <g transform="rotate(${s.rot} 128 128)">
            <!-- Running Legs with Yellow Sneakers -->
            <path d="M 108,180 L ${s.lX},${s.lY}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
            <ellipse cx="${s.lX - 10}" cy="${s.lY + 12}" rx="20" ry="12" fill="#facc15" stroke="${INK}" stroke-width="${INK_MID}"/>
            <polygon points="${s.lX - 26},${s.lY + 18} ${s.lX + 6},${s.lY + 18} ${s.lX + 8},${s.lY + 24} ${s.lX - 26},${s.lY + 24}" fill="#ffffff" stroke="${INK}" stroke-width="2"/>

            <path d="M 148,180 L ${s.rX},${s.rY}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
            <ellipse cx="${s.rX + 10}" cy="${s.rY + 12}" rx="20" ry="12" fill="#facc15" stroke="${INK}" stroke-width="${INK_MID}"/>
            <polygon points="${s.rX - 6},${s.rY + 18} ${s.rX + 26},${s.rY + 18} ${s.rX + 26},${s.rY + 24} ${s.rX - 8},${s.rY + 24}" fill="#ffffff" stroke="${INK}" stroke-width="2"/>

            <!-- Golden Fries Bouquet -->
            ${fryStick(76, 110, 78, -22)}
            ${fryStick(96, 102, 95, -11)}
            ${fryStick(118, 98, 106, -2)}
            ${fryStick(140, 98, 102, 8)}
            ${fryStick(160, 102, 88, 18)}
            ${fryStick(180, 110, 74, 28)}
            ${fryStick(88, 120, 68, -16)}
            ${fryStick(110, 116, 82, -5)}
            ${fryStick(132, 116, 85, 6)}
            ${fryStick(154, 120, 70, 16)}

            <!-- Red Cardboard Carton -->
            <path d="M 62,118 L 78,185 L 178,185 L 194,118 Q 128,142 62,118 Z" fill="url(#cartonGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Carton Inner Depth -->
            <path d="M 62,118 Q 128,142 194,118 Q 128,132 62,118 Z" fill="#7f1d1d"/>

            <!-- Golden Fast-Food Arc Logo -->
            <path d="M 108,162 Q 118,140 128,162 Q 138,140 148,162" fill="none" stroke="#facc15" stroke-width="7" stroke-linecap="round"/>

            <!-- Crazed Determined Eyes -->
            <circle cx="106" cy="142" r="16" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
            <circle cx="106" cy="142" r="7" fill="${isSlowed ? '#854d0e' : '#1e3a8a'}"/>
            <circle cx="108" cy="139" r="3" fill="#ffffff"/>

            <circle cx="150" cy="142" r="16" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
            <circle cx="150" cy="142" r="7" fill="${isSlowed ? '#854d0e' : '#1e3a8a'}"/>
            <circle cx="152" cy="139" r="3" fill="#ffffff"/>

            <!-- Furious Eyebrows -->
            <line x1="90" y1="126" x2="122" y2="136" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
            <line x1="166" y1="126" x2="134" y2="136" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>

            ${isSlowed ? `
                <circle cx="85" cy="140" r="10" fill="#451a03" opacity="0.85"/>
                <path d="M 85,150 Q 88,165 85,178" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
            ` : ''}
        </g>
    </svg>`;
    return svg;
}

// C. PIZZA TANK (2 HP, IMMUNE TO COLA SLOW)
function renderPizzaHd(frame = 0) {
    const W = 256, H = 256;
    const strides = [
        { lY: 205, rY: 185, lX: 102, rX: 154, rot: -2 },
        { lY: 195, rY: 195, lX: 108, rX: 148, rot: 0 },
        { lY: 185, rY: 205, lX: 114, rX: 142, rot: 2 },
        { lY: 195, rY: 195, lX: 108, rX: 148, rot: 0 },
    ];
    const s = strides[frame % 4];

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        <g transform="rotate(${s.rot} 128 128)">
            <!-- Heavy Stomping Boots -->
            <path d="M 108,188 L ${s.lX},${s.lY}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
            <ellipse cx="${s.lX - 12}" cy="${s.lY + 12}" rx="24" ry="14" fill="#3f3f46" stroke="${INK}" stroke-width="${INK_MID}"/>
            <rect x="${s.lX - 32}" y="${s.lY + 18}" width="38" height="8" rx="2" fill="#18181b"/>

            <path d="M 148,188 L ${s.rX},${s.rY}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
            <ellipse cx="${s.rX + 12}" cy="${s.rY + 12}" rx="24" ry="14" fill="#3f3f46" stroke="${INK}" stroke-width="${INK_MID}"/>
            <rect x="${s.rX - 6}" y="${s.rY + 18}" width="38" height="8" rx="2" fill="#18181b"/>

            <!-- Heavy Pizza Slice Body -->
            <polygon points="128,45 220,185 36,185" fill="#fde047" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Red Tomato Sauce Rim -->
            <polygon points="128,52 212,180 44,180" fill="#dc2626" opacity="0.35"/>

            <!-- Thick Bubbly Crust along Top Edge -->
            <path d="M 32,185 Q 128,198 224,185 Q 228,172 216,168 Q 128,182 40,168 Q 28,172 32,185 Z" fill="url(#crustGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Spicy Pepperoni Rounds with Charred Edges -->
            <g stroke="${INK}" stroke-width="2.5">
                <circle cx="128" cy="98" r="18" fill="#991b1b"/>
                <circle cx="126" cy="96" r="14" fill="#b91c1c"/>
                <circle cx="124" cy="94" r="5" fill="#dc2626"/>

                <circle cx="95" cy="142" r="16" fill="#991b1b"/>
                <circle cx="93" cy="140" r="12" fill="#b91c1c"/>

                <circle cx="162" cy="142" r="16" fill="#991b1b"/>
                <circle cx="160" cy="140" r="12" fill="#b91c1c"/>
            </g>

            <!-- Black Olives -->
            <ellipse cx="128" cy="132" rx="9" ry="7" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="128" cy="132" rx="4" ry="3" fill="#334155"/>

            <ellipse cx="80" cy="165" rx="8" ry="6" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="176" cy="165" rx="8" ry="6" fill="#0f172a" stroke="${INK}" stroke-width="2"/>

            <!-- Tough Armored Brow & Angry Eyes -->
            <circle cx="106" cy="80" r="14" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
            <circle cx="106" cy="80" r="6" fill="#0f172a"/>
            <circle cx="108" cy="78" r="2.5" fill="#ffffff"/>

            <circle cx="150" cy="80" r="14" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
            <circle cx="150" cy="80" r="6" fill="#0f172a"/>
            <circle cx="152" cy="78" r="2.5" fill="#ffffff"/>

            <!-- Heavy Unibrow -->
            <polygon points="90,68 128,76 166,68 152,62 128,68 104,62" fill="${INK}"/>
        </g>
    </svg>`;
    return svg;
}

// D. COLA ROCKET (EXPLODING SLOW DEBUFF)
function renderColaHd(frame = 0) {
    const W = 160, H = 220;
    const strideY = (frame % 2 === 0) ? -5 : 5;

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        <g transform="translate(0, ${strideY})">
            <!-- Fizzing Soda Fountain from Tab -->
            <ellipse cx="80" cy="22" rx="35" ry="16" fill="#cbd5e1" opacity="0.6"/>
            <circle cx="65" cy="14" r="9" fill="#f8fafc" opacity="0.8"/>
            <circle cx="95" cy="12" r="11" fill="#f8fafc" opacity="0.8"/>
            <circle cx="80" cy="6" r="13" fill="#ffffff" opacity="0.95"/>

            <!-- Running Speedy Legs -->
            <path d="M 60,185 L 45,208" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
            <ellipse cx="38" cy="214" rx="16" ry="8" fill="#18181b" stroke="${INK}" stroke-width="2"/>

            <path d="M 100,185 L 115,208" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
            <ellipse cx="122" cy="214" rx="16" ry="8" fill="#18181b" stroke="${INK}" stroke-width="2"/>

            <!-- Aluminum Soda Can Cylinder -->
            <rect x="36" y="42" width="88" height="142" rx="18" fill="url(#colaCanGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Metallic Silver Can Rim & Base -->
            <ellipse cx="80" cy="46" rx="38" ry="12" fill="#94a3b8" stroke="${INK}" stroke-width="${INK_MID}"/>
            <ellipse cx="80" cy="44" rx="32" ry="9" fill="#e2e8f0"/>

            <!-- Iconic White Dynamic Wave Ribbon -->
            <path d="M 38,110 Q 80,140 122,100 L 122,118 Q 80,158 38,128 Z" fill="#ffffff" stroke="${INK}" stroke-width="2"/>

            <!-- Crazy Speeding Eyes -->
            <circle cx="64" cy="85" r="14" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="64" cy="85" r="6" fill="#dc2626"/>
            <circle cx="66" cy="83" r="2.5" fill="#ffffff"/>

            <circle cx="96" cy="85" r="14" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="96" cy="85" r="6" fill="#dc2626"/>
            <circle cx="98" cy="83" r="2.5" fill="#ffffff"/>

            <!-- Angry Brow -->
            <line x1="52" y1="72" x2="76" y2="80" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="108" y1="72" x2="84" y2="80" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
        </g>
    </svg>`;
    return svg;
}

// ── Render and Save All Monsters ──────────────────────────────────────────────
function renderAllMonsters() {
    console.log("Rendering all monster run cycles, slowed states and splats...");
    // Burger
    for (let f = 1; f <= 4; f++) {
        saveSvg(renderBurgerHd(f - 1, 'normal'), `l5_burger_run_0${f}.png`);
    }
    saveSvg(renderBurgerHd(0, 'slowed'), 'l5_burger_slowed.png');
    saveSvg(renderBurgerHd(0, 'grab'), 'l5_burger_grab.png');

    // Burger Splat
    const burgerSplatSvg = `<svg width="240" height="180" viewBox="0 0 240 180" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        <ellipse cx="120" cy="115" rx="95" ry="42" fill="url(#pattyGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
        <ellipse cx="120" cy="100" rx="82" ry="36" fill="url(#cheeseGrad)" stroke="${INK}" stroke-width="${INK_MID}"/>
        <ellipse cx="110" cy="85" rx="70" ry="30" fill="url(#bunGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
        <!-- Splattered Sesame Seeds -->
        <circle cx="70" cy="65" r="5" fill="#fef3c7" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="160" cy="70" r="5" fill="#fef3c7" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="140" cy="55" r="5" fill="#fef3c7" stroke="${INK}" stroke-width="1.2"/>
        <!-- Star-Eyes Knockout -->
        <text x="90" y="90" font-family="Arial" font-weight="900" font-size="28" fill="${INK}" text-anchor="middle">X</text>
        <text x="130" y="90" font-family="Arial" font-weight="900" font-size="28" fill="${INK}" text-anchor="middle">X</text>
    </svg>`;
    saveSvg(burgerSplatSvg, 'l5_burger_splat.png');

    // Fries
    for (let f = 1; f <= 4; f++) {
        saveSvg(renderFriesHd(f - 1, false), `l5_fries_run_0${f}.png`);
    }
    saveSvg(renderFriesHd(0, true), 'l5_fries_slowed.png');

    const friesSplatSvg = `<svg width="240" height="180" viewBox="0 0 240 180" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        <polygon points="40,140 180,140 160,85 70,85" fill="url(#cartonGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
        <!-- Scattered Fries Everywhere -->
        <rect x="20" y="145" width="65" height="12" rx="2" fill="#facc15" stroke="${INK}" stroke-width="2" transform="rotate(-15 20 145)"/>
        <rect x="145" y="130" width="70" height="12" rx="2" fill="#facc15" stroke="${INK}" stroke-width="2" transform="rotate(25 145 130)"/>
        <rect x="90" y="152" width="75" height="12" rx="2" fill="#facc15" stroke="${INK}" stroke-width="2" transform="rotate(-5 90 152)"/>
        <text x="110" y="125" font-family="Arial" font-weight="900" font-size="32" fill="#facc15" text-anchor="middle">X X</text>
    </svg>`;
    saveSvg(friesSplatSvg, 'l5_fries_splat.png');

    // Pizza
    for (let f = 1; f <= 4; f++) {
        const svg = renderPizzaHd(f - 1);
        saveSvg(svg, `l5_pizza_walk_0${f}.png`);
        saveSvg(svg, `l5_pizza_run_0${f}.png`);
    }

    const pizzaSplatSvg = `<svg width="240" height="180" viewBox="0 0 240 180" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        <ellipse cx="120" cy="110" rx="90" ry="42" fill="#fde047" stroke="${INK}" stroke-width="${INK_SW}"/>
        <circle cx="85" cy="110" r="16" fill="#991b1b" stroke="${INK}" stroke-width="2"/>
        <circle cx="145" cy="105" r="18" fill="#991b1b" stroke="${INK}" stroke-width="2"/>
        <circle cx="120" cy="130" r="14" fill="#991b1b" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="120" cy="90" rx="8" ry="6" fill="#0f172a"/>
        <text x="115" y="80" font-family="Arial" font-weight="900" font-size="28" fill="${INK}" text-anchor="middle">X X</text>
    </svg>`;
    saveSvg(pizzaSplatSvg, 'l5_pizza_splat.png');

    // Cola
    for (let f = 1; f <= 4; f++) {
        const svg = renderColaHd(f - 1);
        saveSvg(svg, `l5_cola_rush_0${f}.png`);
        saveSvg(svg, `l5_cola_run_0${f}.png`);
    }

    // Cola Burst Splash
    const colaBurstSvg = `<svg width="260" height="260" viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        <!-- Massive Fizzy Geyser Explosion -->
        <circle cx="130" cy="130" r="105" fill="#451a03" opacity="0.35"/>
        <circle cx="130" cy="130" r="82" fill="#78350f" opacity="0.55"/>
        <circle cx="130" cy="130" r="60" fill="#92400e" opacity="0.80"/>
        <!-- Carbonated Foam Splashes -->
        <circle cx="130" cy="130" r="42" fill="#fef08a"/>
        <circle cx="95" cy="95" r="22" fill="#fef08a" opacity="0.9"/>
        <circle cx="165" cy="95" r="22" fill="#fef08a" opacity="0.9"/>
        <circle cx="165" cy="165" r="22" fill="#fef08a" opacity="0.9"/>
        <circle cx="95" cy="165" r="22" fill="#fef08a" opacity="0.9"/>
        <!-- Flying Cola Droplets -->
        <circle cx="50" cy="70" r="10" fill="#451a03"/>
        <circle cx="210" cy="70" r="12" fill="#451a03"/>
        <circle cx="220" cy="170" r="11" fill="#451a03"/>
        <circle cx="40" cy="170" r="13" fill="#451a03"/>
    </svg>`;
    saveSvg(colaBurstSvg, 'l5_cola_burst.png');
}

// ═══════════════════════════════════════════════════════════════════════════════
// 3. HUD, FX & DEFEAT SCENES
// ═══════════════════════════════════════════════════════════════════════════════

function renderShellHud() {
    const W = 48, H = 100;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        <!-- Golden Brass Rim -->
        <rect x="4" y="68" width="40" height="28" rx="4" fill="url(#brassHead)" stroke="${INK}" stroke-width="${INK_SW}"/>
        <rect x="2" y="90" width="44" height="6" rx="2" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
        <circle cx="24" cy="82" r="6" fill="#78350f" stroke="${INK}" stroke-width="1.5"/>

        <!-- Ribbed Red Plastic Hull -->
        <rect x="6" y="6" width="36" height="64" rx="4" fill="url(#redShellHull)" stroke="${INK}" stroke-width="${INK_SW}"/>
        <!-- Hull vertical ridges -->
        <line x1="14" y1="10" x2="14" y2="66" stroke="#991b1b" stroke-width="2"/>
        <line x1="24" y1="10" x2="24" y2="66" stroke="#f87171" stroke-width="2"/>
        <line x1="34" y1="10" x2="34" y2="66" stroke="#991b1b" stroke-width="2"/>
    </svg>`;
    saveSvg(svg, 'l5_shell_hud.png');
}

function renderReloadTrack() {
    const W = 460, H = 68;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="trackGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#0f172a"/>
                <stop offset="35%" stop-color="#1e293b"/>
                <stop offset="70%" stop-color="#334155"/>
                <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
        </defs>
        <!-- Steel Casing with Chrome Border -->
        <rect x="3" y="3" width="454" height="62" rx="14" fill="url(#trackGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
        <!-- Inner Slider Travel Groove -->
        <rect x="18" y="18" width="424" height="32" rx="8" fill="#090d16" stroke="#475569" stroke-width="2"/>
        <!-- Measurement Ticks -->
        ${Array.from({ length: 15 }, (_, i) => {
            const x = 35 + i * 27.5;
            return `<line x1="${x}" y1="20" x2="${x}" y2="28" stroke="#64748b" stroke-width="2"/>
                    <line x1="${x}" y1="40" x2="${x}" y2="48" stroke="#64748b" stroke-width="2"/>`;
        }).join('')}
    </svg>`;
    saveSvg(svg, 'l5_reload_track.png');
}

function renderReloadSlider() {
    const W = 110, H = 56;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="sliderGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#f8fafc"/>
                <stop offset="25%" stop-color="#cbd5e1"/>
                <stop offset="75%" stop-color="#64748b"/>
                <stop offset="100%" stop-color="#334155"/>
            </linearGradient>
        </defs>
        <!-- Heavy Knurled Grip Block -->
        <rect x="3" y="3" width="104" height="50" rx="12" fill="url(#sliderGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
        <!-- Tactical Grip Rubber Pads -->
        <rect x="22" y="10" width="12" height="36" rx="4" fill="#0f172a"/>
        <rect x="42" y="10" width="12" height="36" rx="4" fill="#0f172a"/>
        <rect x="62" y="10" width="12" height="36" rx="4" fill="#0f172a"/>
        <rect x="82" y="10" width="12" height="36" rx="4" fill="#0f172a"/>
        <!-- Center Red Armed Indicator LED -->
        <circle cx="55" cy="28" r="5" fill="#ef4444" stroke="#ffffff" stroke-width="1.5"/>
    </svg>`;
    saveSvg(svg, 'l5_reload_slider.png');
}

function renderMuzzleFlash() {
    const W = 220, H = 220;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <!-- Spectacular Multi-Point Comic Muzzle Starburst -->
        <polygon points="110,10 135,70 210,50 160,110 210,160 140,150 110,210 85,150 10,170 60,110 15,50 80,70" fill="#facc15" stroke="${INK}" stroke-width="3"/>
        <polygon points="110,35 128,82 175,70 145,110 175,145 130,138 110,185 92,138 45,150 75,110 45,70 90,82" fill="#ffffff"/>
        <!-- Burning Core Sparks -->
        <circle cx="110" cy="110" r="30" fill="#ef4444" opacity="0.7"/>
        <circle cx="110" cy="110" r="18" fill="#ffffff"/>
    </svg>`;
    saveSvg(svg, 'l5_muzzle_flash.png');
}

function renderDefeatClaws() {
    const W = 340, H = 220;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        <!-- Huge Monster Paws Snatching the Shotgun over Windowsill -->
        <g stroke="${INK}" stroke-width="${INK_SW}">
            <!-- Left Monster Paw Claws -->
            <path d="M 80,180 Q 95,80 120,40" fill="none" stroke="#d97706" stroke-width="36" stroke-linecap="round"/>
            <path d="M 60,180 Q 75,90 95,50" fill="none" stroke="#d97706" stroke-width="30" stroke-linecap="round"/>
            <polygon points="115,25 125,48 105,45" fill="#ffffff"/>
            <polygon points="90,35 100,58 80,55" fill="#ffffff"/>

            <!-- Right Monster Paw Claws -->
            <path d="M 260,180 Q 245,80 220,40" fill="none" stroke="#d97706" stroke-width="36" stroke-linecap="round"/>
            <path d="M 280,180 Q 265,90 245,50" fill="none" stroke="#d97706" stroke-width="30" stroke-linecap="round"/>
            <polygon points="225,25 215,48 235,45" fill="#ffffff"/>
            <polygon points="250,35 240,58 260,55" fill="#ffffff"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_defeat_claws.png');
}

function renderDefeatTriumph() {
    const W = 320, H = 360;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getCommonDefs()}
        <!-- Victorious Burger Monster Standing on Windowsill Hoisting Trophy Shotgun -->
        <g transform="translate(160, 240)">
            <!-- Hoisted Shotgun Above Head -->
            <g transform="translate(0, -160) rotate(-15)">
                <polygon points="-75,12 75,12 60,-12 -60,-12" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="3"/>
                <rect x="0" y="-10" width="130" height="20" rx="4" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="3"/>
            </g>
            <!-- Arms Raised in Victory -->
            <path d="M -50,-60 L -45,-140" stroke="#d97706" stroke-width="24" stroke-linecap="round"/>
            <path d="M 50,-60 L 45,-140" stroke="#d97706" stroke-width="24" stroke-linecap="round"/>

            <!-- Burger Body -->
            <path d="M -70,20 C -70,50 70,50 70,20 Z" fill="url(#bunGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-80" y="0" width="160" height="24" rx="8" fill="url(#pattyGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <path d="M -75,0 C -75,-65 75,-65 75,0 Z" fill="url(#bunGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Triumphant Laughing Face -->
            <path d="M -35,-15 Q 0,15 35,-15 Z" fill="#991b1b" stroke="${INK}" stroke-width="3"/>
            <text x="-25" y="-35" font-family="Arial" font-weight="900" font-size="24" fill="${INK}">^</text>
            <text x="15" y="-35" font-family="Arial" font-weight="900" font-size="24" fill="${INK}">^</text>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_defeat_triumph.png');
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXECUTE FULL PRODUCTION PIPELINE
// ═══════════════════════════════════════════════════════════════════════════════
console.log("=== MASTER ULTRA-HD ASSET PIPELINE: LEVEL 5 BAKERY DEFENSE ===");

// 1. Bob OTS (23 frames)
console.log("1. Rendering Bob OTS master frames...");
renderBobAimCenter();
renderBobAimLeft();
renderBobAimRight();
renderBobShoot();
renderBobAimSmoke();
renderBobDisarmed();
for (let i = 1; i <= 16; i++) {
    renderBobReload(i);
}
renderBobReloadSnap();

// 2. Monsters (All types & cycles)
console.log("2. Rendering Monsters...");
renderAllMonsters();

// 3. HUD, FX & Victory/Defeat
console.log("3. Rendering HUD & FX...");
renderShellHud();
renderReloadTrack();
renderReloadSlider();
renderMuzzleFlash();
renderDefeatClaws();
renderDefeatTriumph();

console.log("=== ALL SPRITES RENDERED IN SUPREME COMIC-NOIR HD QUALITY! ===");
