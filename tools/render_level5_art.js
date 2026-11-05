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

// 1. Massive Top-Down Double-Barreled Shotgun / Elephant Gun (128 x 240 px)
// Pointing UP (+Y in 2D), viewed from above at ~50 deg pitch.
function renderShotgun() {
    const w = 128;
    const h = 240;
    const cx = w / 2; // 64

    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <!-- Barrel blued steel gradient -->
            <linearGradient id="barrelGradL" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#11151c"/>
                <stop offset="25%" stop-color="#3b4657"/>
                <stop offset="55%" stop-color="#64748b"/>
                <stop offset="80%" stop-color="#334155"/>
                <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
            <linearGradient id="barrelGradR" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#11151c"/>
                <stop offset="25%" stop-color="#3b4657"/>
                <stop offset="55%" stop-color="#718096"/>
                <stop offset="80%" stop-color="#334155"/>
                <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
            <!-- Heavy rib gradient -->
            <linearGradient id="ribGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#2d3748"/>
                <stop offset="50%" stop-color="#1a202c"/>
                <stop offset="100%" stop-color="#171923"/>
            </linearGradient>
            <!-- Rich Dark Walnut Wood -->
            <linearGradient id="woodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2b1406"/>
                <stop offset="20%" stop-color="#592b0e"/>
                <stop offset="50%" stop-color="#8a4417"/>
                <stop offset="75%" stop-color="#633010"/>
                <stop offset="100%" stop-color="#241004"/>
            </linearGradient>
            <!-- Receiver metallic case-hardened -->
            <linearGradient id="receiverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#475569"/>
                <stop offset="40%" stop-color="#1e293b"/>
                <stop offset="70%" stop-color="#334155"/>
                <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
            <!-- Solid Brass Accents -->
            <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="45%" stop-color="#eab308"/>
                <stop offset="80%" stop-color="#a16207"/>
                <stop offset="100%" stop-color="#713f12"/>
            </linearGradient>
        </defs>

        <!-- Dynamic Drop Shadow under entire weapon -->
        <ellipse cx="${cx}" cy="130" rx="34" ry="105" fill="#000000" opacity="0.45" filter="blur(4px)" />

        <!-- 1. Wooden Buttstock (rear, y: 150 to 232) -->
        <!-- Contoured heavy hunting stock -->
        <path d="M 54 150 L 74 150 L 80 185 L 84 226 L 44 226 L 48 185 Z"
              fill="url(#woodGrad)" stroke="#130802" stroke-width="3.5" stroke-linejoin="round"/>
        
        <!-- Recoil Pad (Rubber & steel buttplate at base) -->
        <path d="M 42 226 C 42 226 64 234 86 226 L 86 236 C 64 244 42 236 42 236 Z"
              fill="#18181b" stroke="#09090b" stroke-width="3"/>
        <line x1="50" y1="230" x2="78" y2="230" stroke="#3f3f46" stroke-width="1.8" />

        <!-- Stock Grip Checkering & Woodgrain Details -->
        <path d="M 55 168 L 73 168 M 53 178 L 75 178 M 51 188 L 77 188 M 49 198 L 79 198 M 47 208 L 81 208"
              stroke="#2e1406" stroke-width="2.2" opacity="0.75"/>
        <line x1="64" y1="160" x2="64" y2="215" stroke="#a16207" stroke-width="1.0" opacity="0.4"/>

        <!-- Brass Sling Swivel Stud -->
        <circle cx="${cx}" cy="214" r="3.2" fill="url(#brassGrad)" stroke="#1a0f05" stroke-width="1.5"/>

        <!-- 2. Metallic Breech & Heavy Receiver (y: 124 to 154) -->
        <!-- Receiver Housing -->
        <rect x="49" y="125" width="30" height="28" rx="4"
              fill="url(#receiverGrad)" stroke="#090d16" stroke-width="3.2"/>
        
        <!-- Ornate Engraving plate on receiver top -->
        <rect x="53" y="130" width="22" height="18" rx="2"
              fill="#1e293b" stroke="#64748b" stroke-width="1.4"/>
        <path d="M 57 139 Q 64 133 71 139 Q 64 145 57 139" fill="none" stroke="url(#brassGrad)" stroke-width="1.6"/>

        <!-- Break-Action Top Lever (Brass latch) -->
        <path d="M 61 127 L 67 127 L 66 137 L 62 137 Z" fill="url(#brassGrad)" stroke="#1e1808" stroke-width="1.8"/>
        <circle cx="${cx}" cy="136" r="2.2" fill="#fef08a"/>

        <!-- External Double Hammers (Cocked) -->
        <path d="M 45 132 L 49 130 L 49 138 L 44 140 Z" fill="url(#brassGrad)" stroke="#0f172a" stroke-width="1.8"/>
        <path d="M 83 132 L 79 130 L 79 138 L 84 140 Z" fill="url(#brassGrad)" stroke="#0f172a" stroke-width="1.8"/>

        <!-- 3. Wooden Forend / Handguard (y: 92 to 128) -->
        <path d="M 47 98 C 47 94 54 92 64 92 C 74 92 81 94 81 98 L 82 126 L 46 126 Z"
              fill="url(#woodGrad)" stroke="#130802" stroke-width="3.2"/>
        <line x1="53" y1="96" x2="53" y2="124" stroke="#2e1406" stroke-width="2"/>
        <line x1="75" y1="96" x2="75" y2="124" stroke="#2e1406" stroke-width="2"/>

        <!-- 4. Massive Double Barrels (y: 12 to 125) -->
        <!-- Center Connecting Rib with ventilation slots -->
        <rect x="60" y="16" width="8" height="108" fill="url(#ribGrad)" stroke="#090d16" stroke-width="2"/>
        <!-- Heat shield slots -->
        <line x1="64" y1="26" x2="64" y2="34" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="64" y1="44" x2="64" y2="52" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="64" y1="62" x2="64" y2="70" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="64" y1="80" x2="64" y2="88" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>

        <!-- Left Heavy Barrel (diameter 17px) -->
        <rect x="46" y="14" width="16" height="112" rx="5"
              fill="url(#barrelGradL)" stroke="#090d16" stroke-width="3.2"/>
        <!-- Right Heavy Barrel (diameter 17px) -->
        <rect x="66" y="14" width="16" height="112" rx="5"
              fill="url(#barrelGradR)" stroke="#090d16" stroke-width="3.2"/>

        <!-- Barrel Highlights (Long metallic sheen) -->
        <line x1="53" y1="18" x2="53" y2="120" stroke="#94a3b8" stroke-width="2.2" opacity="0.75"/>
        <line x1="73" y1="18" x2="73" y2="120" stroke="#cbd5e1" stroke-width="2.4" opacity="0.85"/>

        <!-- Muzzle Crowns & Twin Dark Bores at top -->
        <!-- Left Muzzle opening -->
        <ellipse cx="54" cy="15" rx="7.0" ry="4.5" fill="#040608" stroke="#64748b" stroke-width="2.4"/>
        <ellipse cx="54" cy="15" rx="4.5" ry="2.5" fill="#000000"/>
        <!-- Right Muzzle opening -->
        <ellipse cx="74" cy="15" rx="7.0" ry="4.5" fill="#040608" stroke="#64748b" stroke-width="2.4"/>
        <ellipse cx="74" cy="15" rx="4.5" ry="2.5" fill="#000000"/>

        <!-- Golden Front Sight Bead (Heavy brass ball) -->
        <circle cx="${cx}" cy="16" r="3.2" fill="url(#brassGrad)" stroke="#090d16" stroke-width="1.8"/>
        <circle cx="${cx - 0.8}" cy="15.2" r="1.0" fill="#ffffff"/>
    </svg>`;
    savePng(svg, 'shotgun_top.png');
}

// 2. Giant Champagne Cork Projectile (96 x 132 px)
function renderCork() {
    const w = 96;
    const h = 132;
    const cx = w / 2;

    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="corkBody" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#9a6e3e"/>
                <stop offset="20%" stop-color="#c9955f"/>
                <stop offset="50%" stop-color="#dfb486"/>
                <stop offset="80%" stop-color="#c9955f"/>
                <stop offset="100%" stop-color="#7c5025"/>
            </linearGradient>
            <radialGradient id="corkHead" cx="42%" cy="28%" r="68%">
                <stop offset="0%" stop-color="#f5e0c3"/>
                <stop offset="35%" stop-color="#deb07d"/>
                <stop offset="75%" stop-color="#b67e48"/>
                <stop offset="100%" stop-color="#72451c"/>
            </radialGradient>
            <linearGradient id="goldWire" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="40%" stop-color="#eab308"/>
                <stop offset="80%" stop-color="#a16207"/>
                <stop offset="100%" stop-color="#713f12"/>
            </linearGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="${cx}" cy="118" rx="26" ry="10" fill="#000000" opacity="0.38" filter="blur(3px)"/>

        <!-- Lower plug / shank -->
        <rect x="28" y="58" width="40" height="52" rx="8"
              fill="url(#corkBody)" stroke="#3e240f" stroke-width="4.2"/>

        <!-- Realistic Cork Pores and Textures -->
        <line x1="34" y1="70" x2="62" y2="70" stroke="#72451c" stroke-width="2.5" opacity="0.75"/>
        <line x1="36" y1="84" x2="60" y2="84" stroke="#72451c" stroke-width="2.5" opacity="0.75"/>
        <line x1="34" y1="98" x2="62" y2="98" stroke="#72451c" stroke-width="2.5" opacity="0.75"/>
        <circle cx="39" cy="76" r="2.2" fill="#522f11"/>
        <circle cx="56" cy="80" r="2.4" fill="#522f11"/>
        <circle cx="45" cy="92" r="2.0" fill="#522f11"/>
        <circle cx="57" cy="102" r="2.2" fill="#522f11"/>

        <!-- Massive Upper Mushroom Bulb Head -->
        <path d="M 18 38 C 18 16 30 6 48 6 C 66 6 78 16 78 38 C 78 54 68 60 48 60 C 28 60 18 54 18 38 Z"
              fill="url(#corkHead)" stroke="#3e240f" stroke-width="4.5" stroke-linejoin="round"/>

        <!-- Winery Crest Stamp on bulb head -->
        <ellipse cx="${cx}" cy="32" rx="14" ry="9" fill="none" stroke="#633914" stroke-width="2.2" opacity="0.7"/>
        <polygon points="${cx},26 ${cx + 5},34 ${cx - 5},34" fill="#633914" opacity="0.8"/>
        <circle cx="${cx}" cy="34" r="1.8" fill="#633914"/>

        <!-- Gold Wire Cage (Muselet) Band -->
        <path d="M 22 50 Q ${cx} 58 74 50" fill="none" stroke="url(#goldWire)" stroke-width="4.5"/>
        <circle cx="${cx}" cy="54" r="4.0" fill="#fef08a" stroke="#713f12" stroke-width="2"/>
    </svg>`;
    savePng(svg, 'cork.png');
}

