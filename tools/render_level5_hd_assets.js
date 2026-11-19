// tools/render_level5_hd_assets.js
// Comprehensive high-definition asset renderer for Level 5: Bakery Defense
// Renders all 39 game sprites via @resvg/resvg-js with rich comic noir / fast-food apocalypse aesthetics.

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
        console.log(`[HD Render OK] ${filename} (${pngData.length} bytes)`);
    } catch (e) {
        console.error(`ERROR rendering ${filename}:`, e);
        process.exit(1);
    }
}

// ── Global Visual Style Tokens ────────────────────────────────────────────────
const INK = '#151922';
const INK_SW = '3.5';
const INK_THIN = '2.2';

// ═══════════════════════════════════════════════════════════════════════════════
// 1. BACKGROUNDS & ENVIRONMENT ARCHITECTURE
// ═══════════════════════════════════════════════════════════════════════════════

// A. Night Rainy Street Background (720 x 1280)
function renderStreetBg() {
    const W = 720, H = 1280;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#0a0d14"/>
                <stop offset="35%" stop-color="#121824"/>
                <stop offset="60%" stop-color="#192333"/>
                <stop offset="100%" stop-color="#101721"/>
            </linearGradient>
            <linearGradient id="asphaltGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#141923"/>
                <stop offset="25%" stop-color="#1b2230"/>
                <stop offset="70%" stop-color="#151b26"/>
                <stop offset="100%" stop-color="#0f131c"/>
            </linearGradient>
            <linearGradient id="lampGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ffd56b" stop-opacity="0.85"/>
                <stop offset="30%" stop-color="#ffb834" stop-opacity="0.35"/>
                <stop offset="70%" stop-color="#ff9900" stop-opacity="0.10"/>
                <stop offset="100%" stop-color="#ff9900" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="puddleGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#2a3b5c" stop-opacity="0.6"/>
                <stop offset="50%" stop-color="#ffd56b" stop-opacity="0.25"/>
                <stop offset="100%" stop-color="#162030" stop-opacity="0.5"/>
            </linearGradient>
            <filter id="blurNeon" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="6"/>
            </filter>
        </defs>

        <!-- Sky & Atmosphere -->
        <rect width="${W}" height="${H}" fill="url(#skyGrad)"/>

        <!-- Distant Foggy Silhouettes of City Buildings -->
        <!-- Layer 1 (Far) -->
        <path d="M 40,680 L 40,320 L 120,320 L 120,300 L 180,300 L 180,360 L 250,360 L 250,280 L 320,280 L 320,350 L 410,350 L 410,290 L 480,290 L 480,370 L 560,370 L 560,310 L 640,310 L 640,340 L 690,340 L 690,680 Z" fill="#0d121c"/>
        
        <!-- Distant Lit Windows in Buildings -->
        ${Array.from({length: 32}).map((_, i) => {
            const bx = 55 + (i * 19) % 610;
            const by = 330 + ((i * 37) % 220);
            const isLit = (i % 3 !== 0);
            return `<rect x="${bx}" y="${by}" width="9" height="14" rx="1.5" fill="${isLit ? '#e2b34a' : '#17202d'}" opacity="${isLit ? '0.45' : '0.7'}"/>`;
        }).join('')}

        <!-- Layer 2 (Mid Skyline) -->
        <path d="M 0,690 L 0,420 L 90,420 L 140,460 L 210,410 L 290,410 L 340,440 L 430,390 L 510,430 L 600,400 L 670,440 L 720,440 L 720,690 Z" fill="#131a26" opacity="0.95"/>
        
        <!-- Distant Neon Sign "BAKERY" atop rooftop -->
        <g transform="translate(190, 360)">
            <text x="0" y="0" font-family="sans-serif" font-weight="900" font-size="22" fill="#ff4d4d" filter="url(#blurNeon)" opacity="0.8">HOT PIZZA &amp; BURGERS</text>
            <text x="0" y="0" font-family="sans-serif" font-weight="900" font-size="22" fill="#ffb3b3">HOT PIZZA &amp; BURGERS</text>
        </g>

        <!-- Street Level & Wet Asphalt Highway (Horizon at y=680) -->
        <rect x="0" y="680" width="${W}" height="600" fill="url(#asphaltGrad)"/>
        
        <!-- Sidewalk Curb Line (Perspective Depth) -->
        <line x1="0" y1="680" x2="${W}" y2="680" stroke="#253043" stroke-width="4"/>
        <!-- Curbs on left and right -->
        <polygon points="0,680 160,680 60,1280 0,1280" fill="#1c2433" stroke="#2c3950" stroke-width="2"/>
        <polygon points="560,680 ${W},680 ${W},1280 660,1280" fill="#1c2433" stroke="#2c3950" stroke-width="2"/>

        <!-- Wet Asphalt Puddles with Glowing Reflections -->
        <ellipse cx="260" cy="820" rx="110" ry="22" fill="url(#puddleGlow)"/>
        <ellipse cx="440" cy="940" rx="140" ry="28" fill="url(#puddleGlow)"/>
        <ellipse cx="320" cy="1080" rx="180" ry="34" fill="url(#puddleGlow)"/>
        <ellipse cx="200" cy="960" rx="80" ry="16" fill="url(#puddleGlow)"/>

        <!-- Street Markings (Dashed Highway Center Lines in Perspective) -->
        <polygon points="356,685 364,685 366,740 354,740" fill="#e2b34a" opacity="0.35"/>
        <polygon points="353,770 367,770 370,850 350,850" fill="#e2b34a" opacity="0.45"/>
        <polygon points="348,890 372,890 377,1010 343,1010" fill="#e2b34a" opacity="0.55"/>
        <polygon points="340,1060 380,1060 388,1240 332,1240" fill="#e2b34a" opacity="0.65"/>

        <!-- Classic Streetlamp on the Left Sidewalk -->
        <g transform="translate(110, 520)">
            <!-- Ornate Cast Iron Lamp Post -->
            <rect x="-6" y="80" width="12" height="340" fill="#1a202c" stroke="${INK}" stroke-width="2"/>
            <path d="M -16,420 L 16,420 L 22,460 L -22,460 Z" fill="#1a202c" stroke="${INK}" stroke-width="2"/>
            <path d="M -6,80 Q -10,20 20,-10 L 45,-10 Q 60,0 60,25 L -6,65" fill="#1a202c" stroke="${INK}" stroke-width="2"/>
            <!-- Glass Lantern Housing -->
            <polygon points="40,25 70,25 65,70 45,70" fill="#ffe082" stroke="${INK}" stroke-width="2.5"/>
            <!-- Radiant Light Cone Pooling Downward -->
            <polygon points="30,35 80,35 240,660 -40,660" fill="url(#lampGlow)" style="mix-blend-mode: screen;"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_street_bg.png');
}

