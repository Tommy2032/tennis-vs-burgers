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

// 1. Massive Top-Down Double-Barreled Shotgun (128 x 240 px)
function renderShotgun() {
    const w = 128;
    const h = 240;
    const cx = w / 2;

    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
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
            <linearGradient id="ribGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#2d3748"/>
                <stop offset="50%" stop-color="#1a202c"/>
                <stop offset="100%" stop-color="#171923"/>
            </linearGradient>
            <linearGradient id="woodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2b1406"/>
                <stop offset="20%" stop-color="#592b0e"/>
                <stop offset="50%" stop-color="#8a4417"/>
                <stop offset="75%" stop-color="#633010"/>
                <stop offset="100%" stop-color="#241004"/>
            </linearGradient>
            <linearGradient id="receiverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#475569"/>
                <stop offset="40%" stop-color="#1e293b"/>
                <stop offset="70%" stop-color="#334155"/>
                <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
            <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="45%" stop-color="#eab308"/>
                <stop offset="80%" stop-color="#a16207"/>
                <stop offset="100%" stop-color="#713f12"/>
            </linearGradient>
        </defs>

        <ellipse cx="${cx}" cy="130" rx="34" ry="105" fill="#000000" opacity="0.45" filter="blur(4px)" />

        <!-- Wooden Buttstock -->
        <path d="M 54 150 L 74 150 L 80 185 L 84 226 L 44 226 L 48 185 Z"
              fill="url(#woodGrad)" stroke="#130802" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 42 226 C 42 226 64 234 86 226 L 86 236 C 64 244 42 236 42 236 Z"
              fill="#18181b" stroke="#09090b" stroke-width="3"/>
        <line x1="50" y1="230" x2="78" y2="230" stroke="#3f3f46" stroke-width="1.8" />
        <path d="M 55 168 L 73 168 M 53 178 L 75 178 M 51 188 L 77 188 M 49 198 L 79 198 M 47 208 L 81 208"
              stroke="#2e1406" stroke-width="2.2" opacity="0.75"/>
        <circle cx="${cx}" cy="214" r="3.2" fill="url(#brassGrad)" stroke="#1a0f05" stroke-width="1.5"/>

        <!-- Metallic Receiver -->
        <rect x="49" y="125" width="30" height="28" rx="4"
              fill="url(#receiverGrad)" stroke="#090d16" stroke-width="3.2"/>
        <rect x="53" y="130" width="22" height="18" rx="2"
              fill="#1e293b" stroke="#64748b" stroke-width="1.4"/>
        <path d="M 57 139 Q 64 133 71 139 Q 64 145 57 139" fill="none" stroke="url(#brassGrad)" stroke-width="1.6"/>
        <path d="M 61 127 L 67 127 L 66 137 L 62 137 Z" fill="url(#brassGrad)" stroke="#1e1808" stroke-width="1.8"/>
        <circle cx="${cx}" cy="136" r="2.2" fill="#fef08a"/>
        <path d="M 45 132 L 49 130 L 49 138 L 44 140 Z" fill="url(#brassGrad)" stroke="#0f172a" stroke-width="1.8"/>
        <path d="M 83 132 L 79 130 L 79 138 L 84 140 Z" fill="url(#brassGrad)" stroke="#0f172a" stroke-width="1.8"/>

        <!-- Forend Handguard -->
        <path d="M 47 98 C 47 94 54 92 64 92 C 74 92 81 94 81 98 L 82 126 L 46 126 Z"
              fill="url(#woodGrad)" stroke="#130802" stroke-width="3.2"/>
        <line x1="53" y1="96" x2="53" y2="124" stroke="#2e1406" stroke-width="2"/>
        <line x1="75" y1="96" x2="75" y2="124" stroke="#2e1406" stroke-width="2"/>

        <!-- Double Barrels -->
        <rect x="60" y="16" width="8" height="108" fill="url(#ribGrad)" stroke="#090d16" stroke-width="2"/>
        <line x1="64" y1="26" x2="64" y2="34" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="64" y1="44" x2="64" y2="52" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="64" y1="62" x2="64" y2="70" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="64" y1="80" x2="64" y2="88" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>

        <rect x="46" y="14" width="16" height="112" rx="5"
              fill="url(#barrelGradL)" stroke="#090d16" stroke-width="3.2"/>
        <rect x="66" y="14" width="16" height="112" rx="5"
              fill="url(#barrelGradR)" stroke="#090d16" stroke-width="3.2"/>
        <line x1="53" y1="18" x2="53" y2="120" stroke="#94a3b8" stroke-width="2.2" opacity="0.75"/>
        <line x1="73" y1="18" x2="73" y2="120" stroke="#cbd5e1" stroke-width="2.4" opacity="0.85"/>

        <ellipse cx="54" cy="15" rx="7.0" ry="4.5" fill="#040608" stroke="#64748b" stroke-width="2.4"/>
        <ellipse cx="54" cy="15" rx="4.5" ry="2.5" fill="#000000"/>
        <ellipse cx="74" cy="15" rx="7.0" ry="4.5" fill="#040608" stroke="#64748b" stroke-width="2.4"/>
        <ellipse cx="74" cy="15" rx="4.5" ry="2.5" fill="#000000"/>
        <circle cx="${cx}" cy="16" r="3.2" fill="url(#brassGrad)" stroke="#090d16" stroke-width="1.8"/>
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

        <ellipse cx="${cx}" cy="118" rx="26" ry="10" fill="#000000" opacity="0.38" filter="blur(3px)"/>
        <rect x="28" y="58" width="40" height="52" rx="8"
              fill="url(#corkBody)" stroke="#3e240f" stroke-width="4.2"/>
        <line x1="34" y1="70" x2="62" y2="70" stroke="#72451c" stroke-width="2.5" opacity="0.75"/>
        <line x1="36" y1="84" x2="60" y2="84" stroke="#72451c" stroke-width="2.5" opacity="0.75"/>
        <line x1="34" y1="98" x2="62" y2="98" stroke="#72451c" stroke-width="2.5" opacity="0.75"/>
        <circle cx="39" cy="76" r="2.2" fill="#522f11"/>
        <circle cx="56" cy="80" r="2.4" fill="#522f11"/>

        <path d="M 18 38 C 18 16 30 6 48 6 C 66 6 78 16 78 38 C 78 54 68 60 48 60 C 28 60 18 54 18 38 Z"
              fill="url(#corkHead)" stroke="#3e240f" stroke-width="4.5" stroke-linejoin="round"/>
        <ellipse cx="${cx}" cy="32" rx="14" ry="9" fill="none" stroke="#633914" stroke-width="2.2" opacity="0.7"/>
        <polygon points="${cx},26 ${cx + 5},34 ${cx - 5},34" fill="#633914" opacity="0.8"/>
        <circle cx="${cx}" cy="34" r="1.8" fill="#633914"/>

        <path d="M 22 50 Q ${cx} 58 74 50" fill="none" stroke="url(#goldWire)" stroke-width="4.5"/>
        <circle cx="${cx}" cy="54" r="4.0" fill="#fef08a" stroke="#713f12" stroke-width="2"/>
    </svg>`;
    savePng(svg, 'cork.png');
}

// 3. Burger Crumb Particle (28 x 28 px)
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

// 4. Giant Fiery Muzzle Flash (84 x 84 px)
function renderMuzzleFlash() {
    const w = 84;
    const h = 84;
    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <polygon points="42,4 51,28 76,16 60,40 82,58 54,54 42,80 30,54 2,58 24,40 8,16 33,28"
                 fill="#f59e0b" stroke="#b91c1c" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="42,14 49,32 66,24 54,42 70,54 50,50 42,68 34,50 14,54 30,42 18,24 35,32"
                 fill="#fef08a" stroke="#ea580c" stroke-width="2.5"/>
        <circle cx="42" cy="42" r="14" fill="#ffffff" opacity="0.95"/>
    </svg>`;
    savePng(svg, 'muzzle_flash.png');
}

