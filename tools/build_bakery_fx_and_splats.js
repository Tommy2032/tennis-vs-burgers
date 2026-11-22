// tools/build_bakery_fx_and_splats.js
// Generates thematic monster splats and missing FX for Level 5: Bakery Defense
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
        console.log(`[FX Render OK] ${filename} (${pngData.length} bytes)`);
    } catch (e) {
        console.error(`ERROR rendering ${filename}:`, e);
        process.exit(1);
    }
}

const INK = '#151922';
const INK_SW = '3.5';

// 1. BURGER SPLAT (240 x 240) - Thematic disassembly of bun, patty, tomato, lettuce, cheese, pickles
function renderBurgerSplat() {
    const W = 240, H = 240;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="ketchupBurst" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ef4444"/>
                <stop offset="70%" stop-color="#b91c1c"/>
                <stop offset="100%" stop-color="#7f1d1d" stop-opacity="0.8"/>
            </radialGradient>
        </defs>

        <!-- Dynamic Ketchup & Sauce Splatter Splashes -->
        <path d="M 120,120 Q 150,70 190,65 Q 160,110 210,130 Q 165,145 180,195 Q 135,160 115,215 Q 105,155 55,185 Q 85,135 30,125 Q 75,105 50,60 Q 95,85 120,120 Z" fill="url(#ketchupBurst)" stroke="${INK}" stroke-width="${INK_SW}"/>

        <!-- Flying Tomato Slices -->
        <g transform="translate(60, 60) rotate(-28)">
            <ellipse cx="0" cy="0" rx="28" ry="14" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
            <ellipse cx="0" cy="0" rx="22" ry="9" fill="#ef4444"/>
            <circle cx="-8" cy="0" r="3" fill="#fef08a"/>
            <circle cx="8" cy="0" r="3" fill="#fef08a"/>
        </g>
        <g transform="translate(185, 175) rotate(35)">
            <ellipse cx="0" cy="0" rx="24" ry="12" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
            <ellipse cx="0" cy="0" rx="18" ry="7" fill="#ef4444"/>
            <circle cx="-6" cy="0" r="2.5" fill="#fef08a"/>
            <circle cx="6" cy="0" r="2.5" fill="#fef08a"/>
        </g>

        <!-- Flying Pickles -->
        <g transform="translate(175, 75) rotate(42)">
            <ellipse cx="0" cy="0" rx="16" ry="10" fill="#15803d" stroke="${INK}" stroke-width="2.5"/>
            <ellipse cx="0" cy="0" rx="11" ry="6" fill="#22c55e"/>
            <line x1="-6" y1="-2" x2="6" y2="2" stroke="#166534" stroke-width="2"/>
        </g>
        <g transform="translate(55, 160) rotate(-35)">
            <ellipse cx="0" cy="0" rx="15" ry="9" fill="#15803d" stroke="${INK}" stroke-width="2.5"/>
            <ellipse cx="0" cy="0" rx="10" ry="5" fill="#22c55e"/>
        </g>

        <!-- Grilled Patty Chunks with Char Marks -->
        <g transform="translate(135, 140) rotate(15)">
            <polygon points="-32,-14 32,-12 28,14 -28,16" fill="#451a03" stroke="${INK}" stroke-width="3"/>
            <line x1="-20" y1="-8" x2="20" y2="-6" stroke="#1c0d02" stroke-width="3"/>
            <line x1="-18" y1="4" x2="18" y2="6" stroke="#1c0d02" stroke-width="3"/>
        </g>
        <g transform="translate(90, 110) rotate(-18)">
            <polygon points="-26,-10 22,-12 20,12 -24,10" fill="#582405" stroke="${INK}" stroke-width="2.5"/>
            <line x1="-16" y1="-3" x2="14" y2="-3" stroke="#2a0f02" stroke-width="2.5"/>
        </g>

        <!-- Flying Lettuce Leaves (Wavy Green Shards) -->
        <path d="M 120,40 Q 140,25 155,45 Q 150,65 130,60 Q 115,55 120,40 Z" fill="#22c55e" stroke="${INK}" stroke-width="2.5"/>
        <path d="M 70,185 Q 95,195 105,175 Q 90,165 75,170 Z" fill="#16a34a" stroke="${INK}" stroke-width="2"/>

        <!-- Top Bun Flying Off (Golden Sesame Bun with Cracks) -->
        <g transform="translate(110, 68) rotate(-14)">
            <path d="M -45,15 Q 0,-25 45,15 Z" fill="#f59e0b" stroke="${INK}" stroke-width="${INK_SW}"/>
            <path d="M -40,13 Q 0,-20 40,13 Z" fill="#fbbf24"/>
            <!-- Sesame seeds -->
            <ellipse cx="-20" cy="0" rx="3.5" ry="2" fill="#ffffff" transform="rotate(-15 -20 0)"/>
            <ellipse cx="0" cy="-8" rx="3.5" ry="2" fill="#ffffff" transform="rotate(10 0 -8)"/>
            <ellipse cx="22" cy="2" rx="3.5" ry="2" fill="#ffffff" transform="rotate(25 22 2)"/>
        </g>

        <!-- Bottom Bun Base Flying Down -->
        <g transform="translate(130, 175) rotate(12)">
            <ellipse cx="0" cy="0" rx="42" ry="14" fill="#d97706" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="0" cy="-2" rx="36" ry="10" fill="#f59e0b"/>
        </g>

        <!-- Mustard Droplets & Splatters -->
        <circle cx="95" cy="48" r="6" fill="#facc15" stroke="${INK}" stroke-width="2"/>
        <circle cx="160" cy="120" r="5" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="80" cy="140" r="4" fill="#facc15"/>
    </svg>`;
    saveSvg(svg, 'l5_burger_splat.png');
}

// 2. PIZZA SPLAT (240 x 240) - Crust wedges, gooey stretching cheese strands, flying pepperoni, olives
function renderPizzaSplat() {
    const W = 240, H = 240;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="cheeseExplosion" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="60%" stop-color="#f59e0b"/>
                <stop offset="100%" stop-color="#d97706" stop-opacity="0.75"/>
            </radialGradient>
        </defs>

        <!-- Big Gooey Cheese Web Splatter -->
        <path d="M 120,120 Q 160,60 195,55 Q 165,100 220,125 Q 170,145 190,205 Q 140,165 110,215 Q 95,160 45,190 Q 80,135 25,115 Q 70,95 45,45 Q 95,80 120,120 Z" fill="url(#cheeseExplosion)" stroke="${INK}" stroke-width="${INK_SW}"/>

        <!-- Stretching Mozzarella Tendrils -->
        <path d="M 75,75 Q 115,105 165,65" stroke="#fef08a" stroke-width="8" stroke-linecap="round" fill="none"/>
        <path d="M 75,75 Q 115,105 165,65" stroke="${INK}" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path d="M 65,145 Q 110,130 175,165" stroke="#fef08a" stroke-width="9" stroke-linecap="round" fill="none"/>
        <path d="M 65,145 Q 110,130 175,165" stroke="${INK}" stroke-width="2" stroke-linecap="round" fill="none"/>

        <!-- Shattered Crust Wedges -->
        <g transform="translate(165, 60) rotate(32)">
            <polygon points="-26,-12 26,-8 18,16 -22,14" fill="#b45309" stroke="${INK}" stroke-width="3"/>
            <polygon points="-22,-9 22,-6 15,4 -18,3" fill="#d97706"/>
        </g>
        <g transform="translate(65, 175) rotate(-24)">
            <polygon points="-24,-10 24,-12 20,12 -20,14" fill="#b45309" stroke="${INK}" stroke-width="3"/>
            <polygon points="-20,-8 20,-9 16,3 -16,4" fill="#d97706"/>
        </g>
        <g transform="translate(120, 45) rotate(-6)">
            <path d="M -30,10 Q 0,-15 30,10 Z" fill="#92400e" stroke="${INK}" stroke-width="3"/>
        </g>

        <!-- Charred Spicy Pepperoni Slices Flying Out -->
        <g transform="translate(70, 75) rotate(-15)">
            <circle cx="0" cy="0" r="19" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
            <circle cx="0" cy="0" r="15" fill="#ef4444"/>
            <circle cx="-6" cy="-4" r="3" fill="#b91c1c"/>
            <circle cx="5" cy="5" r="3.5" fill="#b91c1c"/>
        </g>
        <g transform="translate(175, 135) rotate(25)">
            <circle cx="0" cy="0" r="18" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
            <circle cx="0" cy="0" r="14" fill="#ef4444"/>
            <circle cx="-4" cy="4" r="3" fill="#b91c1c"/>
        </g>
        <g transform="translate(125, 160) rotate(10)">
            <circle cx="0" cy="0" r="16" fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="0" cy="0" r="12" fill="#ef4444"/>
        </g>

        <!-- Sliced Black Olive Rings -->
        <g transform="translate(135, 95)">
            <circle cx="0" cy="0" r="10" fill="#18181b" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="0" r="5" fill="#fef08a"/>
        </g>
        <g transform="translate(100, 140)">
            <circle cx="0" cy="0" r="9" fill="#18181b" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="0" r="4.5" fill="#fef08a"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_pizza_splat.png');
}

// 3. FRIES SPLAT (240 x 240) - Torn red carton, golden fry sticks flying out like shrapnel, ketchup burst
function renderFriesSplat() {
    const W = 240, H = 240;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="ketchupBlast" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ef4444"/>
                <stop offset="65%" stop-color="#dc2626"/>
                <stop offset="100%" stop-color="#991b1b" stop-opacity="0.8"/>
            </radialGradient>
        </defs>

        <!-- Central Ketchup Burst Splash -->
        <path d="M 120,120 Q 155,65 190,75 Q 165,110 215,125 Q 160,150 185,195 Q 135,160 115,210 Q 100,155 45,180 Q 80,130 35,115 Q 75,95 55,55 Q 100,85 120,120 Z" fill="url(#ketchupBlast)" stroke="${INK}" stroke-width="${INK_SW}"/>

        <!-- Torn Left Red Carton Half -->
        <g transform="translate(75, 135) rotate(-22)">
            <polygon points="-30,-25 10,-35 25,25 -20,35" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
            <!-- Torn zigzag jagged cardboard edge -->
            <path d="M 10,-35 L 5,-15 L 20,0 L 8,15 L 25,25" stroke="${INK}" stroke-width="3" fill="none"/>
            <path d="M -25,-22 L 5,-30 L 18,20 L -16,30 Z" fill="#ef4444"/>
            <!-- White logo stripe -->
            <path d="M -15,-5 Q 0,0 12,-5" stroke="#ffffff" stroke-width="5" fill="none"/>
        </g>

        <!-- Torn Right Red Carton Half -->
        <g transform="translate(165, 140) rotate(25)">
            <polygon points="-15,-30 25,-20 18,35 -22,25" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
            <path d="M -15,-30 L -5,-15 L -18,2 L -8,18 L -22,25" stroke="${INK}" stroke-width="3" fill="none"/>
            <path d="M -10,-26 L 20,-18 L 14,30 L -17,21 Z" fill="#ef4444"/>
        </g>

        <!-- Flying Crispy French Fry Sticks (Radial Scatter) -->
        ${[
            { x: 50, y: 70, len: 65, ang: -45 },
            { x: 90, y: 45, len: 75, ang: -20 },
            { x: 145, y: 45, len: 72, ang: 18 },
            { x: 190, y: 75, len: 68, ang: 42 },
            { x: 200, y: 155, len: 62, ang: 75 },
            { x: 145, y: 195, len: 58, ang: 135 },
            { x: 95, y: 195, len: 65, ang: -140 },
            { x: 42, y: 155, len: 60, ang: -80 },
        ].map(f => `
            <g transform="translate(${f.x}, ${f.y}) rotate(${f.ang})">
                <rect x="-6" y="-${f.len / 2}" width="12" height="${f.len}" rx="2.5" fill="#facc15" stroke="${INK}" stroke-width="2.5"/>
                <rect x="-3" y="-${f.len / 2 + 1}" width="5" height="${f.len - 2}" fill="#fef08a"/>
                <line x1="2" y1="-${f.len / 2}" x2="2" y2="${f.len / 2}" stroke="#ca8a04" stroke-width="1.5"/>
            </g>
        `).join('')}

        <!-- Flying Salt Specks -->
        <circle cx="80" cy="90" r="3" fill="#ffffff" stroke="${INK}" stroke-width="1"/>
        <circle cx="160" cy="85" r="3" fill="#ffffff" stroke="${INK}" stroke-width="1"/>
        <circle cx="130" cy="165" r="3" fill="#ffffff" stroke="${INK}" stroke-width="1"/>
    </svg>`;
    saveSvg(svg, 'l5_fries_splat.png');
}