// B. Bakery Interior Facade & Arched Window Frame (720 x 1280)
// Transparent center cutout for the street view through the window!
function renderBakeryFrame() {
    const W = 720, H = 1280;
    // Window opening bounds:
    // Left x=80, Right x=640, Top arch peak y=210, Bottom sill line y=870
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="brickBase" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#3d2218"/>
                <stop offset="50%" stop-color="#4a2a1d"/>
                <stop offset="100%" stop-color="#2d170f"/>
            </linearGradient>
            <linearGradient id="archBevel" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#6e3e2b"/>
                <stop offset="50%" stop-color="#4a2a1d"/>
                <stop offset="100%" stop-color="#22120b"/>
            </linearGradient>
            <linearGradient id="warmLight" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#ffb834" stop-opacity="0.45"/>
                <stop offset="60%" stop-color="#ff9900" stop-opacity="0.15"/>
                <stop offset="100%" stop-color="#ff9900" stop-opacity="0"/>
            </linearGradient>
            <mask id="windowOpeningMask">
                <!-- White keeps outer wall, Black punches transparent window hole -->
                <rect width="${W}" height="${H}" fill="white"/>
                <!-- Arched window opening hole -->
                <path d="M 80,870 L 80,440 C 80,220 640,220 640,440 L 640,870 Z" fill="black"/>
            </mask>
        </defs>

        <!-- Interior Bakery Wall with Window Mask Cutout -->
        <g mask="url(#windowOpeningMask)">
            <!-- Base Brick Wall -->
            <rect width="${W}" height="${H}" fill="url(#brickBase)"/>
            
            <!-- Individual Brick Texture Blocks -->
            ${Array.from({length: 46}).map((_, i) => {
                const row = Math.floor(i / 4);
                const col = i % 4;
                const bx = (row % 2 === 0 ? 0 : 35) + col * 185;
                const by = row * 44;
                const bCol = ['#543021', '#442518', '#633725', '#381c11'][i % 4];
                return `<rect x="${bx}" y="${by}" width="175" height="38" rx="3" fill="${bCol}" stroke="${INK}" stroke-width="2" opacity="0.85"/>`;
            }).join('')}

            <!-- Interior Bakery Ceiling Wooden Beams -->
            <rect x="0" y="0" width="${W}" height="110" fill="#24140d" stroke="${INK}" stroke-width="${INK_SW}"/>
            <line x1="0" y1="55" x2="${W}" y2="55" stroke="#3b2014" stroke-width="8"/>
            <line x1="0" y1="105" x2="${W}" y2="105" stroke="${INK}" stroke-width="4"/>

            <!-- Hanging Brass Pendant Lamp on Left Ceiling -->
            <g transform="translate(130, 0)">
                <line x1="0" y1="100" x2="0" y2="190" stroke="#1c1f2e" stroke-width="4"/>
                <polygon points="-45,230 45,230 25,190 -25,190" fill="#c49742" stroke="${INK}" stroke-width="${INK_SW}"/>
                <circle cx="0" cy="232" r="14" fill="#fff3b0"/>
                <!-- Downward Warm Amber Light Beam -->
                <polygon points="-25,235 25,235 180,680 -120,680" fill="url(#warmLight)"/>
            </g>

            <!-- Bakery Right Side Bread Shelves (visible on interior wall) -->
            <g transform="translate(640, 320)">
                <rect x="5" y="0" width="70" height="14" fill="#361c10" stroke="${INK}" stroke-width="2.5"/>
                <!-- Fresh Loaves on Shelf -->
                <ellipse cx="25" cy="-8" rx="18" ry="12" fill="#d97724" stroke="${INK}" stroke-width="2"/>
                <ellipse cx="55" cy="-8" rx="16" ry="11" fill="#c46215" stroke="${INK}" stroke-width="2"/>
                
                <rect x="5" y="110" width="70" height="14" fill="#361c10" stroke="${INK}" stroke-width="2.5"/>
                <!-- Baguettes standing in basket -->
                <polygon points="15,110 30,50 42,52 28,110" fill="#e3a13d" stroke="${INK}" stroke-width="2"/>
                <polygon points="32,110 48,45 60,48 44,110" fill="#c78622" stroke="${INK}" stroke-width="2"/>
            </g>

            <!-- Flour Sacks Stacked on Lower Left Floor -->
            <g transform="translate(0, 920)">
                <ellipse cx="45" cy="180" rx="42" ry="55" fill="#e8dfce" stroke="${INK}" stroke-width="${INK_SW}"/>
                <rect x="25" y="160" width="40" height="25" fill="#d4c9b4"/>
                <ellipse cx="65" cy="240" rx="50" ry="60" fill="#dfd5c2" stroke="${INK}" stroke-width="${INK_SW}"/>
                <text x="35" y="245" font-family="sans-serif" font-weight="900" font-size="14" fill="#7d6a54" transform="rotate(-10 35 245)">FLOUR</text>
            </g>

            <!-- Solid Wall below the window sill -->
            <rect x="0" y="870" width="${W}" height="410" fill="#2d170f" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Dark Oak Wainscot Panels below sill -->
            <rect x="40" y="930" width="180" height="260" rx="8" fill="#22110a" stroke="#442518" stroke-width="6"/>
            <rect x="270" y="930" width="180" height="260" rx="8" fill="#22110a" stroke="#442518" stroke-width="6"/>
            <rect x="500" y="930" width="180" height="260" rx="8" fill="#22110a" stroke="#442518" stroke-width="6"/>
        </g>

        <!-- Arched Window Frame Border (Molded Stone & Oak Trim) -->
        <!-- Outer Stone Keystone & Arch Ring -->
        <path d="M 60,880 L 60,430 C 60,190 660,190 660,430 L 660,880 L 630,880 L 630,440 C 630,225 90,225 90,440 L 90,880 Z" fill="url(#archBevel)" stroke="${INK}" stroke-width="${INK_SW}"/>
        
        <!-- Ornate Keystone at Crown of Arch (x=360, y=200) -->
        <polygon points="335,180 385,180 395,240 325,240" fill="#693c28" stroke="${INK}" stroke-width="${INK_SW}"/>
        <line x1="360" y1="185" x2="360" y2="235" stroke="#94583b" stroke-width="3"/>
    </svg>`;
    saveSvg(svg, 'l5_bakery_frame.png');
}

// C. Shattered Windowsill with Realistic Glass Shards (720 x 240)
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
            <!-- Crystal Shard Multi-Facet Gradients -->
            <linearGradient id="glassFacetL" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.85"/>
                <stop offset="50%" stop-color="#d1f2fb" stop-opacity="0.65"/>
                <stop offset="100%" stop-color="#80deea" stop-opacity="0.45"/>
            </linearGradient>
            <linearGradient id="glassFacetR" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#b2ebf2" stop-opacity="0.55"/>
                <stop offset="70%" stop-color="#4dd0e1" stop-opacity="0.40"/>
                <stop offset="100%" stop-color="#e0f7fa" stop-opacity="0.75"/>
            </linearGradient>
        </defs>

        <!-- 1. Heavy Weathered Oak Windowsill Shelf (Top lip y=90, front face y=120..220) -->
        <!-- Front Shadow/Drop -->
        <rect x="0" y="115" width="${W}" height="105" fill="url(#oakFront)" stroke="${INK}" stroke-width="${INK_SW}"/>
        <!-- Top Board Surface -->
        <polygon points="0,95 ${W},95 ${W},120 0,120" fill="url(#oakTop)" stroke="${INK}" stroke-width="${INK_SW}"/>
        
        <!-- Woodgrain Lines & Weathered Splits -->
        <line x1="40" y1="108" x2="280" y2="108" stroke="#714226" stroke-width="3"/>
        <line x1="340" y1="106" x2="680" y2="106" stroke="#714226" stroke-width="3"/>
        <line x1="120" y1="145" x2="120" y2="195" stroke="${INK}" stroke-width="2"/>
        <line x1="520" y1="135" x2="520" y2="185" stroke="${INK}" stroke-width="2"/>
        <!-- Brass Mounting Brackets on Left and Right Ends -->
        <polygon points="10,105 45,105 40,165 15,165" fill="#a87f2e" stroke="${INK}" stroke-width="2.5"/>
        <polygon points="${W-45},105 ${W-10},105 ${W-15},165 ${W-40},165" fill="#a87f2e" stroke="${INK}" stroke-width="2.5"/>

        <!-- 2. REALISTIC MULTI-FACETED JAGGED GLASS SHARDS -->
        <!-- Group of sharp crystal glass shards of varying heights, angles, and specular highlights -->
        
        <!-- Shard 1 (x: 50..110) -->
        <polygon points="65,98 85,25 105,98" fill="url(#glassFacetL)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <polygon points="85,25 105,98 95,98" fill="url(#glassFacetR)"/>
        <line x1="85" y1="25" x2="85" y2="98" stroke="#ffffff" stroke-width="2.5"/>

        <!-- Shard 2 (x: 100..160) - Short jagged spike -->
        <polygon points="108,98 132,55 155,98" fill="url(#glassFacetR)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <line x1="132" y1="55" x2="132" y2="98" stroke="#ffffff" stroke-width="2"/>

        <!-- Shard 3 (x: 160..240) - Tall dagger shard -->
        <polygon points="175,98 205,15 235,98" fill="url(#glassFacetL)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <polygon points="205,15 235,98 220,98" fill="url(#glassFacetR)"/>
        <line x1="205" y1="15" x2="208" y2="98" stroke="#ffffff" stroke-width="3"/>

        <!-- Shard 4 (x: 240..310) -->
        <polygon points="250,98 275,45 305,98" fill="url(#glassFacetR)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <line x1="275" y1="45" x2="275" y2="98" stroke="#ffffff" stroke-width="2"/>

        <!-- Shard 5 (x: 310..380) - Center Low Breach Gap -->
        <polygon points="315,98 335,68 355,98" fill="url(#glassFacetL)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <polygon points="352,98 375,58 395,98" fill="url(#glassFacetR)" stroke="${INK}" stroke-width="${INK_THIN}"/>

        <!-- Shard 6 (x: 390..470) - Tall Sharp Peak -->
        <polygon points="405,98 435,20 465,98" fill="url(#glassFacetL)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <polygon points="435,20 465,98 450,98" fill="url(#glassFacetR)"/>
        <line x1="435" y1="20" x2="435" y2="98" stroke="#ffffff" stroke-width="3"/>

        <!-- Shard 7 (x: 470..550) -->
        <polygon points="480,98 508,48 535,98" fill="url(#glassFacetR)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <line x1="508" y1="48" x2="508" y2="98" stroke="#ffffff" stroke-width="2"/>

        <!-- Shard 8 (x: 550..630) - Massive Right Fang -->
        <polygon points="560,98 595,22 625,98" fill="url(#glassFacetL)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        <polygon points="595,22 625,98 610,98" fill="url(#glassFacetR)"/>
        <line x1="595" y1="22" x2="598" y2="98" stroke="#ffffff" stroke-width="3"/>

        <!-- Shard 9 (x: 630..680) -->
        <polygon points="635,98 655,50 675,98" fill="url(#glassFacetR)" stroke="${INK}" stroke-width="${INK_THIN}"/>
        
        <!-- Glowing Specular Glints on Shard Tips -->
        <circle cx="85" cy="25" r="4" fill="#ffffff"/>
        <circle cx="205" cy="15" r="5" fill="#ffffff"/>
        <circle cx="435" cy="20" r="5" fill="#ffffff"/>
        <circle cx="595" cy="22" r="5" fill="#ffffff"/>
    </svg>`;
    saveSvg(svg, 'l5_windowsill_broken.png');
}

