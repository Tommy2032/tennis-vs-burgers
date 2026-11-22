// tools/build_monster_defeat_sprites.js
// Renders all 8 cinematic monster defeat sprites for Level 5: Bakery Defense
// 4 Snatch Sprites (340 x 220) + 4 Triumph Sprites (320 x 360)
// Uses @resvg/resvg-js for crisp vector rendering in comic-noir graphic novel aesthetic.

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const OUT_DIR = path.resolve(__dirname, '../assets/level_bakery');
if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
}

function savePng(svg, filename) {
    try {
        const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
        const pngData = resvg.render().asPng();
        const dest = path.join(OUT_DIR, filename);
        fs.writeFileSync(dest, pngData);
        console.log(`[Defeat Sprite OK] ${filename} (${pngData.length} bytes)`);
    } catch (e) {
        console.error(`ERROR rendering ${filename}:`, e);
        process.exit(1);
    }
}

const INK = '#151922';
const INK_SW = '3.5';
const INK_THIN = '2.2';

// ── Shared Defs: Shading Gradients & Weapon Materials ────────────────────────
function getSharedDefs() {
    return `
    <defs>
        <!-- Walnut Gunstock & Forend -->
        <linearGradient id="walnutGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#5a270f"/>
            <stop offset="35%" stop-color="#7c3716"/>
            <stop offset="70%" stop-color="#451a03"/>
            <stop offset="100%" stop-color="#240f05"/>
        </linearGradient>

        <!-- Blued Steel Twin Cylindrical Barrels -->
        <linearGradient id="steelBarrel" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#1e293b"/>
            <stop offset="25%" stop-color="#64748b"/>
            <stop offset="50%" stop-color="#94a3b8"/>
            <stop offset="75%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>

        <linearGradient id="steelBarrelH" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#1e293b"/>
            <stop offset="25%" stop-color="#64748b"/>
            <stop offset="50%" stop-color="#94a3b8"/>
            <stop offset="75%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>

        <!-- Burger Gradients -->
        <linearGradient id="bunTop" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fbbf24"/>
            <stop offset="65%" stop-color="#d97706"/>
            <stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
        <linearGradient id="patty" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#451a03"/>
            <stop offset="60%" stop-color="#2d1002"/>
            <stop offset="100%" stop-color="#190801"/>
        </linearGradient>
        <linearGradient id="cheese" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="100%" stop-color="#eab308"/>
        </linearGradient>

        <!-- Pizza Gradients -->
        <linearGradient id="crustGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#d97706"/>
            <stop offset="60%" stop-color="#b45309"/>
            <stop offset="100%" stop-color="#78350f"/>
        </linearGradient>
        <linearGradient id="cheeseMelt" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>

        <!-- Cola Gradients -->
        <linearGradient id="colaLiquid" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#1c0d02"/>
            <stop offset="35%" stop-color="#451a03"/>
            <stop offset="70%" stop-color="#78350f"/>
            <stop offset="100%" stop-color="#1c0d02"/>
        </linearGradient>
        <linearGradient id="foamGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="70%" stop-color="#fed7aa"/>
            <stop offset="100%" stop-color="#ea580c"/>
        </linearGradient>

        <!-- Gold Sparkle Gradient -->
        <radialGradient id="sparkleGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="40%" stop-color="#fde047"/>
            <stop offset="100%" stop-color="#eab308" stop-opacity="0"/>
        </radialGradient>
    </defs>`;
}