// 3. Burger Crumb Particle (24 x 24 px)
function renderCrumb(name, color, dark) {
    const w = 28;
    const h = 28;
    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <polygon points="14,2 25,9 22,23 8,25 3,13"
                 fill="${color}" stroke="${dark}" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="14" cy="12" r="3" fill="#ffffff" opacity="0.4"/>
    </svg>`;
    savePng(svg, name);
}

// 4. Giant Fiery Muzzle Flash (80 x 80 px)
function renderMuzzleFlash() {
    const w = 84;
    const h = 84;
    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <!-- Outer blast spikes -->
        <polygon points="42,4 51,28 76,16 60,40 82,58 54,54 42,80 30,54 2,58 24,40 8,16 33,28"
                 fill="#f59e0b" stroke="#b91c1c" stroke-width="3.5" stroke-linejoin="round"/>
        <!-- Mid bright yellow blast -->
        <polygon points="42,14 49,32 66,24 54,42 70,54 50,50 42,68 34,50 14,54 30,42 18,24 35,32"
                 fill="#fef08a" stroke="#ea580c" stroke-width="2.5"/>
        <!-- Inner white-hot core -->
        <circle cx="42" cy="42" r="14" fill="#ffffff" opacity="0.95"/>
    </svg>`;
    savePng(svg, 'muzzle_flash.png');
}

renderShotgun();
renderCork();
renderCrumb('crumb_bun.png', '#e8952e', '#8a480d');
renderCrumb('crumb_patty.png', '#6e3b1f', '#3b1c09');
renderCrumb('crumb_pickle.png', '#4fb33c', '#1d5e12');
renderMuzzleFlash();
console.log('All High-Res Level 5 art rendered successfully!');
