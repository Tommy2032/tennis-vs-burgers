// tools/render_level5_deaths.js
// Renders juicy comic cartoon destruction flipbooks for Level 5 fast-food enemies:
// - Burger Die (0-5): Deconstructing layers, bun blow-off, flying tomato, pickles, lettuce, patty chunks, ketchup splat
// - Fries Die (0-5): Carton split, golden fry fireworks, salt crystals, ketchup burst
// - Pizza Die (0-5): Crust fracture, mozzarella web snap, toppings (pepperoni, olives, bell peppers, mushrooms) flying off to the sides!
// - Cola Die (0-5): Pressure swelling, cap rocket, bottle bursting in half, geyser fountain, and actively spilling/leaking fizzing puddle!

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
const W = 180;
const H = 180;

// ═══════════════════════════════════════════════════════════════════════════════
// 1. BURGER DESTRUCTION (6 FRAMES: DECONSTRUCTION & SAUCE SPLAT)
// ═══════════════════════════════════════════════════════════════════════════════
function renderBurgerDie(f) {
    let inner = '';
    if (f === 0) {
        // Frame 0: Impact squash! Cork embedded in bun, eyes shock X_X, squirt jets
        inner = `
        <!-- Impact Flash Star -->
        <polygon points="90,15 104,65 155,45 120,85 165,110 115,122 130,165 90,138 50,165 65,122 15,110 60,85 25,45 76,65"
                 fill="#ffeb3b" opacity="0.9" stroke="#f57f17" stroke-width="3"/>
        <!-- Embedded cork projectile with impact lines -->
        <g transform="translate(90, 42) rotate(-12)">
            <ellipse cx="0" cy="0" rx="8" ry="12" fill="#c29060" stroke="${INK}" stroke-width="2"/>
            <line x1="-12" y1="-14" x2="-2" y2="-4" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="12" y1="-14" x2="2" y2="-4" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        <!-- Squashed Burger Body -->
        <g transform="translate(90, 110) scale(1.35, 0.65) translate(-90, -100)">
            <!-- Bottom Bun -->
            <ellipse cx="90" cy="125" rx="55" ry="16" fill="#dc8d2c" stroke="${INK}" stroke-width="3.2"/>
            <!-- Juicy Patty -->
            <ellipse cx="90" cy="110" rx="58" ry="16" fill="#451a03" stroke="${INK}" stroke-width="3.2"/>
            <!-- Cheese Drip -->
            <path d="M 42 104 L 138 104 L 126 120 L 105 110 L 82 124 L 56 110 Z" fill="#facc15" stroke="${INK}" stroke-width="2.2"/>
            <!-- Top Bun -->
            <path d="M 35 100 C 35 65 60 46 90 46 C 120 46 145 65 145 100 Q 90 106 35 100 Z" fill="#f6b85a" stroke="${INK}" stroke-width="3.5"/>
            <!-- Sesame seeds -->
            <ellipse cx="70" cy="62" rx="3" ry="1.6" fill="#fffbeb"/>
            <ellipse cx="92" cy="56" rx="3" ry="1.6" fill="#fffbeb"/>
            <ellipse cx="112" cy="65" rx="3" ry="1.6" fill="#fffbeb"/>
            <!-- Shocked X_X Eyes -->
            <g stroke="#dc2626" stroke-width="4.8" stroke-linecap="round">
                <line x1="62" y1="72" x2="78" y2="88"/><line x1="78" y1="72" x2="62" y2="88"/>
                <line x1="102" y1="72" x2="118" y2="88"/><line x1="118" y1="72" x2="102" y2="88"/>
            </g>
            <!-- Shocked O Mouth -->
            <ellipse cx="90" cy="95" rx="11" ry="7" fill="#300d07" stroke="${INK}" stroke-width="2.2"/>
            <ellipse cx="90" cy="98" rx="6" ry="3" fill="#dc2626"/>
        </g>
        <!-- Squirting sauce jets on sides -->
        <path d="M 32 105 Q 15 95 18 115 Q 26 110 30 112 Z" fill="#dc2626" stroke="${INK}" stroke-width="1.8"/>
        <path d="M 148 105 Q 165 95 162 115 Q 154 110 150 112 Z" fill="#eab308" stroke="${INK}" stroke-width="1.8"/>
        `;
    } else if (f === 1) {
        // Frame 1: Explosion & separation! Bun blasts up-left, patty tilts, tomato & pickles peel out!
        inner = `
        <circle cx="90" cy="90" r="75" fill="#ff9800" opacity="0.3"/>
        <polygon points="90,10 108,60 162,38 126,82 172,106 122,125 138,172 90,142 42,172 58,125 8,106 54,82 18,38 72,60"
                 fill="#ffffff" opacity="0.85" stroke="#f59e0b" stroke-width="2.8"/>
        <!-- Top Bun flying up-left with trail of sesame seeds -->
        <g transform="translate(68, 38) rotate(-22) translate(-68, -38)">
            <path d="M 22 52 C 22 24 44 10 70 10 C 96 10 118 24 118 52 Q 70 58 22 52 Z" fill="#f6b85a" stroke="${INK}" stroke-width="3.5"/>
            <ellipse cx="48" cy="26" rx="3.2" ry="1.7" fill="#fffbeb"/>
            <ellipse cx="72" cy="20" rx="3.2" ry="1.7" fill="#fffbeb"/>
            <ellipse cx="94" cy="30" rx="3.2" ry="1.7" fill="#fffbeb"/>
        </g>
        <!-- Shedding sesame seeds flying mid-air -->
        <ellipse cx="92" cy="25" rx="3" ry="1.6" fill="#fffbeb" stroke="${INK}" stroke-width="1"/>
        <ellipse cx="106" cy="38" rx="3" ry="1.6" fill="#fffbeb" stroke="${INK}" stroke-width="1"/>
        <!-- Juicy Red Tomato Slice peeling out to the right -->
        <g transform="translate(132, 58) rotate(26) translate(-132, -58)">
            <ellipse cx="132" cy="58" rx="28" ry="12" fill="#ef4444" stroke="${INK}" stroke-width="2.5"/>
            <ellipse cx="132" cy="58" rx="20" ry="7" fill="#dc2626"/>
            <circle cx="126" cy="58" r="2.2" fill="#fef08a"/><circle cx="138" cy="58" r="2.2" fill="#fef08a"/>
        </g>
        <!-- Crispy Pickles & Curly Lettuce flying left -->
        <g transform="translate(42, 82) rotate(-32) translate(-42, -82)">
            <!-- Pickle chip -->
            <ellipse cx="42" cy="82" rx="16" ry="10" fill="#65a30d" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="42" cy="82" rx="10" ry="6" fill="#84cc16"/>
        </g>
        <path d="M 24 64 Q 40 56 46 68 Q 32 76 24 64 Z" fill="#4ade80" stroke="${INK}" stroke-width="2"/>
        <!-- Juicy Beef Patty tilting in center with grill marks -->
        <g transform="translate(95, 92) rotate(16) translate(-95, -92)">
            <ellipse cx="95" cy="92" rx="52" ry="15" fill="#451a03" stroke="${INK}" stroke-width="3.5"/>
            <line x1="65" y1="90" x2="80" y2="94" stroke="#291003" stroke-width="3" stroke-linecap="round"/>
            <line x1="88" y1="89" x2="105" y2="93" stroke="#291003" stroke-width="3" stroke-linecap="round"/>
            <line x1="112" y1="88" x2="126" y2="92" stroke="#291003" stroke-width="3" stroke-linecap="round"/>
        </g>
        <!-- Gooey Cheddar Cheese stretching between bun and patty -->
        <path d="M 55 68 Q 80 88 95 72 Q 110 102 128 85 Q 105 92 80 82 Z" fill="#facc15" stroke="${INK}" stroke-width="2.2"/>
        <!-- Bottom Bun dropping down -->
        <g transform="translate(90, 142) rotate(6) translate(-90, -142)">
            <ellipse cx="90" cy="142" rx="52" ry="15" fill="#dc8d2c" stroke="${INK}" stroke-width="3.2"/>
        </g>
        <!-- Flying Ketchup & Mustard Droplets -->
        <circle cx="38" cy="46" r="6.5" fill="#ef4444" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="145" cy="42" r="7.5" fill="#ef4444" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="158" cy="92" r="6" fill="#eab308" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="22" cy="102" r="5.5" fill="#ef4444" stroke="${INK}" stroke-width="1.6"/>
        `;
    } else if (f === 2) {
        // Frame 2: Full deconstruction mid-air! All ingredients flying across screen!
        inner = `
        <circle cx="90" cy="90" r="78" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="8 6" opacity="0.85"/>
        <!-- Top Bun High Left, upside-down tumble -->
        <g transform="translate(45, 26) rotate(-48) scale(0.85) translate(-45, -26)">
            <path d="M 12 38 C 12 14 34 2 55 2 C 76 2 98 14 98 38 Z" fill="#f6b85a" stroke="${INK}" stroke-width="3"/>
            <ellipse cx="38" cy="18" rx="3" ry="1.5" fill="#fffbeb"/>
            <ellipse cx="65" cy="15" rx="3" ry="1.5" fill="#fffbeb"/>
        </g>
        <!-- Red Tomato Slice spinning high-right -->
        <g transform="translate(142, 45) rotate(52) scale(0.88) translate(-142, -45)">
            <ellipse cx="142" cy="45" rx="26" ry="11" fill="#ef4444" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="136" cy="45" r="2.5" fill="#fef08a"/><circle cx="148" cy="45" r="2.5" fill="#fef08a"/>
        </g>
        <!-- Green Pickles flying outward left and right -->
        <g transform="translate(22, 68) rotate(-62)"><ellipse cx="0" cy="0" rx="15" ry="9" fill="#65a30d" stroke="${INK}" stroke-width="2"/><ellipse cx="0" cy="0" rx="9" ry="5" fill="#84cc16"/></g>
        <g transform="translate(158, 88) rotate(48)"><ellipse cx="0" cy="0" rx="15" ry="9" fill="#65a30d" stroke="${INK}" stroke-width="2"/><ellipse cx="0" cy="0" rx="9" ry="5" fill="#84cc16"/></g>
        <!-- Wavy Lettuce Leaves fluttering -->
        <path d="M 32 118 Q 48 108 55 120 Q 38 128 32 118 Z" fill="#4ade80" stroke="${INK}" stroke-width="2"/>
        <path d="M 148 118 Q 165 108 172 120 Q 155 128 148 118 Z" fill="#4ade80" stroke="${INK}" stroke-width="2"/>
        <!-- Patty broken in two chunks tumbling in center -->
        <g transform="translate(74, 82) rotate(-16)"><ellipse cx="0" cy="0" rx="26" ry="14" fill="#451a03" stroke="${INK}" stroke-width="3"/></g>
        <g transform="translate(114, 86) rotate(24)"><ellipse cx="0" cy="0" rx="25" ry="13" fill="#451a03" stroke="${INK}" stroke-width="3"/></g>
        <!-- Cheese Sheet twisting & snapping mid-air -->
        <g transform="translate(90, 68) rotate(18)">
            <polygon points="-18,-8 18,-12 12,12 -14,15" fill="#facc15" stroke="${INK}" stroke-width="2"/>
        </g>
        <!-- Bottom Bun tumbling down-right -->
        <g transform="translate(132, 148) rotate(32) scale(0.85) translate(-132, -148)">
            <ellipse cx="132" cy="148" rx="42" ry="13" fill="#dc8d2c" stroke="${INK}" stroke-width="3"/>
        </g>
        <!-- Central Comic Sauce Splat Explosion -->
        <path d="M 80 82 Q 90 58 100 82 Q 120 85 105 100 Q 112 124 90 108 Q 68 124 76 100 Q 55 88 80 82 Z"
              fill="#ef4444" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="90" cy="94" r="6" fill="#facc15"/>
        <!-- Flying crumbs & seeds -->
        <circle cx="34" cy="48" r="3" fill="#dc8d2c"/><circle cx="150" cy="32" r="3" fill="#ef4444"/>
        <circle cx="70" cy="35" r="2" fill="#fffbeb"/><circle cx="110" cy="32" r="2" fill="#fffbeb"/>
        <circle cx="28" cy="100" r="3.5" fill="#451a03"/><circle cx="162" cy="112" r="3.5" fill="#65a30d"/>
        `;
    } else if (f === 3) {
        // Frame 3: Crashing on the ground & crumbling into chunks
        inner = `
        <!-- Expanding shock ring on road -->
        <ellipse cx="90" cy="115" rx="72" ry="24" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6 5" opacity="0.7"/>
        <!-- Giant Ketchup Splatter forming on asphalt -->
        <path d="M 60 110 Q 75 90 95 105 Q 125 95 130 115 Q 148 122 135 135 Q 110 148 90 138 Q 65 150 50 135 Q 35 125 60 110 Z"
              fill="#ef4444" stroke="${INK}" stroke-width="2.5"/>
        <path d="M 80 115 Q 92 105 102 118 Q 112 125 95 128 Q 78 128 80 115 Z" fill="#facc15" stroke="${INK}" stroke-width="1.8"/>
        <!-- Crumbled bun chunks resting in sauce -->
        <g transform="translate(48, 102) rotate(-15)"><ellipse cx="0" cy="0" rx="16" ry="9" fill="#f6b85a" stroke="${INK}" stroke-width="2"/></g>
        <g transform="translate(136, 118) rotate(20)"><ellipse cx="0" cy="0" rx="18" ry="10" fill="#dc8d2c" stroke="${INK}" stroke-width="2"/></g>
        <!-- Crushed tomato & pickle chip lying in sauce -->
        <ellipse cx="78" cy="128" rx="14" ry="7" fill="#dc2626" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="112" cy="110" rx="12" ry="7" fill="#65a30d" stroke="${INK}" stroke-width="1.8"/>
        <!-- Patty chunks broken on ground -->
        <ellipse cx="96" cy="124" rx="18" ry="9" fill="#451a03" stroke="${INK}" stroke-width="2.2"/>
        <!-- Comic impact smoke clouds puffing upward -->
        <ellipse cx="68" cy="78" rx="22" ry="18" fill="#f8fafc" opacity="0.9" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="112" cy="74" rx="20" ry="16" fill="#f8fafc" opacity="0.9" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="90" cy="62" rx="25" ry="20" fill="#ffffff" opacity="0.95" stroke="${INK}" stroke-width="2.4"/>
        <path d="M 58 76 Q 66 70 70 78" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>
        <path d="M 104 70 Q 112 66 116 74" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>
        `;
    } else if (f === 4) {
        // Frame 4: Messy sauce puddle on asphalt with resting crumbs and billowy comic smoke!
        inner = `
        <!-- Spattered sauce puddle on asphalt with droplets -->
        <ellipse cx="90" cy="122" rx="65" ry="22" fill="#ef4444" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="92" cy="120" rx="42" ry="14" fill="#dc2626"/>
        <ellipse cx="88" cy="122" rx="22" ry="7" fill="#facc15"/>
        <!-- Splatter droplets around puddle -->
        <circle cx="28" cy="118" r="4.5" fill="#ef4444" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="152" cy="124" r="5" fill="#ef4444" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="42" cy="138" r="3.5" fill="#eab308"/>
        <circle cx="138" cy="140" r="3.5" fill="#ef4444"/>
        <!-- Resting pickle slice and burger chunks in puddle -->
        <ellipse cx="68" cy="120" rx="11" ry="6" fill="#65a30d" stroke="${INK}" stroke-width="1.5"/>
        <ellipse cx="115" cy="122" rx="12" ry="6" fill="#dc8d2c" stroke="${INK}" stroke-width="1.5"/>
        <!-- Rising puffy comic smoke clouds -->
        <ellipse cx="60" cy="68" rx="24" ry="20" fill="#f8fafc" opacity="0.88" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="120" cy="65" rx="22" ry="18" fill="#f8fafc" opacity="0.88" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="90" cy="52" rx="28" ry="22" fill="#ffffff" opacity="0.92" stroke="${INK}" stroke-width="2.4"/>
        <ellipse cx="90" cy="85" rx="30" ry="18" fill="#f1f5f9" opacity="0.85" stroke="${INK}" stroke-width="2.2"/>
        <!-- Comic spark stars -->
        <polygon points="90,22 93,29 100,29 95,33 97,40 90,36 83,40 85,33 80,29 87,29" fill="#ffeb3b"/>
        <polygon points="135,55 137,60 143,60 138,64 140,70 135,66 130,70 132,64 127,60 133,60" fill="#f59e0b"/>
        <polygon points="45,62 47,67 53,67 48,71 50,77 45,73 40,77 42,71 37,67 43,67" fill="#ffeb3b"/>
        `;
    } else {
        // Frame 5: Fading puddle residue, tiny crumbs, dissipating smoke puff
        inner = `
        <!-- Fading sauce puddle stain -->
        <ellipse cx="90" cy="122" rx="48" ry="15" fill="#ef4444" opacity="0.5" stroke="${INK}" stroke-width="1.5"/>
        <ellipse cx="90" cy="122" rx="28" ry="9" fill="#dc2626" opacity="0.6"/>
        <!-- Tiny sesame seeds and crumbs -->
        <circle cx="68" cy="120" r="1.8" fill="#fffbeb"/>
        <circle cx="82" cy="124" r="1.8" fill="#fffbeb"/>
        <circle cx="104" cy="121" r="2.2" fill="#451a03"/>
        <circle cx="118" cy="123" r="1.8" fill="#fffbeb"/>
        <!-- Dissipating soft smoke clouds -->
        <ellipse cx="74" cy="58" rx="18" ry="14" fill="#f8fafc" opacity="0.55" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="106" cy="55" rx="16" ry="12" fill="#f8fafc" opacity="0.55" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="90" cy="46" rx="20" ry="15" fill="#ffffff" opacity="0.6" stroke="${INK}" stroke-width="2"/>
        <!-- Smoke swirl -->
        <path d="M 85 45 Q 92 40 95 48" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>
        `;
    }

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    save(svg, `burger_die_${f}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 2. PIZZA DESTRUCTION (6 FRAMES: TOPPINGS FLY OFF LATERALLY TO SIDES!)
// ═══════════════════════════════════════════════════════════════════════════════
function renderPizzaDie(f) {
    let inner = '';
    if (f === 0) {
        // Frame 0: Impact fracture! Lightning crack across center, dizzy spiral eyes
        inner = `
        <!-- Impact Flash Star -->
        <polygon points="90,15 104,65 155,45 120,85 165,110 115,122 130,165 90,138 50,165 65,122 15,110 60,85 25,45 76,65"
                 fill="#ff9800" opacity="0.9" stroke="#e65100" stroke-width="3"/>
        <g transform="translate(90, 95)">
            <!-- Golden Crust Base -->
            <circle cx="0" cy="0" r="58" fill="#d97706" stroke="${INK}" stroke-width="3.5"/>
            <!-- Melted Mozzarella Cheese -->
            <circle cx="0" cy="0" r="50" fill="#fef08a" stroke="${INK}" stroke-width="2.2"/>
            <!-- Dizzy Spiral Eyes -->
            <ellipse cx="-20" cy="-10" rx="12" ry="13" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <ellipse cx="20" cy="-10" rx="12" ry="13" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
            <path d="M -20 -10 m -7 0 a 7 7 0 1 0 14 0 a 4.5 4.5 0 1 0 -9 0 a 2.5 2.5 0 1 0 5 0" fill="none" stroke="${INK}" stroke-width="2.2"/>
            <path d="M 20 -10 m -7 0 a 7 7 0 1 0 14 0 a 4.5 4.5 0 1 0 -9 0 a 2.5 2.5 0 1 0 5 0" fill="none" stroke="${INK}" stroke-width="2.2"/>
            <!-- Rich toppings on surface before ejection -->
            <!-- Pepperoni slices -->
            <circle cx="-26" cy="18" r="10" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/><circle cx="-26" cy="18" r="2" fill="#fca5a5"/>
            <circle cx="26" cy="18" r="10" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/><circle cx="26" cy="18" r="2" fill="#fca5a5"/>
            <circle cx="0" cy="30" r="9" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/>
            <!-- Mushrooms -->
            <path d="M -32 -2 Q -32 -14 -22 -14 Q -12 -14 -12 -2 Z" fill="#d7ba9d" stroke="${INK}" stroke-width="1.8"/>
            <path d="M 12 -2 Q 12 -14 22 -14 Q 32 -14 32 -2 Z" fill="#d7ba9d" stroke="${INK}" stroke-width="1.8"/>
            <!-- Black Olive Rings -->
            <circle cx="-6" cy="10" r="6" fill="#1e293b" stroke="${INK}" stroke-width="1.5"/><circle cx="-6" cy="10" r="2.8" fill="#fef08a"/>
            <!-- Green Bell Pepper Strip -->
            <path d="M 8 6 Q 16 0 24 8" fill="none" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/>
            <!-- Severe Jagged Fracture Line down center -->
            <path d="M 0 -58 L -8 -26 L 10 4 L -6 28 L 6 58" fill="none" stroke="#450a0a" stroke-width="5" stroke-linecap="round"/>
            <path d="M 0 -58 L -8 -26 L 10 4 L -6 28 L 6 58" fill="none" stroke="#facc15" stroke-width="2" stroke-linecap="round"/>
        </g>
        `;
    } else if (f === 1) {
        // Frame 1: TOPPINGS ERUPTING TO THE SIDES! Crust breaks, mozzarella stretches!
        inner = `
        <circle cx="90" cy="90" r="75" fill="#fef08a" opacity="0.35"/>
        <!-- Mozzarella Cheese web stretching between separating crust halves -->
        <path d="M 58 65 Q 90 85 122 65 Q 108 105 90 130 Q 72 105 58 65 Z" fill="#fef08a" stroke="#d97706" stroke-width="2.8"/>
        <!-- Separating Left Crust Sector -->
        <g transform="translate(54, 55) rotate(-20) translate(-54, -55)">
            <path d="M 54 55 L 20 22 Q 54 8 84 22 Z" fill="#d97706" stroke="${INK}" stroke-width="3.2"/>
            <path d="M 54 53 L 26 28 Q 54 16 76 28 Z" fill="#fef08a" stroke="${INK}" stroke-width="2"/>
        </g>
        <!-- Separating Right Crust Sector -->
        <g transform="translate(126, 55) rotate(20) translate(-126, -55)">
            <path d="M 126 55 L 96 22 Q 126 8 160 22 Z" fill="#d97706" stroke="${INK}" stroke-width="3.2"/>
            <path d="M 126 53 L 104 28 Q 126 16 152 28 Z" fill="#fef08a" stroke="${INK}" stroke-width="2"/>
        </g>
        <!-- Bottom Crust Sector -->
        <g transform="translate(90, 132) rotate(4) translate(-90, -132)">
            <path d="M 90 92 L 54 142 Q 90 164 126 142 Z" fill="#d97706" stroke="${INK}" stroke-width="3.2"/>
            <path d="M 90 96 L 60 138 Q 90 155 120 138 Z" fill="#fef08a" stroke="${INK}" stroke-width="2"/>
        </g>

        <!-- TOPPINGS BLASTING LATERALLY TO THE LEFT! -->
        <g transform="translate(28, 55) rotate(-35)">
            <!-- Pepperoni Frisbee -->
            <ellipse cx="0" cy="0" rx="11" ry="6" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/><circle cx="0" cy="0" r="2.2" fill="#fca5a5"/>
        </g>
        <g transform="translate(20, 85) rotate(-22)">
            <!-- Sliced Black Olive Ring -->
            <ellipse cx="0" cy="0" rx="7" ry="4" fill="#1e293b" stroke="${INK}" stroke-width="1.8"/><ellipse cx="0" cy="0" rx="3.5" ry="2" fill="#fef08a"/>
        </g>
        <g transform="translate(38, 28) rotate(-45)">
            <!-- Green Bell Pepper Strip -->
            <path d="M -8 -4 Q 0 4 8 -4" fill="none" stroke="#16a34a" stroke-width="4.5" stroke-linecap="round"/>
        </g>
        <g transform="translate(24, 120) rotate(-55)">
            <!-- Sliced Button Mushroom -->
            <path d="M -8 4 Q -8 -6 0 -6 Q 8 -6 8 4 Z" fill="#d7ba9d" stroke="${INK}" stroke-width="2"/>
            <rect x="-3" y="4" width="6" height="5" fill="#a88262" stroke="${INK}" stroke-width="1.5"/>
        </g>

        <!-- TOPPINGS BLASTING LATERALLY TO THE RIGHT! -->
        <g transform="translate(152, 55) rotate(35)">
            <!-- Pepperoni Frisbee -->
            <ellipse cx="0" cy="0" rx="11" ry="6" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/><circle cx="0" cy="0" r="2.2" fill="#fca5a5"/>
        </g>
        <g transform="translate(160, 85) rotate(22)">
            <!-- Sliced Black Olive Ring -->
            <ellipse cx="0" cy="0" rx="7" ry="4" fill="#1e293b" stroke="${INK}" stroke-width="1.8"/><ellipse cx="0" cy="0" rx="3.5" ry="2" fill="#fef08a"/>
        </g>
        <g transform="translate(142, 28) rotate(45)">
            <!-- Green Bell Pepper Strip -->
            <path d="M -8 -4 Q 0 4 8 -4" fill="none" stroke="#16a34a" stroke-width="4.5" stroke-linecap="round"/>
        </g>
        <g transform="translate(156, 120) rotate(55)">
            <!-- Sliced Button Mushroom -->
            <path d="M -8 4 Q -8 -6 0 -6 Q 8 -6 8 4 Z" fill="#d7ba9d" stroke="${INK}" stroke-width="2"/>
            <rect x="-3" y="4" width="6" height="5" fill="#a88262" stroke="${INK}" stroke-width="1.5"/>
        </g>
        <!-- Marinara droplets spraying out -->
        <circle cx="58" cy="95" r="4.5" fill="#dc2626"/><circle cx="122" cy="95" r="4.5" fill="#dc2626"/>
        `;
    } else if (f === 2) {
        // Frame 2: Cheese strings SNAP! Toppings reach maximum lateral distance!
        inner = `
        <circle cx="90" cy="90" r="80" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-dasharray="8 6"/>
        <!-- Snapped recoiling cheese droplets in center -->
        <path d="M 85 75 Q 90 68 95 75 Q 90 95 85 75 Z" fill="#facc15" stroke="${INK}" stroke-width="1.6"/>
        <path d="M 75 95 Q 68 100 75 105 Q 95 100 75 95 Z" fill="#facc15" stroke="${INK}" stroke-width="1.6"/>
        <path d="M 100 100 Q 108 105 100 110 Q 95 102 100 100 Z" fill="#facc15" stroke="${INK}" stroke-width="1.6"/>

        <!-- FAR LEFT FLYING TOPPINGS -->
        <g transform="translate(15, 62) rotate(-55)">
            <ellipse cx="0" cy="0" rx="12" ry="6" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/><circle cx="0" cy="0" r="2.2" fill="#fca5a5"/>
        </g>
        <g transform="translate(12, 105) rotate(-35)">
            <path d="M -9 4 Q -9 -7 0 -7 Q 9 -7 9 4 Z" fill="#d7ba9d" stroke="${INK}" stroke-width="2"/>
        </g>
        <g transform="translate(24, 22) rotate(-65)">
            <ellipse cx="0" cy="0" rx="8" ry="4.5" fill="#1e293b" stroke="${INK}" stroke-width="1.8"/><circle cx="0" cy="0" r="2.5" fill="#fef08a"/>
        </g>
        <g transform="translate(28, 142) rotate(-25)">
            <path d="M -9 -4 Q 0 5 9 -4" fill="none" stroke="#16a34a" stroke-width="4.5" stroke-linecap="round"/>
        </g>

        <!-- FAR RIGHT FLYING TOPPINGS -->
        <g transform="translate(165, 62) rotate(55)">
            <ellipse cx="0" cy="0" rx="12" ry="6" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/><circle cx="0" cy="0" r="2.2" fill="#fca5a5"/>
        </g>
        <g transform="translate(168, 105) rotate(35)">
            <path d="M -9 4 Q -9 -7 0 -7 Q 9 -7 9 4 Z" fill="#d7ba9d" stroke="${INK}" stroke-width="2"/>
        </g>
        <g transform="translate(156, 22) rotate(65)">
            <ellipse cx="0" cy="0" rx="8" ry="4.5" fill="#1e293b" stroke="${INK}" stroke-width="1.8"/><circle cx="0" cy="0" r="2.5" fill="#fef08a"/>
        </g>
        <g transform="translate(152, 142) rotate(25)">
            <path d="M -9 -4 Q 0 5 9 -4" fill="none" stroke="#16a34a" stroke-width="4.5" stroke-linecap="round"/>
        </g>

        <!-- Tumbling Crust wedges -->
        <g transform="translate(32, 38) rotate(-45) scale(0.75)"><path d="M 30 30 L 10 10 Q 30 0 50 10 Z" fill="#d97706" stroke="${INK}" stroke-width="2.8"/></g>
        <g transform="translate(148, 38) rotate(45) scale(0.75)"><path d="M 30 30 L 10 10 Q 30 0 50 10 Z" fill="#d97706" stroke="${INK}" stroke-width="2.8"/></g>
        <g transform="translate(90, 150) rotate(180) scale(0.75)"><path d="M 30 30 L 10 10 Q 30 0 50 10 Z" fill="#d97706" stroke="${INK}" stroke-width="2.8"/></g>
        <!-- Marinara splat in center -->
        <circle cx="90" cy="90" r="14" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="90" cy="90" r="6" fill="#fef08a"/>
        `;
    } else if (f === 3) {
        // Frame 3: Toppings falling to ground, big central marinara splat!
        inner = `
        <ellipse cx="90" cy="115" rx="68" ry="24" fill="none" stroke="#d97706" stroke-width="2.8" stroke-dasharray="6 5"/>
        <!-- Central Marinara sauce splatter with cheese pool -->
        <path d="M 58 112 Q 72 92 92 106 Q 118 96 128 116 Q 142 126 126 138 Q 98 148 90 136 Q 66 148 52 134 Q 40 122 58 112 Z"
              fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
        <ellipse cx="90" cy="120" rx="22" ry="8" fill="#fef08a"/>
        <!-- Scattered toppings resting on left and right -->
        <g transform="translate(26, 122) rotate(-20)"><ellipse cx="0" cy="0" rx="10" ry="5" fill="#dc2626" stroke="${INK}" stroke-width="1.8"/></g>
        <g transform="translate(154, 122) rotate(20)"><ellipse cx="0" cy="0" rx="10" ry="5" fill="#dc2626" stroke="${INK}" stroke-width="1.8"/></g>
        <g transform="translate(42, 136)"><path d="M -6 3 Q -6 -5 0 -5 Q 6 -5 6 3 Z" fill="#d7ba9d" stroke="${INK}" stroke-width="1.5"/></g>
        <g transform="translate(138, 136)"><circle cx="0" cy="0" r="4.5" fill="#1e293b" stroke="${INK}" stroke-width="1.5"/><circle cx="0" cy="0" r="2" fill="#ffffff"/></g>
        <!-- Hot cheesy steam clouds -->
        <ellipse cx="72" cy="74" rx="20" ry="16" fill="#f8fafc" opacity="0.9" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="108" cy="72" rx="22" ry="18" fill="#f8fafc" opacity="0.9" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="90" cy="62" rx="24" ry="18" fill="#ffffff" opacity="0.95" stroke="${INK}" stroke-width="2.2"/>
        `;
    } else if (f === 4) {
        // Frame 4: Settled spicy pizza sauce splat with toppings lying in puddle & rising steam
        inner = `
        <!-- Spattered sauce puddle with scattered toppings -->
        <ellipse cx="90" cy="124" rx="60" ry="20" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="90" cy="122" rx="35" ry="12" fill="#b91c1c"/>
        <ellipse cx="88" cy="123" rx="18" ry="6" fill="#fef08a"/>
        <!-- Resting toppings in puddle -->
        <ellipse cx="65" cy="122" rx="9" ry="4.5" fill="#dc2626" stroke="${INK}" stroke-width="1.5"/>
        <ellipse cx="112" cy="123" rx="9" ry="4.5" fill="#dc2626" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="82" cy="120" r="3.5" fill="#1e293b"/>
        <path d="M 96 122 Q 102 118 108 124" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/>
        <!-- Puffy comic steam clouds -->
        <ellipse cx="65" cy="66" rx="22" ry="18" fill="#f8fafc" opacity="0.88" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="115" cy="64" rx="20" ry="16" fill="#f8fafc" opacity="0.88" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="90" cy="52" rx="26" ry="20" fill="#ffffff" opacity="0.92" stroke="${INK}" stroke-width="2.2"/>
        <polygon points="90,26 92,31 97,31 93,34 95,39 90,36 85,39 87,34 83,31 88,31" fill="#f59e0b"/>
        `;
    } else {
        // Frame 5: Fading sauce puddle, tiny crumbs, steam dissolving
        inner = `
        <ellipse cx="90" cy="124" rx="42" ry="13" fill="#dc2626" opacity="0.5" stroke="${INK}" stroke-width="1.5"/>
        <ellipse cx="90" cy="123" rx="22" ry="7" fill="#b91c1c" opacity="0.6"/>
        <circle cx="72" cy="122" r="2" fill="#d97706"/><circle cx="106" cy="124" r="2" fill="#d97706"/>
        <ellipse cx="76" cy="56" rx="16" ry="12" fill="#f8fafc" opacity="0.55" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="104" cy="54" rx="15" ry="11" fill="#f8fafc" opacity="0.55" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="90" cy="46" rx="18" ry="13" fill="#ffffff" opacity="0.6" stroke="${INK}" stroke-width="1.8"/>
        `;
    }

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    save(svg, `pizza_die_${f}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 3. COCA-COLA DESTRUCTION (6 FRAMES: BOTTLE POP & ACTIVELY LEAKING PUDDLE!)
// ═══════════════════════════════════════════════════════════════════════════════
function renderColaDie(f) {
    let inner = '';
    if (f === 0) {
        // Frame 0: Extreme Overpressure! Bottle swells like a cartoon balloon, stress cracks glowing, cap hissing
        inner = `
        <polygon points="90,10 105,50 152,32 120,70 168,95 120,112 135,160 90,132 45,160 60,112 12,95 60,70 28,32 75,50"
                 fill="#38bdf8" opacity="0.88" stroke="#0284c7" stroke-width="3"/>
        <!-- Crown Cap tilting with high pressure vapor hissing -->
        <g transform="translate(90, 24) rotate(14)">
            <ellipse cx="0" cy="0" rx="14" ry="6" fill="#e2e8f0" stroke="${INK}" stroke-width="2.5"/>
            <!-- Vapor jets -->
            <path d="M -12 -6 L -20 -18 M 12 -6 L 20 -18 M 0 -6 L 0 -22" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
        </g>
        <!-- Pressurized bulging bottle -->
        <g transform="translate(90, 105) scale(1.26, 0.82) translate(-90, -100)">
            <!-- Glass Bottle Body filled with dark fizzy cola -->
            <path d="M 76 50 C 66 68 54 90 54 118 C 54 140 68 148 90 148 C 112 148 126 140 126 118 C 126 90 114 68 104 50 Z"
                  fill="#2b1108" stroke="${INK}" stroke-width="3.5"/>
            <!-- Bright Red Label -->
            <path d="M 55 86 C 55 78 125 78 125 86 L 125 120 C 125 128 55 128 55 120 Z" fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
            <!-- White wave swoosh on label -->
            <path d="M 56 104 Q 85 90 124 106" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
            <!-- Bugged out X_X eyes on label -->
            <g stroke="#ffffff" stroke-width="4" stroke-linecap="round">
                <line x1="68" y1="92" x2="80" y2="104"/><line x1="80" y1="92" x2="68" y2="104"/>
                <line x1="100" y1="92" x2="112" y2="104"/><line x1="112" y1="92" x2="100" y2="104"/>
            </g>
            <!-- Cyan glowing glass stress fractures -->
            <path d="M 72 65 L 82 82 L 76 105 L 84 135" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M 108 72 L 98 88 L 104 112" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        `;
    } else if (f === 1) {
        // Frame 1: THE BURST! Metal cap launches into orbit, bottle explodes in half, giant fizzy geyser!
        inner = `
        <circle cx="90" cy="85" r="75" fill="#f97316" opacity="0.32"/>
        <!-- Rocketing Crown Cap with exhaust trail -->
        <line x1="90" y1="28" x2="90" y2="65" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
        <line x1="90" y1="28" x2="90" y2="65" stroke="#fef3c7" stroke-width="4" stroke-linecap="round"/>
        <g transform="translate(90, 14) rotate(42)">
            <ellipse cx="0" cy="0" rx="13" ry="5.5" fill="#e2e8f0" stroke="${INK}" stroke-width="2.2"/>
        </g>

        <!-- Giant Volcanic Geyser of dark brown fizzy cola erupting from split bottle -->
        <path d="M 75 95 C 48 48 38 12 62 6 C 78 2 84 38 90 48 C 96 38 102 2 118 6 C 142 12 132 48 105 95 Z"
              fill="#3b1508" stroke="${INK}" stroke-width="3.5"/>
        <!-- Foamy Cream-Tan Head on Geyser -->
        <path d="M 50 18 Q 68 0 84 10 Q 90 0 98 8 Q 114 -2 128 14 Q 112 28 90 20 Q 68 25 50 18 Z"
              fill="#fef3c7" stroke="${INK}" stroke-width="2.8"/>

        <!-- Bottle Body Shattered in Two Jagged Halves Blasting Apart -->
        <!-- Left Jagged Half -->
        <g transform="translate(56, 122) rotate(-26) translate(-56, -122)">
            <path d="M 40 100 L 68 95 L 62 142 L 36 138 Z" fill="#2b1108" stroke="${INK}" stroke-width="3"/>
            <path d="M 41 108 L 66 104 L 64 125 L 39 122 Z" fill="#dc2626"/>
            <!-- Glass crack highlight -->
            <path d="M 68 95 L 58 115 L 62 142" fill="none" stroke="#7dd3fc" stroke-width="2"/>
        </g>
        <!-- Right Jagged Half -->
        <g transform="translate(124, 122) rotate(26) translate(-124, -122)">
            <path d="M 112 95 L 140 100 L 144 138 L 118 142 Z" fill="#2b1108" stroke="${INK}" stroke-width="3"/>
            <path d="M 114 104 L 139 108 L 141 122 L 116 125 Z" fill="#dc2626"/>
            <path d="M 112 95 L 122 115 L 118 142" fill="none" stroke="#7dd3fc" stroke-width="2"/>
        </g>
        <!-- Flying Glass Shards -->
        <polygon points="32,45 45,54 38,68" fill="#7dd3fc" stroke="${INK}" stroke-width="1.8"/>
        <polygon points="148,45 135,54 142,68" fill="#7dd3fc" stroke="${INK}" stroke-width="1.8"/>
        <!-- Foamy Bubbles spraying everywhere -->
        <circle cx="54" cy="42" r="7" fill="#fef3c7" stroke="${INK}" stroke-width="2"/>
        <circle cx="126" cy="45" r="7.5" fill="#fef3c7" stroke="${INK}" stroke-width="2"/>
        <circle cx="36" cy="72" r="5.5" fill="#fef3c7" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="144" cy="75" r="5.5" fill="#fef3c7" stroke="${INK}" stroke-width="1.6"/>
        `;
    } else if (f === 2) {
        // Frame 2: Gushing torrent & cascade! Bottle pieces tumbling down
        inner = `
        <circle cx="90" cy="90" r="78" fill="none" stroke="#0ea5e9" stroke-width="3.5" stroke-dasharray="8 6"/>
        <!-- Giant expanding foamy cola splash -->
        <path d="M 68 62 Q 90 35 112 62 Q 145 56 135 88 Q 160 112 138 135 Q 112 155 90 142 Q 68 155 42 135 Q 20 112 45 88 Q 35 56 68 62 Z"
              fill="#3b1508" stroke="${INK}" stroke-width="3.2"/>
        <!-- Foamy cream center head -->
        <ellipse cx="90" cy="90" rx="38" ry="26" fill="#fef3c7" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="72" cy="82" r="9" fill="#ffffff"/>
        <circle cx="108" cy="85" r="10" fill="#ffffff"/>
        <!-- Torn red label confetti flying -->
        <rect x="42" y="32" width="14" height="8" rx="2" fill="#dc2626" transform="rotate(-28 49 36)" stroke="${INK}" stroke-width="1.2"/>
        <rect x="126" y="30" width="14" height="8" rx="2" fill="#dc2626" transform="rotate(35 133 34)" stroke="${INK}" stroke-width="1.2"/>
        <!-- Flying glass shards -->
        <polygon points="26,38 40,46 32,60" fill="#7dd3fc" stroke="${INK}" stroke-width="1.8"/>
        <polygon points="152,38 138,46 146,60" fill="#7dd3fc" stroke="${INK}" stroke-width="1.8"/>
        <!-- Running shoes tumbling off -->
        <g transform="translate(22, 92) rotate(-45)"><ellipse cx="0" cy="0" rx="10" ry="6" fill="#18181b" stroke="${INK}" stroke-width="1.8"/><ellipse cx="0" cy="3" rx="9" ry="2" fill="#ffffff"/></g>
        <g transform="translate(158, 92) rotate(45)"><ellipse cx="0" cy="0" rx="10" ry="6" fill="#18181b" stroke="${INK}" stroke-width="1.8"/><ellipse cx="0" cy="3" rx="9" ry="2" fill="#ffffff"/></g>
        `;
    } else if (f === 3) {
        // Frame 3: PROTEKANIYE / LEAKING! Broken bottle hits road, cola actively GUSHING & POOLING into growing puddle!
        inner = `
        <!-- Growing dark cola puddle spreading on asphalt -->
        <ellipse cx="90" cy="125" rx="72" ry="26" fill="#2b1108" stroke="${INK}" stroke-width="2.8"/>
        <ellipse cx="90" cy="123" rx="55" ry="18" fill="#3b1508"/>
        <!-- Foamy cream carbonation froth forming around the edges of puddle -->
        <path d="M 28 126 Q 45 105 75 110 Q 110 102 145 114 Q 165 125 152 138 Q 125 152 90 148 Q 50 152 32 138 Z"
              fill="none" stroke="#fef3c7" stroke-width="5" stroke-linecap="round" opacity="0.85"/>
        <!-- Streams/rivulets of cola leaking outward across pavement -->
        <path d="M 35 135 Q 20 142 14 150" fill="none" stroke="#2b1108" stroke-width="5" stroke-linecap="round"/>
        <path d="M 148 135 Q 162 144 170 152" fill="none" stroke="#2b1108" stroke-width="5" stroke-linecap="round"/>
        <path d="M 90 148 Q 92 160 90 168" fill="none" stroke="#2b1108" stroke-width="6" stroke-linecap="round"/>

        <!-- Broken bottle lying on its side with cola actively gushing out of broken neck! -->
        <g transform="translate(85, 115) rotate(-18)">
            <!-- Glass body fragment -->
            <path d="M -28 -14 L 18 -14 L 26 12 L -20 12 Z" fill="#1c0b05" stroke="${INK}" stroke-width="2.5"/>
            <!-- Red label fragment -->
            <rect x="-18" y="-12" width="30" height="20" fill="#dc2626" stroke="${INK}" stroke-width="1.5"/>
            <path d="M -16 0 Q 0 -6 10 2" stroke="#ffffff" stroke-width="3" fill="none"/>
            <!-- Glass neck opening with soda gushing out -->
            <path d="M 24 -8 Q 38 -4 48 8 Q 35 14 24 10 Z" fill="#3b1508" stroke="#7dd3fc" stroke-width="2"/>
            <!-- Foamy spout from neck -->
            <ellipse cx="44" cy="5" rx="8" ry="5" fill="#fef3c7"/>
        </g>

        <!-- Fizzing carbonated bubbles on puddle surface -->
        <circle cx="56" cy="120" r="5" fill="#fef3c7" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="124" cy="122" r="5.5" fill="#fef3c7" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="78" cy="132" r="4" fill="#ffffff"/>
        <circle cx="108" cy="135" r="4.5" fill="#ffffff"/>
        <circle cx="90" cy="118" r="3.5" fill="#ffffff"/>
        <!-- Broken glass shards lying near puddle -->
        <polygon points="138,102 148,108 142,118" fill="#7dd3fc" stroke="${INK}" stroke-width="1.6"/>
        <polygon points="38,105 48,110 42,120" fill="#7dd3fc" stroke="${INK}" stroke-width="1.6"/>
        `;
    } else if (f === 4) {
        // Frame 4: Wide leaked puddle with fizzing foam & active bubbles popping!
        inner = `
        <!-- Fully spread leaked cola puddle on road -->
        <ellipse cx="90" cy="130" rx="76" ry="24" fill="#2b1108" stroke="${INK}" stroke-width="2.5"/>
        <ellipse cx="90" cy="128" rx="58" ry="17" fill="#3b1508"/>
        <!-- Leaking rivulets settling -->
        <path d="M 24 135 Q 16 142 12 152" fill="none" stroke="#2b1108" stroke-width="4" stroke-linecap="round"/>
        <path d="M 156 135 Q 165 142 172 150" fill="none" stroke="#2b1108" stroke-width="4" stroke-linecap="round"/>
        <!-- Foamy cream perimeter around puddle -->
        <path d="M 25 132 Q 45 114 78 116 Q 112 110 148 118 Q 168 130 156 142 Q 128 154 90 152 Q 52 154 28 142 Z"
              fill="none" stroke="#fef3c7" stroke-width="4.5" stroke-linecap="round" opacity="0.9"/>
        <!-- Submerged broken bottle fragments -->
        <g transform="translate(86, 126) rotate(-14)">
            <path d="M -20 -8 L 14 -8 L 20 8 L -14 8 Z" fill="#1c0b05" stroke="${INK}" stroke-width="2"/>
            <rect x="-12" y="-6" width="22" height="12" fill="#dc2626"/>
        </g>
        <!-- Fizzing carbonation micro-bubbles rising and popping -->
        <circle cx="48" cy="126" r="4" fill="#fef3c7" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="132" cy="128" r="4" fill="#fef3c7" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="72" cy="134" r="3.5" fill="#ffffff"/>
        <circle cx="106" cy="136" r="3.5" fill="#ffffff"/>
        <circle cx="90" cy="124" r="3" fill="#ffffff"/>
        <circle cx="38" cy="138" r="2.5" fill="#fef3c7"/>
        <circle cx="145" cy="138" r="2.5" fill="#fef3c7"/>
        <!-- Soda glints -->
        <polygon points="62,112 64,116 68,116 65,119 66,123 62,120 58,123 59,119 56,116 60,116" fill="#38bdf8"/>
        <polygon points="118,114 120,118 124,118 121,121 122,125 118,122 114,125 115,121 112,118 116,118" fill="#38bdf8"/>
        `;
    } else {
        // Frame 5: Settled dark soda puddle with foam ring and rising effervescent bubbles
        inner = `
        <!-- Settled dark cola puddle stain -->
        <ellipse cx="90" cy="130" rx="55" ry="17" fill="#2b1108" opacity="0.6" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="90" cy="129" rx="38" ry="11" fill="#3b1508" opacity="0.7"/>
        <!-- Fading foam ring -->
        <ellipse cx="90" cy="129" rx="46" ry="13" fill="none" stroke="#fef3c7" stroke-width="2.5" opacity="0.6" stroke-dasharray="8 6"/>
        <!-- Rising tiny fizz bubbles -->
        <circle cx="68" cy="124" r="2.5" fill="#ffffff" opacity="0.8"/>
        <circle cx="112" cy="125" r="2.5" fill="#ffffff" opacity="0.8"/>
        <circle cx="90" cy="122" r="2" fill="#fef3c7" opacity="0.7"/>
        <circle cx="82" cy="128" r="2" fill="#ffffff" opacity="0.8"/>
        <circle cx="98" cy="127" r="2" fill="#fef3c7" opacity="0.7"/>
        `;
    }

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    save(svg, `cola_die_${f}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 4. FRENCH FRIES DESTRUCTION (6 FRAMES: CARTON SPLIT & GOLDEN FRY FIREWORKS)
// ═══════════════════════════════════════════════════════════════════════════════
function renderFriesDie(f) {
    let inner = '';
    if (f === 0) {
        // Frame 0: Carton squashed & creased, eyes bulge in shock
        inner = `
        <polygon points="90,15 104,65 155,45 120,85 165,110 115,122 130,165 90,138 50,165 65,122 15,110 60,85 25,45 76,65"
                 fill="#ffeb3b" opacity="0.9" stroke="#f57f17" stroke-width="3"/>
        <!-- Squashed red carton -->
        <g transform="translate(90, 105) scale(1.3, 0.7) translate(-90, -95)">
            <path d="M 46 55 L 134 55 L 118 140 L 62 140 Z" fill="#dc2626" stroke="${INK}" stroke-width="3.5"/>
            <!-- Bulging X_X eyes -->
            <ellipse cx="70" cy="92" rx="15" ry="13" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
            <ellipse cx="110" cy="92" rx="15" ry="13" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
            <g stroke="#991b1b" stroke-width="4.2" stroke-linecap="round">
                <line x1="63" y1="85" x2="77" y2="99"/><line x1="77" y1="85" x2="63" y2="99"/>
                <line x1="103" y1="85" x2="117" y2="99"/><line x1="117" y1="85" x2="103" y2="99"/>
            </g>
            <!-- Squeezed Fries bunch -->
            <rect x="58" y="28" width="11" height="38" rx="3" fill="#e3a62c" stroke="${INK}" stroke-width="2"/>
            <rect x="74" y="20" width="11" height="46" rx="3" fill="#facc15" stroke="${INK}" stroke-width="2"/>
            <rect x="90" y="18" width="11" height="48" rx="3" fill="#facc15" stroke="${INK}" stroke-width="2"/>
            <rect x="106" y="26" width="11" height="40" rx="3" fill="#e3a62c" stroke="${INK}" stroke-width="2"/>
        </g>
        `;
    } else if (f === 1) {
        // Frame 1: Carton splits open! Geyser of golden fries launches straight up!
        inner = `
        <circle cx="90" cy="95" r="70" fill="#ffeb3b" opacity="0.35"/>
        <!-- Torn red carton sides pulling apart -->
        <g transform="translate(52, 115) rotate(-24) translate(-52, -115)">
            <path d="M 34 82 L 68 76 L 58 148 L 28 142 Z" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
        </g>
        <g transform="translate(128, 115) rotate(24) translate(-128, -115)">
            <path d="M 112 76 L 146 82 L 152 142 L 122 148 Z" fill="#dc2626" stroke="${INK}" stroke-width="3"/>
        </g>
        <!-- Geyser of golden fries radiating upward -->
        <rect x="84" y="6" width="10" height="58" rx="3" fill="#facc15" stroke="${INK}" stroke-width="2.5" transform="rotate(-4 89 35)"/>
        <rect x="96" y="8" width="10" height="56" rx="3" fill="#e3a62c" stroke="${INK}" stroke-width="2.5" transform="rotate(8 101 36)"/>
        <rect x="60" y="18" width="10" height="52" rx="3" fill="#facc15" stroke="${INK}" stroke-width="2.5" transform="rotate(-24 65 44)"/>
        <rect x="40" y="34" width="10" height="48" rx="3" fill="#e3a62c" stroke="${INK}" stroke-width="2.5" transform="rotate(-44 45 58)"/>
        <rect x="112" y="18" width="10" height="52" rx="3" fill="#facc15" stroke="${INK}" stroke-width="2.5" transform="rotate(24 117 44)"/>
        <rect x="130" y="34" width="10" height="48" rx="3" fill="#e3a62c" stroke="${INK}" stroke-width="2.5" transform="rotate(44 135 58)"/>
        <!-- Ketchup Splash Star in Center -->
        <path d="M 80 82 Q 90 64 100 82 Q 115 86 104 98 Q 110 116 90 105 Q 70 116 76 98 Q 65 86 80 82 Z"
              fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
        `;
    } else if (f === 2) {
        // Frame 2: Fireworks blast of fry sticks flying 360 degrees!
        inner = `
        <circle cx="90" cy="90" r="78" fill="none" stroke="#facc15" stroke-width="3.5" stroke-dasharray="8 6"/>
        <!-- Tumbling fry sticks flying outward -->
        <g transform="translate(35, 32) rotate(-55)"><rect x="-4.5" y="-24" width="9" height="48" rx="2.5" fill="#facc15" stroke="${INK}" stroke-width="2.2"/></g>
        <g transform="translate(92, 20) rotate(15)"><rect x="-4.5" y="-24" width="9" height="48" rx="2.5" fill="#e3a62c" stroke="${INK}" stroke-width="2.2"/></g>
        <g transform="translate(148, 36) rotate(60)"><rect x="-4.5" y="-24" width="9" height="48" rx="2.5" fill="#facc15" stroke="${INK}" stroke-width="2.2"/></g>
        <g transform="translate(160, 98) rotate(95)"><rect x="-4.5" y="-22" width="9" height="44" rx="2.5" fill="#e3a62c" stroke="${INK}" stroke-width="2.2"/></g>
        <g transform="translate(142, 150) rotate(140)"><rect x="-4.5" y="-22" width="9" height="44" rx="2.5" fill="#facc15" stroke="${INK}" stroke-width="2.2"/></g>
        <g transform="translate(85, 158) rotate(185)"><rect x="-4.5" y="-22" width="9" height="44" rx="2.5" fill="#e3a62c" stroke="${INK}" stroke-width="2.2"/></g>
        <g transform="translate(28, 144) rotate(225)"><rect x="-4.5" y="-22" width="9" height="44" rx="2.5" fill="#facc15" stroke="${INK}" stroke-width="2.2"/></g>
        <g transform="translate(20, 85) rotate(280)"><rect x="-4.5" y="-22" width="9" height="44" rx="2.5" fill="#facc15" stroke="${INK}" stroke-width="2.2"/></g>
        <!-- Center Ketchup Splat -->
        <circle cx="90" cy="90" r="15" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="90" cy="90" r="7" fill="#fef08a"/>
        `;
    } else if (f === 3) {
        // Frame 3: Fry sticks scattering on the ground, ketchup puddle forming
        inner = `
        <ellipse cx="90" cy="120" rx="68" ry="22" fill="none" stroke="#facc15" stroke-width="2.5" stroke-dasharray="6 5"/>
        <!-- Ketchup puddle hitting ground -->
        <path d="M 60 115 Q 75 98 95 110 Q 120 102 128 120 Q 140 128 125 138 Q 100 148 90 138 Q 68 148 54 135 Q 42 124 60 115 Z"
              fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
        <!-- Scattered fry sticks on road -->
        <g transform="translate(38, 124) rotate(-15)"><rect x="-4" y="-18" width="8" height="36" rx="2" fill="#facc15" stroke="${INK}" stroke-width="1.8"/></g>
        <g transform="translate(142, 126) rotate(25)"><rect x="-4" y="-18" width="8" height="36" rx="2" fill="#e3a62c" stroke="${INK}" stroke-width="1.8"/></g>
        <!-- Comic impact smoke clouds -->
        <ellipse cx="68" cy="74" rx="22" ry="18" fill="#f8fafc" opacity="0.9" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="112" cy="72" rx="20" ry="16" fill="#f8fafc" opacity="0.9" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="90" cy="60" rx="25" ry="18" fill="#ffffff" opacity="0.95" stroke="${INK}" stroke-width="2.2"/>
        `;
    } else if (f === 4) {
        // Frame 4: Ketchup splat puddle with resting fry sticks, salt crystals, and smoke puff
        inner = `
        <ellipse cx="90" cy="126" rx="60" ry="18" fill="#dc2626" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="90" cy="124" rx="35" ry="10" fill="#b91c1c"/>
        <g transform="translate(58, 124) rotate(-8)"><rect x="-3.5" y="-14" width="7" height="28" rx="2" fill="#facc15" stroke="${INK}" stroke-width="1.5"/></g>
        <g transform="translate(122, 126) rotate(14)"><rect x="-3.5" y="-14" width="7" height="28" rx="2" fill="#e3a62c" stroke="${INK}" stroke-width="1.5"/></g>
        <!-- Salt crystals -->
        <rect x="76" y="122" width="3" height="3" fill="#ffffff"/>
        <rect x="102" y="120" width="3" height="3" fill="#ffffff"/>
        <!-- Comic smoke puff -->
        <ellipse cx="68" cy="66" rx="22" ry="18" fill="#f8fafc" opacity="0.88" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="112" cy="64" rx="20" ry="16" fill="#f8fafc" opacity="0.88" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="90" cy="52" rx="26" ry="20" fill="#ffffff" opacity="0.92" stroke="${INK}" stroke-width="2.2"/>
        `;
    } else {
        // Frame 5: Fading ketchup puddle & crumbs
        inner = `
        <ellipse cx="90" cy="126" rx="42" ry="12" fill="#dc2626" opacity="0.5" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="70" cy="124" r="2.5" fill="#facc15"/><circle cx="110" cy="125" r="2.5" fill="#e3a62c"/>
        <ellipse cx="76" cy="56" rx="16" ry="12" fill="#f8fafc" opacity="0.55" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="104" cy="54" rx="15" ry="11" fill="#f8fafc" opacity="0.55" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="90" cy="46" rx="18" ry="13" fill="#ffffff" opacity="0.6" stroke="${INK}" stroke-width="1.8"/>
        `;
    }

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    save(svg, `fries_die_${f}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// RENDER ALL 6 FRAMES FOR EACH ENEMY (TOTAL 24 COMIC DESTRUCTION FRAMES)
// ═══════════════════════════════════════════════════════════════════════════════
for (let i = 0; i < 6; i++) {
    renderBurgerDie(i);
    renderFriesDie(i);
    renderPizzaDie(i);
    renderColaDie(i);
}

console.log('All 24 Level 5 enhanced destruction flipbook frames rendered successfully!');