// Helper: Victorious 4-pointed sparkle
function renderSparkle(cx, cy, r = 16) {
    const rSmall = r * 0.28;
    return `
        <polygon points="${cx},${cy - r} ${cx + rSmall},${cy - rSmall} ${cx + r},${cy} ${cx + rSmall},${cy + rSmall} ${cx},${cy + r} ${cx - rSmall},${cy + rSmall} ${cx - r},${cy} ${cx - rSmall},${cy - rSmall}" fill="#fde047" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="${cx}" cy="${cy}" r="${rSmall * 0.8}" fill="#ffffff"/>
    `;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 1. SNATCH SPRITES (340 x 220)
// Camera looking outward over windowsill; monster breaches and violently grabs shotgun barrels.
// ═══════════════════════════════════════════════════════════════════════════════

// A. BURGER SNATCH
function renderSnatchBurger() {
    const W = 340, H = 220;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getSharedDefs()}

        <!-- Broken Windowsill Splinters at Base -->
        <polygon points="10,215 50,195 80,215 130,200 180,218 240,198 300,216 330,205 340,220 0,220" fill="#451a03" stroke="${INK}" stroke-width="2"/>

        <!-- Action / Force Lines -->
        <line x1="30" y1="50" x2="110" y2="85" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
        <line x1="20" y1="90" x2="95" y2="105" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
        <line x1="310" y1="45" x2="240" y2="75" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
        <line x1="320" y1="85" x2="255" y2="100" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>

        <!-- Burger Head & Body Lunging Forward (Center) -->
        <g transform="translate(170, 85) rotate(-3)">
            <!-- Plump Top Bun -->
            <path d="M -75,25 C -75,-35 75,-35 75,25 Z" fill="url(#bunTop)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Sesame Seeds -->
            <ellipse cx="-40" cy="-10" rx="4" ry="2.5" fill="#fef3c7" transform="rotate(-15 -40 -10)"/>
            <ellipse cx="0" cy="-20" rx="4.5" ry="2.5" fill="#fef3c7"/>
            <ellipse cx="40" cy="-10" rx="4" ry="2.5" fill="#fef3c7" transform="rotate(15 40 -10)"/>
            <ellipse cx="-20" cy="5" rx="4" ry="2.5" fill="#fef3c7"/>
            <ellipse cx="25" cy="5" rx="4" ry="2.5" fill="#fef3c7"/>

            <!-- Crazed Bloodshot Eyes -->
            <circle cx="-32" cy="5" r="17" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="-32" cy="5" r="7" fill="#dc2626"/>
            <circle cx="-30" cy="3" r="2.5" fill="#ffffff"/>
            <!-- Bloodshot Veins -->
            <path d="M -45,0 Q -38,5 -42,10" stroke="#ef4444" stroke-width="1.5" fill="none"/>

            <circle cx="32" cy="5" r="17" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="32" cy="5" r="7" fill="#dc2626"/>
            <circle cx="34" cy="3" r="2.5" fill="#ffffff"/>
            <path d="M 45,0 Q 38,5 42,10" stroke="#ef4444" stroke-width="1.5" fill="none"/>

            <!-- Heavy Angry Eyebrows -->
            <line x1="-52" y1="-12" x2="-16" y2="0" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
            <line x1="52" y1="-12" x2="16" y2="0" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>

            <!-- Grilled Beef Patty -->
            <rect x="-82" y="32" width="164" height="20" rx="9" fill="url(#patty)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Jagged Melted Cheese Fangs -->
            <polygon points="-78,35 78,35 70,55 52,38 35,58 18,38 0,56 -18,38 -35,58 -52,38 -70,56" fill="url(#cheese)" stroke="${INK}" stroke-width="2"/>

            <!-- Lettuce Ruffle -->
            <path d="M -80,28 Q -60,36 -40,28 Q -20,36 0,28 Q 20,36 40,28 Q 60,36 80,28" stroke="#22c55e" stroke-width="5" fill="none" stroke-linecap="round"/>

            <!-- Snarling Mouth with Drool -->
            <path d="M -30,26 Q 0,42 30,26" fill="#151922" stroke="${INK}" stroke-width="3"/>
            <!-- Ketchup / Cheese Droplets -->
            <circle cx="-15" cy="52" r="5" fill="#dc2626"/>
            <circle cx="20" cy="56" r="6" fill="#facc15"/>
        </g>

        <!-- Captured Double-Barrel Shotgun thrust across center -->
        <!-- Gun angle: pointing from bottom-left (player) to center-right -->
        <g transform="translate(170, 145) rotate(-8)">
            <!-- Walnut Forend -->
            <rect x="-140" y="-12" width="110" height="24" rx="7" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <line x1="-135" y1="0" x2="-35" y2="0" stroke="#270e02" stroke-width="2"/>

            <!-- Twin Blued Steel Barrels -->
            <!-- Top / Left Barrel -->
            <rect x="-40" y="-14" width="180" height="13" rx="4" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Bottom / Right Barrel -->
            <rect x="-40" y="1" width="180" height="13" rx="4" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Twin Muzzle Rings -->
            <ellipse cx="140" cy="-7" rx="5" ry="6.5" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="140" cy="7.5" rx="5" ry="6.5" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
            <!-- Brass Front Bead -->
            <circle cx="136" cy="-14" r="3" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
        </g>

        <!-- Burger's Muscular Dough Claws Clamping Tightly onto the Barrels -->
        <!-- Left Claw -->
        <g transform="translate(115, 135) rotate(15)">
            <ellipse cx="0" cy="0" rx="22" ry="15" fill="#d97706" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Clamping Bun Fingers -->
            <rect x="-16" y="-12" width="14" height="24" rx="6" fill="#fbbf24" stroke="${INK}" stroke-width="2.5"/>
            <rect x="-2" y="-14" width="14" height="26" rx="6" fill="#fbbf24" stroke="${INK}" stroke-width="2.5"/>
            <rect x="12" y="-10" width="14" height="22" rx="6" fill="#fbbf24" stroke="${INK}" stroke-width="2.5"/>
            <!-- Sharp Cheese Claws -->
            <polygon points="-12,-12 -9,-20 -6,-12" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
            <polygon points="2,-14 5,-22 8,-14" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
            <polygon points="16,-10 19,-18 22,-10" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
        </g>

        <!-- Right Claw (wrenching the twin muzzle) -->
        <g transform="translate(250, 125) rotate(-20)">
            <ellipse cx="0" cy="0" rx="24" ry="16" fill="#d97706" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Clamping Bun Fingers -->
            <rect x="-18" y="-14" width="15" height="26" rx="6" fill="#fbbf24" stroke="${INK}" stroke-width="2.5"/>
            <rect x="-3" y="-16" width="15" height="28" rx="6" fill="#fbbf24" stroke="${INK}" stroke-width="2.5"/>
            <rect x="12" y="-12" width="15" height="24" rx="6" fill="#fbbf24" stroke="${INK}" stroke-width="2.5"/>
            <polygon points="-14,-14 -11,-22 -8,-14" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
            <polygon points="1,-16 4,-24 7,-16" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
            <polygon points="16,-12 19,-20 22,-12" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
        </g>

        <!-- Splashing Ketchup / Mustard Drops from the violent snatch -->
        <circle cx="85" cy="115" r="6" fill="#dc2626"/>
        <circle cx="275" cy="95" r="5" fill="#dc2626"/>
        <path d="M 240,150 Q 245,170 248,185" stroke="#facc15" stroke-width="3" stroke-linecap="round" fill="none"/>
    </svg>`;
    return svg;
}

// B. PIZZA SNATCH
function renderSnatchPizza() {
    const W = 340, H = 220;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getSharedDefs()}

        <!-- Broken Windowsill Splinters at Base -->
        <polygon points="15,212 45,198 85,216 140,202 190,218 250,196 305,214 340,205 340,220 0,220" fill="#451a03" stroke="${INK}" stroke-width="2"/>

        <!-- Heavy Power Action Lines -->
        <line x1="20" y1="40" x2="100" y2="70" stroke="#ea580c" stroke-width="4.5" stroke-linecap="round"/>
        <line x1="15" y1="75" x2="85" y2="95" stroke="#facc15" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="320" y1="40" x2="245" y2="70" stroke="#ea580c" stroke-width="4.5" stroke-linecap="round"/>
        <line x1="325" y1="75" x2="260" y2="95" stroke="#facc15" stroke-width="3.5" stroke-linecap="round"/>

        <!-- Giant Armored Pizza Slice Body Looming into Breach -->
        <g transform="translate(170, 75)">
            <!-- Massive Triangular Pizza Wedge -->
            <polygon points="0,95 90,-45 -90,-45" fill="url(#cheeseMelt)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Thick Garlic Knot Crust Arch -->
            <path d="M -95,-42 Q 0,-70 95,-42 L 90,-58 Q 0,-85 -90,-58 Z" fill="url(#crustGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <circle cx="-55" cy="-60" r="9" fill="#fde047" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="0" cy="-68" r="11" fill="#fde047" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="55" cy="-60" r="9" fill="#fde047" stroke="${INK}" stroke-width="1.8"/>

            <!-- Spicy Pepperoni Disks -->
            <circle cx="-45" cy="-15" r="17" fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="45" cy="-15" r="17" fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="0" cy="30" r="19" fill="#b91c1c" stroke="${INK}" stroke-width="2.5"/>
            <!-- Black Olive Rings -->
            <circle cx="-25" cy="10" r="7" fill="#18181b" stroke="${INK}" stroke-width="2"/>
            <circle cx="-25" cy="10" r="3" fill="#f59e0b"/>
            <circle cx="28" cy="10" r="7" fill="#18181b" stroke="${INK}" stroke-width="2"/>
            <circle cx="28" cy="10" r="3" fill="#f59e0b"/>

            <!-- Brutal Tank Scowling Eyes -->
            <polygon points="-52,-25 -28,-18 -52,-15" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="-38" cy="-20" r="4.5" fill="#000000"/>
            <polygon points="52,-25 28,-18 52,-15" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="38" cy="-20" r="4.5" fill="#000000"/>

            <!-- Unibrow & Clenched Jaw Toothpick -->
            <line x1="-58" y1="-28" x2="58" y2="-28" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
            <line x1="-32" y1="5" x2="32" y2="5" stroke="${INK}" stroke-width="4.5"/>
            <!-- Toothpick -->
            <line x1="-20" y1="12" x2="-45" y2="22" stroke="#fef08a" stroke-width="3.5" stroke-linecap="round"/>
        </g>

        <!-- Double-Barrel Shotgun angled upwards violently -->
        <g transform="translate(170, 140) rotate(-12)">
            <!-- Walnut Forend -->
            <rect x="-145" y="-12" width="105" height="24" rx="7" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Twin Steel Barrels -->
            <rect x="-40" y="-14" width="190" height="13" rx="4" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-40" y="1" width="190" height="13" rx="4" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Muzzle Rims -->
            <ellipse cx="150" cy="-7" rx="5" ry="6.5" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="150" cy="7.5" rx="5" ry="6.5" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
            <circle cx="146" cy="-14" r="3" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
        </g>

        <!-- Massive Pizza Muscle Arms Clamping Down like a Vice -->
        <!-- Left Bicep & Heavy Gloved Hand -->
        <g transform="translate(100, 130) rotate(22)">
            <!-- Heavy Crust Arm -->
            <rect x="-25" y="-20" width="45" height="32" rx="12" fill="#b45309" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Clenched Dough Hand around forend -->
            <ellipse cx="12" cy="0" rx="20" ry="15" fill="#d97706" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="2" y="-15" width="14" height="28" rx="6" fill="#f59e0b" stroke="${INK}" stroke-width="2"/>
            <rect x="14" y="-12" width="14" height="25" rx="6" fill="#f59e0b" stroke="${INK}" stroke-width="2"/>
        </g>

        <!-- Right Bicep & Heavy Gloved Hand on Barrels -->
        <g transform="translate(245, 115) rotate(-15)">
            <rect x="-20" y="-20" width="45" height="32" rx="12" fill="#b45309" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="-10" cy="0" rx="22" ry="16" fill="#d97706" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-22" y="-16" width="14" height="30" rx="6" fill="#f59e0b" stroke="${INK}" stroke-width="2"/>
            <rect x="-8" y="-18" width="14" height="32" rx="6" fill="#f59e0b" stroke="${INK}" stroke-width="2"/>
            <rect x="6" y="-14" width="14" height="27" rx="6" fill="#f59e0b" stroke="${INK}" stroke-width="2"/>
        </g>

        <!-- Stretchy Mozzarella Cheese Strands from Sill to Gun -->
        <path d="M 80,195 Q 110,165 125,145" stroke="#fef08a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <path d="M 230,195 Q 240,160 255,130" stroke="#fef08a" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M 160,185 Q 170,160 175,145" stroke="#fde047" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`;
    return svg;
}