// ═══════════════════════════════════════════════════════════════════════════════
// 2. BOB THE TENNIS HERO - OVER-THE-SHOULDER & SHOTGUN SYSTEM
// ═══════════════════════════════════════════════════════════════════════════════

// Shared SVG definitions for Bob: athletic polo folds, skin tones, metallic barrels, walnut wood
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
            <stop offset="0%" stop-color="#fbcfe8"/>
            <stop offset="35%" stop-color="#f6ad55"/>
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

// Helper: render Bob's athletic torso, back polo, head with blue headband
function renderBobBody(opts = {}) {
    const angle = opts.angle || 0; // -5 for left, +5 for right
    const recoilY = opts.recoilY || 0;
    const isDisarmed = opts.isDisarmed || false;

    return `<g transform="translate(240, ${360 + recoilY}) rotate(${angle})">
        <!-- 1. Broad Athletic Torso (Viewed from Behind) -->
        <!-- Main Polo Body -->
        <path d="M -160,160 Q -175,60 -125,-40 C -100,-75 -50,-90 0,-90 C 50,-90 100,-75 125,-40 Q 175,60 160,160 Z" fill="url(#poloGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
        
        <!-- Muscular Fabric Contours / Shoulder Blade Shading -->
        <path d="M -90,-20 Q -40,10 -20,60" fill="none" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
        <path d="M 90,-20 Q 40,10 20,60" fill="none" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
        <!-- Side Athletic Stripes -->
        <path d="M -155,160 Q -170,60 -120,-35" fill="none" stroke="#1d4ed8" stroke-width="9"/>
        <path d="M 155,160 Q 170,60 120,-35" fill="none" stroke="#1d4ed8" stroke-width="9"/>

        <!-- Iconic Dark Blue Number "7" on Bob's Back -->
        <g transform="translate(0, 45) scale(1.15)">
            <path d="M -30,-45 L 30,-45 L 6,38 L -14,38 L 8,-27 L -30,-27 Z" fill="#1e3a8a" stroke="${INK}" stroke-width="3"/>
        </g>

        <!-- Polo Ribbed Collar -->
        <polygon points="-75,-78 75,-78 50,-55 -50,-55" fill="url(#collarGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>

        <!-- 2. Muscular Neck -->
        <rect x="-35" y="-120" width="70" height="50" rx="6" fill="url(#skinGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>

        <!-- 3. Head with Curly Hair & Athletic Headband -->
        <!-- Hair Volume -->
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
                <!-- Open palm empty hand -->
                <ellipse cx="0" cy="125" rx="26" ry="22" fill="url(#skinGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <line x1="-12" y1="125" x2="-12" y2="155" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
                <line x1="0" y1="125" x2="0" y2="160" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
                <line x1="12" y1="125" x2="12" y2="155" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
            </g>
            <g transform="translate(130, -30) rotate(45)">
                <rect x="-24" y="0" width="48" height="110" rx="18" fill="url(#skinGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <!-- Open palm empty hand -->
                <ellipse cx="0" cy="125" rx="26" ry="22" fill="url(#skinGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <line x1="-12" y1="125" x2="-12" y2="155" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
                <line x1="0" y1="125" x2="0" y2="160" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
                <line x1="12" y1="125" x2="12" y2="155" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
            </g>
        ` : `
            <!-- Left Arm & Grip -->
            <path d="M -130,-30 C -150,20 -110,80 -50,55" fill="none" stroke="url(#skinGrad)" stroke-width="44" stroke-linecap="round"/>
            <path d="M -130,-30 C -150,20 -110,80 -50,55" fill="none" stroke="${INK}" stroke-width="44" stroke-linecap="round" stroke-dasharray="0 500" stroke-opacity="0"/>
            <!-- Blue Wristband -->
            <rect x="-85" y="42" width="28" height="34" rx="7" transform="rotate(25 -85 42)" fill="#0284c7" stroke="${INK}" stroke-width="3"/>

            <!-- Right Arm & Trigger Grip -->
            <path d="M 130,-30 C 150,20 110,80 50,55" fill="none" stroke="url(#skinGrad)" stroke-width="44" stroke-linecap="round"/>
            <!-- Blue Wristband -->
            <rect x="65" y="42" width="28" height="34" rx="7" transform="rotate(-25 65 42)" fill="#0284c7" stroke="${INK}" stroke-width="3"/>
        `}
    </g>`;
}

// B. Aim Center Pose (480 x 520)
function renderBobAimCenter() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        <!-- Bob Body -->
        ${renderBobBody({ angle: 0 })}

        <!-- Double-Barrel Shotgun (Foreshortened Aiming Forward into Window Breach) -->
        <g transform="translate(240, 390)">
            <!-- Walnut Wood Stock & Forend Grip -->
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Checkered Texture Lines on Wood -->
            <line x1="-18" y1="-10" x2="18" y2="-10" stroke="#1d0a03" stroke-width="2"/>
            <line x1="-22" y1="10" x2="22" y2="10" stroke="#1d0a03" stroke-width="2"/>

            <!-- Steel Receiver & Break Lever -->
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <polygon points="-5,-70 5,-70 8,-85 -8,-85" fill="#64748b" stroke="${INK}" stroke-width="2"/>

            <!-- Twin Heavy Steel Barrels (Left and Right) -->
            <!-- Left Barrel -->
            <rect x="-26" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Muzzle Borehole (Dark inner rifling) -->
            <ellipse cx="-14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="-14" cy="-235" rx="6" ry="4" fill="#1e293b"/>

            <!-- Right Barrel -->
            <rect x="2" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Muzzle Borehole -->
            <ellipse cx="14" cy="-235" rx="10" ry="7" fill="#090d14" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="14" cy="-235" rx="6" ry="4" fill="#1e293b"/>

            <!-- Solid Steel Connecting Rib with Brass Bead Sight -->
            <rect x="-3" y="-235" width="6" height="165" fill="#1e293b"/>
            <circle cx="0" cy="-233" r="4" fill="#facc15" stroke="${INK}" stroke-width="1.5"/>

            <!-- Hands Gripping the Weapon -->
            <!-- Left Hand Cradling Forend -->
            <ellipse cx="-32" cy="-45" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(-15 -32 -45)"/>
            <!-- Right Hand on Trigger Grip -->
            <ellipse cx="32" cy="-25" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(15 32 -25)"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_aim_center.png');
}

// C. Aim Left Pose (480 x 520)
function renderBobAimLeft() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        <!-- Bob Body turned slightly left -->
        ${renderBobBody({ angle: -7 })}

        <!-- Double-Barrel Shotgun angled towards left window sector -->
        <g transform="translate(210, 395) rotate(-16)">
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

// D. Aim Right Pose (480 x 520)
function renderBobAimRight() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        <!-- Bob Body turned slightly right -->
        ${renderBobBody({ angle: 7 })}

        <!-- Double-Barrel Shotgun angled towards right window sector -->
        <g transform="translate(270, 395) rotate(16)">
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

// E. Recoil Shot Pose (480 x 520)
function renderBobShoot() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        <!-- Bob Body knocked back by heavy 12-gauge recoil -->
        ${renderBobBody({ angle: 0, recoilY: 18 })}

        <!-- Shotgun jolting upwards and backwards -->
        <g transform="translate(240, 380)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-26" y="-210" width="24" height="150" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="2" y="-210" width="24" height="150" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            
            <!-- Gunpowder Smoke Clouds at Muzzle -->
            <ellipse cx="-15" cy="-215" rx="28" ry="18" fill="#e2e8f0" opacity="0.65"/>
            <ellipse cx="15" cy="-215" rx="28" ry="18" fill="#cbd5e1" opacity="0.65"/>
            <ellipse cx="0" cy="-235" rx="40" ry="24" fill="#f8fafc" opacity="0.80"/>

            <!-- Dynamic Recoil Shock Lines -->
            <line x1="-70" y1="-180" x2="-45" y2="-120" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
            <line x1="70" y1="-180" x2="45" y2="-120" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_shoot.png');
}

// F. Disarmed Bob (480 x 520) - Monster snatched the shotgun!
function renderBobDisarmed() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        <!-- Bob knocked backwards, empty grasping hands in shock -->
        ${renderBobBody({ angle: 0, recoilY: 35, isDisarmed: true })}
    </svg>`;
    saveSvg(svg, 'l5_bob_disarmed.png');
}

