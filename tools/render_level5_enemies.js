// tools/render_level5_enemies.js
// Renders high-angle top-down running sprites for French Fries and Pizza enemies in Level 5.
// Matching the perspective, stroke width, and artistic style of the Burger enemy.

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const OUT_DIR = path.resolve(__dirname, '../assets/level5');
if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
}

function savePng(svg, filename) {
    const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
    const pngData = resvg.render().asPng();
    const dest = path.join(OUT_DIR, filename);
    fs.writeFileSync(dest, pngData);
    console.log('Saved:', dest);
}

const INK = '#1c1f2e';
const SW = 2.4;

// ═══════════════════════════════════════════════════════════════════════════════
// 1. FRENCH FRIES ENEMY (140 x 140 px)
// ═══════════════════════════════════════════════════════════════════════════════
function renderFries(frame) {
    const W = 140;
    const H = 140;
    const cx = W / 2; // 70
    const cy = 72;

    // Running legs positions based on frame (0 or 1)
    const legL_y = frame === 0 ? 112 : 98;
    const legL_x = frame === 0 ? 52 : 50;
    const legR_y = frame === 0 ? 98 : 112;
    const legR_x = frame === 0 ? 88 : 90;

    const armL_y = frame === 0 ? 76 : 64;
    const armL_x = frame === 0 ? 32 : 30;
    const armR_y = frame === 0 ? 64 : 76;
    const armR_x = frame === 0 ? 108 : 110;

    function fryStick(x, y, len, ang) {
        const w = 9;
        return `<g transform="translate(${x} ${y}) rotate(${ang})">
            <!-- Fry shadow/edge -->
            <rect x="${-w/2}" y="${-len}" width="${w}" height="${len}" rx="2" fill="#c98a22" stroke="${INK}" stroke-width="2"/>
            <!-- Fry main body -->
            <rect x="${-w/2 + 1.2}" y="${-len + 1}" width="${w - 2.4}" height="${len - 2}" rx="1.5" fill="#e3a62c"/>
            <!-- Light highlight -->
            <rect x="${-w/2 + 1.2}" y="${-len + 1.5}" width="${(w - 2.4) * 0.45}" height="${len - 3}" rx="1" fill="#ffd96a"/>
            <!-- Toasted tip -->
            <rect x="${-w/2 + 1.2}" y="${-len}" width="${w - 2.4}" height="7" rx="1.5" fill="#a8620e" opacity="0.85"/>
        </g>`;
    }

    const sticks = [
        fryStick(42, 60, 44, -22),
        fryStick(53, 56, 54, -11),
        fryStick(64, 54, 60, -2),
        fryStick(76, 54, 58, 8),
        fryStick(87, 56, 50, 18),
        fryStick(98, 60, 42, 28),
        // Layer 2 (shorter front fries)
        fryStick(48, 66, 38, -16),
        fryStick(60, 64, 46, -5),
        fryStick(72, 64, 48, 6),
        fryStick(84, 66, 40, 16),
    ].join('');

    const svg = `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="cartonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#991b1b"/>
                <stop offset="15%" stop-color="#dc2626"/>
                <stop offset="50%" stop-color="#ef4444"/>
                <stop offset="85%" stop-color="#dc2626"/>
                <stop offset="100%" stop-color="#991b1b"/>
            </linearGradient>
            <radialGradient id="shadowG" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#000000" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
            </radialGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="${cx}" cy="116" rx="42" ry="12" fill="url(#shadowG)"/>

        <!-- Running Feet (Little black/brown sneakers with white soles) -->
        <g stroke="${INK}" stroke-width="2.2">
            <!-- Left Foot -->
            <ellipse cx="${legL_x}" cy="${legL_y}" rx="8" ry="6" fill="#18181b"/>
            <ellipse cx="${legL_x}" cy="${legL_y + 3}" rx="7" ry="2" fill="#ffffff"/>

            <!-- Right Foot -->
            <ellipse cx="${legR_x}" cy="${legR_y}" rx="8" ry="6" fill="#18181b"/>
            <ellipse cx="${legR_x}" cy="${legR_y + 3}" rx="7" ry="2" fill="#ffffff"/>
        </g>

        <!-- Little Cartoon Hands -->
        <g stroke="${INK}" stroke-width="2">
            <circle cx="${armL_x}" cy="${armL_y}" r="6.5" fill="#fbc02d"/>
            <circle cx="${armR_x}" cy="${armR_y}" r="6.5" fill="#fbc02d"/>
        </g>

        <!-- Golden French Fry Sticks -->
        ${sticks}

        <!-- Red Fry Carton Body (trapezoid with curved top and bottom) -->
        <path d="M 34 66 Q 70 56 106 66 L 112 108 Q 70 116 28 108 Z"
              fill="url(#cartonGrad)" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <!-- Carton rim highlight -->
        <path d="M 34 66 Q 70 56 106 66" fill="none" stroke="#fca5a5" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Carton fold shadow lines -->
        <line x1="44" y1="68" x2="40" y2="108" stroke="#7f1d1d" stroke-width="1.6" opacity="0.65"/>
        <line x1="96" y1="68" x2="100" y2="108" stroke="#7f1d1d" stroke-width="1.6" opacity="0.65"/>

        <!-- Golden McDonald's-like Arc Logo -->
        <path d="M 44 94 Q 57 80 70 94 Q 83 80 96 94" fill="none" stroke="#fde047" stroke-width="3.6" stroke-linecap="round"/>

        <!-- Angry Menacing Eyes -->
        <!-- Left Eye White -->
        <ellipse cx="55" cy="80" rx="7.5" ry="8.5" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
        <!-- Right Eye White -->
        <ellipse cx="85" cy="80" rx="7.5" ry="8.5" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
        <!-- Pupils -->
        <circle cx="58" cy="81" r="3.6" fill="${INK}"/>
        <circle cx="82" cy="81" r="3.6" fill="${INK}"/>
        <!-- Eye glints -->
        <circle cx="56.5" cy="79" r="1.4" fill="#ffffff"/>
        <circle cx="80.5" cy="79" r="1.4" fill="#ffffff"/>

        <!-- Aggressive Thick Eyebrows -->
        <path d="M 45 70 L 64 77" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M 95 70 L 76 77" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>

        <!-- Angry Mouth with Teeth -->
        <path d="M 57 95 Q 70 102 83 95 Q 70 91 57 95 Z" fill="#450a0a" stroke="${INK}" stroke-width="1.8"/>
        <!-- Sharp little teeth -->
        <polygon points="62,94 65,97 68,94" fill="#ffffff"/>
        <polygon points="72,94 75,97 78,94" fill="#ffffff"/>
    </svg>`;

    savePng(svg, `fries_run_${frame}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 2. PIZZA ENEMY (140 x 140 px)
// ═══════════════════════════════════════════════════════════════════════════════
function renderPizza(frame) {
    const W = 140;
    const H = 140;
    const cx = W / 2; // 70
    const cy = 66;

    // Running feet positions
    const legL_y = frame === 0 ? 114 : 100;
    const legL_x = frame === 0 ? 54 : 52;
    const legR_y = frame === 0 ? 100 : 114;
    const legR_x = frame === 0 ? 86 : 88;

    const armL_y = frame === 0 ? 72 : 62;
    const armL_x = frame === 0 ? 24 : 22;
    const armR_y = frame === 0 ? 62 : 72;
    const armR_x = frame === 0 ? 116 : 118;

    const svg = `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="crustGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#eab308"/>
                <stop offset="30%" stop-color="#ca8a04"/>
                <stop offset="70%" stop-color="#a16207"/>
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
            <radialGradient id="shadowG2" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#000000" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
            </radialGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="${cx}" cy="116" rx="46" ry="13" fill="url(#shadowG2)"/>

        <!-- Running Feet (Sneakers with white soles) -->
        <g stroke="${INK}" stroke-width="2.2">
            <!-- Left Foot -->
            <ellipse cx="${legL_x}" cy="${legL_y}" rx="8.5" ry="6.5" fill="#18181b"/>
            <ellipse cx="${legL_x}" cy="${legL_y + 3}" rx="7.5" ry="2" fill="#ffffff"/>

            <!-- Right Foot -->
            <ellipse cx="${legR_x}" cy="${legR_y}" rx="8.5" ry="6.5" fill="#18181b"/>
            <ellipse cx="${legR_x}" cy="${legR_y + 3}" rx="7.5" ry="2" fill="#ffffff"/>
        </g>

        <!-- Little Dough Hands -->
        <g stroke="${INK}" stroke-width="2.2">
            <circle cx="${armL_x}" cy="${armL_y}" r="7" fill="#ebb860"/>
            <circle cx="${armR_x}" cy="${armR_y}" r="7" fill="#ebb860"/>
        </g>

        <!-- 1. Baked Golden Outer Crust Rim (Oval high-angle 3D perspective) -->
        <ellipse cx="${cx}" cy="${cy}" rx="48" ry="43" fill="url(#crustGrad)" stroke="${INK}" stroke-width="2.8"/>
        <!-- Crust blister bake dots -->
        <circle cx="34" cy="50" r="2.2" fill="#713f12" opacity="0.6"/>
        <circle cx="106" cy="52" r="2.5" fill="#713f12" opacity="0.6"/>
        <circle cx="48" cy="32" r="2.2" fill="#713f12" opacity="0.6"/>
        <circle cx="92" cy="33" r="2.6" fill="#713f12" opacity="0.6"/>
        <circle cx="70" cy="27" r="2.8" fill="#713f12" opacity="0.6"/>

        <!-- 2. Marinara Sauce Rim -->
        <ellipse cx="${cx}" cy="${cy + 1}" rx="43" ry="38" fill="#b91c1c" stroke="${INK}" stroke-width="1.8"/>

        <!-- 3. Melted Gooey Cheese Core -->
        <ellipse cx="${cx}" cy="${cy + 2}" rx="39" ry="34" fill="url(#cheeseGrad)"/>
        <!-- Melting cheese drips over crust -->
        <path d="M 38 88 Q 36 98 40 102 Q 43 98 42 89" fill="#facc15" stroke="${INK}" stroke-width="1.6"/>
        <path d="M 98 86 Q 102 96 99 100 Q 96 96 96 87" fill="#facc15" stroke="${INK}" stroke-width="1.6"/>
        <path d="M 68 96 Q 70 106 72 108 Q 74 104 73 96" fill="#facc15" stroke="${INK}" stroke-width="1.6"/>

        <!-- 4. Pepperoni Slices -->
        <!-- Top pepperoni -->
        <ellipse cx="70" cy="39" rx="8" ry="6.5" fill="url(#pepGrad)" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="68" cy="37" r="1.4" fill="#fca5a5" opacity="0.75"/>

        <!-- Far Left pepperoni -->
        <ellipse cx="44" cy="54" rx="8" ry="6.5" fill="url(#pepGrad)" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="42" cy="52" r="1.4" fill="#fca5a5" opacity="0.75"/>

        <!-- Far Right pepperoni -->
        <ellipse cx="96" cy="55" rx="8" ry="6.5" fill="url(#pepGrad)" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="94" cy="53" r="1.4" fill="#fca5a5" opacity="0.75"/>

        <!-- Bottom Left pepperoni -->
        <ellipse cx="50" cy="86" rx="8" ry="6.5" fill="url(#pepGrad)" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="48" cy="84" r="1.4" fill="#fca5a5" opacity="0.75"/>

        <!-- Bottom Right pepperoni -->
        <ellipse cx="90" cy="87" rx="8" ry="6.5" fill="url(#pepGrad)" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="88" cy="85" r="1.4" fill="#fca5a5" opacity="0.75"/>

        <!-- 5. Menacing Eyes (Matching Pizza monster personality from manhole) -->
        <ellipse cx="58" cy="66" rx="8.5" ry="9" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="82" cy="66" rx="8.5" ry="9" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>
        <!-- Pupils -->
        <circle cx="60.5" cy="67" r="4.2" fill="${INK}"/>
        <circle cx="79.5" cy="67" r="4.2" fill="${INK}"/>
        <!-- Glints -->
        <circle cx="58.5" cy="64.5" r="1.5" fill="#ffffff"/>
        <circle cx="77.5" cy="64.5" r="1.5" fill="#ffffff"/>

        <!-- Aggressive Thick Eyebrows -->
        <path d="M 48 57 L 68 64" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M 92 57 L 72 64" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>

        <!-- Monster Mouth with Sharp Teeth -->
        <path d="M 54 80 Q 70 89 86 80 Q 70 75 54 80 Z" fill="#450a0a" stroke="${INK}" stroke-width="2"/>
        <polygon points="58,79 61,84 64,79" fill="#ffffff"/>
        <polygon points="65,79 68,84 71,79" fill="#ffffff"/>
        <polygon points="72,79 75,84 78,79" fill="#ffffff"/>
        <polygon points="79,79 82,84 85,79" fill="#ffffff"/>
        <!-- Red tongue -->
        <ellipse cx="70" cy="82" rx="4.5" ry="2" fill="#ef4444"/>
    </svg>`;

    savePng(svg, `pizza_run_${frame}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 3. FRONT-FACING BURGER ENEMY WITH MENACING EYES (140 x 140 px)
// ═══════════════════════════════════════════════════════════════════════════════
function renderBurger(frame) {
    const W = 140;
    const H = 140;
    const cx = W / 2; // 70
    const cy = 64;

    // Running feet positions
    const legL_y = frame === 0 ? 114 : 100;
    const legL_x = frame === 0 ? 52 : 50;
    const legR_y = frame === 0 ? 100 : 114;
    const legR_x = frame === 0 ? 88 : 90;

    const armL_y = frame === 0 ? 72 : 62;
    const armL_x = frame === 0 ? 22 : 20;
    const armR_y = frame === 0 ? 62 : 72;
    const armR_x = frame === 0 ? 118 : 120;

    const svg = `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="bunDome" cx="40%" cy="30%" r="75%">
                <stop offset="0%" stop-color="#ffe3a6"/>
                <stop offset="25%" stop-color="#f6b85a"/>
                <stop offset="65%" stop-color="#dc8d2c"/>
                <stop offset="100%" stop-color="#9a4e12"/>
            </radialGradient>
            <linearGradient id="bunBottom" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#f6b85a"/>
                <stop offset="50%" stop-color="#dc8d2c"/>
                <stop offset="100%" stop-color="#8a440e"/>
            </linearGradient>
            <linearGradient id="pattyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#6e452e"/>
                <stop offset="50%" stop-color="#4e3120"/>
                <stop offset="100%" stop-color="#301e13"/>
            </linearGradient>
            <linearGradient id="cheeseGradB" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#fff08a"/>
                <stop offset="40%" stop-color="#facc15"/>
                <stop offset="100%" stop-color="#eab308"/>
            </linearGradient>
            <radialGradient id="shadowGB" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#000000" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
            </radialGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="${cx}" cy="116" rx="46" ry="12" fill="url(#shadowGB)"/>

        <!-- Running Feet (Dark sneakers with white rubber soles) -->
        <g stroke="${INK}" stroke-width="2.2">
            <!-- Left Foot -->
            <ellipse cx="${legL_x}" cy="${legL_y}" rx="8.5" ry="6.5" fill="#18181b"/>
            <ellipse cx="${legL_x}" cy="${legL_y + 3}" rx="7.5" ry="2" fill="#ffffff"/>

            <!-- Right Foot -->
            <ellipse cx="${legR_x}" cy="${legR_y}" rx="8.5" ry="6.5" fill="#18181b"/>
            <ellipse cx="${legR_x}" cy="${legR_y + 3}" rx="7.5" ry="2" fill="#ffffff"/>
        </g>

        <!-- Little Gloved Hands -->
        <g stroke="${INK}" stroke-width="2.2">
            <circle cx="${armL_x}" cy="${armL_y}" r="7" fill="#ffffff"/>
            <circle cx="${armR_x}" cy="${armR_y}" r="7" fill="#ffffff"/>
        </g>

        <!-- 1. Bottom Bun -->
        <ellipse cx="${cx}" cy="94" rx="44" ry="14" fill="url(#bunBottom)" stroke="${INK}" stroke-width="2.5"/>

        <!-- 2. Grilled Beef Patty with grill marks -->
        <ellipse cx="${cx}" cy="85" rx="48" ry="14" fill="url(#pattyGrad)" stroke="${INK}" stroke-width="2.6"/>
        <!-- Charred grill stripes -->
        <line x1="42" y1="81" x2="48" y2="90" stroke="#1f140c" stroke-width="2" stroke-linecap="round"/>
        <line x1="56" y1="80" x2="62" y2="90" stroke="#1f140c" stroke-width="2" stroke-linecap="round"/>
        <line x1="70" y1="79" x2="76" y2="91" stroke="#1f140c" stroke-width="2" stroke-linecap="round"/>
        <line x1="84" y1="80" x2="90" y2="90" stroke="#1f140c" stroke-width="2" stroke-linecap="round"/>
        <line x1="96" y1="82" x2="100" y2="88" stroke="#1f140c" stroke-width="2" stroke-linecap="round"/>

        <!-- 3. Melting Cheddar Cheese with pointed drips -->
        <path d="M 24 76 L 116 76 L 114 83 L 105 92 L 96 82 L 85 96 L 76 83 L 64 94 L 54 82 L 40 93 L 32 82 L 24 84 Z"
              fill="url(#cheeseGradB)" stroke="${INK}" stroke-width="1.8"/>

        <!-- 4. Fresh Wavy Lettuce Ruffle -->
        <path d="M 22 75 Q 30 83 38 76 Q 46 84 54 75 Q 62 84 70 75 Q 78 84 86 75 Q 94 84 102 76 Q 110 83 118 75 Q 118 69 110 68 Q 70 65 22 68 Z"
              fill="#8ccf5c" stroke="${INK}" stroke-width="2"/>
        <path d="M 26 74 Q 38 80 50 74 Q 62 80 74 74 Q 86 80 98 74 Q 108 79 114 74"
              fill="none" stroke="#4f9e3a" stroke-width="1.5"/>

        <!-- 5. Top Sesame Bun (Dome) -->
        <!-- Curved bun body -->
        <path d="M 22 66 C 22 38 42 22 70 22 C 98 22 118 38 118 66 Q 70 72 22 66 Z"
              fill="url(#bunDome)" stroke="${INK}" stroke-width="2.8"/>
        <!-- Glossy highlight on top bun -->
        <path d="M 32 46 C 36 30 50 26 68 25" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>

        <!-- Toasted sesame seeds on upper bun -->
        <ellipse cx="44" cy="34" rx="2.5" ry="1.4" transform="rotate(-15 44 34)" fill="#fff7db" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="62" cy="30" rx="2.5" ry="1.4" transform="rotate(5 62 30)" fill="#fff7db" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="78" cy="29" rx="2.5" ry="1.4" transform="rotate(-8 78 29)" fill="#fff7db" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="94" cy="34" rx="2.5" ry="1.4" transform="rotate(18 94 34)" fill="#fff7db" stroke="${INK}" stroke-width="0.8"/>

        <!-- 6. BIG EXPRESSIVE ANGRY EYES (Super clear and visible!) -->
        <!-- Left Eye (White Sclera) -->
        <ellipse cx="52" cy="48" rx="12" ry="13.5" fill="#ffffff" stroke="${INK}" stroke-width="2.8"/>
        <!-- Right Eye (White Sclera) -->
        <ellipse cx="88" cy="48" rx="12" ry="13.5" fill="#ffffff" stroke="${INK}" stroke-width="2.8"/>

        <!-- Pupils (Dilated, focused right on Bob below) -->
        <circle cx="55" cy="50" r="5.6" fill="${INK}"/>
        <circle cx="85" cy="50" r="5.6" fill="${INK}"/>

        <!-- Crisp white catchlight gleams -->
        <circle cx="52.5" cy="47" r="2.0" fill="#ffffff"/>
        <circle cx="82.5" cy="47" r="2.0" fill="#ffffff"/>

        <!-- Aggressive Thick Eyebrows (Tilted downward towards nose) -->
        <path d="M 38 37 L 64 46" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M 102 37 L 76 46" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>

        <!-- 7. Menacing Monster Mouth with Sharp Fangs (clearly visible on front) -->
        <path d="M 50 63 Q 70 75 90 63 Q 70 59 50 63 Z" fill="#300d07" stroke="${INK}" stroke-width="2.2"/>
        <polygon points="56,62 59,68 62,62" fill="#ffffff"/>
        <polygon points="64,62 67,69 70,62" fill="#ffffff"/>
        <polygon points="70,62 73,69 76,62" fill="#ffffff"/>
        <polygon points="78,62 81,68 84,62" fill="#ffffff"/>
    </svg>`;

    savePng(svg, `burger_run_${frame}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 4. COCA-COLA / SODA BOTTLE ENEMY (140 x 140 px)
// Running glass bottle with red label (no logo), crown cap, menacing eyes and sneakers!
// ═══════════════════════════════════════════════════════════════════════════════
function renderCola(frame) {
    const W = 140;
    const H = 140;
    const cx = W / 2; // 70

    // Running feet positions
    const legL_y = frame === 0 ? 122 : 110;
    const legL_x = frame === 0 ? 54 : 52;
    const legR_y = frame === 0 ? 110 : 122;
    const legR_x = frame === 0 ? 86 : 88;

    const armL_y = frame === 0 ? 82 : 72;
    const armL_x = frame === 0 ? 28 : 26;
    const armR_y = frame === 0 ? 72 : 82;
    const armR_x = frame === 0 ? 112 : 114;

    const svg = `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="colaLiquid" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#140502"/>
                <stop offset="25%" stop-color="#2d0e06"/>
                <stop offset="60%" stop-color="#45180a"/>
                <stop offset="85%" stop-color="#2d0e06"/>
                <stop offset="100%" stop-color="#140502"/>
            </linearGradient>
            <linearGradient id="colaGlass" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.6"/>
                <stop offset="20%" stop-color="#ffffff" stop-opacity="0.3"/>
                <stop offset="80%" stop-color="#ffffff" stop-opacity="0.1"/>
                <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.5"/>
            </linearGradient>
            <linearGradient id="redLabelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#991b1b"/>
                <stop offset="20%" stop-color="#dc2626"/>
                <stop offset="50%" stop-color="#ef4444"/>
                <stop offset="80%" stop-color="#dc2626"/>
                <stop offset="100%" stop-color="#991b1b"/>
            </linearGradient>
            <linearGradient id="capGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#f8fafc"/>
                <stop offset="50%" stop-color="#cbd5e1"/>
                <stop offset="100%" stop-color="#64748b"/>
            </linearGradient>
            <radialGradient id="shadowGC" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#000000" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
            </radialGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="${cx}" cy="122" rx="38" ry="10" fill="url(#shadowGC)"/>

        <!-- Running Feet (Black sneakers with white soles) -->
        <g stroke="${INK}" stroke-width="2.2">
            <!-- Left Foot -->
            <ellipse cx="${legL_x}" cy="${legL_y}" rx="8" ry="6" fill="#18181b"/>
            <ellipse cx="${legL_x}" cy="${legL_y + 3}" rx="7" ry="2" fill="#ffffff"/>
            <!-- Right Foot -->
            <ellipse cx="${legR_x}" cy="${legR_y}" rx="8" ry="6" fill="#18181b"/>
            <ellipse cx="${legR_x}" cy="${legR_y + 3}" rx="7" ry="2" fill="#ffffff"/>
        </g>

        <!-- Gloved Hands -->
        <g stroke="${INK}" stroke-width="2.2">
            <circle cx="${armL_x}" cy="${armL_y}" r="6.5" fill="#ffffff"/>
            <circle cx="${armR_x}" cy="${armR_y}" r="6.5" fill="#ffffff"/>
        </g>

        <!-- 1. Silver Crown Cap -->
        <!-- Fluted crimped edges -->
        <path d="M 59 18 L 81 18 L 83 24 L 57 24 Z" fill="url(#capGrad)" stroke="${INK}" stroke-width="2.2"/>
        <rect x="61" y="12" width="18" height="7" rx="3" fill="url(#capGrad)" stroke="${INK}" stroke-width="2.4"/>

        <!-- 2. Glass Bottle Contour Body -->
        <!-- Profile: Neck (63-77), Shoulder (48-92), Waist (52-88), Hip (48-92), Base (52-88) -->
        <path d="M 64 24
                 L 64 36
                 C 64 45 46 54 46 68
                 C 46 76 50 82 50 88
                 C 50 94 45 100 45 108
                 C 45 116 52 118 70 118
                 C 88 118 95 116 95 108
                 C 95 100 90 94 90 88
                 C 90 82 94 76 94 68
                 C 94 54 76 45 76 36
                 L 76 24 Z"
              fill="url(#colaLiquid)" stroke="${INK}" stroke-width="3"/>

        <!-- Glass Highlights / Specular Glare -->
        <path d="M 49 68 C 49 58 64 48 66 40" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
        <path d="M 48 95 C 48 106 52 114 62 115" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.5"/>

        <!-- Effervescent Cola Bubbles inside liquid -->
        <circle cx="58" cy="106" r="2.2" fill="#fef3c7" opacity="0.7"/>
        <circle cx="82" cy="104" r="2.4" fill="#fef3c7" opacity="0.7"/>
        <circle cx="68" cy="98" r="1.8" fill="#fef3c7" opacity="0.8"/>
        <circle cx="55" cy="52" r="2.0" fill="#fef3c7" opacity="0.6"/>
        <circle cx="84" cy="50" r="2.2" fill="#fef3c7" opacity="0.6"/>

        <!-- 3. Red Label Band (Trademark safe: NO text, iconic red wrapper with white ribbon swoop) -->
        <path d="M 46 64
                 C 46 74 50 80 50 86
                 L 90 86
                 C 90 80 94 74 94 64
                 C 80 62 60 62 46 64 Z"
              fill="url(#redLabelGrad)" stroke="${INK}" stroke-width="2.4"/>

        <!-- Dynamic White Ribbon Swoop / Wave across red label -->
        <path d="M 47 77 Q 68 66 93 78" fill="none" stroke="#ffffff" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M 52 82 Q 72 73 90 82" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>

        <!-- 4. MENACING / ANGRY EYES (Positioned boldly on the red label/upper bottle) -->
        <!-- Left Eye White -->
        <ellipse cx="56" cy="62" rx="8.5" ry="9.5" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
        <!-- Right Eye White -->
        <ellipse cx="84" cy="62" rx="8.5" ry="9.5" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>

        <!-- Dark Dilated Pupils focused on player -->
        <circle cx="58" cy="64" r="4.2" fill="${INK}"/>
        <circle cx="82" cy="64" r="4.2" fill="${INK}"/>

        <!-- Crisp white catchlight glints -->
        <circle cx="56.5" cy="61.5" r="1.6" fill="#ffffff"/>
        <circle cx="80.5" cy="61.5" r="1.6" fill="#ffffff"/>

        <!-- Aggressive Thick Eyebrows -->
        <path d="M 46 53 L 66 60" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M 94 53 L 74 60" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>

        <!-- 5. Menacing Mouth with Sharp Teeth (under the eyes on the red label) -->
        <path d="M 58 76 Q 70 83 82 76 Q 70 72 58 76 Z" fill="#2d0505" stroke="${INK}" stroke-width="1.8"/>
        <polygon points="62,75 65,79 68,75" fill="#ffffff"/>
        <polygon points="72,75 75,79 78,75" fill="#ffffff"/>
    </svg>`;

    savePng(svg, `cola_run_${frame}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 5. DOUBLE CHEESEBURGER (BIG BURGER) (140 x 140 px)
// Two thick grilled patties, middle bun layer, double melting cheddar, 2 HP tank!
// ═══════════════════════════════════════════════════════════════════════════════
function renderDoubleBurger(frame) {
    const W = 140;
    const H = 140;
    const cx = W / 2; // 70

    const legL_y = frame === 0 ? 116 : 102;
    const legL_x = frame === 0 ? 52 : 50;
    const legR_y = frame === 0 ? 102 : 116;
    const legR_x = frame === 0 ? 88 : 90;

    const armL_y = frame === 0 ? 74 : 64;
    const armL_x = frame === 0 ? 22 : 20;
    const armR_y = frame === 0 ? 64 : 74;
    const armR_x = frame === 0 ? 118 : 120;

    const svg = `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="bunDomeD" cx="40%" cy="30%" r="75%">
                <stop offset="0%" stop-color="#ffe3a6"/><stop offset="25%" stop-color="#f6b85a"/>
                <stop offset="65%" stop-color="#dc8d2c"/><stop offset="100%" stop-color="#9a4e12"/>
            </radialGradient>
            <linearGradient id="pattyGradD" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#6e452e"/><stop offset="50%" stop-color="#4e3120"/><stop offset="100%" stop-color="#301e13"/>
            </linearGradient>
            <linearGradient id="cheeseGradD" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#fff08a"/><stop offset="40%" stop-color="#facc15"/><stop offset="100%" stop-color="#eab308"/>
            </linearGradient>
            <radialGradient id="shadowGD" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#000000" stop-opacity="0.5"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/>
            </radialGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="${cx}" cy="118" rx="48" ry="12" fill="url(#shadowGD)"/>

        <!-- Running Feet -->
        <g stroke="${INK}" stroke-width="2.2">
            <ellipse cx="${legL_x}" cy="${legL_y}" rx="8.5" ry="6.5" fill="#18181b"/>
            <ellipse cx="${legL_x}" cy="${legL_y + 3}" rx="7.5" ry="2" fill="#ffffff"/>
            <ellipse cx="${legR_x}" cy="${legR_y}" rx="8.5" ry="6.5" fill="#18181b"/>
            <ellipse cx="${legR_x}" cy="${legR_y + 3}" rx="7.5" ry="2" fill="#ffffff"/>
        </g>

        <!-- Gloved Hands -->
        <g stroke="${INK}" stroke-width="2.2">
            <circle cx="${armL_x}" cy="${armL_y}" r="7" fill="#ffffff"/>
            <circle cx="${armR_x}" cy="${armR_y}" r="7" fill="#ffffff"/>
        </g>

        <!-- 1. Bottom Bun -->
        <ellipse cx="${cx}" cy="104" rx="46" ry="12" fill="#dc8d2c" stroke="${INK}" stroke-width="2.5"/>

        <!-- 2. Lower Beef Patty -->
        <ellipse cx="${cx}" cy="96" rx="48" ry="11" fill="url(#pattyGradD)" stroke="${INK}" stroke-width="2.4"/>

        <!-- 3. Lower Melting Cheddar Layer -->
        <path d="M 26 90 L 114 90 L 110 97 L 100 103 L 90 95 L 80 104 L 70 95 L 56 102 L 44 95 L 32 101 Z"
              fill="url(#cheeseGradD)" stroke="${INK}" stroke-width="1.6"/>

        <!-- 4. Middle Bun Layer (Big Mac style club layer) -->
        <ellipse cx="${cx}" cy="86" rx="45" ry="9" fill="#f6b85a" stroke="${INK}" stroke-width="2.2"/>

        <!-- 5. Upper Beef Patty -->
        <ellipse cx="${cx}" cy="78" rx="48" ry="11" fill="url(#pattyGradD)" stroke="${INK}" stroke-width="2.4"/>

        <!-- 6. Upper Melting Cheese & Lettuce -->
        <path d="M 24 72 L 116 72 L 112 79 L 102 87 L 92 78 L 82 88 L 68 78 L 54 87 L 42 78 L 28 84 Z"
              fill="url(#cheeseGradD)" stroke="${INK}" stroke-width="1.6"/>
        <path d="M 22 70 Q 34 77 46 70 Q 58 78 70 70 Q 82 78 94 70 Q 106 77 118 70 Q 110 65 22 65 Z"
              fill="#8ccf5c" stroke="${INK}" stroke-width="1.8"/>

        <!-- 7. Top Sesame Bun Dome -->
        <path d="M 22 62 C 22 34 42 18 70 18 C 98 18 118 34 118 62 Q 70 68 22 62 Z"
              fill="url(#bunDomeD)" stroke="${INK}" stroke-width="2.8"/>
        <path d="M 32 40 C 36 26 50 22 68 21" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.6"/>

        <!-- Toasted sesame seeds -->
        <ellipse cx="44" cy="28" rx="2.5" ry="1.4" transform="rotate(-15 44 28)" fill="#fff7db" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="62" cy="25" rx="2.5" ry="1.4" transform="rotate(5 62 25)" fill="#fff7db" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="78" cy="24" rx="2.5" ry="1.4" transform="rotate(-8 78 24)" fill="#fff7db" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="94" cy="28" rx="2.5" ry="1.4" transform="rotate(18 94 28)" fill="#fff7db" stroke="${INK}" stroke-width="0.8"/>

        <!-- 8. Heavy Big Angry Eyes -->
        <ellipse cx="52" cy="44" rx="12" ry="13.5" fill="#ffffff" stroke="${INK}" stroke-width="2.8"/>
        <ellipse cx="88" cy="44" rx="12" ry="13.5" fill="#ffffff" stroke="${INK}" stroke-width="2.8"/>
        <circle cx="55" cy="46" r="5.6" fill="${INK}"/>
        <circle cx="85" cy="46" r="5.6" fill="${INK}"/>
        <circle cx="52.5" cy="43" r="2.0" fill="#ffffff"/>
        <circle cx="82.5" cy="43" r="2.0" fill="#ffffff"/>
        <path d="M 38 33 L 64 42" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M 102 33 L 76 42" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>

        <!-- 9. Menacing Mouth with Double Fangs -->
        <path d="M 50 58 Q 70 70 90 58 Q 70 54 50 58 Z" fill="#300d07" stroke="${INK}" stroke-width="2.2"/>
        <polygon points="56,57 59,63 62,57" fill="#ffffff"/>
        <polygon points="64,57 67,64 70,57" fill="#ffffff"/>
        <polygon points="70,57 73,64 76,57" fill="#ffffff"/>
        <polygon points="78,57 81,63 84,57" fill="#ffffff"/>
    </svg>`;

    savePng(svg, `burger_double_run_${frame}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 6. SPICY JALAPEÑO / FIRE BURGER (140 x 140 px)
// Fiery red paprika bun, chili horn, green jalapeño rings, flaming red/orange eyes!
// ═══════════════════════════════════════════════════════════════════════════════
function renderSpicyBurger(frame) {
    const W = 140;
    const H = 140;
    const cx = W / 2; // 70

    const legL_y = frame === 0 ? 114 : 100;
    const legL_x = frame === 0 ? 52 : 50;
    const legR_y = frame === 0 ? 100 : 114;
    const legR_x = frame === 0 ? 88 : 90;

    const armL_y = frame === 0 ? 72 : 62;
    const armL_x = frame === 0 ? 22 : 20;
    const armR_y = frame === 0 ? 62 : 72;
    const armR_x = frame === 0 ? 118 : 120;

    const svg = `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="spicyBun" cx="40%" cy="30%" r="75%">
                <stop offset="0%" stop-color="#fda4af"/><stop offset="25%" stop-color="#f43f5e"/>
                <stop offset="65%" stop-color="#e11d48"/><stop offset="100%" stop-color="#881337"/>
            </radialGradient>
            <linearGradient id="chiliGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ef4444"/><stop offset="100%" stop-color="#991b1b"/>
            </linearGradient>
            <radialGradient id="shadowGS" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#450a0a" stop-opacity="0.5"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/>
            </radialGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="${cx}" cy="116" rx="46" ry="12" fill="url(#shadowGS)"/>

        <!-- Running Feet (Red & black sneakers) -->
        <g stroke="${INK}" stroke-width="2.2">
            <ellipse cx="${legL_x}" cy="${legL_y}" rx="8.5" ry="6.5" fill="#dc2626"/>
            <ellipse cx="${legL_x}" cy="${legL_y + 3}" rx="7.5" ry="2" fill="#ffffff"/>
            <ellipse cx="${legR_x}" cy="${legR_y}" rx="8.5" ry="6.5" fill="#dc2626"/>
            <ellipse cx="${legR_x}" cy="${legR_y + 3}" rx="7.5" ry="2" fill="#ffffff"/>
        </g>

        <!-- Gloved Hands -->
        <g stroke="${INK}" stroke-width="2.2">
            <circle cx="${armL_x}" cy="${armL_y}" r="7" fill="#ffffff"/>
            <circle cx="${armR_x}" cy="${armR_y}" r="7" fill="#ffffff"/>
        </g>

        <!-- 1. Bottom Bun -->
        <ellipse cx="${cx}" cy="94" rx="44" ry="14" fill="#be123c" stroke="${INK}" stroke-width="2.5"/>

        <!-- 2. Grilled Beef Patty -->
        <ellipse cx="${cx}" cy="85" rx="48" ry="14" fill="#3f1a0e" stroke="${INK}" stroke-width="2.6"/>

        <!-- 3. Melting Spicy Pepperjack Cheese -->
        <path d="M 24 76 L 116 76 L 114 83 L 105 92 L 96 82 L 85 96 L 76 83 L 64 94 L 54 82 L 40 93 L 32 82 L 24 84 Z"
              fill="#fef08a" stroke="${INK}" stroke-width="1.8"/>

        <!-- Green Jalapeño Rings poking out -->
        <ellipse cx="36" cy="85" rx="7" ry="5" fill="#22c55e" stroke="${INK}" stroke-width="1.6"/>
        <ellipse cx="36" cy="85" rx="3.5" ry="2.2" fill="#3f1a0e"/>
        <ellipse cx="104" cy="84" rx="7" ry="5" fill="#22c55e" stroke="${INK}" stroke-width="1.6"/>
        <ellipse cx="104" cy="84" rx="3.5" ry="2.2" fill="#3f1a0e"/>

        <!-- 4. Dripping Sriracha Hot Sauce -->
        <path d="M 50 82 Q 53 96 56 82" fill="#dc2626" stroke="${INK}" stroke-width="1.8"/>
        <path d="M 88 82 Q 91 97 94 82" fill="#dc2626" stroke="${INK}" stroke-width="1.8"/>

        <!-- 5. Red Paprika Top Bun Dome -->
        <path d="M 22 66 C 22 38 42 22 70 22 C 98 22 118 38 118 66 Q 70 72 22 66 Z"
              fill="url(#spicyBun)" stroke="${INK}" stroke-width="2.8"/>
        <path d="M 32 46 C 36 30 50 26 68 25" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.6"/>

        <!-- Fiery Red Chili Horn on top -->
        <path d="M 66 24 C 66 12 78 4 84 2 C 82 8 74 16 72 24 Z" fill="url(#chiliGrad)" stroke="${INK}" stroke-width="2"/>
        <path d="M 84 2 Q 88 -2 86 -6" fill="none" stroke="#22c55e" stroke-width="2.5" stroke-linecap="round"/>

        <!-- Sesame seeds on red bun -->
        <ellipse cx="44" cy="34" rx="2.5" ry="1.4" transform="rotate(-15 44 34)" fill="#fef08a" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="62" cy="30" rx="2.5" ry="1.4" transform="rotate(5 62 30)" fill="#fef08a" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="78" cy="29" rx="2.5" ry="1.4" transform="rotate(-8 78 29)" fill="#fef08a" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="94" cy="34" rx="2.5" ry="1.4" transform="rotate(18 94 34)" fill="#fef08a" stroke="${INK}" stroke-width="0.8"/>

        <!-- 6. FIERY GLOWING ANGRY EYES (Yellow Sclera + Red Pupils) -->
        <ellipse cx="52" cy="48" rx="12" ry="13.5" fill="#fef08a" stroke="${INK}" stroke-width="2.8"/>
        <ellipse cx="88" cy="48" rx="12" ry="13.5" fill="#fef08a" stroke="${INK}" stroke-width="2.8"/>
        <circle cx="55" cy="50" r="5.6" fill="#991b1b"/>
        <circle cx="85" cy="50" r="5.6" fill="#991b1b"/>
        <circle cx="52.5" cy="47" r="2.0" fill="#ffffff"/>
        <circle cx="82.5" cy="47" r="2.0" fill="#ffffff"/>

        <!-- Sharp Devilish Eyebrows -->
        <path d="M 38 36 L 64 46" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M 102 36 L 76 46" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>

        <!-- 7. Sharp Monster Grin -->
        <path d="M 50 63 Q 70 75 90 63 Q 70 59 50 63 Z" fill="#2d0505" stroke="${INK}" stroke-width="2.2"/>
        <polygon points="56,62 59,68 62,62" fill="#ffffff"/>
        <polygon points="64,62 67,69 70,62" fill="#ffffff"/>
        <polygon points="70,62 73,69 76,62" fill="#ffffff"/>
        <polygon points="78,62 81,68 84,62" fill="#ffffff"/>
    </svg>`;

    savePng(svg, `burger_spicy_run_${frame}.png`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 7. CHARCOAL BLACK BURGER (GOTHIC MONSTER) (140 x 140 px)
// Obsidian black bun, stark white sesame seeds, glowing neon lime eyes, 2 HP!
// ═══════════════════════════════════════════════════════════════════════════════
function renderBlackBurger(frame) {
    const W = 140;
    const H = 140;
    const cx = W / 2; // 70

    const legL_y = frame === 0 ? 114 : 100;
    const legL_x = frame === 0 ? 52 : 50;
    const legR_y = frame === 0 ? 100 : 114;
    const legR_x = frame === 0 ? 88 : 90;

    const armL_y = frame === 0 ? 72 : 62;
    const armL_x = frame === 0 ? 22 : 20;
    const armR_y = frame === 0 ? 62 : 72;
    const armR_x = frame === 0 ? 118 : 120;

    const svg = `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="blackBun" cx="40%" cy="30%" r="75%">
                <stop offset="0%" stop-color="#52525b"/><stop offset="30%" stop-color="#27272a"/>
                <stop offset="70%" stop-color="#18181b"/><stop offset="100%" stop-color="#09090b"/>
            </radialGradient>
            <linearGradient id="blackPatty" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#451a03"/><stop offset="50%" stop-color="#291206"/><stop offset="100%" stop-color="#170903"/>
            </linearGradient>
            <radialGradient id="shadowGBK" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#000000" stop-opacity="0.6"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/>
            </radialGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="${cx}" cy="116" rx="46" ry="12" fill="url(#shadowGBK)"/>

        <!-- Running Feet (Black boots with neon soles) -->
        <g stroke="${INK}" stroke-width="2.2">
            <ellipse cx="${legL_x}" cy="${legL_y}" rx="8.5" ry="6.5" fill="#09090b"/>
            <ellipse cx="${legL_x}" cy="${legL_y + 3}" rx="7.5" ry="2" fill="#a3e635"/>
            <ellipse cx="${legR_x}" cy="${legR_y}" rx="8.5" ry="6.5" fill="#09090b"/>
            <ellipse cx="${legR_x}" cy="${legR_y + 3}" rx="7.5" ry="2" fill="#a3e635"/>
        </g>

        <!-- Dark Gloved Hands -->
        <g stroke="${INK}" stroke-width="2.2">
            <circle cx="${armL_x}" cy="${armL_y}" r="7" fill="#e4e4e7"/>
            <circle cx="${armR_x}" cy="${armR_y}" r="7" fill="#e4e4e7"/>
        </g>

        <!-- 1. Bottom Bun (Charcoal black) -->
        <ellipse cx="${cx}" cy="94" rx="44" ry="14" fill="#18181b" stroke="${INK}" stroke-width="2.5"/>

        <!-- 2. Grilled Beef Patty -->
        <ellipse cx="${cx}" cy="85" rx="48" ry="14" fill="url(#blackPatty)" stroke="${INK}" stroke-width="2.6"/>

        <!-- 3. Melting White Cheddar / Truffle Aioli -->
        <path d="M 24 76 L 116 76 L 114 83 L 105 92 L 96 82 L 85 96 L 76 83 L 64 94 L 54 82 L 40 93 L 32 82 L 24 84 Z"
              fill="#fafaf9" stroke="${INK}" stroke-width="1.8"/>

        <!-- Pickled Magenta Red Cabbage / Onion strands -->
        <path d="M 26 73 Q 45 78 65 72" fill="none" stroke="#c026d3" stroke-width="3" stroke-linecap="round"/>
        <path d="M 75 73 Q 95 78 114 73" fill="none" stroke="#c026d3" stroke-width="3" stroke-linecap="round"/>

        <!-- 4. Top Charcoal Bun Dome -->
        <path d="M 22 66 C 22 38 42 22 70 22 C 98 22 118 38 118 66 Q 70 72 22 66 Z"
              fill="url(#blackBun)" stroke="${INK}" stroke-width="2.8"/>
        <!-- Sleek highlight on dark dome -->
        <path d="M 32 46 C 36 30 50 26 68 25" fill="none" stroke="#71717a" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>

        <!-- Pure White Sesame Seeds (High contrast against black!) -->
        <ellipse cx="44" cy="34" rx="2.5" ry="1.4" transform="rotate(-15 44 34)" fill="#ffffff" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="62" cy="30" rx="2.5" ry="1.4" transform="rotate(5 62 30)" fill="#ffffff" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="78" cy="29" rx="2.5" ry="1.4" transform="rotate(-8 78 29)" fill="#ffffff" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="94" cy="34" rx="2.5" ry="1.4" transform="rotate(18 94 34)" fill="#ffffff" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="52" cy="40" rx="2.4" ry="1.3" transform="rotate(-5 52 40)" fill="#ffffff" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="86" cy="40" rx="2.4" ry="1.3" transform="rotate(12 86 40)" fill="#ffffff" stroke="${INK}" stroke-width="0.8"/>

        <!-- 5. GLOWING NEON LIME-YELLOW EYES -->
        <ellipse cx="52" cy="48" rx="12" ry="13.5" fill="#bef264" stroke="${INK}" stroke-width="2.8"/>
        <ellipse cx="88" cy="48" rx="12" ry="13.5" fill="#bef264" stroke="${INK}" stroke-width="2.8"/>
        <circle cx="55" cy="50" r="5.6" fill="#09090b"/>
        <circle cx="85" cy="50" r="5.6" fill="#09090b"/>
        <circle cx="52.5" cy="47" r="2.0" fill="#ffffff"/>
        <circle cx="82.5" cy="47" r="2.0" fill="#ffffff"/>

        <!-- Heavy Dark Eyebrows with slight purple glow -->
        <path d="M 38 37 L 64 46" stroke="#c026d3" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M 38 37 L 64 46" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M 102 37 L 76 46" stroke="#c026d3" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M 102 37 L 76 46" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>

        <!-- 6. Vampire-style Sharp Fangs Mouth -->
        <path d="M 50 63 Q 70 75 90 63 Q 70 59 50 63 Z" fill="#09090b" stroke="${INK}" stroke-width="2.2"/>
        <polygon points="56,62 59,70 62,62" fill="#ffffff"/>
        <polygon points="64,62 67,68 70,62" fill="#ffffff"/>
        <polygon points="70,62 73,68 76,62" fill="#ffffff"/>
        <polygon points="78,62 81,70 84,62" fill="#ffffff"/>
    </svg>`;

    savePng(svg, `burger_black_run_${frame}.png`);
}

renderFries(0);
renderFries(1);
renderPizza(0);
renderPizza(1);
renderBurger(0);
renderBurger(1);
renderCola(0);
renderCola(1);
renderDoubleBurger(0);
renderDoubleBurger(1);
renderSpicyBurger(0);
renderSpicyBurger(1);
renderBlackBurger(0);
renderBlackBurger(1);
console.log('All Level 5 enemy sprites rendered successfully!');