// 5. SEAMLESS URBAN STREET BACKGROUND (720 x 1280 px)
// Completely replaces beach & sea with dark city sidewalk, buildings, 4-lane avenue, and double solid line.
function renderUrbanStreet() {
    const W = 720;
    const H = 1280;

    // Generate dashed divider line segments (80px dash, 80px space)
    let dashedL = '';
    let dashedR = '';
    for (let y = 0; y < H; y += 160) {
        dashedL += `<rect x="206" y="${y + 20}" width="5" height="80" rx="1.5" fill="#d1d5db" opacity="0.85"/>`;
        dashedR += `<rect x="509" y="${y + 20}" width="5" height="80" rx="1.5" fill="#d1d5db" opacity="0.85"/>`;
    }

    // Sidewalk pavement tile grid lines (every 40px)
    let sidewalkPaving = '';
    for (let y = 0; y < H; y += 40) {
        // Left sidewalk tile lines
        sidewalkPaving += `<line x1="0" y1="${y}" x2="57" y2="${y}" stroke="#1f242d" stroke-width="1.2"/>`;
        // Right sidewalk tile lines
        sidewalkPaving += `<line x1="663" y1="${y}" x2="720" y2="${y}" stroke="#1f242d" stroke-width="1.2"/>`;
    }

    // Streetlight light cones & lamps (repeating at y: 220, 640, 1060)
    let streetLamps = '';
    const lampYs = [180, 600, 1020];
    for (const ly of lampYs) {
        // Left streetlamp glow on wet sidewalk & asphalt
        streetLamps += `<ellipse cx="40" cy="${ly}" rx="45" ry="75" fill="#fef08a" opacity="0.08"/>`;
        // Left lamp pole & fixture
        streetLamps += `<circle cx="28" cy="${ly - 40}" r="7" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>`;
        streetLamps += `<line x1="28" y1="${ly - 40}" x2="15" y2="${ly - 40}" stroke="#334155" stroke-width="3"/>`;
        streetLamps += `<circle cx="15" cy="${ly - 40}" r="3" fill="#0f172a"/>`;

        // Right streetlamp glow on wet sidewalk & asphalt
        streetLamps += `<ellipse cx="680" cy="${ly + 160}" rx="45" ry="75" fill="#fef08a" opacity="0.08"/>`;
        // Right lamp pole & fixture
        streetLamps += `<circle cx="692" cy="${ly + 120}" r="7" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>`;
        streetLamps += `<line x1="692" y1="${ly + 120}" x2="705" y2="${ly + 120}" stroke="#334155" stroke-width="3"/>`;
        streetLamps += `<circle cx="705" cy="${ly + 120}" r="3" fill="#0f172a"/>`;
    }

    // Storm drains along curbs
    let drains = `
        <rect x="58" y="280" width="8" height="42" rx="2" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
        <line x1="58" y1="290" x2="66" y2="290" stroke="#475569" stroke-width="1"/>
        <line x1="58" y1="300" x2="66" y2="300" stroke="#475569" stroke-width="1"/>
        <line x1="58" y1="310" x2="66" y2="310" stroke="#475569" stroke-width="1"/>

        <rect x="58" y="920" width="8" height="42" rx="2" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
        <line x1="58" y1="930" x2="66" y2="930" stroke="#475569" stroke-width="1"/>
        <line x1="58" y1="940" x2="66" y2="940" stroke="#475569" stroke-width="1"/>
        <line x1="58" y1="950" x2="66" y2="950" stroke="#475569" stroke-width="1"/>

        <rect x="654" y="560" width="8" height="42" rx="2" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
        <line x1="654" y1="570" x2="662" y2="570" stroke="#475569" stroke-width="1"/>
        <line x1="654" y1="580" x2="662" y2="580" stroke="#475569" stroke-width="1"/>
        <line x1="654" y1="590" x2="662" y2="590" stroke="#475569" stroke-width="1"/>
    `;

    const svg = `
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <!-- Asphalt dark wet gradient -->
            <linearGradient id="asphaltGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#14171d"/>
                <stop offset="10%" stop-color="#181c24"/>
                <stop offset="35%" stop-color="#1e232d"/>
                <stop offset="50%" stop-color="#222733"/>
                <stop offset="65%" stop-color="#1e232d"/>
                <stop offset="90%" stop-color="#181c24"/>
                <stop offset="100%" stop-color="#14171d"/>
            </linearGradient>

            <!-- Sidewalk Concrete Gradients -->
            <linearGradient id="sidewalkL" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#15181e"/>
                <stop offset="50%" stop-color="#252a33"/>
                <stop offset="90%" stop-color="#2d333f"/>
                <stop offset="100%" stop-color="#3d4452"/>
            </linearGradient>
            <linearGradient id="sidewalkR" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#3d4452"/>
                <stop offset="10%" stop-color="#2d333f"/>
                <stop offset="50%" stop-color="#252a33"/>
                <stop offset="100%" stop-color="#15181e"/>
            </linearGradient>

            <!-- Curb Highlight -->
            <linearGradient id="curbL" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#4a5263"/>
                <stop offset="60%" stop-color="#373d4a"/>
                <stop offset="100%" stop-color="#14171d"/>
            </linearGradient>
            <linearGradient id="curbR" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#14171d"/>
                <stop offset="40%" stop-color="#373d4a"/>
                <stop offset="100%" stop-color="#4a5263"/>
            </linearGradient>

            <!-- Building Wall Silhouettes (Far edges) -->
            <linearGradient id="bldgL" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0a0c10"/>
                <stop offset="80%" stop-color="#11141a"/>
                <stop offset="100%" stop-color="#1a1e27"/>
            </linearGradient>
        </defs>

        <!-- 1. Background Fill: Dark Rainy Asphalt Road (x: 0 to 720) -->
        <rect x="0" y="0" width="${W}" height="${H}" fill="url(#asphaltGrad)"/>

        <!-- 2. Left Sidewalk (x: 0 to 57.6) -->
        <rect x="0" y="0" width="57.6" height="${H}" fill="url(#sidewalkL)"/>
        <!-- Left Curb (x: 52 to 57.6) -->
        <rect x="52" y="0" width="5.6" height="${H}" fill="url(#curbL)"/>
        <line x1="57.6" y1="0" x2="57.6" y2="${H}" stroke="#090b0e" stroke-width="1.8"/>

        <!-- Left Building Wall Silhouettes (x: 0 to 22) -->
        <rect x="0" y="0" width="22" height="${H}" fill="url(#bldgL)"/>
        <!-- Brick outlines / seams on left wall -->
        <line x1="22" y1="0" x2="22" y2="${H}" stroke="#0b0d11" stroke-width="2"/>
        <!-- Dim blueish rain-streaked windows -->
        <rect x="4" y="80" width="12" height="40" rx="1" fill="#1e293b" stroke="#334155" stroke-width="1.2" opacity="0.6"/>
        <rect x="4" y="320" width="12" height="40" rx="1" fill="#1e293b" stroke="#334155" stroke-width="1.2" opacity="0.6"/>
        <rect x="4" y="560" width="12" height="40" rx="1" fill="#1e293b" stroke="#334155" stroke-width="1.2" opacity="0.6"/>
        <rect x="4" y="800" width="12" height="40" rx="1" fill="#1e293b" stroke="#334155" stroke-width="1.2" opacity="0.6"/>
        <rect x="4" y="1040" width="12" height="40" rx="1" fill="#1e293b" stroke="#334155" stroke-width="1.2" opacity="0.6"/>

        <!-- 3. Right Sidewalk (x: 662.4 to 720) -->
        <rect x="662.4" y="0" width="57.6" height="${H}" fill="url(#sidewalkR)"/>
        <!-- Right Curb (x: 662.4 to 668) -->
        <rect x="662.4" y="0" width="5.6" height="${H}" fill="url(#curbR)"/>
        <line x1="662.4" y1="0" x2="662.4" y2="${H}" stroke="#090b0e" stroke-width="1.8"/>

        <!-- Right Building Wall Silhouettes (x: 698 to 720) -->
        <rect x="698" y="0" width="22" height="${H}" fill="url(#bldgL)"/>
        <line x1="698" y1="0" x2="698" y2="${H}" stroke="#0b0d11" stroke-width="2"/>
        <rect x="704" y="160" width="12" height="40" rx="1" fill="#1e293b" stroke="#334155" stroke-width="1.2" opacity="0.6"/>
        <rect x="704" y="400" width="12" height="40" rx="1" fill="#1e293b" stroke="#334155" stroke-width="1.2" opacity="0.6"/>
        <rect x="704" y="640" width="12" height="40" rx="1" fill="#1e293b" stroke="#334155" stroke-width="1.2" opacity="0.6"/>
        <rect x="704" y="880" width="12" height="40" rx="1" fill="#1e293b" stroke="#334155" stroke-width="1.2" opacity="0.6"/>
        <rect x="704" y="1120" width="12" height="40" rx="1" fill="#1e293b" stroke="#334155" stroke-width="1.2" opacity="0.6"/>

        <!-- Sidewalk Paving Slabs -->
        ${sidewalkPaving}

        <!-- Storm Drains -->
        ${drains}

        <!-- 4. Road Lane Markings -->
        <!-- Left Dashed Divider (between Lane 1 and Lane 2, x=208.8) -->
        ${dashedL}

        <!-- Right Dashed Divider (between Lane 3 and Lane 4, x=511.2) -->
        ${dashedR}

        <!-- CENTER DIVIDER: DOUBLE SOLID LINE (x=357 and x=363) -->
        <!-- Center asphalt gutter dark shade -->
        <rect x="354" y="0" width="12" height="${H}" fill="#101217" opacity="0.7"/>
        <!-- Double solid yellow lines -->
        <line x1="357.5" y1="0" x2="357.5" y2="${H}" stroke="#eab308" stroke-width="3.2"/>
        <line x1="362.5" y1="0" x2="362.5" y2="${H}" stroke="#eab308" stroke-width="3.2"/>

        <!-- Road edge solid white lines -->
        <line x1="64" y1="0" x2="64" y2="${H}" stroke="#9ca3af" stroke-width="2.5" opacity="0.7"/>
        <line x1="656" y1="0" x2="656" y2="${H}" stroke="#9ca3af" stroke-width="2.5" opacity="0.7"/>

        <!-- Streetlights and Light Puddles -->
        ${streetLamps}

        <!-- Wet Asphalt Reflective Sheen & Rain Puddles -->
        <ellipse cx="280" cy="240" rx="36" ry="16" fill="#38bdf8" opacity="0.05"/>
        <ellipse cx="440" cy="520" rx="48" ry="20" fill="#38bdf8" opacity="0.06"/>
        <ellipse cx="180" cy="780" rx="42" ry="18" fill="#38bdf8" opacity="0.05"/>
        <ellipse cx="500" cy="980" rx="52" ry="22" fill="#38bdf8" opacity="0.06"/>
        <ellipse cx="320" cy="1180" rx="40" ry="18" fill="#38bdf8" opacity="0.05"/>
    </svg>`;

    savePng(svg, 'urban_street.png');
}