// G. 5-Stage Scrubbed Reload Animation (480 x 520 each)
// 01: Grip top lever
function renderBobReload01() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: -2 })}
        <g transform="translate(240, 395)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Thumb pushing lever sideways -->
            <polygon points="-2,-70 12,-70 18,-86 2,-86" fill="#f59e0b" stroke="${INK}" stroke-width="2.5"/>
            <rect x="-26" y="-220" width="24" height="155" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="2" y="-220" width="24" height="155" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="25" cy="-60" rx="16" ry="14" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_reload_01.png');
}

// 02: Barrels tilting forward / cracking open (15 degrees)
function renderBobReload02() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: 0 })}
        <g transform="translate(240, 395)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Open breach hinge -->
            <circle cx="0" cy="-65" r="8" fill="#64748b" stroke="${INK}" stroke-width="2"/>
            <!-- Tilted Barrels -->
            <g transform="translate(0, -65) rotate(16)">
                <rect x="-24" y="-155" width="22" height="155" rx="6" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <rect x="2" y="-155" width="22" height="155" rx="6" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <!-- Open chamber bores visible -->
                <ellipse cx="-13" cy="2" rx="9" ry="6" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
                <ellipse cx="13" cy="2" rx="9" ry="6" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
            </g>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_reload_02.png');
}

// 03: Fully broken open (40 degrees), 2 spent brass hulls popping out with smoke trails!
function renderBobReload03() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: 2 })}
        <g transform="translate(240, 395)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Barrels hinged down 38 degrees -->
            <g transform="translate(0, -65) rotate(38)">
                <rect x="-24" y="-150" width="22" height="150" rx="6" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <rect x="2" y="-150" width="22" height="150" rx="6" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <!-- Two Empty Chamber Bores -->
                <ellipse cx="-13" cy="2" rx="9" ry="6" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
                <ellipse cx="13" cy="2" rx="9" ry="6" fill="#0f172a" stroke="${INK}" stroke-width="2"/>
            </g>

            <!-- Two Spent Brass Hulls Flying Ejected Backwards -->
            <!-- Hull 1 -->
            <g transform="translate(-45, -95) rotate(-35)">
                <rect x="-7" y="-22" width="14" height="22" rx="2" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
                <!-- Smoke Trail -->
                <path d="M 0,-25 Q -10,-45 -5,-65" fill="none" stroke="#e2e8f0" stroke-width="3" opacity="0.7"/>
            </g>
            <!-- Hull 2 -->
            <g transform="translate(45, -90) rotate(30)">
                <rect x="-7" y="-22" width="14" height="22" rx="2" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
                <!-- Smoke Trail -->
                <path d="M 0,-25 Q 10,-45 5,-65" fill="none" stroke="#e2e8f0" stroke-width="3" opacity="0.7"/>
            </g>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_reload_03.png');
}

// 04: Inserting two fresh red 12-gauge shells with shiny brass heads
function renderBobReload04() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: 0 })}
        <g transform="translate(240, 395)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <g transform="translate(0, -65) rotate(32)">
                <rect x="-24" y="-150" width="22" height="150" rx="6" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <rect x="2" y="-150" width="22" height="150" rx="6" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
                
                <!-- Shell 1 partially inserted (red body entering bore) -->
                <rect x="-21" y="-8" width="16" height="34" rx="3" fill="url(#redShellHull)" stroke="${INK}" stroke-width="2"/>
                <rect x="-22" y="24" width="18" height="10" rx="2" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>

                <!-- Shell 2 partially inserted -->
                <rect x="5" y="-8" width="16" height="34" rx="3" fill="url(#redShellHull)" stroke="${INK}" stroke-width="2"/>
                <rect x="4" y="24" width="18" height="10" rx="2" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
            </g>
            <!-- Hand pushing the shells home -->
            <ellipse cx="15" cy="-35" rx="26" ry="18" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3" transform="rotate(-15 15 -35)"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_reload_04.png');
}

// 05: Shells fully chambered, brass bases locked flush with the breach
function renderBobReload05() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: 0 })}
        <g transform="translate(240, 395)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <g transform="translate(0, -65) rotate(20)">
                <rect x="-24" y="-150" width="22" height="150" rx="6" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <rect x="2" y="-150" width="22" height="150" rx="6" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
                <!-- Both Golden Shell Bases Flush -->
                <circle cx="-13" cy="0" r="9" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
                <circle cx="-13" cy="0" r="3" fill="#78350f"/>
                <circle cx="13" cy="0" r="9" fill="url(#brassHead)" stroke="${INK}" stroke-width="2"/>
                <circle cx="13" cy="0" r="3" fill="#78350f"/>
            </g>
            <!-- Hands ready to whip upward and shut the breach -->
            <ellipse cx="-20" cy="-65" rx="22" ry="16" fill="url(#skinGrad)" stroke="${INK}" stroke-width="3"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_reload_05.png');
}

