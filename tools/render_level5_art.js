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

// 1. Top-Down Double-Barreled Shotgun (48 x 96 px)
// Pointing UP (+Y in 2D), viewed from above at ~50 deg pitch.
function renderShotgun() {
    const w = 64;
    const h = 104;
    // Barrels are at top (y: 8 to 56), receiver at (y: 56 to 70), stock at (y: 70 to 98)
    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <!-- Barrel metallic gradient -->
            <linearGradient id="barrelGradL" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#181c24"/>
                <stop offset="35%" stop-color="#4a5568"/>
                <stop offset="70%" stop-color="#2d3748"/>
                <stop offset="100%" stop-color="#151a21"/>
            </linearGradient>
            <linearGradient id="barrelGradR" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#181c24"/>
                <stop offset="35%" stop-color="#556276"/>
                <stop offset="70%" stop-color="#2d3748"/>
                <stop offset="100%" stop-color="#151a21"/>
            </linearGradient>
            <!-- Wood stock gradient -->
            <linearGradient id="woodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#421f0b"/>
                <stop offset="25%" stop-color="#783c16"/>
                <stop offset="60%" stop-color="#934d1d"/>
                <stop offset="100%" stop-color="#3b1c09"/>
            </linearGradient>
            <!-- Receiver metallic -->
            <linearGradient id="receiverGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#4a5568"/>
                <stop offset="50%" stop-color="#2b323f"/>
                <stop offset="100%" stop-color="#1a1e27"/>
            </linearGradient>
            <!-- Brass accents -->
            <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#f6e05e"/>
                <stop offset="100%" stop-color="#b7791f"/>
            </linearGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="32" cy="56" rx="14" ry="44" fill="#000000" opacity="0.32" filter="blur(2px)" />

        <!-- Wooden Buttstock (bottom) -->
        <!-- Contoured shotgun stock widening toward shoulder -->
        <path d="M 28 66 L 36 66 L 38 82 L 40 96 L 24 96 L 26 82 Z"
              fill="url(#woodGrad)" stroke="#1a0d05" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Stock Buttplate (rubber recoil pad) -->
        <path d="M 23 96 C 23 96 32 99 41 96 L 41 100 C 32 103 23 100 23 100 Z"
              fill="#111317" stroke="#0a0b0d" stroke-width="1.8"/>
        <!-- Stock checkering / grain detail -->
        <path d="M 29 74 L 35 74 M 28 79 L 36 79 M 27 84 L 37 84"
              stroke="#381907" stroke-width="1.2" opacity="0.6"/>

        <!-- Forend (wooden handguard under middle of barrels) -->
        <rect x="25" y="44" width="14" height="18" rx="4"
              fill="url(#woodGrad)" stroke="#1a0d05" stroke-width="2"/>
        <line x1="28" y1="48" x2="28" y2="58" stroke="#381907" stroke-width="1" opacity="0.6"/>
        <line x1="36" y1="48" x2="36" y2="58" stroke="#381907" stroke-width="1" opacity="0.6"/>

        <!-- Metallic Breech / Receiver -->
        <rect x="25.5" y="58" width="13" height="11" rx="2"
              fill="url(#receiverGrad)" stroke="#12161f" stroke-width="2"/>
        <!-- Top lever / thumb latch -->
        <path d="M 31 59 L 33 59 L 33 63 L 31 63 Z" fill="url(#brassGrad)" stroke="#12161f" stroke-width="1"/>
        <!-- Twin firing pins / breach hinge -->
        <circle cx="29" cy="59" r="1.5" fill="#e2e8f0"/>
        <circle cx="35" cy="59" r="1.5" fill="#e2e8f0"/>

        <!-- Double Barrels (Left and Right) -->
        <!-- Left Barrel -->
        <rect x="24.5" y="10" width="7" height="49" rx="2.5"
              fill="url(#barrelGradL)" stroke="#12161f" stroke-width="2"/>
        <!-- Right Barrel -->
        <rect x="32.5" y="10" width="7" height="49" rx="2.5"
              fill="url(#barrelGradR)" stroke="#12161f" stroke-width="2"/>
        
        <!-- Center connecting rib between barrels -->
        <rect x="30.5" y="12" width="3" height="46"
              fill="#1e242f" stroke="#10131a" stroke-width="1"/>

        <!-- Muzzle crowns (openings at top) -->
        <ellipse cx="28" cy="11" rx="2.8" ry="1.8" fill="#08090c" stroke="#374151" stroke-width="1.2"/>
        <ellipse cx="36" cy="11" rx="2.8" ry="1.8" fill="#08090c" stroke="#374151" stroke-width="1.2"/>

        <!-- Front bead sight (brass dot) -->
        <circle cx="32" cy="11.5" r="1.4" fill="url(#brassGrad)" stroke="#12161f" stroke-width="0.8"/>
    </svg>`;
    savePng(svg, 'shotgun_top.png');
}

// 2. Champagne Cork Projectile (36 x 48 px)
function renderCork() {
    const w = 40;
    const h = 52;
    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <!-- Natural cork grain gradient -->
            <linearGradient id="corkBody" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#a77a4a"/>
                <stop offset="25%" stop-color="#cf9f6e"/>
                <stop offset="60%" stop-color="#dfb486"/>
                <stop offset="85%" stop-color="#cf9f6e"/>
                <stop offset="100%" stop-color="#8a5e32"/>
            </linearGradient>
            <!-- Rounded mushroom head gradient -->
            <radialGradient id="corkHead" cx="40%" cy="30%" r="65%">
                <stop offset="0%" stop-color="#eed0a8"/>
                <stop offset="45%" stop-color="#d9aa77"/>
                <stop offset="85%" stop-color="#b88350"/>
                <stop offset="100%" stop-color="#84572e"/>
            </radialGradient>
            <!-- Gold wire cage / foil band -->
            <linearGradient id="goldWire" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="50%" stop-color="#ca8a04"/>
                <stop offset="100%" stop-color="#854d0e"/>
            </linearGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="20" cy="46" rx="9" ry="4" fill="#000000" opacity="0.3" filter="blur(1.5px)"/>

        <!-- Lower plug / shank (inserted into bottle) -->
        <rect x="12" y="24" width="16" height="20" rx="3"
              fill="url(#corkBody)" stroke="#4a301a" stroke-width="2"/>

        <!-- Cork textured stripes & specks -->
        <line x1="14" y1="28" x2="26" y2="28" stroke="#84572e" stroke-width="1.2" opacity="0.7"/>
        <line x1="15" y1="34" x2="25" y2="34" stroke="#84572e" stroke-width="1.2" opacity="0.7"/>
        <line x1="14" y1="39" x2="26" y2="39" stroke="#84572e" stroke-width="1.2" opacity="0.7"/>
        <circle cx="16" cy="31" r="0.8" fill="#5c3818"/>
        <circle cx="23" cy="36" r="0.9" fill="#5c3818"/>

        <!-- Upper mushroom head (bulbous top) -->
        <path d="M 8 16 C 8 8 13 4 20 4 C 27 4 32 8 32 16 C 32 23 28 25 20 25 C 12 25 8 23 8 16 Z"
              fill="url(#corkHead)" stroke="#4a301a" stroke-width="2.2" stroke-linejoin="round"/>

        <!-- Winery crest stamp on top -->
        <ellipse cx="20" cy="13" rx="5" ry="3.5" fill="none" stroke="#6b3f18" stroke-width="1" opacity="0.6"/>
        <polygon points="20,11 21.5,14 18.5,14" fill="#6b3f18" opacity="0.7"/>

        <!-- Gold wire cage (muselet) collar wrapped around waist -->
        <path d="M 10 21 Q 20 24 30 21" fill="none" stroke="url(#goldWire)" stroke-width="2"/>
        <circle cx="20" cy="23" r="1.5" fill="#fef08a" stroke="#854d0e" stroke-width="0.8"/>
    </svg>`;
    savePng(svg, 'cork.png');
}

