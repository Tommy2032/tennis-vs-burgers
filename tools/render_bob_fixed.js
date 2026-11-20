// tools/render_bob_fixed.js
// Renders all Bob OTS sprites for Level 5: Bakery Defense
// Fixes:
// 1. Centered straight aim directly at window targets (zero rightward deviation).
// 2. Solid torso and shorts extending down past the bottom edge of the frame (zero floating feet/shoes).
// 3. Complete 16-frame reload cycle with smooth physical breakdown, ejection, loading, and snap-shut.

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const OUT_DIR = path.resolve(__dirname, '../assets/level_bakery');

function saveSvg(svg, filename) {
    try {
        const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
        const pngData = resvg.render().asPng();
        const dest = path.join(OUT_DIR, filename);
        fs.writeFileSync(dest, pngData);
        console.log(`[OK] ${filename} (${pngData.length} bytes)`);
    } catch (e) {
        console.error(`ERROR rendering ${filename}:`, e);
        process.exit(1);
    }
}

const INK = '#151922';
const INK_SW = '3.5';
const INK_THIN = '2.2';

function getBobDefs() {
    return `<defs>
        <!-- White Polo Shading & Folds -->
        <linearGradient id="poloGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="60%" stop-color="#f1f5f9"/>
            <stop offset="100%" stop-color="#cbd5e1"/>
        </linearGradient>
        <linearGradient id="poloShadow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#94a3b8"/>
            <stop offset="50%" stop-color="#cbd5e1" stop-opacity="0"/>
            <stop offset="100%" stop-color="#94a3b8"/>
        </linearGradient>
        <!-- Blue Collar & Rib Trim -->
        <linearGradient id="collarGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#1d4ed8"/>
            <stop offset="100%" stop-color="#1e3a8a"/>
        </linearGradient>
        <!-- Athletic Skin Tone -->
        <linearGradient id="skinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fed7aa"/>
            <stop offset="45%" stop-color="#f6ad55"/>
            <stop offset="100%" stop-color="#dd6b20"/>
        </linearGradient>
        <!-- Hair Volume -->
        <linearGradient id="hairGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#78350f"/>
            <stop offset="60%" stop-color="#451a03"/>
            <stop offset="100%" stop-color="#270e02"/>
        </linearGradient>
        <!-- Shotgun Twin Blued-Steel Cylindrical Barrels -->
        <linearGradient id="steelBarrelL" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="25%" stop-color="#475569"/>
            <stop offset="55%" stop-color="#94a3b8"/>
            <stop offset="85%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <linearGradient id="steelBarrelR" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="25%" stop-color="#475569"/>
            <stop offset="55%" stop-color="#94a3b8"/>
            <stop offset="85%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <!-- Walnut Gunstock -->
        <linearGradient id="walnutGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#2d1307"/>
            <stop offset="35%" stop-color="#5a270f"/>
            <stop offset="65%" stop-color="#7c3716"/>
            <stop offset="100%" stop-color="#240f05"/>
        </linearGradient>
        <!-- Brass Shell -->
        <linearGradient id="brassHead" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#d97706"/>
            <stop offset="45%" stop-color="#fef08a"/>
            <stop offset="75%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
        <!-- Red Plastic Shell Hull -->
        <linearGradient id="redShellHull" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#7f1d1d"/>
            <stop offset="40%" stop-color="#ef4444"/>
            <stop offset="70%" stop-color="#dc2626"/>
            <stop offset="100%" stop-color="#991b1b"/>
        </linearGradient>
    </defs>`;
}