// Snap shut: upward momentum locking the steel barrels tight
function renderBobReloadSnap() {
    const W = 480, H = 520;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        ${renderBobBody({ angle: 0, recoilY: -10 })}
        <g transform="translate(240, 385)">
            <polygon points="-35,35 35,35 25,-40 -25,-40" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-24" y="-70" width="48" height="36" rx="4" fill="#334155" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-26" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="2" y="-235" width="24" height="170" rx="7" fill="url(#steelBarrelR)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Mechanical Clack Spark / Impact Lines at the Breach Hinge -->
            <polygon points="0,-72 -14,-88 -6,-72" fill="#facc15"/>
            <polygon points="0,-72 14,-88 6,-72" fill="#facc15"/>
            <circle cx="0" cy="-70" r="6" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
            <!-- Upward Motion Kinetic Streaks -->
            <line x1="-35" y1="-120" x2="-35" y2="-170" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
            <line x1="35" y1="-120" x2="35" y2="-170" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_bob_reload_snap.png');
}

// Muzzle Flash Effect (220 x 220)
function renderMuzzleFlash() {
    const W = 220, H = 220;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="blastCore" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ffffff"/>
                <stop offset="35%" stop-color="#fef08a"/>
                <stop offset="65%" stop-color="#f97316"/>
                <stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
            </radialGradient>
        </defs>
        <!-- Fiery Multi-Ray Starburst -->
        <polygon points="110,10 135,75 205,45 160,110 215,155 140,150 145,215 110,165 75,215 80,150 5,155 60,110 15,45 85,75" fill="#f97316" stroke="${INK}" stroke-width="2.5"/>
        <polygon points="110,30 128,82 180,60 145,110 185,145 130,140 135,190 110,150 85,190 90,140 35,145 75,110 40,60 92,82" fill="#fef08a"/>
        <circle cx="110" cy="110" r="38" fill="url(#blastCore)"/>
        <!-- Flying Sparks -->
        <circle cx="190" cy="25" r="4" fill="#fef08a"/>
        <circle cx="30" cy="30" r="4" fill="#fef08a"/>
        <circle cx="205" cy="190" r="3" fill="#f97316"/>
        <circle cx="15" cy="195" r="3" fill="#f97316"/>
    </svg>`;
    saveSvg(svg, 'l5_muzzle_flash.png');
}

// ═══════════════════════════════════════════════════════════════════════════════
// 3. FAST-FOOD HORDE MONSTERS (EXPRESSIVE COMIC ART)
// ═══════════════════════════════════════════════════════════════════════════════

// A. BURGER BERSERK (160 x 160) - 4 Running Frames + Slowed + Splat + Grab
function renderBurger(frame = 0, state = 'normal') {
    const W = 160, H = 160;
    const isSlowed = (state === 'slowed');
    const isGrab = (state === 'grab');
    
    // Leg stride positions for 4-frame cycle
    const strides = [
        { lY: 120, rY: 104, lX: 60, rX: 100, rot: -3 },
        { lY: 112, rY: 112, lX: 64, rX: 96,  rot: 0 },
        { lY: 104, rY: 120, lX: 68, rX: 92,  rot: 3 },
        { lY: 112, rY: 112, lX: 64, rX: 96,  rot: 0 },
    ];
    const s = strides[frame % 4];

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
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
        </defs>

        <g transform="translate(0, ${isGrab ? -8 : 0}) rotate(${s.rot} 80 80)">
            <!-- 1. Running Legs in Red High-Top Sneakers -->
            <!-- Left Leg -->
            <path d="M 64,105 L ${s.lX},${s.lY}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
            <ellipse cx="${s.lX - 6}" cy="${s.lY + 8}" rx="14" ry="8" fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
            <polygon points="${s.lX - 18},${s.lY + 12} ${s.lX + 6},${s.lY + 12} ${s.lX + 8},${s.lY + 16} ${s.lX - 18},${s.lY + 16}" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>

            <!-- Right Leg -->
            <path d="M 96,105 L ${s.rX},${s.rY}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
            <ellipse cx="${s.rX + 6}" cy="${s.rY + 8}" rx="14" ry="8" fill="#dc2626" stroke="${INK}" stroke-width="2.5"/>
            <polygon points="${s.rX - 6},${s.rY + 12} ${s.rX + 18},${s.rY + 12} ${s.rX + 18},${s.rY + 16} ${s.rX - 8},${s.rY + 16}" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>

            <!-- 2. Bottom Bun -->
            <path d="M 32,95 C 32,112 128,112 128,95 Z" fill="url(#bunTop)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- 3. Grilled Beef Patty with Charred Edges -->
            <rect x="24" y="82" width="112" height="18" rx="8" fill="url(#patty)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- 4. Melted Cheddar Cheese with Jagged Dripping Fangs -->
            <polygon points="26,84 134,84 125,102 110,88 95,104 80,88 65,103 50,88 35,102" fill="url(#cheese)" stroke="${INK}" stroke-width="2"/>

            <!-- 5. Fresh Green Lettuce Ruffles -->
            <path d="M 22,78 Q 35,84 48,78 Q 62,84 76,78 Q 90,84 104,78 Q 118,84 138,78 L 138,72 L 22,72 Z" fill="#22c55e" stroke="${INK}" stroke-width="2"/>

            <!-- 6. Plump Top Bun with Crazy Eyes & Sharp Pickle Teeth -->
            <path d="M 24,72 C 24,24 136,24 136,72 Z" fill="url(#bunTop)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Sesame Seeds on Top Bun -->
            <ellipse cx="55" cy="42" rx="4" ry="2.5" fill="#fef3c7" transform="rotate(-15 55 42)"/>
            <ellipse cx="80" cy="34" rx="4" ry="2.5" fill="#fef3c7"/>
            <ellipse cx="105" cy="42" rx="4" ry="2.5" fill="#fef3c7" transform="rotate(15 105 42)"/>
            <ellipse cx="70" cy="48" rx="4" ry="2.5" fill="#fef3c7" transform="rotate(-5 70 48)"/>
            <ellipse cx="92" cy="48" rx="4" ry="2.5" fill="#fef3c7" transform="rotate(5 92 48)"/>

            <!-- Crazy Angry Cartoon Eyes -->
            <circle cx="62" cy="58" r="14" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="62" cy="58" r="6" fill="${isSlowed ? '#854d0e' : '#dc2626'}"/>
            <circle cx="64" cy="56" r="2.5" fill="#ffffff"/>

            <circle cx="98" cy="58" r="14" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="98" cy="58" r="6" fill="${isSlowed ? '#854d0e' : '#dc2626'}"/>
            <circle cx="100" cy="56" r="2.5" fill="#ffffff"/>

            <!-- Angry Eyebrows -->
            <line x1="48" y1="42" x2="74" y2="52" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
            <line x1="112" y1="42" x2="86" y2="52" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>

            <!-- Snarling Mouth with Sharp Teeth -->
            <path d="M 55,70 Q 80,82 105,70" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
            <polygon points="68,70 73,77 78,70" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>
            <polygon points="82,70 87,77 92,70" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>

            ${isGrab ? `
                <!-- Huge Grasping Paws extended forward -->
                <ellipse cx="30" cy="40" rx="18" ry="12" fill="#d97706" stroke="${INK}" stroke-width="3"/>
                <ellipse cx="130" cy="40" rx="18" ry="12" fill="#d97706" stroke="${INK}" stroke-width="3"/>
            ` : ''}

            ${isSlowed ? `
                <!-- Sticky Dark Cola Droplets & Bubbles on Bun -->
                <circle cx="45" cy="50" r="8" fill="#451a03" opacity="0.8"/>
                <circle cx="115" cy="50" r="9" fill="#451a03" opacity="0.8"/>
                <path d="M 45,58 Q 48,72 45,80" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>
            ` : ''}
        </g>
    </svg>`;
    return svg;
}