// 4. COLA BURST (240 x 240) - Translucent dark fizzy geyser, foam head, flying cap and glass shards
function renderColaBurst() {
    const W = 240, H = 240;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="colaBurstGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#fde047" stop-opacity="0.9"/>
                <stop offset="35%" stop-color="#b45309" stop-opacity="0.85"/>
                <stop offset="70%" stop-color="#451a03" stop-opacity="0.8"/>
                <stop offset="100%" stop-color="#1c0d02" stop-opacity="0"/>
            </radialGradient>
        </defs>

        <!-- Dark Fizzy Soda Shockwave Corona -->
        <circle cx="120" cy="120" r="105" fill="url(#colaBurstGrad)"/>

        <!-- Explosive Liquid Soda Geyser Jets -->
        ${Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            const r1 = 35;
            const r2 = 92 + (i % 3) * 16;
            const x1 = 120 + Math.cos(a) * r1;
            const y1 = 120 + Math.sin(a) * r1;
            const x2 = 120 + Math.cos(a) * r2;
            const y2 = 120 + Math.sin(a) * r2;
            return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#451a03" stroke-width="9" stroke-linecap="round"/>
                    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#b45309" stroke-width="5" stroke-linecap="round"/>
                    <!-- Froth bead at droplet tip -->
                    <circle cx="${x2}" cy="${y2}" r="7" fill="#fef08a" stroke="${INK}" stroke-width="2"/>`;
        }).join('')}

        <!-- Frothing Central Soda Foam Core -->
        <ellipse cx="120" cy="120" rx="48" ry="38" fill="#fef08a" stroke="${INK}" stroke-width="3"/>
        <ellipse cx="120" cy="118" rx="42" ry="32" fill="#ffffff"/>

        <!-- Carbonation Bubbles -->
        <circle cx="98" cy="112" r="6" fill="#fef08a" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="138" cy="108" r="8" fill="#fef08a" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="118" cy="132" r="7" fill="#fef08a" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="135" cy="130" r="5" fill="#fef08a"/>

        <!-- Flying Red Bottle Cap -->
        <g transform="translate(170, 65) rotate(42)">
            <ellipse cx="0" cy="0" rx="14" ry="9" fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
            <ellipse cx="0" cy="0" rx="11" ry="6" fill="#ef4444"/>
            <!-- Fluted crimped edge -->
            <line x1="-12" y1="0" x2="-8" y2="4" stroke="#ffffff" stroke-width="2"/>
        </g>

        <!-- Flying Amber Bottle Shards -->
        <polygon points="55,80 70,68 64,88" fill="#78350f" stroke="${INK}" stroke-width="2"/>
        <polygon points="175,160 190,175 168,178" fill="#78350f" stroke="${INK}" stroke-width="2"/>
    </svg>`;
    saveSvg(svg, 'l5_cola_burst.png');
}

// 5. COLA PUDDLE (240 x 120) - Viscous dark sticky puddle left on pavement
function renderColaPuddle() {
    const W = 240, H = 120;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="puddleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#582405"/>
                <stop offset="50%" stop-color="#3b1807"/>
                <stop offset="100%" stop-color="#1c0d02"/>
            </linearGradient>
            <linearGradient id="stickySheen" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#fef08a" stop-opacity="0.4"/>
                <stop offset="50%" stop-color="#fed7aa" stop-opacity="0.75"/>
                <stop offset="100%" stop-color="#fef08a" stop-opacity="0.2"/>
            </linearGradient>
        </defs>

        <!-- Outer gooey puddle perimeter -->
        <path d="M 30,65 Q 45,35 85,32 Q 135,25 185,38 Q 225,50 215,75 Q 205,100 160,105 Q 110,108 65,98 Q 20,90 30,65 Z" fill="url(#puddleGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>

        <!-- Viscous wet sheen highlight -->
        <path d="M 50,60 Q 90,42 165,48 Q 195,55 180,72 Q 135,78 75,75 Q 45,72 50,60 Z" fill="url(#stickySheen)"/>

        <!-- Fizz / Foam Bubbles on Surface -->
        <circle cx="75" cy="55" r="5" fill="#fef08a" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="83" cy="52" r="3" fill="#ffffff"/>
        <circle cx="145" cy="65" r="6" fill="#fef08a" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="153" cy="62" r="3.5" fill="#ffffff"/>
        <circle cx="115" cy="80" r="4" fill="#fef08a" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="185" cy="78" r="4.5" fill="#fef08a" stroke="${INK}" stroke-width="1.5"/>
    </svg>`;
    saveSvg(svg, 'l5_cola_puddle.png');
}

// 6. COLA RADIUS (270 x 270) - Circular splash boundary indicator with fizzy dashes
function renderColaRadius() {
    const W = 270, H = 270;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="radiusAura" cx="50%" cy="50%" r="50%">
                <stop offset="75%" stop-color="#f59e0b" stop-opacity="0"/>
                <stop offset="90%" stop-color="#f59e0b" stop-opacity="0.32"/>
                <stop offset="98%" stop-color="#b45309" stop-opacity="0.6"/>
                <stop offset="100%" stop-color="#451a03" stop-opacity="0"/>
            </radialGradient>
        </defs>

        <!-- Translucent Soft Aura Ring -->
        <circle cx="135" cy="135" r="130" fill="url(#radiusAura)"/>

        <!-- Crisp Comic Dashed Shockwave Boundary -->
        <circle cx="135" cy="135" r="128" fill="none" stroke="#fed7aa" stroke-width="4.5" stroke-dasharray="14 9"/>
        <circle cx="135" cy="135" r="125" fill="none" stroke="#78350f" stroke-width="2" stroke-dasharray="14 9"/>

        <!-- Little fizzy sparkle dots along perimeter -->
        ${Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const x = 135 + Math.cos(a) * 128;
            const y = 135 + Math.sin(a) * 128;
            return `<circle cx="${x}" cy="${y}" r="3.5" fill="#fef08a" stroke="${INK}" stroke-width="1.5"/>`;
        }).join('')}
    </svg>`;
    saveSvg(svg, 'l5_cola_radius.png');
}

// 7. DANGER RING (260 x 260) - Ground hazard telegraph when enemy approaches breach threshold
function renderDangerRing() {
    const W = 260, H = 260;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="dangerAura" cx="50%" cy="50%" r="50%">
                <stop offset="60%" stop-color="#ef4444" stop-opacity="0"/>
                <stop offset="85%" stop-color="#dc2626" stop-opacity="0.38"/>
                <stop offset="98%" stop-color="#b91c1c" stop-opacity="0.75"/>
                <stop offset="100%" stop-color="#7f1d1d" stop-opacity="0"/>
            </radialGradient>
        </defs>

        <circle cx="130" cy="130" r="124" fill="url(#dangerAura)"/>

        <!-- Bold Red Hazard Outer Circle with Chevron Dashes -->
        <circle cx="130" cy="130" r="122" fill="none" stroke="#ef4444" stroke-width="5" stroke-dasharray="18 10"/>
        <circle cx="130" cy="130" r="122" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="18 10"/>

        <!-- Inward Pointing Alert Triangles -->
        ${[0, 45, 90, 135, 180, 225, 270, 315].map(deg => {
            const rad = (deg * Math.PI) / 180;
            const cx = 130 + Math.cos(rad) * 108;
            const cy = 130 + Math.sin(rad) * 108;
            return `<g transform="translate(${cx}, ${cy}) rotate(${deg - 90})">
                <polygon points="0,9 -7,-6 7,-6" fill="#fde047" stroke="${INK}" stroke-width="1.5"/>
            </g>`;
        }).join('')}
    </svg>`;
    saveSvg(svg, 'l5_danger_ring.png');
}

// 8. HIT IMPACT (128 x 128) - Explosive comic pellet strike / flash spark
function renderHitImpact() {
    const W = 128, H = 128;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <!-- Outer Golden Comic Starburst -->
        <polygon points="64,6 74,45 116,28 85,58 122,80 82,85 96,122 64,90 32,122 46,85 6,80 43,58 12,28 54,45" fill="#facc15" stroke="${INK}" stroke-width="3"/>

        <!-- Middle Bright Core -->
        <polygon points="64,20 71,50 102,38 78,60 105,76 76,80 86,108 64,84 42,108 52,80 23,76 50,60 26,38 57,50" fill="#ffffff" stroke="#ef4444" stroke-width="2"/>

        <!-- Center Energy Flash -->
        <circle cx="64" cy="64" r="14" fill="#ffffff"/>
    </svg>`;
    saveSvg(svg, 'l5_hit_impact.png');
}

// 9. MISS PUFF (160 x 160) - Dust cloud and ricochet spark on miss
function renderMissPuff() {
    const W = 160, H = 160;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <!-- Soft Cloud Puffs -->
        <ellipse cx="65" cy="85" rx="34" ry="24" fill="#94a3b8" stroke="${INK}" stroke-width="3"/>
        <ellipse cx="105" cy="80" rx="36" ry="26" fill="#cbd5e1" stroke="${INK}" stroke-width="3"/>
        <ellipse cx="80" cy="60" rx="38" ry="28" fill="#e2e8f0" stroke="${INK}" stroke-width="3"/>

        <!-- Highlight Core -->
        <ellipse cx="82" cy="58" rx="28" ry="18" fill="#ffffff"/>

        <!-- Flying Asphalt / Wood Splinters & Sparks -->
        <line x1="80" y1="50" x2="110" y2="25" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
        <line x1="80" y1="50" x2="45" y2="30" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
        <polygon points="120,40 128,34 125,44" fill="#334155" stroke="${INK}" stroke-width="1.5"/>
        <polygon points="35,45 42,40 38,50" fill="#334155" stroke="${INK}" stroke-width="1.5"/>
    </svg>`;
    saveSvg(svg, 'l5_miss_puff.png');
}

// 10. PIZZA CRACK (220 x 220) - Damaged Armor Overlay when Pizza has 1 HP left
function renderPizzaCrack() {
    const W = 220, H = 220;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <!-- Severe Armor Crack Across Pizza Helmet & Crust -->
        <path d="M 60,50 L 85,82 L 105,75 L 125,115 L 115,135 L 140,165" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path d="M 60,50 L 85,82 L 105,75 L 125,115 L 115,135 L 140,165" stroke="#fef08a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

        <!-- Branch Fissure 1 -->
        <path d="M 85,82 L 68,102 L 52,110" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M 85,82 L 68,102 L 52,110" stroke="#fde047" stroke-width="2" stroke-linecap="round" fill="none"/>

        <!-- Branch Fissure 2 -->
        <path d="M 125,115 L 155,110 L 175,122" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M 125,115 L 155,110 L 175,122" stroke="#fde047" stroke-width="2" stroke-linecap="round" fill="none"/>

        <!-- Molten Leaking Cheese Droplets from the Wounds -->
        <circle cx="85" cy="85" r="5" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="125" cy="118" r="6" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="115" cy="138" r="4.5" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
    </svg>`;
    saveSvg(svg, 'l5_pizza_crack.png');
}

// 11. BROKEN WINDOWSILL (720 x 240) - Weathered Oak Sill with Jagged Crystal Shards
function renderWindowsillBroken() {
    const W = 720, H = 240;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="oakTop" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#5a331c"/>
                <stop offset="35%" stop-color="#432412"/>
                <stop offset="100%" stop-color="#2a1408"/>
            </linearGradient>
            <linearGradient id="oakFront" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#3d1f0f"/>
                <stop offset="60%" stop-color="#2c1409"/>
                <stop offset="100%" stop-color="#190a03"/>
            </linearGradient>
            <linearGradient id="glassFacet" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/>
                <stop offset="45%" stop-color="#cffafe" stop-opacity="0.7"/>
                <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.45"/>
            </linearGradient>
        </defs>

        <!-- Weathered Oak Windowsill Shelf (Top edge y=95, front face y=120..220) -->
        <rect x="0" y="115" width="${W}" height="105" fill="url(#oakFront)" stroke="${INK}" stroke-width="${INK_SW}"/>
        <polygon points="0,95 ${W},95 ${W},120 0,120" fill="url(#oakTop)" stroke="${INK}" stroke-width="${INK_SW}"/>

        <!-- Woodgrain Weathering Splits -->
        <line x1="30" y1="107" x2="260" y2="107" stroke="#6b3a1d" stroke-width="3"/>
        <line x1="320" y1="106" x2="690" y2="106" stroke="#6b3a1d" stroke-width="3"/>
        <line x1="120" y1="140" x2="120" y2="195" stroke="${INK}" stroke-width="2.5"/>
        <line x1="560" y1="135" x2="560" y2="190" stroke="${INK}" stroke-width="2.5"/>

        <!-- Brass Mounting Brackets -->
        <polygon points="12,105 48,105 42,168 18,168" fill="#a87f2e" stroke="${INK}" stroke-width="2.5"/>
        <polygon points="${W - 48},105 ${W - 12},105 ${W - 18},168 ${W - 42},168" fill="#a87f2e" stroke="${INK}" stroke-width="2.5"/>

        <!-- Jagged Sharp Crystal Glass Shards along the Sill -->
        <!-- Shard Cluster 1 (Left) -->
        <polygon points="65,98 88,28 110,98" fill="url(#glassFacet)" stroke="${INK}" stroke-width="2"/>
        <polygon points="105,98 122,46 142,98" fill="url(#glassFacet)" stroke="${INK}" stroke-width="2"/>
        <polygon points="135,98 148,60 165,98" fill="url(#glassFacet)" stroke="${INK}" stroke-width="1.8"/>

        <!-- Shard Cluster 2 (Center Left) -->
        <polygon points="230,98 252,38 276,98" fill="url(#glassFacet)" stroke="${INK}" stroke-width="2"/>
        <polygon points="270,98 285,55 305,98" fill="url(#glassFacet)" stroke="${INK}" stroke-width="1.8"/>

        <!-- Shard Cluster 3 (Center Right) -->
        <polygon points="415,98 438,48 460,98" fill="url(#glassFacet)" stroke="${INK}" stroke-width="2"/>
        <polygon points="455,98 478,32 502,98" fill="url(#glassFacet)" stroke="${INK}" stroke-width="2"/>

        <!-- Shard Cluster 4 (Right) -->
        <polygon points="565,98 585,42 610,98" fill="url(#glassFacet)" stroke="${INK}" stroke-width="2"/>
        <polygon points="602,98 625,24 648,98" fill="url(#glassFacet)" stroke="${INK}" stroke-width="2"/>
    </svg>`;
    saveSvg(svg, 'l5_windowsill_broken.png');
}

function main() {
    console.log('Rendering thematic Bakery FX and Splats...');
    renderBurgerSplat();
    renderPizzaSplat();
    renderFriesSplat();
    renderColaBurst();
    renderColaPuddle();
    renderColaRadius();
    renderDangerRing();
    renderHitImpact();
    renderMissPuff();
    renderPizzaCrack();
    renderWindowsillBroken();
    console.log('All Bakery FX and Splats rendered successfully!');
}

main();