// C. FRIES SNATCH
function renderSnatchFries() {
    const W = 340, H = 220;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getSharedDefs()}

        <!-- Broken Windowsill Splinters at Base -->
        <polygon points="10,215 55,198 90,216 145,200 195,217 255,196 310,214 340,205 340,220 0,220" fill="#451a03" stroke="${INK}" stroke-width="2"/>

        <!-- Fast Kinetic Action Lines -->
        <line x1="25" y1="45" x2="110" y2="80" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
        <line x1="15" y1="85" x2="90" y2="105" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
        <line x1="315" y1="45" x2="235" y2="80" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
        <line x1="325" y1="85" x2="250" y2="105" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>

        <!-- Fries Spiky Hairdo & Carton Body -->
        <g transform="translate(170, 80) rotate(5)">
            <!-- Golden Spiky Fries Jutting Out Wildly -->
            ${[
                { x: -45, y: 0, len: 65, ang: -32 },
                { x: -28, y: -5, len: 75, ang: -18 },
                { x: -10, y: -8, len: 82, ang: -6 },
                { x: 10, y: -8, len: 84, ang: 8 },
                { x: 28, y: -5, len: 76, ang: 20 },
                { x: 45, y: 0, len: 66, ang: 34 },
            ].map(f => `
                <g transform="translate(${f.x}, ${f.y}) rotate(${f.ang})">
                    <rect x="-7" y="-${f.len}" width="14" height="${f.len}" rx="3" fill="#facc15" stroke="${INK}" stroke-width="2"/>
                    <rect x="-3" y="-${f.len}" width="6" height="${f.len}" fill="#fef08a"/>
                </g>
            `).join('')}

            <!-- Red Cardboard Carton Body -->
            <polygon points="-52,0 52,0 42,65 -42,65" fill="#dc2626" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Inverted Lip Arc -->
            <path d="M -52,0 Q 0,16 52,0" fill="#b91c1c" stroke="${INK}" stroke-width="2.2"/>
            <!-- Bright Yellow Golden Arches on Carton -->
            <path d="M -18,48 Q -9,22 0,48 Q 9,22 18,48" stroke="#fde047" stroke-width="5" fill="none" stroke-linecap="round"/>

            <!-- Crazed Furious Face -->
            <circle cx="-22" cy="22" r="12" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="-22" cy="22" r="5" fill="#1e3a8a"/>
            <circle cx="-20" cy="20" r="2" fill="#ffffff"/>

            <circle cx="22" cy="22" r="12" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="22" cy="22" r="5" fill="#1e3a8a"/>
            <circle cx="24" cy="20" r="2" fill="#ffffff"/>

            <!-- Angled Eyebrows -->
            <line x1="-34" y1="8" x2="-10" y2="16" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
            <line x1="34" y1="8" x2="10" y2="16" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>

            <!-- Wide Sharp-Toothed Grimace -->
            <path d="M -24,45 Q 0,60 24,45 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <line x1="-12" y1="46" x2="-12" y2="53" stroke="${INK}" stroke-width="1.8"/>
            <line x1="0" y1="47" x2="0" y2="55" stroke="${INK}" stroke-width="1.8"/>
            <line x1="12" y1="46" x2="12" y2="53" stroke="${INK}" stroke-width="1.8"/>
        </g>

        <!-- Double-Barrel Shotgun Yanked Sideways -->
        <g transform="translate(170, 145) rotate(6)">
            <!-- Walnut Forend -->
            <rect x="-140" y="-12" width="105" height="24" rx="7" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Twin Barrels -->
            <rect x="-35" y="-14" width="180" height="13" rx="4" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-35" y="1" width="180" height="13" rx="4" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="145" cy="-7" rx="5" ry="6.5" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="145" cy="7.5" rx="5" ry="6.5" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
            <circle cx="141" cy="-14" r="3" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
        </g>

        <!-- Energetic Noodle/Cartoon Hands Locking Barrels -->
        <!-- Left Hand -->
        <g transform="translate(120, 138) rotate(-10)">
            <path d="M 15,-30 Q 5,-10 0,0" stroke="#dc2626" stroke-width="10" fill="none" stroke-linecap="round"/>
            <!-- White Gloved Cartoon Hand -->
            <ellipse cx="0" cy="5" rx="16" ry="13" fill="#ffffff" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-12" y="-5" width="11" height="20" rx="5" fill="#f1f5f9" stroke="${INK}" stroke-width="2"/>
            <rect x="0" y="-7" width="11" height="22" rx="5" fill="#f1f5f9" stroke="${INK}" stroke-width="2"/>
            <rect x="10" y="-4" width="10" height="18" rx="5" fill="#f1f5f9" stroke="${INK}" stroke-width="2"/>
        </g>

        <!-- Right Hand -->
        <g transform="translate(235, 148) rotate(15)">
            <path d="M -15,-35 Q -5,-15 0,0" stroke="#dc2626" stroke-width="10" fill="none" stroke-linecap="round"/>
            <ellipse cx="0" cy="5" rx="16" ry="13" fill="#ffffff" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-10" y="-5" width="11" height="20" rx="5" fill="#f1f5f9" stroke="${INK}" stroke-width="2"/>
            <rect x="0" y="-7" width="11" height="22" rx="5" fill="#f1f5f9" stroke="${INK}" stroke-width="2"/>
            <rect x="10" y="-4" width="10" height="18" rx="5" fill="#f1f5f9" stroke="${INK}" stroke-width="2"/>
        </g>

        <!-- Salt Crystals & Speed Sparkles -->
        <polygon points="75,100 80,105 75,110 70,105" fill="#ffffff" stroke="${INK}" stroke-width="1"/>
        <polygon points="280,110 285,115 280,120 275,115" fill="#ffffff" stroke="${INK}" stroke-width="1"/>
        <polygon points="105,170 110,175 105,180 100,175" fill="#ffffff" stroke="${INK}" stroke-width="1"/>
        <polygon points="265,180 270,185 265,190 260,185" fill="#ffffff" stroke="${INK}" stroke-width="1"/>
    </svg>`;
    return svg;
}

// D. COLA SNATCH
function renderSnatchCola() {
    const W = 340, H = 220;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getSharedDefs()}

        <!-- Broken Windowsill Splinters at Base -->
        <polygon points="10,214 50,197 88,216 142,201 192,217 252,197 308,215 340,205 340,220 0,220" fill="#451a03" stroke="${INK}" stroke-width="2"/>

        <!-- Fizz / Splash Radial Spray Lines -->
        <line x1="30" y1="50" x2="95" y2="75" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>
        <line x1="20" y1="90" x2="80" y2="105" stroke="#fed7aa" stroke-width="3" stroke-linecap="round"/>
        <line x1="310" y1="50" x2="245" y2="75" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>
        <line x1="320" y1="90" x2="260" y2="105" stroke="#fed7aa" stroke-width="3" stroke-linecap="round"/>

        <!-- Glass Cola Bottle Monster Lunging in -->
        <g transform="translate(170, 75) rotate(-6)">
            <!-- Glass Bottle Body filled with sloshing cola -->
            <path d="M -22,-45 L 22,-45 L 22,-25 L 42,0 L 42,65 C 42,75 -42,75 -42,65 L -42,0 L -22,-25 Z" fill="url(#colaLiquid)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Metal Crown Cap Vibrate -->
            <polygon points="-24,-45 24,-45 28,-56 -28,-56" fill="#e2e8f0" stroke="${INK}" stroke-width="2.2"/>
            <line x1="-28" y1="-50" x2="28" y2="-50" stroke="#dc2626" stroke-width="2.5"/>

            <!-- Overflowing White Froth & Foam Cap -->
            <ellipse cx="0" cy="-45" rx="30" ry="12" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <circle cx="-18" cy="-52" r="8" fill="#ffffff" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="15" cy="-54" r="9" fill="#ffffff" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="0" cy="-58" r="10" fill="#ffffff" stroke="${INK}" stroke-width="1.8"/>

            <!-- Internal Bubbles -->
            <circle cx="-20" cy="15" r="5" fill="#ffffff" opacity="0.6"/>
            <circle cx="18" cy="25" r="6" fill="#ffffff" opacity="0.6"/>
            <circle cx="-10" cy="45" r="7" fill="#ffffff" opacity="0.6"/>
            <circle cx="15" cy="55" r="5" fill="#ffffff" opacity="0.6"/>

            <!-- Red Brand Label with Glowing Cartoon Eyes -->
            <rect x="-42" y="10" width="84" height="34" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/>
            <text x="-26" y="34" font-family="sans-serif" font-weight="900" font-size="16" fill="#ffffff">COLA</text>

            <circle cx="-18" cy="-8" r="11" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="-18" cy="-8" r="5" fill="#facc15"/>
            <circle cx="-17" cy="-9" r="2" fill="#000000"/>

            <circle cx="18" cy="-8" r="11" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="18" cy="-8" r="5" fill="#facc15"/>
            <circle cx="19" cy="-9" r="2" fill="#000000"/>
        </g>

        <!-- Double-Barrel Shotgun Angled in Mid-Snatch -->
        <g transform="translate(170, 145) rotate(-10)">
            <!-- Walnut Forend -->
            <rect x="-140" y="-12" width="105" height="24" rx="7" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Twin Barrels -->
            <rect x="-35" y="-14" width="180" height="13" rx="4" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-35" y="1" width="180" height="13" rx="4" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="145" cy="-7" rx="5" ry="6.5" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="145" cy="7.5" rx="5" ry="6.5" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
            <circle cx="141" cy="-14" r="3" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
        </g>

        <!-- Liquid Soda Arms Swirling & Wrapping tightly around barrels -->
        <!-- Left Cola Tentacle Arm -->
        <g transform="translate(110, 140)">
            <path d="M 25,-45 C 10,-20 -15,-5 -10,10 C -5,25 15,20 20,5 C 25,-10 10,-15 5,-2" fill="url(#colaLiquid)" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="12" cy="18" r="5" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
            <circle cx="-5" cy="12" r="4" fill="#ffffff" opacity="0.8"/>
        </g>

        <!-- Right Cola Tentacle Arm Wrapping Twin Muzzles -->
        <g transform="translate(245, 125)">
            <path d="M -30,-40 C -15,-20 10,-5 15,10 C 20,25 0,25 -8,12 C -16,-1 -5,-12 0,0" fill="url(#colaLiquid)" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="8" cy="18" r="6" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
            <circle cx="-12" cy="14" r="4" fill="#ffffff" opacity="0.8"/>
        </g>

        <!-- Flying Fizz Droplets & Geysers -->
        <circle cx="80" cy="120" r="5" fill="#451a03" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="65" cy="95" r="4" fill="#ffffff"/>
        <circle cx="280" cy="115" r="6" fill="#451a03" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="295" cy="85" r="4" fill="#ffffff"/>
        <circle cx="170" cy="185" r="5" fill="#fed7aa"/>
    </svg>`;
    return svg;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 2. TRIUMPH SPRITES (320 x 360)
