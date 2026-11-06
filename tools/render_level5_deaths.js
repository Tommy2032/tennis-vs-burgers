// tools/render_level5_deaths.js
// Renders juicy comic cartoon destruction flipbooks for Level 5 fast-food enemies:
// - Burger Die (0-3)
// - Fries Die (0-3)
// - Pizza Die (0-3)
// - Cola Die (0-3)

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const OUT = path.join(__dirname, '..', 'assets', 'level5');
fs.mkdirSync(OUT, { recursive: true });

function save(svg, filename) {
    const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
    const pngData = resvg.render().asPng();
    const dest = path.join(OUT, filename);
    fs.writeFileSync(dest, pngData);
    console.log('Saved:', filename);
}

const INK = '#1c1f2e';
const W = 160;
const H = 160;
const cx = 80;
const cy = 80;

// ═══════════════════════════════════════════════════════════════════════════════
// 1. BURGER DESTRUCTION (4 FRAMES)
// ═══════════════════════════════════════════════════════════════════════════════
function renderBurgerDie(f) {
    let inner = '';
    if (f === 0) {
        // Frame 0: Impact squash! Cork embedded, eyes shock X_X, compressed body
        inner = `
        <!-- Impact Flash Star -->
        <polygon points="80,20 92,60 135,45 105,78 145,100 102,110 115,148 80,125 45,148 58,110 15,100 55,78 25,45 68,60"
                 fill="#ffeb3b" opacity="0.85" stroke="#f57f17" stroke-width="3"/>
        <!-- Squashed Burger -->
        <g transform="translate(80, 95) scale(1.35, 0.65) translate(-80, -85)">
            <!-- Bun Bottom -->
            <ellipse cx="80" cy="115" rx="52" ry="16" fill="#dc8d2c" stroke="${INK}" stroke-width="3"/>
            <!-- Patty -->
            <ellipse cx="80" cy="102" rx="55" ry="16" fill="#4e3120" stroke="${INK}" stroke-width="3"/>
            <!-- Cheese drip -->
            <path d="M 35 95 L 125 95 L 115 112 L 95 102 L 75 116 L 50 102 Z" fill="#facc15" stroke="${INK}" stroke-width="2"/>
            <!-- Top Bun -->
            <path d="M 28 92 C 28 60 52 42 80 42 C 108 42 132 60 132 92 Q 80 98 28 92 Z" fill="#f6b85a" stroke="${INK}" stroke-width="3.5"/>
            <!-- Shocked X_X Eyes -->
            <g stroke="#991b1b" stroke-width="4.5" stroke-linecap="round">
                <line x1="55" y1="65" x2="71" y2="81"/><line x1="71" y1="65" x2="55" y2="81"/>
                <line x1="89" y1="65" x2="105" y2="81"/><line x1="105" y1="65" x2="89" y2="81"/>
            </g>
            <!-- Shock O Mouth -->
            <ellipse cx="80" cy="88" rx="10" ry="6" fill="#300d07" stroke="${INK}" stroke-width="2"/>
        </g>
        `;
    } else if (f === 1) {
        // Frame 1: Pop apart! Bun launches upward, patty flips, sauce squirts
        inner = `
        <!-- Eruption shock burst -->
        <circle cx="80" cy="80" r="65" fill="#ff9800" opacity="0.35"/>
        <polygon points="80,10 95,55 145,35 112,75 155,95 110,112 125,155 80,128 35,155 50,112 5,95 48,75 15,35 65,55"
                 fill="#ffffff" opacity="0.9" stroke="#ffb74d" stroke-width="2.5"/>
        <!-- Top Bun flying up and tilted -->
        <g transform="translate(76, 32) rotate(-14) translate(-76, -32)">
            <path d="M 32 45 C 32 20 52 8 76 8 C 100 8 120 20 120 45 Q 76 50 32 45 Z" fill="#f6b85a" stroke="${INK}" stroke-width="3"/>
            <ellipse cx="58" cy="22" rx="2.5" ry="1.4" fill="#fff7db"/>
            <ellipse cx="85" cy="18" rx="2.5" ry="1.4" fill="#fff7db"/>
            <ellipse cx="102" cy="28" rx="2.5" ry="1.4" fill="#fff7db"/>
        </g>
        <!-- Patty flipping sideways -->
        <g transform="translate(85, 78) rotate(16) translate(-85, -78)">
            <ellipse cx="85" cy="78" rx="46" ry="13" fill="#4e3120" stroke="${INK}" stroke-width="3"/>
        </g>
        <!-- Melting Cheese tearing apart -->
        <path d="M 50 75 Q 70 88 85 75 Q 95 95 115 80 Q 95 88 75 80 Z" fill="#facc15" stroke="${INK}" stroke-width="2"/>
        <!-- Bottom Bun dropping -->
        <ellipse cx="80" cy="125" rx="48" ry="14" fill="#dc8d2c" stroke="${INK}" stroke-width="3"/>
        <!-- Flying Ketchup Droplets -->
        <circle cx="35" cy="55" r="6" fill="#dc2626" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="125" cy="52" r="7" fill="#dc2626" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="138" cy="85" r="5" fill="#dc2626" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="22" cy="90" r="5" fill="#dc2626" stroke="${INK}" stroke-width="1.5"/>
        <!-- Lettuce Shreds -->
        <path d="M 28 68 Q 42 62 48 72 Q 35 78 28 68 Z" fill="#8ccf5c" stroke="${INK}" stroke-width="1.8"/>
        <path d="M 112 66 Q 128 60 134 70 Q 120 76 112 66 Z" fill="#8ccf5c" stroke="${INK}" stroke-width="1.8"/>
        `;
    } else if (f === 2) {
        // Frame 2: Deconstruction blast! Ingredients flying far outward
        inner = `
        <!-- Expanding ring -->
        <circle cx="80" cy="80" r="68" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="8 6" opacity="0.8"/>
        <!-- Top Bun High Left -->
        <g transform="translate(42, 22) rotate(-35) scale(0.85) translate(-42, -22)">
            <path d="M 12 32 C 12 12 30 2 42 2 C 60 2 72 12 72 32 Z" fill="#f6b85a" stroke="${INK}" stroke-width="2.5"/>
        </g>
        <!-- Bottom Bun Low Right -->
        <g transform="translate(122, 132) rotate(28) scale(0.85) translate(-122, -132)">
            <ellipse cx="122" cy="132" rx="36" ry="11" fill="#dc8d2c" stroke="${INK}" stroke-width="2.5"/>
        </g>
        <!-- Patty tumbling right -->
        <g transform="translate(126, 52) rotate(42) scale(0.8) translate(-126, -52)">
            <ellipse cx="126" cy="52" rx="38" ry="11" fill="#4e3120" stroke="${INK}" stroke-width="2.5"/>
        </g>
        <!-- Ketchup Splatter in Center -->
        <path d="M 72 72 Q 80 50 88 72 Q 105 75 92 88 Q 98 108 80 95 Q 62 108 68 88 Q 50 78 72 72 Z"
              fill="#ef4444" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="80" cy="82" r="5" fill="#fef08a"/>
        <!-- Flying crumbs -->
        <circle cx="28" cy="45" r="3" fill="#dc8d2c"/>
        <circle cx="38" cy="98" r="4" fill="#4e3120"/>
        <circle cx="140" cy="100" r="3.5" fill="#dc8d2c"/>
        <circle cx="108" cy="22" r="3" fill="#facc15"/>
        <circle cx="58" cy="135" r="3.5" fill="#8ccf5c"/>
        `;
    } else {
        // Frame 3: Dissipating comic smoke puff & ketchup splat
        inner = `
        <!-- Smoke Cloudlets -->
        <ellipse cx="62" cy="74" rx="22" ry="18" fill="#f1f5f9" opacity="0.85" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="98" cy="72" rx="20" ry="16" fill="#f1f5f9" opacity="0.85" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="80" cy="62" rx="24" ry="20" fill="#f8fafc" opacity="0.9" stroke="${INK}" stroke-width="2.4"/>
        <ellipse cx="80" cy="92" rx="26" ry="16" fill="#f1f5f9" opacity="0.85" stroke="${INK}" stroke-width="2.2"/>
        <!-- Little comic smoke swirls -->
        <path d="M 52 74 Q 60 68 64 76" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>
        <path d="M 92 68 Q 100 64 104 72" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>
        <!-- Tiny fading sparks -->
        <polygon points="80,32 83,40 91,40 85,45 87,53 80,48 73,53 75,45 69,40 77,40" fill="#ffeb3b"/>
        <polygon points="125,75 127,80 133,80 128,84 130,90 125,86 120,90 122,84 117,80 123,80" fill="#ff9800"/>
        <polygon points="35,82 37,87 43,87 38,91 40,97 35,93 30,97 32,91 27,87 33,87" fill="#ffeb3b"/>
        `;
    }

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="blastBg" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.8"/>
                <stop offset="60%" stop-color="#ffb74d" stop-opacity="0.3"/>
                <stop offset="100%" stop-color="#ff9800" stop-opacity="0"/>
            </radialGradient>
        </defs>
        ${inner}
    </svg>`;
    save(svg, `burger_die_${f}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 2. FRENCH FRIES DESTRUCTION (4 FRAMES)
// ═══════════════════════════════════════════════════════════════════════════════
function renderFriesDie(f) {
    let inner = '';
    if (f === 0) {
        // Frame 0: Carton squashed & creased, eyes bulge
        inner = `
        <polygon points="80,18 94,58 138,42 108,76 148,98 104,110 118,148 80,126 42,148 56,110 12,98 52,76 22,42 66,58"
                 fill="#ffeb3b" opacity="0.85" stroke="#f57f17" stroke-width="3"/>
        <!-- Squashed red carton -->
        <g transform="translate(80, 95) scale(1.3, 0.7) translate(-80, -90)">
            <path d="M 40 50 L 120 50 L 105 130 L 55 130 Z" fill="#dc2626" stroke="${INK}" stroke-width="3.5"/>
            <!-- Bulging X_X eyes -->
            <ellipse cx="62" cy="85" rx="14" ry="12" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
            <ellipse cx="98" cy="85" rx="14" ry="12" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
            <g stroke="#991b1b" stroke-width="4" stroke-linecap="round">
                <line x1="56" y1="79" x2="68" y2="91"/><line x1="68" y1="79" x2="56" y2="91"/>
                <line x1="92" y1="79" x2="104" y2="91"/><line x1="104" y1="79" x2="92" y2="91"/>
            </g>
            <!-- Squeezed Fries Top -->
            <rect x="52" y="25" width="10" height="35" rx="3" fill="#e3a62c" stroke="${INK}" stroke-width="2"/>
            <rect x="66" y="18" width="10" height="42" rx="3" fill="#facc15" stroke="${INK}" stroke-width="2"/>
            <rect x="80" y="16" width="10" height="44" rx="3" fill="#facc15" stroke="${INK}" stroke-width="2"/>
            <rect x="94" y="24" width="10" height="36" rx="3" fill="#e3a62c" stroke="${INK}" stroke-width="2"/>
        </g>
        `;
    } else if (f === 1) {
        // Frame 1: Carton splits open! Fountain of fries rockets into sky!
        inner = `
        <circle cx="80" cy="85" r="62" fill="#ffeb3b" opacity="0.35"/>
        <!-- Torn red carton sides pulling apart -->
        <g transform="translate(45, 105) rotate(-22) translate(-45, -105)">
            <path d="M 30 75 L 60 70 L 52 135 L 25 130 Z" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
        </g>
        <g transform="translate(115, 105) rotate(22) translate(-115, -105)">
            <path d="M 100 70 L 130 75 L 135 130 L 108 135 Z" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
        </g>
        <!-- Geyser of golden fries radiating upward -->
        <!-- Center high fries -->
        <rect x="75" y="6" width="9" height="52" rx="2.5" fill="#facc15" stroke="${INK}" stroke-width="2.4" transform="rotate(-4 79 32)"/>
        <rect x="86" y="8" width="9" height="50" rx="2.5" fill="#e3a62c" stroke="${INK}" stroke-width="2.4" transform="rotate(8 90 33)"/>
        <!-- Left fan fries -->
        <rect x="52" y="18" width="9" height="48" rx="2.5" fill="#facc15" stroke="${INK}" stroke-width="2.4" transform="rotate(-24 56 42)"/>
        <rect x="35" y="32" width="9" height="44" rx="2.5" fill="#e3a62c" stroke="${INK}" stroke-width="2.4" transform="rotate(-44 39 54)"/>
        <!-- Right fan fries -->
        <rect x="100" y="18" width="9" height="48" rx="2.5" fill="#facc15" stroke="${INK}" stroke-width="2.4" transform="rotate(24 104 42)"/>
        <rect x="116" y="32" width="9" height="44" rx="2.5" fill="#e3a62c" stroke="${INK}" stroke-width="2.4" transform="rotate(44 120 54)"/>
        <!-- Ketchup Splash Star in Center -->
        <path d="M 72 75 Q 80 58 88 75 Q 102 78 92 88 Q 98 104 80 94 Q 62 104 68 88 Q 58 78 72 75 Z"
              fill="#dc2626" stroke="${INK}" stroke-width="2.2"/>
        `;
    } else if (f === 2) {
        // Frame 2: Fireworks of tumbling fry sticks everywhere
        inner = `
        <circle cx="80" cy="80" r="68" fill="none" stroke="#facc15" stroke-width="3.5" stroke-dasharray="8 6"/>
        <!-- Tumbling fry sticks in 360 degrees -->
        <g transform="translate(30, 28) rotate(-55)"><rect x="-4" y="-22" width="8" height="44" rx="2" fill="#facc15" stroke="${INK}" stroke-width="2"/></g>
        <g transform="translate(82, 18) rotate(15)"><rect x="-4" y="-22" width="8" height="44" rx="2" fill="#e3a62c" stroke="${INK}" stroke-width="2"/></g>
        <g transform="translate(132, 32) rotate(60)"><rect x="-4" y="-22" width="8" height="44" rx="2" fill="#facc15" stroke="${INK}" stroke-width="2"/></g>
        <g transform="translate(142, 88) rotate(95)"><rect x="-4" y="-20" width="8" height="40" rx="2" fill="#e3a62c" stroke="${INK}" stroke-width="2"/></g>
        <g transform="translate(125, 135) rotate(140)"><rect x="-4" y="-20" width="8" height="40" rx="2" fill="#facc15" stroke="${INK}" stroke-width="2"/></g>
        <g transform="translate(75, 142) rotate(185)"><rect x="-4" y="-20" width="8" height="40" rx="2" fill="#e3a62c" stroke="${INK}" stroke-width="2"/></g>
        <g transform="translate(25, 128) rotate(225)"><rect x="-4" y="-20" width="8" height="40" rx="2" fill="#facc15" stroke="${INK}" stroke-width="2"/></g>
        <g transform="translate(18, 75) rotate(280)"><rect x="-4" y="-20" width="8" height="40" rx="2" fill="#facc15" stroke="${INK}" stroke-width="2"/></g>
        <!-- Center ketchup splat & crumbs -->
        <circle cx="80" cy="80" r="14" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
        <circle cx="80" cy="80" r="6" fill="#fef08a"/>
        `;
    } else {
        // Frame 3: Dispersing smoke ring and falling salt/crumbs
        inner = `
        <ellipse cx="60" cy="72" rx="22" ry="18" fill="#f8fafc" opacity="0.85" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="100" cy="70" rx="20" ry="16" fill="#f8fafc" opacity="0.85" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="80" cy="88" rx="24" ry="16" fill="#f1f5f9" opacity="0.9" stroke="${INK}" stroke-width="2.2"/>
        <!-- Golden crumb specks -->
        <circle cx="45" cy="40" r="3" fill="#e3a62c"/>
        <circle cx="118" cy="42" r="3.5" fill="#facc15"/>
        <circle cx="132" cy="85" r="3" fill="#e3a62c"/>
        <circle cx="28" cy="92" r="3" fill="#facc15"/>
        <circle cx="78" cy="130" r="3.5" fill="#e3a62c"/>
        <polygon points="80,48 83,54 89,54 84,58 86,64 80,60 74,64 76,58 71,54 77,54" fill="#facc15"/>
        `;
    }

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    save(svg, `fries_die_${f}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 3. PIZZA DESTRUCTION (4 FRAMES)
// ═══════════════════════════════════════════════════════════════════════════════
function renderPizzaDie(f) {
    let inner = '';
    if (f === 0) {
        // Frame 0: Heavy fracture! Lightning crack down center, dizzy spiral eyes
        inner = `
        <polygon points="80,18 94,56 138,40 108,76 150,96 106,110 118,148 80,126 42,148 54,110 10,96 52,76 22,40 66,56"
                 fill="#ff9800" opacity="0.85" stroke="#e65100" stroke-width="3"/>
        <!-- Round Pizza with big jagged fracture -->
        <g transform="translate(80, 85)">
            <!-- Outer Golden Crust -->
            <circle cx="0" cy="0" r="54" fill="#d97706" stroke="${INK}" stroke-width="3.5"/>
            <!-- Melted Cheese Layer -->
            <circle cx="0" cy="0" r="46" fill="#fef08a" stroke="${INK}" stroke-width="2"/>
            <!-- Dizzy Spiral Eyes -->
            <ellipse cx="-18" cy="-8" rx="11" ry="12" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="18" cy="-8" rx="11" ry="12" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <!-- Spiral coils -->
            <path d="M -18 -8 m -6 0 a 6 6 0 1 0 12 0 a 4 4 0 1 0 -8 0 a 2 2 0 1 0 4 0" fill="none" stroke="${INK}" stroke-width="2"/>
            <path d="M 18 -8 m -6 0 a 6 6 0 1 0 12 0 a 4 4 0 1 0 -8 0 a 2 2 0 1 0 4 0" fill="none" stroke="${INK}" stroke-width="2"/>
            <!-- Pepperoni slices -->
            <circle cx="-24" cy="18" r="9" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
            <circle cx="22" cy="18" r="9" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
            <circle cx="0" cy="28" r="8" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
            <!-- Jagged Lightning Fracture Crack down center -->
            <path d="M 0 -54 L -6 -24 L 8 4 L -5 26 L 4 54" fill="none" stroke="#450a0a" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M 0 -54 L -6 -24 L 8 4 L -5 26 L 4 54" fill="none" stroke="#facc15" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        `;
    } else if (f === 1) {
        // Frame 1: Snaps into 3 triangular slices separating with stretching cheese strings!
        inner = `
        <circle cx="80" cy="80" r="65" fill="#fef08a" opacity="0.35"/>
        <!-- Stretching gooey cheese strings connecting center -->
        <path d="M 52 58 Q 80 75 108 58 Q 95 90 80 115 Q 65 90 52 58 Z" fill="#fef08a" stroke="#d97706" stroke-width="2.5"/>
        <!-- Slice 1: Top Left -->
        <g transform="translate(48, 48) rotate(-18) translate(-48, -48)">
            <path d="M 48 48 L 18 18 Q 48 6 75 18 Z" fill="#d97706" stroke="${INK}" stroke-width="3"/>
            <path d="M 48 46 L 24 24 Q 48 14 68 24 Z" fill="#fef08a" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="46" cy="26" r="8" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
        </g>
        <!-- Slice 2: Top Right -->
        <g transform="translate(112, 48) rotate(18) translate(-112, -48)">
            <path d="M 112 48 L 85 18 Q 112 6 142 18 Z" fill="#d97706" stroke="${INK}" stroke-width="3"/>
            <path d="M 112 46 L 92 24 Q 112 14 134 24 Z" fill="#fef08a" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="114" cy="26" r="8" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
        </g>
        <!-- Slice 3: Bottom Center -->
        <g transform="translate(80, 118) rotate(4) translate(-80, -118)">
            <path d="M 80 82 L 48 128 Q 80 148 112 128 Z" fill="#d97706" stroke="${INK}" stroke-width="3"/>
            <path d="M 80 86 L 54 124 Q 80 140 106 124 Z" fill="#fef08a" stroke="${INK}" stroke-width="1.8"/>
            <circle cx="80" cy="116" r="8" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
        </g>
        <!-- Flying Pepperoni -->
        <ellipse cx="26" cy="72" rx="9" ry="5" fill="#dc2626" stroke="${INK}" stroke-width="1.8" transform="rotate(-30 26 72)"/>
        <ellipse cx="134" cy="72" rx="9" ry="5" fill="#dc2626" stroke="${INK}" stroke-width="1.8" transform="rotate(30 134 72)"/>
        `;
    } else if (f === 2) {
        // Frame 2: Cheese snaps! Slices fling outward, pepperoni disks fly!
        inner = `
        <circle cx="80" cy="80" r="70" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="7 5"/>
        <!-- Snapped cheese droplets in center -->
        <path d="M 76 68 Q 80 62 84 68 Q 80 84 76 68 Z" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
        <path d="M 68 84 Q 62 88 68 92 Q 84 88 68 84 Z" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
        <path d="M 88 88 Q 96 92 88 96 Q 84 90 88 88 Z" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>
        <!-- Slice 1 flying top-left -->
        <g transform="translate(24, 26) rotate(-45) scale(0.8)"><path d="M 30 30 L 10 10 Q 30 0 50 10 Z" fill="#d97706" stroke="${INK}" stroke-width="2.5"/><circle cx="30" cy="15" r="6" fill="#dc2626"/></g>
        <!-- Slice 2 flying top-right -->
        <g transform="translate(136, 26) rotate(45) scale(0.8)"><path d="M 30 30 L 10 10 Q 30 0 50 10 Z" fill="#d97706" stroke="${INK}" stroke-width="2.5"/><circle cx="30" cy="15" r="6" fill="#dc2626"/></g>
        <!-- Slice 3 flying bottom -->
        <g transform="translate(80, 138) rotate(180) scale(0.8)"><path d="M 30 30 L 10 10 Q 30 0 50 10 Z" fill="#d97706" stroke="${INK}" stroke-width="2.5"/><circle cx="30" cy="15" r="6" fill="#dc2626"/></g>
        <!-- Pepperoni Frisbees flying outward -->
        <g transform="translate(20, 95) rotate(-25)"><ellipse cx="0" cy="0" rx="10" ry="5" fill="#dc2626" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="0" r="2" fill="#fca5a5"/></g>
        <g transform="translate(140, 95) rotate(25)"><ellipse cx="0" cy="0" rx="10" ry="5" fill="#dc2626" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="0" r="2" fill="#fca5a5"/></g>
        <!-- Sauce splat center -->
        <circle cx="80" cy="80" r="10" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
        `;
    } else {
        // Frame 3: Crust dust & smoke cloud
        inner = `
        <ellipse cx="62" cy="74" rx="20" ry="16" fill="#f8fafc" opacity="0.85" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="98" cy="72" rx="22" ry="18" fill="#f8fafc" opacity="0.85" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="80" cy="86" rx="24" ry="16" fill="#f1f5f9" opacity="0.9" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="35" cy="45" r="3" fill="#d97706"/>
        <circle cx="125" cy="48" r="3.5" fill="#dc2626"/>
        <circle cx="135" cy="102" r="3" fill="#d97706"/>
        <circle cx="25" cy="105" r="3" fill="#fef08a"/>
        <circle cx="80" cy="132" r="3.5" fill="#d97706"/>
        <polygon points="80,50 82,55 88,55 83,59 85,65 80,61 75,65 77,59 72,55 78,55" fill="#ff9800"/>
        `;
    }

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    save(svg, `pizza_die_${f}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 4. COCA-COLA / SODA BOTTLE DESTRUCTION (4 FRAMES)
// ═══════════════════════════════════════════════════════════════════════════════
function renderColaDie(f) {
    let inner = '';
    if (f === 0) {
        // Frame 0: High pressure pop! Crown cap rockets upward with white vapor jet, bottle bulges!
        inner = `
        <polygon points="80,10 95,48 140,32 110,68 152,90 108,105 120,145 80,122 40,145 52,105 8,90 50,68 20,32 65,48"
                 fill="#38bdf8" opacity="0.85" stroke="#0284c7" stroke-width="3"/>
        <!-- Rocketing Silver Crown Cap with vapor trail -->
        <line x1="80" y1="28" x2="80" y2="55" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="80" cy="16" rx="14" ry="6" fill="#e2e8f0" stroke="${INK}" stroke-width="2.5"/>
        <!-- Pressurized bulging bottle -->
        <g transform="translate(80, 95) scale(1.2, 0.85) translate(-80, -95)">
            <!-- Glass Bottle Body -->
            <path d="M 68 55 C 60 70 52 90 52 115 C 52 135 62 142 80 142 C 98 142 108 135 108 115 C 108 90 100 70 92 55 Z"
                  fill="#2b1108" stroke="${INK}" stroke-width="3.5"/>
            <!-- Red label without text -->
            <path d="M 53 85 C 53 78 107 78 107 85 L 107 115 C 107 122 53 122 53 115 Z" fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
            <!-- White wave swoop on label -->
            <path d="M 54 100 Q 75 88 106 102" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
            <!-- Bugged out X_X eyes on label -->
            <g stroke="#ffffff" stroke-width="3.8" stroke-linecap="round">
                <line x1="62" y1="88" x2="72" y2="98"/><line x1="72" y1="88" x2="62" y2="98"/>
                <line x1="88" y1="88" x2="98" y2="98"/><line x1="98" y1="88" x2="88" y2="98"/>
            </g>
        </g>
        `;
    } else if (f === 1) {
        // Frame 1: Glass cracks! Massive geyser fountain of dark brown fizzy cola & white foam erupts!
        inner = `
        <!-- Eruption Glow -->
        <circle cx="80" cy="75" r="65" fill="#f97316" opacity="0.3"/>
        <!-- Giant Fountain Geyser of foamy cola shooting straight up and fanning out -->
        <path d="M 68 85 C 45 40 35 10 55 5 C 70 2 75 35 80 45 C 85 35 90 2 105 5 C 125 10 115 40 92 85 Z"
              fill="#3b1508" stroke="${INK}" stroke-width="3"/>
        <!-- Foamy Cream Head on Geyser -->
        <path d="M 45 15 Q 60 0 75 8 Q 80 0 88 6 Q 102 -2 115 12 Q 100 24 80 18 Q 60 22 45 15 Z"
              fill="#fef3c7" stroke="${INK}" stroke-width="2.5"/>
        <!-- Flying Crown Cap way up high -->
        <g transform="translate(118, 12) rotate(48)"><ellipse cx="0" cy="0" rx="11" ry="5" fill="#e2e8f0" stroke="${INK}" stroke-width="2"/></g>
        <!-- Fracturing Bottle Base -->
        <g transform="translate(80, 115)">
            <path d="M -26 -15 L -26 24 C -26 32 26 32 26 24 L 26 -15 Z" fill="#2b1108" stroke="${INK}" stroke-width="3"/>
            <!-- Glass crack lines -->
            <path d="M -15 -10 L -4 10 L 8 -5 L 14 18" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
        </g>
        <!-- Bubbles everywhere -->
        <circle cx="48" cy="38" r="6" fill="#fef3c7" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="112" cy="42" r="7" fill="#fef3c7" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="32" cy="62" r="5" fill="#fef3c7" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="128" cy="65" r="5" fill="#fef3c7" stroke="${INK}" stroke-width="1.5"/>
        `;
    } else if (f === 2) {
        // Frame 2: Bottle explodes into shards & label confetti! Giant foamy splash!
        inner = `
        <circle cx="80" cy="80" r="68" fill="none" stroke="#0ea5e9" stroke-width="3" stroke-dasharray="8 6"/>
        <!-- Giant expanding foamy cola splash -->
        <path d="M 60 55 Q 80 32 100 55 Q 128 50 120 78 Q 142 98 122 118 Q 100 135 80 125 Q 58 135 38 118 Q 18 98 40 78 Q 32 50 60 55 Z"
              fill="#3b1508" stroke="${INK}" stroke-width="3"/>
        <!-- Foamy cream patches -->
        <ellipse cx="80" cy="80" rx="32" ry="22" fill="#fef3c7" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="65" cy="72" r="8" fill="#ffffff"/>
        <circle cx="95" cy="75" r="9" fill="#ffffff"/>
        <!-- Flying Glass Shards (translucent cyan) -->
        <polygon points="25,35 38,42 32,54" fill="#7dd3fc" stroke="${INK}" stroke-width="1.8"/>
        <polygon points="128,32 142,42 135,55" fill="#7dd3fc" stroke="${INK}" stroke-width="1.8"/>
        <polygon points="22,105 35,115 26,128" fill="#7dd3fc" stroke="${INK}" stroke-width="1.8"/>
        <polygon points="132,110 144,122 130,132" fill="#7dd3fc" stroke="${INK}" stroke-width="1.8"/>
        <!-- Flying red label confetti -->
        <rect x="45" y="24" width="12" height="7" rx="1.5" fill="#dc2626" transform="rotate(-25 51 27)"/>
        <rect x="108" y="22" width="12" height="7" rx="1.5" fill="#dc2626" transform="rotate(35 114 25)"/>
        <rect x="76" y="135" width="14" height="8" rx="1.5" fill="#dc2626" transform="rotate(12 83 139)"/>
        <!-- Flying sneakers -->
        <g transform="translate(18, 80) rotate(-40)"><ellipse cx="0" cy="0" rx="9" ry="5.5" fill="#18181b" stroke="${INK}" stroke-width="1.8"/><ellipse cx="0" cy="3" rx="8" ry="1.8" fill="#ffffff"/></g>
        <g transform="translate(142, 80) rotate(40)"><ellipse cx="0" cy="0" rx="9" ry="5.5" fill="#18181b" stroke="${INK}" stroke-width="1.8"/><ellipse cx="0" cy="3" rx="8" ry="1.8" fill="#ffffff"/></g>
        `;
    } else {
        // Frame 3: Fizzy foam bubbles & sparkling effervescence
        inner = `
        <ellipse cx="62" cy="74" rx="22" ry="18" fill="#fef3c7" opacity="0.9" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="98" cy="72" rx="20" ry="16" fill="#fef3c7" opacity="0.9" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="80" cy="88" rx="26" ry="18" fill="#fffbeb" opacity="0.95" stroke="${INK}" stroke-width="2.2"/>
        <!-- Fizzy micro-bubbles rising -->
        <circle cx="48" cy="45" r="4" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="112" cy="48" r="4.5" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="80" cy="35" r="3.5" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="35" cy="85" r="3" fill="#fef3c7"/>
        <circle cx="125" cy="88" r="3" fill="#fef3c7"/>
        <circle cx="80" cy="125" r="4" fill="#3b1508"/>
        <!-- Star glints -->
        <polygon points="80,52 82,56 86,56 83,59 84,63 80,60 76,63 77,59 74,56 78,56" fill="#38bdf8"/>
        <polygon points="105,62 107,66 111,66 108,69 109,73 105,70 101,73 102,69 99,66 103,66" fill="#38bdf8"/>
        `;
    }

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    save(svg, `cola_die_${f}.png`);
}

for (let i = 0; i < 4; i++) {
    renderBurgerDie(i);
    renderFriesDie(i);
    renderPizzaDie(i);
    renderColaDie(i);
}

console.log('All 16 Level 5 destruction flipbook frames rendered successfully!');