// Renders Bob's back, polo, athletic blue shorts extending solidly to bottom edge
function renderBobBody(opts = {}) {
    const angle = opts.angle || 0;
    const recoilY = opts.recoilY || 0;
    const isDisarmed = opts.isDisarmed || false;

    return `<g transform="translate(240, ${340 + recoilY}) rotate(${angle})">
        <!-- 0. Athletic Blue Shorts extending solidly all the way through bottom edge -->
        <!-- Y extends from 120 down to 240 (past bottom edge of 520 canvas) -->
        <path d="M -150,120 L -165,240 L 165,240 L 150,120 Z" fill="#1e3a8a" stroke="${INK}" stroke-width="${INK_SW}"/>
        <line x1="0" y1="135" x2="0" y2="240" stroke="${INK}" stroke-width="3"/>
        <!-- Shorts leg seam shadows -->
        <path d="M -160,200 L -165,240 L -90,240" fill="none" stroke="#0f172a" stroke-width="2"/>
        <path d="M 160,200 L 165,240 L 90,240" fill="none" stroke="#0f172a" stroke-width="2"/>

        <!-- 1. Broad Athletic Torso (Viewed from Behind) -->
        <!-- Main White Polo Body -->
        <path d="M -155,145 Q -175,50 -125,-40 C -100,-75 -50,-90 0,-90 C 50,-90 100,-75 125,-40 Q 175,50 155,145 Z" fill="url(#poloGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
        
        <!-- Muscular Fabric Contours / Shoulder Blade Shading -->
        <path d="M -90,-20 Q -40,10 -20,60" fill="none" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
        <path d="M 90,-20 Q 40,10 20,60" fill="none" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
        <!-- Side Athletic Stripes -->
        <path d="M -152,145 Q -170,50 -120,-35" fill="none" stroke="#1d4ed8" stroke-width="9"/>
        <path d="M 152,145 Q 170,50 120,-35" fill="none" stroke="#1d4ed8" stroke-width="9"/>

        <!-- Iconic Dark Blue Number "7" on Bob's Back -->
        <g transform="translate(0, 35) scale(1.15)">
            <path d="M -30,-45 L 30,-45 L 6,38 L -14,38 L 8,-27 L -30,-27 Z" fill="#1e3a8a" stroke="${INK}" stroke-width="3"/>
        </g>

        <!-- Polo Ribbed Collar -->
        <polygon points="-75,-78 75,-78 50,-55 -50,-55" fill="url(#collarGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>

        <!-- 2. Muscular Neck -->
        <rect x="-35" y="-120" width="70" height="50" rx="6" fill="url(#skinGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>

        <!-- 3. Head with Curly Hair & Athletic Headband -->
        <ellipse cx="0" cy="-145" rx="62" ry="54" fill="url(#hairGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
        <!-- Curly hair tufts -->
        <circle cx="-42" cy="-155" r="22" fill="url(#hairGrad)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <circle cx="0" cy="-175" r="25" fill="url(#hairGrad)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <circle cx="42" cy="-155" r="22" fill="url(#hairGrad)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        
        <!-- Bright Athletic Cyan/Blue Headband -->
        <rect x="-60" y="-148" width="120" height="24" rx="6" fill="#0284c7" stroke="${INK}" stroke-width="${INK_SW}"/>
        <!-- Tied Ribbon Knot on Back of Head with Fluttering Tails -->
        <circle cx="0" cy="-136" r="10" fill="#0369a1" stroke="${INK}" stroke-width="2.5"/>
        <path d="M -8,-136 Q -28,-115 -20,-95 Q -10,-115 -2,-132" fill="#0284c7" stroke="${INK}" stroke-width="2.5"/>
        <path d="M 8,-136 Q 28,-115 20,-95 Q 10,-115 2,-132" fill="#0284c7" stroke="${INK}" stroke-width="2.5"/>

        <!-- 4. Arms & Forearms -->
        ${isDisarmed ? `
            <!-- Shock / Disarmed Arms Raised in Despair -->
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
            <!-- Left Arm & Grip -->
            <path d="M -130,-30 C -150,20 -110,80 -50,55" fill="none" stroke="url(#skinGrad)" stroke-width="44" stroke-linecap="round"/>
            <rect x="-85" y="42" width="28" height="34" rx="7" transform="rotate(25 -85 42)" fill="#0284c7" stroke="${INK}" stroke-width="3"/>

            <!-- Right Arm & Trigger Grip -->
            <path d="M 130,-30 C 150,20 110,80 50,55" fill="none" stroke="url(#skinGrad)" stroke-width="44" stroke-linecap="round"/>
            <rect x="65" y="42" width="28" height="34" rx="7" transform="rotate(-25 65 42)" fill="#0284c7" stroke="${INK}" stroke-width="3"/>
        `}
    </g>`;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. AIM CENTER: Pointing directly straight forward into window breach
// ─────────────────────────────────────────────────────────────────────────────
function renderAimCenter() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: 0 })}

        <!-- Double-Barrel Shotgun (Centred Straight Forward into Window Breach) -->
        <g transform="translate(240, 375)">
            <!-- Walnut Wood Stock & Forend Grip -->
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <line x1="-18" y1="-10" x2="18" y2="-10" stroke="#1d0a03" stroke-width="2"/>
            <line x1="-22" y1="10" x2="22" y2="10" stroke="#1d0a03" stroke-width="2"/>

            <!-- Steel Receiver & Break Lever -->
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <polygon points="-5,-70 5,-70 8,-85 -8,-85" fill="#64748b" stroke="${INK}" stroke-width="2"/>

            <!-- Twin Heavy Steel Barrels (Straight Up Ahead) -->
            <!-- Left Barrel -->
            <rect x="-26" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="-14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="-14" cy="-235" rx="6" ry="4" fill="#1e293b"/>

            <!-- Right Barrel -->
            <rect x="2" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="14" cy="-235" rx="6" ry="4" fill="#1e293b"/>

            <!-- Solid Steel Connecting Rib with Brass Bead Sight in Exact Center -->
            <rect x="-3" y="-235" width="6" height="165" fill="#1e293b"/>
            <circle cx="0" cy="-233" r="4" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>

            <!-- Hands Gripping Weapon -->
            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(-15 -32 -45)"/>
            <ellipse cx="32" cy="-25" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(15 32 -25)"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_aim_center.png');
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. AIM LEFT: Angled -14 degrees towards left street lane
// ─────────────────────────────────────────────────────────────────────────────
function renderAimLeft() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: -6 })}

        <g transform="translate(215, 380) rotate(-14)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-26" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="-14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <rect x="2" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="-233" r="4" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3"/>
            <ellipse cx="32" cy="-25" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_aim_left.png');
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. AIM RIGHT: Angled +14 degrees towards right street lane
// ─────────────────────────────────────────────────────────────────────────────
function renderAimRight() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: 6 })}

        <g transform="translate(265, 380) rotate(14)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-26" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="-14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <rect x="2" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="-233" r="4" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3"/>
            <ellipse cx="32" cy="-25" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_aim_right.png');
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. SHOOT: Recoil kick straight back, muzzle smoke
// ─────────────────────────────────────────────────────────────────────────────
function renderShoot() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: 0, recoilY: 16 })}

        <g transform="translate(240, 365)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-26" y="-210" width="24" height="150" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="2" y="-210" width="24" height="150" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            
            <!-- Gunpowder Smoke Clouds at Muzzle -->
            <ellipse cx="-15" cy="-215" rx="28" ry="18" fill="#e2e8f0" opacity="0.65"/>
            <ellipse cx="15" cy="-215" rx="28" ry="18" fill="#cbd5e1" opacity="0.65"/>
            <ellipse cx="0" cy="-235" rx="40" ry="24" fill="#f8fafc" opacity="0.80"/>

            <!-- Recoil Shock Lines -->
            <line x1="-70" y1="-180" x2="-45" y2="-120" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
            <line x1="70" y1="-180" x2="45" y2="-120" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_shoot.png');
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. AIM SMOKE: Returning to aim, thin smoke rising straight up
// ─────────────────────────────────────────────────────────────────────────────
function renderAimSmoke() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: 0 })}

        <g transform="translate(240, 375)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-26" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="-14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <rect x="2" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="-233" r="4" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>

            <!-- Thin smoke curls rising straight up -->
            <path d="M -14,-240 Q -24,-270 -12,-300 Q 0,-330 -8,-360" fill="none" stroke="#e2e8f0" stroke-width="3" opacity="0.6"/>
            <path d="M 14,-240 Q 24,-270 12,-300 Q 0,-330 8,-360" fill="none" stroke="#cbd5e1" stroke-width="3" opacity="0.6"/>

            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(-15 -32 -45)"/>
            <ellipse cx="32" cy="-25" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(15 32 -25)"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_aim_smoke.png');
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. DISARMED: Bob knocked back, gun gone, hands up in shock
// ─────────────────────────────────────────────────────────────────────────────
function renderDisarmed() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: 0, recoilY: 30, isDisarmed: true })}
    </svg>`;
    saveSvg(svg, 'l5_bob_disarmed.png');
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. 16-FRAME RELOAD SCRUBBING ANIMATION (01 .. 16)
// ─────────────────────────────────────────────────────────────────────────────
function renderReloadFrame(frameIdx) {
    const W = 480, H = 520;
    const t = (frameIdx - 1) / 15.0; // 0.0 to 1.0

    // Compute breakdown hinge angle (0 to 38 deg)
    let hingeAngle = 0;
    if (t < 0.25) {
        hingeAngle = (t / 0.25) * 20.0;
    } else {
        hingeAngle = 20.0 + Math.min(1.0, (t - 0.25) / 0.20) * 18.0;
    }

    // Lever status
    const leverOffset = t < 0.15 ? t / 0.15 * 10 : 10;

    // Spent hulls ejection (active around t = 0.35 .. 0.55)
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
            <path d="M 0,-25 Q -10,-45 -5,-65" fill="none" stroke="#e2e8f0" stroke-width="3" opacity="0.65"/>
        </g>
        <g transform="translate(${hx2}, ${hy2}) rotate(${rot2})">
            <rect x="-7" y="-22" width="14" height="22" rx="2" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
            <path d="M 0,-25 Q 10,-45 5,-65" fill="none" stroke="#e2e8f0" stroke-width="3" opacity="0.65"/>
        </g>`;
    }

    // Fresh shells insertion (t >= 0.55 .. 1.0)
    let freshShellsSvg = '';
    if (t >= 0.55) {
        const u = Math.min(1.0, (t - 0.55) / 0.40); // 0.0 at t=0.55, 1.0 at t=0.95
        // When u=0: shells are outside breach (at y=35)
        // When u=1: shells are flush in breach (at y=0)
        const shellY = 35 - u * 35;
        freshShellsSvg = `
        <!-- Fresh 12-gauge Shell 1 -->
        <g transform="translate(-13, ${shellY})">
            <rect x="-8" y="-28" width="16" height="28" rx="2" fill="url(#redShellHull)" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="0" cy="0" r="8" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="0" r="2.5" fill="#78350f"/>
        </g>
        <!-- Fresh 12-gauge Shell 2 -->
        <g transform="translate(13, ${shellY})">
            <rect x="-8" y="-28" width="16" height="28" rx="2" fill="url(#redShellHull)" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="0" cy="0" r="8" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="0" r="2.5" fill="#78350f"/>
        </g>
        <!-- Hand guiding shells -->
        <ellipse cx="18" cy="${shellY - 5}" rx="24" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(-15 18 ${shellY - 5})"/>`;
    }

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: 0 })}

        <g transform="translate(240, 380)">
            <!-- Stock and receiver -->
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Break Lever -->
            <polygon points="-5,-70 ${5 + leverOffset},-70 ${8 + leverOffset},-85 -5,-85" fill="#64748b" stroke="${INK}" stroke-width="2"/>

            <!-- Hinge Circle -->
            <circle cx="0" cy="-65" r="7" fill="#64748b" stroke="${INK}" stroke-width="2"/>

            <!-- Hinged Barrels -->
            <g transform="translate(0, -65) rotate(${hingeAngle})">
                <rect x="-24" y="-150" width="22" height="150" rx="6" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <rect x="2" y="-150" width="22" height="150" rx="6" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <!-- Chamber Bores -->
                <ellipse cx="-13" cy="2" rx="9" ry="6" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
                <ellipse cx="13" cy="2" rx="9" ry="6" fill="#0f172a" stroke="${INK}" stroke-width="2"/>

                ${freshShellsSvg}
            </g>

            ${hullSvg}

            <!-- Left hand holding receiver base -->
            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(-15 -32 -45)"/>
        </g>
    </svg>`;

    const name = `l5_bob_reload_${String(frameIdx).padStart(2, '0')}.png`;
    saveSvg(svg, name);
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. RELOAD SNAP: Barrels whipped upward locking tight
// ─────────────────────────────────────────────────────────────────────────────
function renderReloadSnap() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: 0, recoilY: -10 })}

        <g transform="translate(240, 375)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-26" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="2" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            
            <!-- Mechanical Clack Spark / Impact Lines at the Breach Hinge -->
            <polygon points="0,-72 -14,-88 -6,-72" fill="#facc15"/>
            <polygon points="0,-72 14,-88 6,-72" fill="#facc15"/>
            <circle cx="0" cy="-70" r="6" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>

            <!-- Upward Kinetic Streaks -->
            <line x1="-35" y1="-120" x2="-35" y2="-170" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
            <line x1="35" y1="-120" x2="35" y2="-170" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>

            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(-15 -32 -45)"/>
            <ellipse cx="32" cy="-25" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(15 32 -25)"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_reload_snap.png');
}

console.log('Rendering all corrected Bob OTS sprites...');
renderAimCenter();
renderAimLeft();
renderAimRight();
renderShoot();
renderAimSmoke();
renderDisarmed();
for (let i = 1; i <= 16; i++) {
    renderReloadFrame(i);
}
renderReloadSnap();
console.log('ALL BOB SPRITES RENDERED SUCCESSFULLY!');