function renderAllBurgers() {
    saveSvg(renderBurger(0), 'l5_burger_run_01.png');
    saveSvg(renderBurger(1), 'l5_burger_run_02.png');
    saveSvg(renderBurger(2), 'l5_burger_run_03.png');
    saveSvg(renderBurger(3), 'l5_burger_run_04.png');
    saveSvg(renderBurger(0, 'slowed'), 'l5_burger_slowed.png');
    saveSvg(renderBurger(0, 'grab'), 'l5_burger_grab.png');

    // Splat state (180 x 140)
    const splatSvg = `<svg width="180" height="140" viewBox="0 0 180 140" xmlns="http://www.w3.org/2000/svg">
        <polygon points="90,15 115,55 165,30 145,85 175,120 115,105 90,135 65,105 5,120 35,85 15,30 65,55" fill="#dc2626" stroke="${INK}" stroke-width="${INK_SW}"/>
        <!-- Crushed Bun Pieces -->
        <ellipse cx="90" cy="70" rx="55" ry="24" fill="#fbbf24" stroke="${INK}" stroke-width="3"/>
        <ellipse cx="90" cy="70" rx="38" ry="15" fill="#451a03"/>
        <!-- Flying Pickles & Seeds -->
        <circle cx="45" cy="45" r="9" fill="#22c55e" stroke="${INK}" stroke-width="2"/>
        <circle cx="135" cy="45" r="9" fill="#22c55e" stroke="${INK}" stroke-width="2"/>
        <ellipse cx="90" cy="35" rx="5" ry="3" fill="#ffffff"/>
    </svg>`;
    saveSvg(splatSvg, 'l5_burger_splat.png');
}

// B. FRENCH FRIES ENEMY (130 x 160) - 3 Running Frames + Slowed + Splat
function renderFries(frame = 0, isSlowed = false) {
    const W = 130, H = 160;
    const strides = [
        { lY: 135, rY: 118, lX: 48, rX: 82, tilt: -4 },
        { lY: 125, rY: 125, lX: 52, rX: 78, tilt: 0 },
        { lY: 118, rY: 135, lX: 56, rX: 74, tilt: 4 },
    ];
    const s = strides[frame % 3];

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <g transform="translate(0, 0) rotate(${s.tilt} 65 80)">
            <!-- Running Legs in Yellow Sneakers -->
            <line x1="50" y1="120" x2="${s.lX}" y2="${s.lY}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
            <ellipse cx="${s.lX - 4}" cy="${s.lY + 6}" rx="12" ry="7" fill="#eab308" stroke="${INK}" stroke-width="2"/>

            <line x1="80" y1="120" x2="${s.rX}" y2="${s.rY}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
            <ellipse cx="${s.rX + 4}" cy="${s.rY + 6}" rx="12" ry="7" fill="#eab308" stroke="${INK}" stroke-width="2"/>

            <!-- French Fry Spiky Hairdo (Golden Crispy Sticks) -->
            ${[
                { x: 35, y: 70, len: 55, ang: -24 },
                { x: 48, y: 70, len: 65, ang: -12 },
                { x: 65, y: 70, len: 72, ang: 0 },
                { x: 82, y: 70, len: 65, ang: 12 },
                { x: 95, y: 70, len: 55, ang: 24 },
            ].map(f => `
                <g transform="translate(${f.x}, ${f.y}) rotate(${f.ang})">
                    <rect x="-6" y="-${f.len}" width="12" height="${f.len}" rx="2.5" fill="#facc15" stroke="${INK}" stroke-width="2"/>
                    <rect x="-3" y="-${f.len}" width="5" height="${f.len}" fill="#fef08a"/>
                </g>
            `).join('')}

            <!-- Red Cardboard Carton Body -->
            <polygon points="30,70 100,70 92,125 38,125" fill="#dc2626" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- White Inverted Arc Lip -->
            <path d="M 30,70 Q 65,85 100,70" fill="#b91c1c" stroke="${INK}" stroke-width="2"/>

            <!-- Carton Crazy Cartoon Face -->
            <circle cx="50" cy="95" r="9" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <circle cx="50" cy="95" r="4" fill="${isSlowed ? '#854d0e' : '#1e3a8a'}"/>
            <circle cx="80" cy="95" r="9" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <circle cx="80" cy="95" r="4" fill="${isSlowed ? '#854d0e' : '#1e3a8a'}"/>

            <!-- Eyebrows -->
            <line x1="42" y1="84" x2="58" y2="90" stroke="${INK}" stroke-width="3"/>
            <line x1="88" y1="84" x2="72" y2="90" stroke="${INK}" stroke-width="3"/>

            <!-- Wide Tooth-Filled Grin -->
            <path d="M 48,110 Q 65,122 82,110 Z" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
        </g>
    </svg>`;
    return svg;
}

function renderAllFries() {
    saveSvg(renderFries(0), 'l5_fries_run_01.png');
    saveSvg(renderFries(1), 'l5_fries_run_02.png');
    saveSvg(renderFries(2), 'l5_fries_run_03.png');
    saveSvg(renderFries(0, true), 'l5_fries_slowed.png');

    // Splat
    const splat = `<svg width="140" height="120" viewBox="0 0 140 120" xmlns="http://www.w3.org/2000/svg">
        <polygon points="70,10 90,45 130,25 110,65 135,95 85,85 70,115 55,85 5,95 30,65 10,25 50,45" fill="#ef4444" stroke="${INK}" stroke-width="3"/>
        <rect x="25" y="40" width="12" height="50" fill="#facc15" stroke="${INK}" stroke-width="2" transform="rotate(-30 25 40)"/>
        <rect x="95" y="40" width="12" height="50" fill="#facc15" stroke="${INK}" stroke-width="2" transform="rotate(35 95 40)"/>
    </svg>`;
    saveSvg(splat, 'l5_fries_splat.png');
}

// C. PIZZA TANK (170 x 160) - Heavy Armored 2-Shot Muscle Brute!
function renderPizza(frame = 0) {
    const W = 170, H = 160;
    const stride = [
        { lY: 135, rY: 122, tilt: -3 },
        { lY: 128, rY: 128, tilt: 0 },
        { lY: 122, rY: 135, tilt: 3 },
    ][frame % 3];

    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="crustGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#d97706"/>
                <stop offset="60%" stop-color="#b45309"/>
                <stop offset="100%" stop-color="#78350f"/>
            </linearGradient>
            <linearGradient id="cheeseMelt" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="100%" stop-color="#f59e0b"/>
            </linearGradient>
        </defs>

        <g transform="rotate(${stride.tilt} 85 80)">
            <!-- Massive Stomping Legs -->
            <rect x="52" y="112" width="24" height="${stride.lY - 100}" rx="6" fill="#b45309" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="64" cy="${stride.lY + 12}" rx="18" ry="10" fill="#78350f" stroke="${INK}" stroke-width="${INK_SW}"/>

            <rect x="94" y="112" width="24" height="${stride.rY - 100}" rx="6" fill="#b45309" stroke="${INK}" stroke-width="${INK_SW}"/>
            <ellipse cx="106" cy="${stride.rY + 12}" rx="18" ry="10" fill="#78350f" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Triangular Pizza Slice Main Body -->
            <polygon points="85,130 148,42 22,42" fill="url(#cheeseMelt)" stroke="${INK}" stroke-width="${INK_SW}"/>

            <!-- Thick Toasted Crust Arch (Helmet/Collar) -->
            <path d="M 18,44 Q 85,18 152,44 L 148,32 Q 85,8 22,32 Z" fill="url(#crustGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Crust Garlic Knots -->
            <circle cx="45" cy="30" r="7" fill="#fde047" stroke="${INK}" stroke-width="1.5"/>
            <circle cx="85" cy="22" r="8" fill="#fde047" stroke="${INK}" stroke-width="1.5"/>
            <circle cx="125" cy="30" r="7" fill="#fde047" stroke="${INK}" stroke-width="1.5"/>

            <!-- Charred Spicy Pepperoni Slices -->
            <circle cx="65" cy="65" r="14" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
            <circle cx="105" cy="65" r="14" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
            <circle cx="85" cy="98" r="16" fill="#b91c1c" stroke="${INK}" stroke-width="2"/>
            <!-- Black Olive Rings -->
            <circle cx="55" cy="85" r="6" fill="#18181b" stroke="${INK}" stroke-width="1.5"/>
            <circle cx="115" cy="85" r="6" fill="#18181b" stroke="${INK}" stroke-width="1.5"/>

            <!-- Brutal Heavyweight Boss Eyes -->
            <polygon points="56,58 74,64 56,66" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <circle cx="64" cy="63" r="3" fill="#000000"/>
            <polygon points="114,58 96,64 114,66" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <circle cx="106" cy="63" r="3" fill="#000000"/>

            <!-- Heavy Monobrow & Scowling Toothpick Mouth -->
            <line x1="48" y1="55" x2="122" y2="55" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
            <line x1="68" y1="80" x2="102" y2="80" stroke="${INK}" stroke-width="4"/>
            <!-- Wooden Toothpick -->
            <line x1="60" y1="85" x2="42" y2="92" stroke="#fef08a" stroke-width="3" stroke-linecap="round"/>
        </g>
    </svg>`;
    return svg;
}