// 6. URBAN DEBRIS 1: Heavy Black Trash Bags (100 x 80 px)
function renderTrashBags() {
    const w = 100;
    const h = 80;
    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="bag1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#374151"/>
                <stop offset="45%" stop-color="#181c24"/>
                <stop offset="100%" stop-color="#090b0e"/>
            </linearGradient>
            <linearGradient id="bag2" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#475569"/>
                <stop offset="50%" stop-color="#1e2430"/>
                <stop offset="100%" stop-color="#0b0e13"/>
            </linearGradient>
            <linearGradient id="yellowTie" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="100%" stop-color="#ca8a04"/>
            </linearGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="50" cy="68" rx="44" ry="10" fill="#000000" opacity="0.48" filter="blur(3px)"/>

        <!-- Rear Bag -->
        <ellipse cx="34" cy="42" rx="26" ry="24" fill="url(#bag1)" stroke="#090c10" stroke-width="2.5"/>
        <path d="M 24 22 Q 32 12 38 20 Q 30 24 24 22" fill="url(#yellowTie)" stroke="#78350f" stroke-width="1.2"/>
        <path d="M 20 40 Q 30 46 40 40" stroke="#64748b" stroke-width="1.8" fill="none" opacity="0.6"/>

        <!-- Right Bag -->
        <ellipse cx="64" cy="46" rx="28" ry="22" fill="url(#bag2)" stroke="#090c10" stroke-width="2.5"/>
        <path d="M 68 26 Q 74 16 80 24 Q 72 28 68 26" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.2"/>
        <path d="M 54 44 Q 66 52 76 44" stroke="#64748b" stroke-width="2" fill="none" opacity="0.6"/>

        <!-- Front Middle Big Bag -->
        <ellipse cx="48" cy="52" rx="30" ry="22" fill="url(#bag1)" stroke="#090c10" stroke-width="2.8"/>
        <!-- Tied top crinkles -->
        <path d="M 44 32 Q 48 20 54 30 Q 48 34 44 32" fill="url(#yellowTie)" stroke="#78350f" stroke-width="1.4"/>
        <!-- Specular plastic sheen creases -->
        <path d="M 32 48 Q 46 58 62 48" stroke="#94a3b8" stroke-width="2.5" fill="none" opacity="0.75"/>
        <path d="M 36 56 Q 50 64 64 56" stroke="#475569" stroke-width="2.0" fill="none" opacity="0.6"/>

        <!-- Spilled rubbish near bottom: discarded takeout box & bottle -->
        <polygon points="18,64 28,58 32,68 22,74" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
        <rect x="72" y="62" width="16" height="7" rx="3" fill="#22c55e" stroke="#14532d" stroke-width="1.2"/>
    </svg>`;
    savePng(svg, 'debris_trash_bags.png');
}

// 7. URBAN DEBRIS 2: Overturned Galvanized Metal Trash Can (100 x 80 px)
function renderTrashCan() {
    const w = 100;
    const h = 80;
    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="metalCan" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#94a3b8"/>
                <stop offset="35%" stop-color="#cbd5e1"/>
                <stop offset="70%" stop-color="#64748b"/>
                <stop offset="100%" stop-color="#334155"/>
            </linearGradient>
            <linearGradient id="rust" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#78350f"/>
                <stop offset="100%" stop-color="#92400e"/>
            </linearGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="50" cy="68" rx="44" ry="10" fill="#000000" opacity="0.45" filter="blur(3px)"/>

        <!-- Dented Lid lying on road (right) -->
        <ellipse cx="80" cy="56" rx="16" ry="9" fill="url(#metalCan)" stroke="#1e293b" stroke-width="2"/>
        <circle cx="80" cy="54" r="3" fill="#475569" stroke="#1e293b" stroke-width="1.2"/>

        <!-- Overturned Can Cylinder (lying on side) -->
        <path d="M 20 32 L 68 26 L 68 62 L 20 64 Z"
              fill="url(#metalCan)" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
        <!-- Bottom round rim -->
        <ellipse cx="20" cy="48" rx="7" ry="16" fill="#475569" stroke="#0f172a" stroke-width="2.5"/>
        <!-- Open mouth rim (facing right, spilling contents) -->
        <ellipse cx="68" cy="44" rx="8" ry="18" fill="#111827" stroke="#0f172a" stroke-width="2.8"/>

        <!-- Corrugated ridges along the can body -->
        <line x1="32" y1="31" x2="32" y2="63" stroke="#e2e8f0" stroke-width="2.5" opacity="0.8"/>
        <line x1="44" y1="29" x2="44" y2="63" stroke="#e2e8f0" stroke-width="2.5" opacity="0.8"/>
        <line x1="56" y1="28" x2="56" y2="62" stroke="#e2e8f0" stroke-width="2.5" opacity="0.8"/>

        <!-- Rust patches & dents -->
        <ellipse cx="40" cy="40" rx="5" ry="3" fill="url(#rust)" opacity="0.75"/>
        <ellipse cx="52" cy="52" rx="4" ry="2" fill="url(#rust)" opacity="0.75"/>

        <!-- Spilled rubbish pouring out of the can -->
        <polygon points="68,48 82,42 90,52 74,58" fill="#f87171" stroke="#991b1b" stroke-width="1.5"/>
        <polygon points="72,36 84,32 86,40 70,42" fill="#fde047" stroke="#a16207" stroke-width="1.5"/>
        <ellipse cx="86" cy="62" rx="7" ry="4" fill="#a855f7" stroke="#581c87" stroke-width="1.2"/>
    </svg>`;
    savePng(svg, 'debris_trash_can.png');
}