// Camera looking up at windowsill; monster proudly stands hoisting captured shotgun.
// ═══════════════════════════════════════════════════════════════════════════════

// A. BURGER TRIUMPH
function renderTriumphBurger() {
    const W = 320, H = 360;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getSharedDefs()}

        <!-- Broken Windowsill Platform Base -->
        <rect x="20" y="325" width="280" height="25" rx="5" fill="#78350f" stroke="${INK}" stroke-width="${INK_SW}"/>
        <polygon points="10,345 50,330 90,348 150,332 210,348 270,330 310,346 320,360 0,360" fill="#451a03" stroke="${INK}" stroke-width="2"/>

        <!-- Victorious Gold Sparkles radiating around the weapon -->
        ${renderSparkle(60, 45, 20)}
        ${renderSparkle(260, 40, 22)}
        ${renderSparkle(160, 25, 16)}
        ${renderSparkle(35, 110, 14)}
        ${renderSparkle(285, 105, 14)}

        <!-- 1. Captured Double-Barrel Shotgun Hoisted High Overhead -->
        <g transform="translate(160, 70) rotate(6)">
            <!-- Walnut Stock & Grip (Left side) -->
            <polygon points="-125,12 -35,8 -35,-8 -125,-12 -135,0" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Brass Trigger Guard -->
            <path d="M -45,8 Q -38,18 -30,8" stroke="#facc15" stroke-width="2.5" fill="none"/>
            <!-- Walnut Forend -->
            <rect x="-30" y="-8" width="60" height="16" rx="5" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Twin Blued Steel Barrels (Right side) -->
            <rect x="25" y="-10" width="115" height="10" rx="3" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="25" y="0" width="115" height="10" rx="3" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Muzzle Rims -->
            <ellipse cx="140" cy="-5" rx="4" ry="5" fill="#0f172a" stroke="${INK}" stroke-width="1.8"/>
            <ellipse cx="140" cy="5" rx="4" ry="5" fill="#0f172a" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="136" cy="-10" r="2.5" fill="#facc15"/>

            <!-- Steel Gleam Line -->
            <line x1="30" y1="-5" x2="130" y2="-5" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
        </g>

        <!-- 2. Muscular Arms Holding the Shotgun Aloft -->
        <!-- Left Arm -->
        <path d="M 105,200 L 95,95" stroke="#d97706" stroke-width="24" stroke-linecap="round"/>
        <path d="M 105,200 L 95,95" stroke="${INK}" stroke-width="${INK_SW}" fill="none" stroke-linecap="round"/>
        <!-- Left Hand Gripping Stock -->
        <ellipse cx="95" cy="85" rx="16" ry="12" fill="#fbbf24" stroke="${INK}" stroke-width="2.5"/>

        <!-- Right Arm -->
        <path d="M 215,200 L 225,95" stroke="#d97706" stroke-width="24" stroke-linecap="round"/>
        <path d="M 215,200 L 225,95" stroke="${INK}" stroke-width="${INK_SW}" fill="none" stroke-linecap="round"/>
        <!-- Right Hand Gripping Barrels -->
        <ellipse cx="225" cy="85" rx="16" ry="12" fill="#fbbf24" stroke="${INK}" stroke-width="2.5"/>

        <!-- 3. Burger Monster Sturdy Body Perched on Windowsill -->
        <g transform="translate(160, 220)">
            <!-- Red High-Top Sneaker Legs Planted Wide on Sill -->
            <path d="M -45,65 L -55,105" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
            <ellipse cx="-65" cy="112" rx="18" ry="10" fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
            <polygon points="-80,116 -50,116 -48,122 -80,122" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>

            <path d="M 45,65 L 55,105" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
            <ellipse cx="65" cy="112" rx="18" ry="10" fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
            <polygon points="50,116 80,116 80,122 48,122" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>

            <!-- Bottom Bun -->
            <path d="M -60,60 C -60,82 60,82 60,60 Z" fill="url(#bunTop)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Patty -->
            <rect x="-70" y="44" width="140" height="20" rx="9" fill="url(#patty)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Cheese Fangs -->
            <polygon points="-65,46 65,46 55,64 40,48 25,66 10,48 -5,65 -20,48 -35,66 -50,48" fill="url(#cheese)" stroke="${INK}" stroke-width="2"/>
            <!-- Lettuce -->
            <path d="M -68,40 Q -50,48 -35,40 Q -20,48 0,40 Q 20,48 35,40 Q 50,48 68,40" stroke="#22c55e" stroke-width="5" fill="none" stroke-linecap="round"/>

            <!-- Plump Top Bun -->
            <path d="M -65,38 C -65,-28 65,-28 65,38 Z" fill="url(#bunTop)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Sesame Seeds -->
            <ellipse cx="-35" cy="-8" rx="4.5" ry="2.5" fill="#fef3c7" transform="rotate(-15 -35 -8)"/>
            <ellipse cx="0" cy="-18" rx="5" ry="2.5" fill="#fef3c7"/>
            <ellipse cx="35" cy="-8" rx="4.5" ry="2.5" fill="#fef3c7" transform="rotate(15 35 -8)"/>
            <ellipse cx="-20" cy="8" rx="4" ry="2.5" fill="#fef3c7"/>
            <ellipse cx="20" cy="8" rx="4" ry="2.5" fill="#fef3c7"/>

            <!-- Victorious Manic Grinning Eyes -->
            <circle cx="-28" cy="8" r="16" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="-28" cy="8" r="7" fill="#dc2626"/>
            <circle cx="-26" cy="6" r="3" fill="#ffffff"/>

            <circle cx="28" cy="8" r="16" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="28" cy="8" r="7" fill="#dc2626"/>
            <circle cx="30" cy="6" r="3" fill="#ffffff"/>

            <!-- High Arched Triumphant Eyebrows -->
            <path d="M -46,-4 Q -28,-14 -12,-4" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
            <path d="M 46,-4 Q 28,-14 12,-4" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>

            <!-- Huge Laughing Grin Mouth -->
            <path d="M -35,28 Q 0,65 35,28 Z" fill="#ffffff" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Mouth Dark Interior & Teeth -->
            <path d="M -30,30 Q 0,60 30,30 Z" fill="#151922"/>
            <polygon points="-24,30 -20,38 -16,30" fill="#ffffff"/>
            <polygon points="-8,30 -4,39 0,30" fill="#ffffff"/>
            <polygon points="8,30 12,39 16,30" fill="#ffffff"/>
            <polygon points="20,30 24,38 28,30" fill="#ffffff"/>

            <!-- Drooling Melted Cheese -->
            <path d="M 0,55 Q 5,72 2,82" stroke="#eab308" stroke-width="4" fill="none" stroke-linecap="round"/>
        </g>
    </svg>`;
    return svg;
}

// B. PIZZA TRIUMPH
function renderTriumphPizza() {
    const W = 320, H = 360;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getSharedDefs()}

        <!-- Windowsill Base Platform -->
        <rect x="20" y="325" width="280" height="25" rx="5" fill="#78350f" stroke="${INK}" stroke-width="${INK_SW}"/>
        <polygon points="10,345 50,330 90,348 150,332 210,348 270,330 310,346 320,360 0,360" fill="#451a03" stroke="${INK}" stroke-width="2"/>

        <!-- Sparkles radiating from shotgun and flexed bicep -->
        ${renderSparkle(75, 40, 22)}
        ${renderSparkle(275, 95, 18)}
        ${renderSparkle(40, 115, 15)}
        ${renderSparkle(280, 160, 14)}

        <!-- Pizza Slice Tank Champion Body -->
        <g transform="translate(160, 205)">
            <!-- Stomping Feet Planted on Sill -->
            <rect x="-48" y="90" width="26" height="32" rx="7" fill="#b45309" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="-35" cy="124" rx="20" ry="11" fill="#78350f" stroke="${INK}" stroke-width="${INK_SW}"/>

            <rect x="22" y="90" width="26" height="32" rx="7" fill="#b45309" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="35" cy="124" rx="20" ry="11" fill="#78350f" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Triangular Pizza Slice Main Body -->
            <polygon points="0,105 85,-35 -85,-35" fill="url(#cheeseMelt)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Thick Garlic Knot Crust Arch (Shoulder Collar) -->
            <path d="M -90,-32 Q 0,-62 90,-32 L 85,-48 Q 0,-76 -85,-48 Z" fill="url(#crustGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <circle cx="-50" cy="-52" r="9" fill="#fde047" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="0" cy="-60" r="10" fill="#fde047" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="50" cy="-52" r="9" fill="#fde047" stroke="${INK}" stroke-width="1.8"/>

            <!-- Charred Pepperoni Disks -->
            <circle cx="-40" cy="-10" r="16" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="40" cy="-10" r="16" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="0" cy="35" r="18" fill="#b91c1c" stroke="${INK}" stroke-width="2.2"/>

            <!-- Arrogant Champion Eyes -->
            <polygon points="-46,-20 -24,-14 -46,-10" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="-34" cy="-16" r="4" fill="#000000"/>
            <polygon points="46,-20 24,-14 46,-10" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="34" cy="-16" r="4" fill="#000000"/>

            <!-- Heavy Smirking Brow & Toothpick Grin -->
            <line x1="-50" y1="-24" x2="50" y2="-24" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
            <path d="M -24,10 Q 0,22 28,8" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
            <!-- Toothpick -->
            <line x1="15" y1="12" x2="42" y2="4" stroke="#fef08a" stroke-width="3.5" stroke-linecap="round"/>
        </g>

        <!-- Left Arm: Resting Shotgun Casually across left Crust Shoulder -->
        <!-- Shotgun positioned resting on shoulder -->
        <g transform="translate(110, 110) rotate(-28)">
            <!-- Walnut Stock -->
            <polygon points="-110,12 -25,8 -25,-8 -110,-12 -120,0" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-25" y="-8" width="55" height="16" rx="5" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Twin Blued Steel Barrels Pointing Up & Back -->
            <rect x="30" y="-10" width="125" height="10" rx="3" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="30" y="0" width="125" height="10" rx="3" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="155" cy="-5" rx="4" ry="5" fill="#0f172a" stroke="${INK}" stroke-width="1.8"/>
            <ellipse cx="155" cy="5" rx="4" ry="5" fill="#0f172a" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="151" cy="-10" r="2.5" fill="#facc15"/>
        </g>

        <!-- Left Muscular Arm holding gun on shoulder -->
        <g transform="translate(90, 145)">
            <path d="M 0,40 Q -15,10 5,-15" stroke="#b45309" stroke-width="24" fill="none" stroke-linecap="round"/>
            <path d="M 0,40 Q -15,10 5,-15" stroke="${INK}" stroke-width="${INK_SW}" fill="none" stroke-linecap="round"/>
            <ellipse cx="8" cy="-20" rx="16" ry="13" fill="#d97706" stroke="${INK}" stroke-width="2.5"/>
        </g>

        <!-- Right Arm: Flexing Massive Bicep with Clenched Dough Fist -->
        <g transform="translate(240, 175)">
            <!-- Bicep arc -->
            <path d="M -30,20 Q 5,10 15,-20" stroke="#b45309" stroke-width="26" fill="none" stroke-linecap="round"/>
            <path d="M -30,20 Q 5,10 15,-20" stroke="${INK}" stroke-width="${INK_SW}" fill="none" stroke-linecap="round"/>
            <!-- Big Clenched Dough Fist -->
            <ellipse cx="18" cy="-28" rx="18" ry="15" fill="#d97706" stroke="${INK}" stroke-width="${INK_SW}"/>
            <circle cx="15" cy="-35" r="5" fill="#f59e0b" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="24" cy="-32" r="5" fill="#f59e0b" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="28" cy="-24" r="5" fill="#f59e0b" stroke="${INK}" stroke-width="1.8"/>
        </g>
    </svg>`;
    return svg;
}