function renderAllPizza() {
    saveSvg(renderPizza(0), 'l5_pizza_walk_01.png');
    saveSvg(renderPizza(1), 'l5_pizza_walk_02.png');
    saveSvg(renderPizza(2), 'l5_pizza_walk_03.png');

    // Splat
    const splat = `<svg width="180" height="150" viewBox="0 0 180 150" xmlns="http://www.w3.org/2000/svg">
        <polygon points="90,15 125,50 170,35 150,90 175,130 115,115 90,145 65,115 5,130 30,90 10,35 55,50" fill="#ea580c" stroke="${INK}" stroke-width="${INK_SW}"/>
        <circle cx="90" cy="75" r="28" fill="#facc15" stroke="${INK}" stroke-width="2"/>
        <circle cx="60" cy="60" r="14" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
        <circle cx="120" cy="60" r="14" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
    </svg>`;
    saveSvg(splat, 'l5_pizza_splat.png');
}

// D. COLA RUSH & SPLASH BURST (110 x 170 / 240 x 240)
function renderCola(frame = 0) {
    const W = 110, H = 170;
    const tilt = (frame === 0) ? -5 : 5;

    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="colaLiquid" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#1c0d02"/>
                <stop offset="35%" stop-color="#451a03"/>
                <stop offset="70%" stop-color="#78350f"/>
                <stop offset="100%" stop-color="#1c0d02"/>
            </linearGradient>
        </defs>

        <g transform="rotate(${tilt} 55 90)">
            <!-- Glass Bottle Body with Sloshing Dark Soda -->
            <path d="M 45,35 L 65,35 L 65,55 L 85,80 L 85,145 C 85,155 25,155 25,145 L 25,80 L 45,55 Z" fill="url(#colaLiquid)" stroke="${INK}" stroke-width="${INK_SW}"/>
            
            <!-- Metallic Crown Cap vibrating under pressure -->
            <polygon points="42,35 68,35 72,25 38,25" fill="#e2e8f0" stroke="${INK}" stroke-width="2"/>
            <line x1="38" y1="28" x2="72" y2="28" stroke="#dc2626" stroke-width="2"/>

            <!-- White Froth & Fizz Bubbles inside bottle -->
            <circle cx="45" cy="75" r="5" fill="#ffffff" opacity="0.6"/>
            <circle cx="65" cy="95" r="6" fill="#ffffff" opacity="0.6"/>
            <circle cx="50" cy="115" r="7" fill="#ffffff" opacity="0.6"/>
            <circle cx="65" cy="130" r="5" fill="#ffffff" opacity="0.6"/>

            <!-- Red Brand Label with Cartoon Eyes -->
            <rect x="25" y="90" width="60" height="32" fill="#dc2626" stroke="${INK}" stroke-width="2"/>
            <text x="32" y="112" font-family="sans-serif" font-weight="900" font-size="16" fill="#ffffff">COLA</text>

            <circle cx="42" cy="72" r="10" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <circle cx="42" cy="72" r="4" fill="#000000"/>
            <circle cx="68" cy="72" r="10" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
            <circle cx="68" cy="72" r="4" fill="#000000"/>
        </g>
    </svg>`;
}

function renderAllCola() {
    saveSvg(renderCola(0), 'l5_cola_rush_01.png');
    saveSvg(renderCola(1), 'l5_cola_rush_02.png');

    // Cola Splash Burst FX (240 x 240)
    const burst = `<svg width="240" height="240" viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <radialGradient id="fizz" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ffffff"/>
                <stop offset="40%" stop-color="#fed7aa"/>
                <stop offset="70%" stop-color="#9a3412"/>
                <stop offset="100%" stop-color="#451a03" stop-opacity="0"/>
            </radialGradient>
        </defs>
        <circle cx="120" cy="120" r="105" fill="url(#fizz)"/>
        <!-- Flying Soda Droplets & Splash Geysers -->
        ${Array.from({length: 16}).map((_, i) => {
            const a = (i / 16) * Math.PI * 2;
            const r1 = 50, r2 = 95 + (i % 3) * 15;
            const x1 = 120 + Math.cos(a) * r1;
            const y1 = 120 + Math.sin(a) * r1;
            const x2 = 120 + Math.cos(a) * r2;
            const y2 = 120 + Math.sin(a) * r2;
            return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#7c2d12" stroke-width="8" stroke-linecap="round"/>
                    <circle cx="${x2}" cy="${y2}" r="8" fill="#ffffff" stroke="${INK}" stroke-width="2"/>`;
        }).join('')}
    </svg>`;
    saveSvg(burst, 'l5_cola_burst.png');
}

// ═══════════════════════════════════════════════════════════════════════════════
// 4. DEFEAT VIGNETTE & HUD ASSETS
// ═══════════════════════════════════════════════════════════════════════════════

// A. Monster Paws Snatching the Shotgun (340 x 220)
function renderDefeatClaws() {
    const W = 340, H = 220;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="clawGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#451a03"/>
                <stop offset="60%" stop-color="#78350f"/>
                <stop offset="100%" stop-color="#270e02"/>
            </linearGradient>
        </defs>

        <!-- Left Monster Paw reaching over sill -->
        <g transform="translate(60, 20)">
            <rect x="0" y="80" width="55" height="110" rx="14" fill="url(#clawGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Sharp Claws -->
            <polygon points="-5,85 15,35 25,85" fill="#f8fafc" stroke="${INK}" stroke-width="2.5"/>
            <polygon points="18,85 38,25 48,85" fill="#f8fafc" stroke="${INK}" stroke-width="2.5"/>
            <polygon points="42,85 62,35 70,85" fill="#f8fafc" stroke="${INK}" stroke-width="2.5"/>
        </g>

        <!-- Right Monster Paw reaching over sill -->
        <g transform="translate(225, 20)">
            <rect x="0" y="80" width="55" height="110" rx="14" fill="url(#clawGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Sharp Claws -->
            <polygon points="-5,85 15,35 25,85" fill="#f8fafc" stroke="${INK}" stroke-width="2.5"/>
            <polygon points="18,85 38,25 48,85" fill="#f8fafc" stroke="${INK}" stroke-width="2.5"/>
            <polygon points="42,85 62,35 70,85" fill="#f8fafc" stroke="${INK}" stroke-width="2.5"/>
        </g>

        <!-- Snatch Action Force Lines -->
        <line x1="80" y1="35" x2="160" y2="70" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
        <line x1="260" y1="35" x2="180" y2="70" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
    </svg>`;
    saveSvg(svg, 'l5_defeat_claws.png');
}

// B. Monster Triumphantly Hoisting Shotgun on Windowsill (320 x 360)
function renderDefeatTriumph() {
    const W = 320, H = 360;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${getBobDefs()}
        <!-- Captured Double-Barrel Shotgun Raised Overhead in Triumph -->
        <g transform="translate(160, 65) rotate(12)">
            <polygon points="-70,14 70,14 60,-14 -60,-14" fill="url(#walnutGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <rect x="-10" y="-12" width="220" height="24" rx="6" fill="url(#steelBarrelL)" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Victorious Comic Sparkles on the Shotgun Barrels -->
            <polygon points="180,-15 190,-5 200,-15 190,-25" fill="#fde047"/>
            <polygon points="40,-15 50,-5 60,-15 50,-25" fill="#fde047"/>
        </g>

        <!-- Monster Perched on the Sill (Center x=160, y=200) -->
        <g transform="translate(160, 220)">
            <!-- Arms raised holding the gun aloft -->
            <path d="M -70,20 L -45,-120" stroke="#78350f" stroke-width="26" stroke-linecap="round"/>
            <path d="M 70,20 L 45,-120" stroke="#78350f" stroke-width="26" stroke-linecap="round"/>

            <!-- Burger Monster Body -->
            <ellipse cx="0" cy="20" rx="75" ry="50" fill="#f59e0b" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Big Grinning Tooth-Filled Mouth -->
            <path d="M -45,15 Q 0,45 45,15 Z" fill="#ffffff" stroke="${INK}" stroke-width="${INK_SW}"/>
            <!-- Glowing Evil Yellow Eyes -->
            <circle cx="-28" cy="-5" r="14" fill="#fde047" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="-28" cy="-5" r="5" fill="#dc2626"/>
            <circle cx="28" cy="-5" r="14" fill="#fde047" stroke="${INK}" stroke-width="2.5"/>
            <circle cx="28" cy="-5" r="5" fill="#dc2626"/>
        </g>
    </svg>`;
    saveSvg(svg, 'l5_defeat_triumph.png');
}

// C. Tactile Diegetic HUD Assets
// 12-Gauge Shotgun Shell (38 x 86)
function renderShellHud() {
    const W = 38, H = 86;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="hudBrass" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#b45309"/>
                <stop offset="35%" stop-color="#fef08a"/>
                <stop offset="70%" stop-color="#f59e0b"/>
                <stop offset="100%" stop-color="#92400e"/>
            </linearGradient>
            <linearGradient id="hudRed" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#7f1d1d"/>
                <stop offset="35%" stop-color="#ef4444"/>
                <stop offset="70%" stop-color="#dc2626"/>
                <stop offset="100%" stop-color="#991b1b"/>
            </linearGradient>
        </defs>

        <!-- Red Ribbed Plastic Shell Body -->
        <rect x="5" y="6" width="28" height="54" rx="4" fill="url(#hudRed)" stroke="${INK}" stroke-width="2.5"/>
        <!-- Texture Grooves on Shell Plastic -->
        <line x1="12" y1="10" x2="12" y2="56" stroke="#991b1b" stroke-width="1.5"/>
        <line x1="19" y1="10" x2="19" y2="56" stroke="#fca5a5" stroke-width="1.5"/>
        <line x1="26" y1="10" x2="26" y2="56" stroke="#991b1b" stroke-width="1.5"/>

        <!-- High-Gloss Golden Brass Base (Lower 24px) -->
        <rect x="4" y="60" width="30" height="20" rx="2" fill="url(#hudBrass)" stroke="${INK}" stroke-width="2.5"/>
        <!-- Brass Rim Flange at Base -->
        <rect x="2" y="78" width="34" height="6" rx="2" fill="url(#hudBrass)" stroke="${INK}" stroke-width="2"/>
    </svg>`;
    saveSvg(svg, 'l5_shell_hud.png');
}

// Reload Slider Track (460 x 68)
function renderReloadTrack() {
    const W = 460, H = 68;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="trackMetal" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#1e293b"/>
                <stop offset="50%" stop-color="#0f172a"/>
                <stop offset="100%" stop-color="#020617"/>
            </linearGradient>
            <linearGradient id="slotGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#020617"/>
                <stop offset="100%" stop-color="#1e293b"/>
            </linearGradient>
        </defs>

        <!-- Industrial Heavy Steel Housing -->
        <rect x="2" y="2" width="${W-4}" height="${H-4}" rx="16" fill="url(#trackMetal)" stroke="${INK}" stroke-width="${INK_SW}"/>
        <!-- Inner Recessed Guide Slot -->
        <rect x="20" y="16" width="${W-40}" height="36" rx="10" fill="url(#slotGlow)" stroke="#334155" stroke-width="2"/>

        <!-- Glowing Directional Chevron Arrows >>> -->
        ${[120, 180, 240, 300, 360].map(x => `
            <path d="M ${x-10},26 L ${x},34 L ${x-10},42" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>
        `).join('')}
    </svg>`;
    saveSvg(svg, 'l5_reload_track.png');
}

// Reload Slider Handle (110 x 56)
function renderReloadSlider() {
    const W = 110, H = 56;
    const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="handleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#38bdf8"/>
                <stop offset="35%" stop-color="#0284c7"/>
                <stop offset="80%" stop-color="#0369a1"/>
                <stop offset="100%" stop-color="#075985"/>
            </linearGradient>
            <linearGradient id="knurl" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0c4a6e"/>
                <stop offset="50%" stop-color="#38bdf8"/>
                <stop offset="100%" stop-color="#0c4a6e"/>
            </linearGradient>
        </defs>

        <!-- Knurled Ribbed Polymer Handle Body -->
        <rect x="4" y="4" width="${W-8}" height="${H-8}" rx="14" fill="url(#handleGrad)" stroke="${INK}" stroke-width="${INK_SW}"/>
        
        <!-- Grip Ribs -->
        ${[24, 38, 52, 66, 80].map(x => `
            <rect x="${x}" y="12" width="6" height="32" rx="3" fill="url(#knurl)" stroke="${INK}" stroke-width="1.5"/>
        `).join('')}

        <!-- Center Glowing Diamond Grip Icon -->
        <polygon points="55,16 64,28 55,40 46,28" fill="#facc15" stroke="${INK}" stroke-width="2"/>
    </svg>`;
    saveSvg(svg, 'l5_reload_slider.png');
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN EXECUTION PIPELINE
// ═══════════════════════════════════════════════════════════════════════════════
function main() {
    console.log("=== Rendering All 39 Level 5 HD Game Assets ===");
    
    // 1. Environments
    renderStreetBg();
    renderBakeryFrame();
    renderWindowsillBroken();

    // 2. Bob & Shotgun Poses
    renderBobAimCenter();
    renderBobAimLeft();
    renderBobAimRight();
    renderBobShoot();
    renderBobDisarmed();
    renderBobReload01();
    renderBobReload02();
    renderBobReload03();
    renderBobReload04();
    renderBobReload05();
    renderBobReloadSnap();
    renderMuzzleFlash();

    // 3. Monsters
    renderAllBurgers();
    renderAllFries();
    renderAllPizza();
    renderAllCola();

    // 4. Defeat Scene & HUD
    renderDefeatClaws();
    renderDefeatTriumph();
    renderShellHud();
    renderReloadTrack();
    renderReloadSlider();

    console.log("\nALL 39 LEVEL 5 HD ASSETS RENDERED SUCCESSFULLY!");
}

main();