// 8. URBAN DEBRIS 3: Stack of Abandoned Tires (100 x 80 px)
function renderTires() {
    const w = 100;
    const h = 80;
    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="tireRubber" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#3f3f46"/>
                <stop offset="40%" stop-color="#18181b"/>
                <stop offset="100%" stop-color="#09090b"/>
            </linearGradient>
            <linearGradient id="treadHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#71717a"/>
                <stop offset="100%" stop-color="#27272a"/>
            </linearGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="50" cy="68" rx="42" ry="10" fill="#000000" opacity="0.48" filter="blur(3px)"/>

        <!-- Bottom Left Tire (lying flat) -->
        <ellipse cx="34" cy="58" rx="26" ry="15" fill="url(#tireRubber)" stroke="#09090b" stroke-width="3"/>
        <ellipse cx="34" cy="58" rx="14" ry="8" fill="#09090b" stroke="#52525b" stroke-width="1.5"/>

        <!-- Bottom Right Tire (leaning against left) -->
        <ellipse cx="66" cy="56" rx="26" ry="15" fill="url(#tireRubber)" stroke="#09090b" stroke-width="3"/>
        <ellipse cx="66" cy="56" rx="14" ry="8" fill="#09090b" stroke="#52525b" stroke-width="1.5"/>

        <!-- Top Tire (stacked on top) -->
        <ellipse cx="48" cy="40" rx="28" ry="16" fill="url(#tireRubber)" stroke="#09090b" stroke-width="3.2"/>
        <!-- Inner wheel rim hole with dark water puddle inside -->
        <ellipse cx="48" cy="40" rx="15" ry="8.5" fill="#05070a" stroke="#71717a" stroke-width="2"/>
        <ellipse cx="48" cy="42" rx="10" ry="5" fill="#0284c7" opacity="0.25"/>

        <!-- Outer Tire Tread Grooves -->
        <path d="M 22 40 Q 30 46 38 48 M 58 48 Q 66 46 74 40" stroke="#71717a" stroke-width="2.2" fill="none"/>
        <path d="M 24 44 Q 32 50 40 52 M 56 52 Q 64 50 72 44" stroke="#71717a" stroke-width="2.2" fill="none"/>
        <line x1="21" y1="36" x2="23" y2="44" stroke="#52525b" stroke-width="2"/>
        <line x1="75" y1="36" x2="73" y2="44" stroke="#52525b" stroke-width="2"/>

        <!-- Yellow hazard tape wrapped around top tire -->
        <path d="M 32 36 L 40 44 L 46 44 L 38 36 Z" fill="#eab308"/>
        <path d="M 52 36 L 60 44 L 66 44 L 58 36 Z" fill="#eab308"/>
    </svg>`;
    savePng(svg, 'debris_tires.png');
}

// 9. URBAN DEBRIS 4: Abandoned Electric Scooter & Traffic Cone (100 x 80 px)
function renderScooter() {
    const w = 100;
    const h = 80;
    const svg = `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="scooterDeck" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#0284c7"/>
                <stop offset="50%" stop-color="#0369a1"/>
                <stop offset="100%" stop-color="#075985"/>
            </linearGradient>
            <linearGradient id="coneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#f97316"/>
                <stop offset="100%" stop-color="#c2410c"/>
            </linearGradient>
        </defs>

        <!-- Drop Shadow -->
        <ellipse cx="50" cy="66" rx="44" ry="10" fill="#000000" opacity="0.45" filter="blur(3px)"/>

        <!-- Broken Orange Traffic Cone (left) -->
        <polygon points="18,66 36,66 28,34 24,34" fill="url(#coneGrad)" stroke="#7c2d12" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="22,54 32,54 30,46 24,46" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
        <rect x="14" y="65" width="26" height="5" rx="1.5" fill="#ea580c" stroke="#7c2d12" stroke-width="1.5"/>

        <!-- Scooter Deck (angled on road) -->
        <path d="M 30 52 L 78 38 L 84 46 L 36 60 Z"
              fill="url(#scooterDeck)" stroke="#082f49" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Grip tape strip -->
        <path d="M 38 52 L 74 41 L 76 44 L 40 55 Z" fill="#18181b"/>

        <!-- Front Wheel (right) -->
        <circle cx="86" cy="42" r="10" fill="#27272a" stroke="#09090b" stroke-width="3"/>
        <circle cx="86" cy="42" r="5" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>

        <!-- Rear Wheel (left) -->
        <circle cx="28" cy="56" r="9" fill="#27272a" stroke="#09090b" stroke-width="3"/>
        <circle cx="28" cy="56" r="4" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>

        <!-- Bent Steering Stem & Handlebars (lying along road) -->
        <line x1="84" y1="40" x2="62" y2="24" stroke="#475569" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Handlebar T-stem -->
        <line x1="56" y1="20" x2="68" y2="28" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Handle grip -->
        <rect x="53" y="17" width="6" height="5" rx="1.5" fill="#ef4444"/>

        <!-- Scattered red brick / rubble -->
        <rect x="52" y="62" width="12" height="7" rx="1.5" fill="#b91c1c" stroke="#7f1d1d" stroke-width="1.2"/>
        <rect x="68" y="60" width="9" height="6" rx="1" fill="#78716c" stroke="#44403c" stroke-width="1.2"/>
    </svg>`;
    savePng(svg, 'debris_scooter.png');
}

renderShotgun();
renderCork();
renderCrumb('crumb_bun.png', '#e8952e', '#8a480d');
renderCrumb('crumb_patty.png', '#6e3b1f', '#3b1c09');
renderCrumb('crumb_pickle.png', '#4fb33c', '#1d5e12');
renderMuzzleFlash();
renderUrbanStreet();
renderTrashBags();
renderTrashCan();
renderTires();
renderScooter();
console.log('All Urban Environment & Debris art rendered successfully!');
