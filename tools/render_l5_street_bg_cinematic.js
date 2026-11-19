// tools/render_l5_street_bg_cinematic.js
// Repaint of Level 5 Street Background according to PROMPT B:
// Quiet old-town street at night outside a warm bakery.
// Low-rise warm brick facades (#6e4a33), dark oak shopfronts (#4d3524), canvas awnings,
// dim amber windows (#e8973f), unlit dark teal panes (#35525c), near-black desaturated navy sky (#0c0f16),
// dark gray asphalt (#26292f), muted double yellow line (#c9a23a), pale dashed lines (#b9bec6),
// single sodium street lamp (#f2a93b) with amber reflection streak, two faint puddles (amber & #4e8a86),
// bakery warm amber light spill at bottom foreground, sparse pale blue-gray rain, dark navy ink (#1c1f2e).

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const RAW_SVG_PATH = path.resolve(__dirname, 'l5_street_bg_raw.svg');
const OUT_PATH = path.resolve(__dirname, '../assets/level_bakery/l5_street_bg.png');
const CINEMATIC_PATH = path.resolve(__dirname, '../assets/level_bakery/l5_street_bg_cinematic.png');

const W = 720;
const H = 1280;
const VP_X = 330;
const VP_Y = 512; // 40% of 1280

function generateOldTownStreetSvg() {
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <!-- Soft Lighting & Atmosphere Filters -->
            <filter id="lampGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b1"/>
                <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="b2"/>
                <feGaussianBlur in="SourceGraphic" stdDeviation="38" result="b3"/>
                <feMerge>
                    <feMergeNode in="b3"/>
                    <feMergeNode in="b2"/>
                    <feMergeNode in="b1"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>

            <filter id="puddleBlur" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="16 5"/>
            </filter>

            <filter id="steamBlur" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="18"/>
            </filter>

            <filter id="softMist" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="22"/>
            </filter>

            <!-- Sky Gradients (Near-black desaturated navy #0c0f16) -->
            <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#07090e"/>
                <stop offset="25%" stop-color="#0c0f16"/>
                <stop offset="65%" stop-color="#121622"/>
                <stop offset="100%" stop-color="#181d2a"/>
            </linearGradient>

            <!-- Road Asphalt Gradient (#26292f) -->
            <linearGradient id="roadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#1c1f24"/>
                <stop offset="18%" stop-color="#26292f"/>
                <stop offset="55%" stop-color="#21242a"/>
                <stop offset="100%" stop-color="#181a1f"/>
            </linearGradient>

            <!-- Sidewalk Stone Gradient -->
            <linearGradient id="sidewalkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#1e222a"/>
                <stop offset="70%" stop-color="#2d333f"/>
                <stop offset="100%" stop-color="#363d4a"/>
            </linearGradient>

            <!-- Brick Textures & Gradients (#6e4a33) -->
            <linearGradient id="brickLeftGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#5a3c29"/>
                <stop offset="45%" stop-color="#6e4a33"/>
                <stop offset="100%" stop-color="#4a3122"/>
            </linearGradient>

            <linearGradient id="brickRightGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#61412c"/>
                <stop offset="55%" stop-color="#553826"/>
                <stop offset="100%" stop-color="#3d2719"/>
            </linearGradient>

            <!-- Sodium Lamp Cone (#f2a93b) -->
            <linearGradient id="lampCone" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#f2a93b" stop-opacity="0.48"/>
                <stop offset="28%" stop-color="#f2a93b" stop-opacity="0.25"/>
                <stop offset="65%" stop-color="#d98c25" stop-opacity="0.09"/>
                <stop offset="100%" stop-color="#bf7517" stop-opacity="0.0"/>
            </linearGradient>

            <!-- Single Amber Asphalt Reflection Streak beneath lamp -->
            <linearGradient id="asphaltAmberStreak" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#f2a93b" stop-opacity="0.70"/>
                <stop offset="22%" stop-color="#e0952d" stop-opacity="0.45"/>
                <stop offset="55%" stop-color="#b8741a" stop-opacity="0.20"/>
                <stop offset="85%" stop-color="#8c520c" stop-opacity="0.07"/>
                <stop offset="100%" stop-color="#f2a93b" stop-opacity="0.0"/>
            </linearGradient>

            <!-- Foreground Bakery Light Spill across bottom -->
            <linearGradient id="bakeryLightSpill" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stop-color="#f5b342" stop-opacity="0.35"/>
                <stop offset="35%" stop-color="#e89c31" stop-opacity="0.18"/>
                <stop offset="70%" stop-color="#c97e1c" stop-opacity="0.06"/>
                <stop offset="100%" stop-color="#f5b342" stop-opacity="0.0"/>
            </linearGradient>

            <!-- Steam Gradient -->
            <radialGradient id="steamGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#f0f5fa" stop-opacity="0.45"/>
                <stop offset="40%" stop-color="#d4e4f0" stop-opacity="0.25"/>
                <stop offset="75%" stop-color="#b0c8dc" stop-opacity="0.08"/>
                <stop offset="100%" stop-color="#a0b8cc" stop-opacity="0.0"/>
            </radialGradient>
        </defs>

        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <!-- LAYER 0: NIGHT SKY & QUIET OLD-TOWN ROOFTOPS (NO SKYSCRAPERS)       -->
        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <rect width="${W}" height="${H}" fill="url(#skyGrad)"/>

        <!-- Top 15% (y: 0..192) kept dark and clean for HUD Timer -->
        <rect width="${W}" height="200" fill="#06080d" opacity="0.65"/>

        <!-- Distant Old-Town Rooftops & Gables at Horizon (y ~ 380..512) -->
        <!-- Center-Right Old Roofs & Chimneys -->
        <polygon points="345,395 385,360 415,385 415,${VP_Y} 345,${VP_Y}" fill="#10141d" stroke="#1c1f2e" stroke-width="2"/>
        <rect x="360" y="340" width="12" height="24" fill="#0d1118" stroke="#1c1f2e" stroke-width="1.8"/>
        <polygon points="410,410 445,380 475,405 475,${VP_Y} 410,${VP_Y}" fill="#121620" stroke="#1c1f2e" stroke-width="2"/>
        <rect x="430" y="365" width="10" height="20" fill="#0f131a" stroke="#1c1f2e" stroke-width="1.5"/>

        <!-- Center-Left Old Roofs & Chimneys -->
        <polygon points="255,400 290,370 325,395 325,${VP_Y} 255,${VP_Y}" fill="#11151f" stroke="#1c1f2e" stroke-width="2"/>
        <rect x="275" y="352" width="11" height="22" fill="#0e121a" stroke="#1c1f2e" stroke-width="1.8"/>

        <!-- Soft Distant Warm Light Haze at Horizon Street Terminus -->
        <ellipse cx="${VP_X}" cy="${VP_Y - 15}" rx="160" ry="50" fill="#222633" opacity="0.45" filter="url(#softMist)"/>
        <circle cx="${VP_X + 10}" cy="${VP_Y - 5}" r="8" fill="#e8973f" opacity="0.25" filter="url(#softMist)"/>

        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <!-- LAYER 1: OLD-TOWN LOW-RISE BUILDINGS (#6e4a33 & #4d3524)            -->
        <!-- ═══════════════════════════════════════════════════════════════════ -->

        <!-- LEFT SIDE BUILDINGS (Receding to VP_X=330, VP_Y=512) -->
        
        <!-- Left Building 1 (Midground: x 150..265) -->
        <polygon points="150,225 265,335 265,${VP_Y} 150,${VP_Y}" fill="url(#brickLeftGrad)" stroke="#1c1f2e" stroke-width="3"/>
        <!-- Mansard/Sloped Roof line -->
        <polygon points="145,225 180,185 265,305 265,335" fill="#36251b" stroke="#1c1f2e" stroke-width="2.5"/>
        <rect x="195" y="165" width="14" height="28" fill="#2b1d15" stroke="#1c1f2e" stroke-width="2"/>
        <!-- Brick bands & cornices -->
        <line x1="150" y1="285" x2="265" y2="395" stroke="#4a3122" stroke-width="3"/>
        <line x1="150" y1="345" x2="265" y2="445" stroke="#3d2719" stroke-width="3.5"/>
        <!-- Subtle Brick Texture Courses -->
        <g stroke="#553825" stroke-width="1.2" opacity="0.5">
            <line x1="155" y1="240" x2="260" y2="340"/>
            <line x1="155" y1="260" x2="260" y2="360"/>
            <line x1="155" y1="300" x2="260" y2="400"/>
            <line x1="155" y1="320" x2="260" y2="420"/>
            <line x1="155" y1="365" x2="260" y2="465"/>
            <line x1="155" y1="385" x2="260" y2="485"/>
        </g>

        <!-- Left Building 1 Windows (Wood frames with dark-teal and amber panes) -->
        <g stroke="#1c1f2e" stroke-width="2">
            <!-- Window 1: Dim Amber-lit (#e8973f) -->
            <!-- Stone Lintel above window -->
            <polygon points="172,252 201,274 201,278 172,256" fill="#4d3524"/>
            <polygon points="175,255 198,277 198,307 175,285" fill="#e8973f" opacity="0.9"/>
            <polygon points="175,255 198,277 198,307 175,285" fill="none"/>
            <line x1="186" y1="266" x2="186" y2="296" stroke="#4d3524" stroke-width="1.8"/>
            <line x1="175" y1="270" x2="198" y2="292" stroke="#4d3524" stroke-width="1.8"/>
            <!-- Stone Sill below window -->
            <polygon points="172,284 201,306 201,310 172,288" fill="#36251b"/>

            <!-- Window 2: Dark Teal Unlit (#35525c) -->
            <polygon points="215,294 235,313 235,340 215,321" fill="#35525c" opacity="0.95"/>
            <polygon points="215,294 235,313 235,340 215,321" fill="none"/>
            <line x1="225" y1="303" x2="225" y2="330" stroke="#4d3524" stroke-width="1.8"/>
            <line x1="215" y1="307" x2="235" y2="326" stroke="#4d3524" stroke-width="1.8"/>
        </g>

        <!-- Left Building 2 (Near Foreground: x 0..175) -->
        <polygon points="0,165 175,310 175,${VP_Y} 0,${VP_Y}" fill="url(#brickLeftGrad)" stroke="#1c1f2e" stroke-width="3.5"/>
        <polygon points="0,165 45,120 160,250 175,310" fill="#2d1e16" stroke="#1c1f2e" stroke-width="2.5"/>
        <rect x="65" y="105" width="18" height="32" fill="#221711" stroke="#1c1f2e" stroke-width="2.5"/>

        <!-- Decorative Masonry Cornice -->
        <polygon points="0,210 175,335 175,347 0,222" fill="#3f2b1d" stroke="#1c1f2e" stroke-width="2"/>
        <!-- Brick course lines on near building -->
        <g stroke="#553825" stroke-width="1.4" opacity="0.45">
            <line x1="0" y1="235" x2="175" y2="360"/>
            <line x1="0" y1="255" x2="175" y2="380"/>
            <line x1="0" y1="275" x2="175" y2="400"/>
            <line x1="0" y1="295" x2="175" y2="420"/>
        </g>

        <!-- Lower Floor: Dark Oak Shopfront (#4d3524) & Striped Canvas Awning -->
        <!-- Canvas Awning (Muted dark olive/cream stripes) -->
        <polygon points="0,320 165,425 160,455 0,350" fill="#384338" stroke="#1c1f2e" stroke-width="2.5"/>
        <polygon points="20,333 50,352 45,382 15,363" fill="#cfc8b8" stroke="#1c1f2e" stroke-width="1.5" opacity="0.8"/>
        <polygon points="75,368 105,387 100,417 70,398" fill="#cfc8b8" stroke="#1c1f2e" stroke-width="1.5" opacity="0.8"/>
        <polygon points="130,403 160,422 155,452 125,433" fill="#cfc8b8" stroke="#1c1f2e" stroke-width="1.5" opacity="0.8"/>

        <!-- Dark Oak Shopfront Paneling beneath awning -->
        <polygon points="0,350 160,455 160,${VP_Y} 0,${VP_Y}" fill="#4d3524" stroke="#1c1f2e" stroke-width="3"/>
        <!-- Dim amber shop display window -->
        <polygon points="30,385 110,438 110,488 30,435" fill="#e8973f" opacity="0.45" stroke="#1c1f2e" stroke-width="2.2"/>
        <line x1="70" y1="411" x2="70" y2="461" stroke="#362519" stroke-width="2"/>

        <!-- Classic Wrought-Iron Fire Escape on Left Building -->
        <g stroke="#1c1f2e" stroke-width="3" fill="none">
            <!-- Platform 1 -->
            <polygon points="20,310 80,352 80,364 20,322" fill="#141720" stroke="#1c1f2e" stroke-width="2"/>
            <line x1="20" y1="300" x2="80" y2="342" stroke="#1c1f2e" stroke-width="2"/>
            <line x1="20" y1="300" x2="20" y2="310"/>
            <line x1="40" y1="314" x2="40" y2="324"/>
            <line x1="60" y1="328" x2="60" y2="338"/>
            <line x1="80" y1="342" x2="80" y2="352"/>
            <!-- Ladder / Stairs -->
            <line x1="72" y1="364" x2="30" y2="415" stroke="#1c1f2e" stroke-width="2.5"/>
        </g>

        <!-- RIGHT SIDE BUILDINGS (Receding to VP_X=330, VP_Y=512) -->
        <!-- Kept low-profile, warm brown brick with dark oak trim, uncluttered for Bob overlay -->

        <!-- Right Building 1 (Mid-depth: x 405..520) -->
        <polygon points="405,340 520,255 520,${VP_Y} 405,${VP_Y}" fill="url(#brickRightGrad)" stroke="#1c1f2e" stroke-width="2.8"/>
        <!-- Mansard roof slope -->
        <polygon points="405,340 460,295 520,225 520,255" fill="#301f14" stroke="#1c1f2e" stroke-width="2.2"/>
        <rect x="475" y="210" width="14" height="24" fill="#24170f" stroke="#1c1f2e" stroke-width="2"/>
        
        <!-- Windows on Right Building 1 -->
        <!-- Window: Dim Amber (#e8973f) -->
        <polygon points="430,345 455,328 455,355 430,372" fill="#e8973f" opacity="0.85" stroke="#1c1f2e" stroke-width="1.8"/>
        <!-- Window: Unlit Dark-Teal (#35525c) -->
        <polygon points="475,314 498,298 498,322 475,338" fill="#35525c" opacity="0.9" stroke="#1c1f2e" stroke-width="1.8"/>

        <!-- Right Building 2 (Near Foreground: x 505..720) -->
        <polygon points="505,275 720,175 720,${VP_Y} 505,${VP_Y}" fill="url(#brickRightGrad)" stroke="#1c1f2e" stroke-width="3.5"/>
        <polygon points="505,275 600,225 720,135 720,175" fill="#2b1b11" stroke="#1c1f2e" stroke-width="2.5"/>
        <rect x="585" y="115" width="16" height="28" fill="#1c120b" stroke="#1c1f2e" stroke-width="2"/>

        <!-- Brick texture courses on Right Building -->
        <g stroke="#4a3122" stroke-width="1.3" opacity="0.45">
            <line x1="510" y1="310" x2="720" y2="210"/>
            <line x1="510" y1="335" x2="720" y2="235"/>
            <line x1="510" y1="360" x2="720" y2="260"/>
        </g>

        <!-- Dark oak shopfront trim and muted dark awning on Right Building 2 -->
        <polygon points="520,380 720,300 720,340 520,420" fill="#4d3524" stroke="#1c1f2e" stroke-width="2.5"/>
        <polygon points="515,400 720,315 720,355 515,440" fill="#2f3b35" stroke="#1c1f2e" stroke-width="2"/>

        <!-- Hanging Power Lines across the street with gentle catenary sag -->
        <g stroke="#1c1f2e" stroke-width="2.4" fill="none" opacity="0.85">
            <path d="M0,195 Q330,310 720,210"/>
            <path d="M0,218 Q335,335 720,232"/>
            <path d="M120,325 Q325,410 515,365"/>
            <path d="M75,355 Q270,432 445,400"/>
        </g>

        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <!-- LAYER 2: THE ONLY STRONG LIGHT: SODIUM STREET LAMP (#f2a93b)        -->
        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <g>
            <!-- Ornate Curved Wrought-Iron Pole on Left Sidewalk -->
            <path d="M190,${VP_Y} L190,385 Q190,332 226,332 L238,332" stroke="#1c1f2e" stroke-width="5.5" fill="none"/>
            <polygon points="228,332 248,332 254,342 224,342" fill="#2a303d" stroke="#1c1f2e" stroke-width="2"/>
            
            <!-- Warm Amber Bulb & Glow (#f2a93b) -->
            <ellipse cx="239" cy="342" rx="7" ry="4" fill="#ffffff" filter="url(#lampGlow)"/>
            <circle cx="239" cy="342" r="10" fill="#f2a93b" opacity="0.9"/>
            <circle cx="239" cy="342" r="3.5" fill="#ffffff"/>

            <!-- Warm Amber Volumetric Light Cone cutting down through rain -->
            <polygon points="239,342 95,${H} 435,${H}" fill="url(#lampCone)" style="mix-blend-mode: screen;"/>
        </g>

        <!-- Midground Props: Parked Car Silhouette & Galvanized Trash Cans -->
        <!-- Parked Sedan Silhouette on Left Curb (quiet, low contrast #1c1f2e) -->
        <g fill="#141822" stroke="#1c1f2e" stroke-width="2">
            <!-- Roof & Dark Windows -->
            <path d="M92,488 Q118,462 155,462 Q182,462 198,488 Z" fill="#1c222e"/>
            <!-- Body -->
            <rect x="75" y="486" width="138" height="26" rx="4" fill="#141822"/>
            <!-- Wheels -->
            <circle cx="104" cy="512" r="12" fill="#0d1017"/>
            <circle cx="184" cy="512" r="12" fill="#0d1017"/>
            <circle cx="104" cy="512" r="5" fill="#242c3b"/>
            <circle cx="184" cy="512" r="5" fill="#242c3b"/>
            <!-- Very dim rear tail-light lens (unlit dark red) -->
            <rect x="74" y="492" width="4" height="6" rx="1" fill="#66141a"/>
        </g>

        <!-- Galvanized Metal Trash Cans on Left Sidewalk -->
        <g fill="#1a202a" stroke="#1c1f2e" stroke-width="2">
            <rect x="48" y="522" width="24" height="38" rx="2.5"/>
            <ellipse cx="60" cy="522" rx="12" ry="3.5"/>
            <line x1="53" y1="528" x2="53" y2="556" stroke="#252d3a" stroke-width="1.5"/>
            <line x1="60" y1="528" x2="60" y2="556" stroke="#252d3a" stroke-width="1.5"/>
            <line x1="67" y1="528" x2="67" y2="556" stroke="#252d3a" stroke-width="1.5"/>
        </g>

        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <!-- LAYER 3: ROAD ASPHALT (#26292f), MUTED LINES, AND PUDDLES           -->
        <!-- ═══════════════════════════════════════════════════════════════════ -->

        <!-- Base Dark Gray Asphalt (#26292f) -->
        <polygon points="0,${VP_Y} ${W},${VP_Y} ${W},${H} 0,${H}" fill="url(#roadGrad)"/>

        <!-- Left Sidewalk & Aged Granite Curb Line -->
        <polygon points="${VP_X - 105},${VP_Y} ${VP_X - 70},${VP_Y} 0,840 0,910" fill="url(#sidewalkGrad)"/>
        <line x1="${VP_X - 70}" y1="${VP_Y}" x2="0" y2="840" stroke="#363940" stroke-width="3.5"/>
        <line x1="${VP_X - 70}" y1="${VP_Y + 4}" x2="0" y2="844" stroke="#1c1f2e" stroke-width="2"/>

        <!-- Muted Double Yellow Center Line (#c9a23a) receding to VP -->
        <g stroke="#c9a23a" stroke-linecap="round" opacity="0.65">
            <!-- Line A -->
            <line x1="${VP_X + 14}" y1="${VP_Y + 10}" x2="${VP_X + 22}" y2="${VP_Y + 45}" stroke-width="1.8"/>
            <line x1="${VP_X + 30}" y1="${VP_Y + 75}" x2="${VP_X + 44}" y2="${VP_Y + 130}" stroke-width="2.8"/>
            <line x1="${VP_X + 58}" y1="${VP_Y + 180}" x2="${VP_X + 80}" y2="${VP_Y + 265}" stroke-width="4.0"/>
            <line x1="${VP_X + 108}" y1="${VP_Y + 345}" x2="${VP_X + 146}" y2="${VP_Y + 475}" stroke-width="6.0"/>
            <line x1="${VP_X + 188}" y1="${VP_Y + 580}" x2="${VP_X + 248}" y2="${VP_Y + 760}" stroke-width="9.0"/>
            <!-- Line B (Parallel) -->
            <line x1="${VP_X + 18}" y1="${VP_Y + 10}" x2="${VP_X + 26}" y2="${VP_Y + 45}" stroke-width="1.8"/>
            <line x1="${VP_X + 34}" y1="${VP_Y + 75}" x2="${VP_X + 48}" y2="${VP_Y + 130}" stroke-width="2.8"/>
            <line x1="${VP_X + 63}" y1="${VP_Y + 180}" x2="${VP_X + 85}" y2="${VP_Y + 265}" stroke-width="4.0"/>
            <line x1="${VP_X + 115}" y1="${VP_Y + 345}" x2="${VP_X + 153}" y2="${VP_Y + 475}" stroke-width="6.0"/>
            <line x1="${VP_X + 198}" y1="${VP_Y + 580}" x2="${VP_X + 258}" y2="${VP_Y + 760}" stroke-width="9.0"/>
        </g>

        <!-- Pale Dashed Lane Markings (#b9bec6) receding to VP -->
        <g stroke="#b9bec6" stroke-linecap="round" opacity="0.45">
            <line x1="${VP_X - 25}" y1="${VP_Y + 15}" x2="${VP_X - 32}" y2="${VP_Y + 45}" stroke-width="1.6"/>
            <line x1="${VP_X - 42}" y1="${VP_Y + 75}" x2="${VP_X - 54}" y2="${VP_Y + 125}" stroke-width="2.4"/>
            <line x1="${VP_X - 70}" y1="${VP_Y + 175}" x2="${VP_X - 90}" y2="${VP_Y + 250}" stroke-width="3.5"/>
            <line x1="${VP_X - 118}" y1="${VP_Y + 330}" x2="${VP_X - 150}" y2="${VP_Y + 440}" stroke-width="5.0"/>
        </g>

        <!-- The ONLY Strong Asphalt Reflection: One Soft Elongated Amber Streak (#f2a93b) beneath the lamp -->
        <g filter="url(#puddleBlur)">
            <polygon points="220,${VP_Y} 260,${VP_Y} 325,${H} 200,${H}" fill="url(#asphaltAmberStreak)"/>
            <polygon points="232,${VP_Y + 20} 248,${VP_Y + 20} 280,${H} 235,${H}" fill="url(#asphaltAmberStreak)" opacity="0.8"/>
        </g>

        <!-- Horizontal Wet Water Glints breaking up the amber reflection streak -->
        <g stroke="#f2a93b" stroke-linecap="round" opacity="0.45">
            <line x1="215" y1="540" x2="265" y2="540" stroke-width="1.8"/>
            <line x1="210" y1="620" x2="275" y2="620" stroke-width="2.2"/>
            <line x1="205" y1="715" x2="288" y2="715" stroke-width="2.8"/>
            <line x1="198" y1="835" x2="305" y2="835" stroke-width="3.4"/>
            <line x1="190" y1="975" x2="320" y2="975" stroke-width="4.0"/>
            <line x1="180" y1="1135" x2="335" y2="1135" stroke-width="4.8"/>
        </g>

        <!-- Two Faint Soft Elliptical Puddle Glows (low opacity) -->
        <!-- Puddle 1: Warm Amber (#f2a93b, near lamp/curb) -->
        <g filter="url(#puddleBlur)">
            <ellipse cx="235" cy="740" rx="65" ry="16" fill="#f2a93b" opacity="0.22"/>
            <ellipse cx="235" cy="740" rx="38" ry="8" fill="#ffe299" opacity="0.20"/>
        </g>
        <ellipse cx="235" cy="740" rx="55" ry="12" fill="none" stroke="#f2a93b" stroke-width="1.2" opacity="0.25"/>

        <!-- Puddle 2: Desaturated Teal (#4e8a86, mid-left sidewalk base) -->
        <g filter="url(#puddleBlur)">
            <ellipse cx="145" cy="880" rx="80" ry="18" fill="#4e8a86" opacity="0.18"/>
            <ellipse cx="145" cy="880" rx="45" ry="9" fill="#78b5b1" opacity="0.16"/>
        </g>
        <ellipse cx="145" cy="880" rx="68" ry="14" fill="none" stroke="#4e8a86" stroke-width="1.2" opacity="0.22"/>

        <!-- Round Cast-Iron Sewer Manhole Cover on Left Foreground (x: 215, y: 840) -->
        <g transform="translate(215, 840)">
            <ellipse cx="0" cy="0" rx="46" ry="18" fill="#141822" stroke="#1c1f2e" stroke-width="3.5"/>
            <ellipse cx="0" cy="0" rx="36" ry="14" fill="#1c222e" stroke="#2b3345" stroke-width="2.5"/>
            <!-- Texture ribs -->
            <line x1="-30" y1="0" x2="30" y2="0" stroke="#1c1f2e" stroke-width="2.5"/>
            <line x1="0" y1="-12" x2="0" y2="12" stroke="#1c1f2e" stroke-width="2.5"/>
            <line x1="-22" y1="-8" x2="22" y2="8" stroke="#1c1f2e" stroke-width="2"/>
            <line x1="-22" y1="8" x2="22" y2="-8" stroke="#1c1f2e" stroke-width="2"/>
            <!-- Wet specular rim highlight caught in amber street lamp -->
            <path d="M-42,2 Q0,18 42,2" stroke="#f2a93b" stroke-width="1.8" fill="none" opacity="0.55"/>
        </g>

        <!-- Volumetric Steam Wisps rising from Manhole -->
        <g filter="url(#steamBlur)">
            <ellipse cx="215" cy="815" rx="38" ry="26" fill="url(#steamGrad)"/>
            <ellipse cx="230" cy="755" rx="54" ry="40" fill="url(#steamGrad)" opacity="0.88"/>
            <ellipse cx="248" cy="685" rx="68" ry="50" fill="url(#steamGrad)" opacity="0.70"/>
            <!-- Amber edge highlight from sodium lamp on steam -->
            <ellipse cx="240" cy="740" rx="34" ry="26" fill="#f2a93b" opacity="0.22"/>
        </g>

        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <!-- LAYER 4: BAKERY WARM AMBER LIGHT SPILL ACROSS BOTTOM FOREGROUND      -->
        <!-- (As if from a cozy bakery behind the camera)                        -->
        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <polygon points="0,1020 ${W},1020 ${W},${H} 0,${H}" fill="url(#bakeryLightSpill)"/>

        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <!-- LAYER 5: THIN SPARSE PALE BLUE-GRAY RAIN STREAKS (-14 deg)          -->
        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <g stroke="#8a99a8" stroke-width="1.3" stroke-linecap="round" opacity="0.26">
            ${Array.from({ length: 75 }, (_, i) => {
                const rx = 15 + ((i * 79) % 690);
                const ry = 25 + ((i * 103) % 1230);
                const len = 14 + (i % 10);
                return `<line x1="${rx}" y1="${ry}" x2="${rx + 3.5}" y2="${ry + len}"/>`;
            }).join('\n            ')}
        </g>

        <!-- Sparse slightly closer rain drops -->
        <g stroke="#b0c0ce" stroke-width="1.8" stroke-linecap="round" opacity="0.38">
            ${Array.from({ length: 30 }, (_, i) => {
                const rx = 30 + ((i * 137) % 660);
                const ry = 40 + ((i * 163) % 1200);
                const len = 22 + (i % 14);
                return `<line x1="${rx}" y1="${ry}" x2="${rx + 5.5}" y2="${ry + len}"/>`;
            }).join('\n            ')}
        </g>

    </svg>`;
}

function render() {
    console.log("Generating old-town quiet street background (PROMPT B)...");
    const svg = generateOldTownStreetSvg();
    fs.writeFileSync(RAW_SVG_PATH, svg, 'utf-8');

    const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
    const pngData = resvg.render().asPng();

    fs.writeFileSync(OUT_PATH, pngData);
    fs.writeFileSync(CINEMATIC_PATH, pngData);
    console.log(`[OK] Saved to: ${OUT_PATH} (${pngData.length} bytes)`);
    console.log(`[OK] Saved to: ${CINEMATIC_PATH} (${pngData.length} bytes)`);
}

render();
