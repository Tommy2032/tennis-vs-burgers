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

renderFries(0);
renderFries(1);
renderPizza(0);
renderPizza(1);
console.log('All Level 5 enemy sprites rendered successfully!');