// C. FRIES TRIUMPH
function renderTriumphFries() {
    const W = 320, H = 360;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getSharedDefs()}

        <!-- Windowsill Base Platform -->
        <rect x="20" y="325" width="280" height="25" rx="5" fill="#78350f" stroke="${INK}" stroke-width="${INK_SW}"/>
        <polygon points="10,345 50,330 90,348 150,332 210,348 270,330 310,346 320,360 0,360" fill="#451a03" stroke="${INK}" stroke-width="2"/>

        <!-- Triumphant Salty Sparkles & Stars -->
        ${renderSparkle(265, 35, 22)}
        ${renderSparkle(50, 70, 18)}
        ${renderSparkle(290, 120, 16)}
        ${renderSparkle(40, 175, 14)}

        <!-- Red Fries Carton Jumping with Joy -->
        <g transform="translate(145, 215) rotate(-5)">
            <!-- Yellow Sneaker Legs Jumping Excitingly -->
            <path d="M -25,50 L -35,85" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
            <ellipse cx="-42" cy="92" rx="14" ry="9" fill="#eab308" stroke="${INK}" stroke-width="2.2"/>

            <path d="M 25,50 L 35,78" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
            <ellipse cx="44" cy="82" rx="14" ry="9" fill="#eab308" stroke="${INK}" stroke-width="2.2"/>

            <!-- Golden Crispy Fry Sticks Dancing in Container -->
            ${[
                { x: -35, y: -10, len: 65, ang: -28 },
                { x: -20, y: -15, len: 78, ang: -14 },
                { x: 0, y: -18, len: 85, ang: 0 },
                { x: 20, y: -15, len: 78, ang: 14 },
                { x: 35, y: -10, len: 68, ang: 28 },
            ].map(f => `
                <g transform="translate(${f.x}, ${f.y}) rotate(${f.ang})">
                    <rect x="-6" y="-${f.len}" width="12" height="${f.len}" rx="3" fill="#facc15" stroke="${INK}" stroke-width="2"/>
                    <rect x="-3" y="-${f.len}" width="5" height="${f.len}" fill="#fef08a"/>
                </g>
            `).join('')}

            <!-- Red Cardboard Carton Body -->
            <polygon points="-42,-10 42,-10 34,55 -34,55" fill="#dc2626" stroke="${INK}" stroke-width="${INK_SW}"/>
            <path d="M -42,-10 Q 0,4 42,-10" fill="#b91c1c" stroke="${INK}" stroke-width="2.2"/>
            <path d="M -15,35 Q -8,12 0,35 Q 8,12 15,35" stroke="#fde047" stroke-width="4.5" fill="none" stroke-linecap="round"/>

            <!-- Ecstatic Evil Laughing Face -->
            <circle cx="-18" cy="12" r="10" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <circle cx="-18" cy="12" r="4.5" fill="#1e3a8a"/>
            <circle cx="-16" cy="10" r="2" fill="#ffffff"/>

            <circle cx="18" cy="12" r="10" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <circle cx="18" cy="12" r="4.5" fill="#1e3a8a"/>
            <circle cx="20" cy="10" r="2" fill="#ffffff"/>

            <!-- Wide Open Mouth Grin -->
            <path d="M -20,30 Q 0,46 20,30 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
        </g>

        <!-- Right Arm: Hoisting Shotgun High in Air like a Trophy Sword -->
        <g transform="translate(190, 105) rotate(38)">
            <!-- Double-Barrel Shotgun Pointing Skyward -->
            <!-- Walnut Stock -->
            <polygon points="-115,12 -30,8 -30,-8 -115,-12 -125,0" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-30" y="-8" width="55" height="16" rx="5" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Twin Blued Barrels -->
            <rect x="25" y="-10" width="125" height="10" rx="3" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="25" y="0" width="125" height="10" rx="3" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="150" cy="-5" rx="4" ry="5" fill="#0f172a" stroke="${INK}" stroke-width="1.8"/>
            <ellipse cx="150" cy="5" rx="4" ry="5" fill="#0f172a" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="146" cy="-10" r="2.5" fill="#facc15"/>
        </g>

        <!-- Right Arm reaching up holding gun -->
        <g transform="translate(175, 175)">
            <path d="M 0,25 Q 25,5 30,-35" stroke="#dc2626" stroke-width="14" fill="none" stroke-linecap="round"/>
            <path d="M 0,25 Q 25,5 30,-35" stroke="${INK}" stroke-width="${INK_SW}" fill="none" stroke-linecap="round"/>
            <ellipse cx="32" cy="-42" rx="14" ry="12" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
        </g>

        <!-- Left Arm: Curled in Victory Fist -->
        <g transform="translate(90, 205)">
            <path d="M 15,20 Q -15,10 -20,-10" stroke="#dc2626" stroke-width="14" fill="none" stroke-linecap="round"/>
            <path d="M 15,20 Q -15,10 -20,-10" stroke="${INK}" stroke-width="${INK_SW}" fill="none" stroke-linecap="round"/>
            <circle cx="-22" cy="-15" r="12" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
        </g>
    </svg>`;
    return svg;
}

// D. COLA TRIUMPH
function renderTriumphCola() {
    const W = 320, H = 360;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getSharedDefs()}

        <!-- Windowsill Base Platform -->
        <rect x="20" y="325" width="280" height="25" rx="5" fill="#78350f" stroke="${INK}" stroke-width="${INK_SW}"/>
        <polygon points="10,345 50,330 90,348 150,332 210,348 270,330 310,346 320,360 0,360" fill="#451a03" stroke="${INK}" stroke-width="2"/>

        <!-- Celebratory Fizz Fountain / Champagne Geyser from Top of Bottle -->
        <g transform="translate(160, 50)">
            <path d="M 0,40 Q -35,-20 -60,-60 Q -30,-40 0,-15 Q 30,-40 60,-60 Q 35,-20 0,40" fill="url(#foamGrad)" stroke="${INK}" stroke-width="2.5"/>
            <!-- Bubbles in spray -->
            <circle cx="-40" cy="-45" r="10" fill="#ffffff" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="45" cy="-45" r="11" fill="#ffffff" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="0" cy="-30" r="14" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <circle cx="-20" cy="-15" r="8" fill="#ffffff"/>
            <circle cx="22" cy="-15" r="9" fill="#ffffff"/>
            <circle cx="-70" cy="-70" r="6" fill="#fed7aa"/>
            <circle cx="75" cy="-65" r="7" fill="#fed7aa"/>
        </g>

        <!-- Sparkles around the celebratory scene -->
        ${renderSparkle(55, 45, 18)}
        ${renderSparkle(265, 45, 20)}
        ${renderSparkle(45, 160, 16)}
        ${renderSparkle(275, 165, 16)}

        <!-- Glass Cola Bottle Monster Standing Proud -->
        <g transform="translate(160, 215)">
            <!-- Glass Bottle Body with Sloshing Cola -->
            <path d="M -25,-60 L 25,-60 L 25,-35 L 48,-5 L 48,80 C 48,92 -48,92 -48,80 L -48,-5 L -25,-35 Z" fill="url(#colaLiquid)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Popped Cap Flying Off to side -->
            <polygon points="55,-70 85,-60 88,-52 58,-62" fill="#e2e8f0" stroke="${INK}" stroke-width="2" transform="rotate(25 70 -60)"/>

            <!-- Carbonation Bubbles Inside Bottle -->
            <circle cx="-22" cy="15" r="6" fill="#ffffff" opacity="0.6"/>
            <circle cx="20" cy="30" r="7" fill="#ffffff" opacity="0.6"/>
            <circle cx="-12" cy="55" r="8" fill="#ffffff" opacity="0.6"/>
            <circle cx="22" cy="70" r="6" fill="#ffffff" opacity="0.6"/>

            <!-- Red Label with Triumphant Grinning Face -->
            <rect x="-48" y="10" width="96" height="42" fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
            <text x="-30" y="38" font-family="sans-serif" font-weight="900" font-size="18" fill="#ffffff">COLA</text>

            <!-- Evil Glowing Triumphant Eyes -->
            <circle cx="-20" cy="-12" r="12" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="-20" cy="-12" r="5" fill="#facc15"/>
            <circle cx="-19" cy="-14" r="2" fill="#000000"/>

            <circle cx="20" cy="-12" r="12" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="20" cy="-12" r="5" fill="#facc15"/>
            <circle cx="21" cy="-14" r="2" fill="#000000"/>

            <!-- Wicked Smile on Label -->
            <path d="M -18,44 Q 0,54 18,44" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/>
        </g>

        <!-- Captured Shotgun Held Horizontally across front as a Trophy -->
        <g transform="translate(160, 185) rotate(-4)">
            <!-- Walnut Stock -->
            <polygon points="-120,12 -30,8 -30,-8 -120,-12 -130,0" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-30" y="-8" width="55" height="16" rx="5" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Twin Barrels -->
            <rect x="25" y="-10" width="115" height="10" rx="3" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="25" y="0" width="115" height="10" rx="3" fill="url(#steelBarrelH)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="140" cy="-5" rx="4" ry="5" fill="#0f172a" stroke="${INK}" stroke-width="1.8"/>
            <ellipse cx="140" cy="5" rx="4" ry="5" fill="#0f172a" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="136" cy="-10" r="2.5" fill="#facc15"/>
        </g>

        <!-- Liquid Cola Arms Holding the Trophy firmly -->
        <!-- Left Liquid Arm -->
        <g transform="translate(105, 185)">
            <path d="M 25,35 Q -10,20 -5,0 Q 0,-15 15,-10" fill="url(#colaLiquid)" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="-5" cy="5" r="5" fill="#ffffff" opacity="0.8"/>
        </g>

        <!-- Right Liquid Arm -->
        <g transform="translate(215, 180)">
            <path d="M -25,40 Q 10,25 5,0 Q 0,-15 -15,-10" fill="url(#colaLiquid)" stroke="${INK}" stroke-width="2.2"/>
            <circle cx="5" cy="8" r="5" fill="#ffffff" opacity="0.8"/>
        </g>
    </svg>`;
    return svg;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN EXECUTION
// ═══════════════════════════════════════════════════════════════════════════════
function main() {
    console.log("=== Generating All 8 Level 5 Monster Defeat Sprites ===");

    // 1. Snatch Sprites (340 x 220)
    savePng(renderSnatchBurger(), 'l5_defeat_snatch_burger.png');
    savePng(renderSnatchPizza(), 'l5_defeat_snatch_pizza.png');
    savePng(renderSnatchFries(), 'l5_defeat_snatch_fries.png');
    savePng(renderSnatchCola(), 'l5_defeat_snatch_cola.png');

    // 2. Triumph Sprites (320 x 360)
    savePng(renderTriumphBurger(), 'l5_defeat_triumph_burger.png');
    savePng(renderTriumphPizza(), 'l5_defeat_triumph_pizza.png');
    savePng(renderTriumphFries(), 'l5_defeat_triumph_fries.png');
    savePng(renderTriumphCola(), 'l5_defeat_triumph_cola.png');

    console.log("\nALL 8 MONSTER DEFEAT SPRITES SUCCESSFULLY GENERATED!");
}

main();