// 3. Burger Crumb Particle (16 x 16 px)
function renderCrumb(name, color, dark) {
    const w = 20;
    const h = 20;
    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <polygon points="10,2 17,7 15,16 6,17 3,9"
                 fill="${color}" stroke="${dark}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="10" cy="9" r="2" fill="#ffffff" opacity="0.35"/>
    </svg>`;
    savePng(svg, name);
}

// 4. Muzzle Flash / Pop Smoke (32 x 32 px)
function renderMuzzleFlash() {
    const w = 36;
    const h = 36;
    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <polygon points="18,2 22,12 32,8 25,18 34,26 22,24 18,34 14,24 2,26 11,18 4,8 14,12"
                 fill="#fef08a" stroke="#ea580c" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="18,7 21,14 27,11 22,18 28,23 20,22 18,28 16,22 8,23 14,18 9,11 15,14"
                 fill="#ffffff"/>
    </svg>`;
    savePng(svg, 'muzzle_flash.png');
}

renderShotgun();
renderCork();
renderCrumb('crumb_bun.png', '#e8952e', '#8a480d');
renderCrumb('crumb_patty.png', '#6e3b1f', '#3b1c09');
renderCrumb('crumb_pickle.png', '#4fb33c', '#1d5e12');
renderMuzzleFlash();
console.log('All Level 5 art rendered successfully!');
