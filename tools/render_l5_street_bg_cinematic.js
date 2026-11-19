// tools/render_l5_street_bg_cinematic.js
// Ultra-rich 9:16 cinematic street background plate for Level 5
// Follows all prompt specs: 720x1280, VP at (330, 512), wet asphalt mirror,
// neon-noir teal/magenta/amber grade, top 15% dark for HUD, bottom-right clear for Bob.

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const RAW_SVG_PATH = path.resolve(__dirname, 'l5_street_bg_raw.svg');
const OUT_PATH = path.resolve(__dirname, '../assets/level_bakery/l5_street_bg.png');
const CINEMATIC_PATH = path.resolve(__dirname, '../assets/level_bakery/l5_street_bg_cinematic.png');

const W = 720;
const H = 1280;
const VP_X = 330;
const VP_Y = 512; // 40% of 1280 = 512

function generateStreetSvg() {
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <!-- Glow & Blur Filters -->
            <filter id="glowHeavyMagenta" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b1"/>
                <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="b2"/>
                <feGaussianBlur in="SourceGraphic" stdDeviation="28" result="b3"/>
                <feMerge>
                    <feMergeNode in="b3"/>
                    <feMergeNode in="b2"/>
                    <feMergeNode in="b1"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>
            
            <filter id="glowHeavyCyan" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b1"/>
                <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b2"/>
                <feGaussianBlur in="SourceGraphic" stdDeviation="30" result="b3"/>
                <feMerge>
                    <feMergeNode in="b3"/>
                    <feMergeNode in="b2"/>
                    <feMergeNode in="b1"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>

            <filter id="glowHeavyAmber" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b1"/>
                <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="b2"/>
                <feGaussianBlur in="SourceGraphic" stdDeviation="36" result="b3"/>
                <feMerge>
                    <feMergeNode in="b3"/>
                    <feMergeNode in="b2"/>
                    <feMergeNode in="b1"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>

            <filter id="asphaltSmear" x="-50%" y="-20%" width="200%" height="140%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="22 4"/>
            </filter>

            <filter id="heavyMist" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="32"/>
            </filter>

            <filter id="subtleMist" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="16"/>
            </filter>

            <!-- Background & Depth Gradients -->
            <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#020306"/>
                <stop offset="15%" stop-color="#05080e"/>
                <stop offset="35%" stop-color="#080e18"/>
                <stop offset="65%" stop-color="#0c1626"/>
                <stop offset="100%" stop-color="#111f33"/>
            </linearGradient>

            <linearGradient id="asphaltGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#0b1019"/>
                <stop offset="18%" stop-color="#0d131f"/>
                <stop offset="45%" stop-color="#090d15"/>
                <stop offset="75%" stop-color="#06090f"/>
                <stop offset="100%" stop-color="#04060a"/>
            </linearGradient>

            <linearGradient id="sidewalkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0a0f17"/>
                <stop offset="70%" stop-color="#141d2c"/>
                <stop offset="100%" stop-color="#1a273b"/>
            </linearGradient>

            <!-- Sodium Lamp Cone -->
            <linearGradient id="lampCone" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#ffbe3d" stop-opacity="0.55"/>
                <stop offset="25%" stop-color="#ffb32b" stop-opacity="0.32"/>
                <stop offset="60%" stop-color="#ffa01a" stop-opacity="0.14"/>
                <stop offset="100%" stop-color="#ff8c00" stop-opacity="0.0"/>
            </linearGradient>

            <!-- Wet Smeared Reflection Gradients -->
            <linearGradient id="smearMagenta" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#ff1a8c" stop-opacity="0.75"/>
                <stop offset="20%" stop-color="#ff2e99" stop-opacity="0.48"/>
                <stop offset="55%" stop-color="#e60073" stop-opacity="0.22"/>
                <stop offset="85%" stop-color="#b30059" stop-opacity="0.08"/>
                <stop offset="100%" stop-color="#ff1a8c" stop-opacity="0.0"/>
            </linearGradient>

            <linearGradient id="smearCyan" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#00f2ff" stop-opacity="0.80"/>
                <stop offset="25%" stop-color="#1ae7ff" stop-opacity="0.52"/>
                <stop offset="60%" stop-color="#00bcd4" stop-opacity="0.25"/>
                <stop offset="88%" stop-color="#00838f" stop-opacity="0.08"/>
                <stop offset="100%" stop-color="#00f2ff" stop-opacity="0.0"/>
            </linearGradient>

            <linearGradient id="smearAmber" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#ffaa1a" stop-opacity="0.85"/>
                <stop offset="22%" stop-color="#ffb833" stop-opacity="0.55"/>
                <stop offset="58%" stop-color="#ff9900" stop-opacity="0.26"/>
                <stop offset="88%" stop-color="#e67300" stop-opacity="0.09"/>
                <stop offset="100%" stop-color="#ffaa1a" stop-opacity="0.0"/>
            </linearGradient>

            <!-- Volumetric Steam Gradients -->
            <radialGradient id="steamBall" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.50"/>
                <stop offset="40%" stop-color="#b8e2ff" stop-opacity="0.28"/>
                <stop offset="75%" stop-color="#66b3ff" stop-opacity="0.10"/>
                <stop offset="100%" stop-color="#3399ff" stop-opacity="0.0"/>
            </radialGradient>
        </defs>

        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <!-- LAYER 0: NIGHT SKY & DISTANT HIGH-RISE METROPOLIS                   -->
        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <rect width="${W}" height="${H}" fill="url(#skyGrad)"/>

        <!-- Top 15% (y: 0..192) kept dark and clean for HUD Timer "45.0s" -->
        <rect width="${W}" height="200" fill="#020306" opacity="0.6"/>

        <!-- Distant Silhouette Towers (Far Horizon) -->
        <polygon points="350,110 405,110 405,${VP_Y} 350,${VP_Y}" fill="#080c14"/>
        <polygon points="400,140 455,140 455,${VP_Y} 400,${VP_Y}" fill="#0a0f19"/>
        <polygon points="450,180 500,180 500,${VP_Y} 450,${VP_Y}" fill="#070b12"/>
        <polygon points="260,130 320,130 320,${VP_Y} 260,${VP_Y}" fill="#090e17"/>
        <polygon points="205,160 265,160 265,${VP_Y} 205,${VP_Y}" fill="#0b111c"/>
        <polygon points="150,190 210,190 210,${VP_Y} 150,${VP_Y}" fill="#070b13"/>

        <!-- Rooftop Radio Towers & Warning Beacons -->
        <line x1="380" y1="65" x2="380" y2="110" stroke="#141c2c" stroke-width="2.2"/>
        <line x1="375" y1="85" x2="385" y2="85" stroke="#141c2c" stroke-width="1.8"/>
        <line x1="372" y1="100" x2="388" y2="100" stroke="#141c2c" stroke-width="1.8"/>
        <circle cx="380" cy="65" r="3" fill="#ff1f3d" opacity="0.95"/>
        <circle cx="380" cy="65" r="8" fill="#ff1f3d" opacity="0.25" filter="url(#subtleMist)"/>

        <line x1="235" y1="105" x2="235" y2="160" stroke="#141c2c" stroke-width="2.2"/>
        <circle cx="235" cy="105" r="2.8" fill="#ff1f3d" opacity="0.90"/>

        <!-- Distant Glowing Office Windows (Fine clusters of amber, cyan and white) -->
        <g fill="#ffd766" opacity="0.55">
            <rect x="360" y="130" width="3.5" height="4.5"/><rect x="372" y="130" width="3.5" height="4.5"/><rect x="384" y="130" width="3.5" height="4.5"/>
            <rect x="360" y="145" width="3.5" height="4.5"/><rect x="384" y="145" width="3.5" height="4.5"/><rect x="396" y="145" width="3.5" height="4.5"/>
            <rect x="372" y="160" width="3.5" height="4.5"/><rect x="384" y="160" width="3.5" height="4.5"/>
            <rect x="360" y="175" width="3.5" height="4.5"/><rect x="372" y="175" width="3.5" height="4.5"/><rect x="396" y="175" width="3.5" height="4.5"/>
            <rect x="372" y="190" width="3.5" height="4.5"/><rect x="384" y="190" width="3.5" height="4.5"/>
            <rect x="360" y="205" width="3.5" height="4.5"/><rect x="396" y="205" width="3.5" height="4.5"/>
            <rect x="412" y="160" width="3.5" height="4.5"/><rect x="432" y="160" width="3.5" height="4.5"/>
            <rect x="422" y="175" width="3.5" height="4.5"/><rect x="442" y="175" width="3.5" height="4.5"/>
            <rect x="412" y="190" width="3.5" height="4.5"/><rect x="432" y="190" width="3.5" height="4.5"/>
            <rect x="422" y="205" width="3.5" height="4.5"/>
            <rect x="270" y="150" width="3.5" height="4.5"/><rect x="290" y="150" width="3.5" height="4.5"/>
            <rect x="280" y="165" width="3.5" height="4.5"/><rect x="300" y="165" width="3.5" height="4.5"/>
            <rect x="270" y="180" width="3.5" height="4.5"/><rect x="290" y="180" width="3.5" height="4.5"/>
            <rect x="280" y="195" width="3.5" height="4.5"/><rect x="300" y="195" width="3.5" height="4.5"/>
        </g>
        <g fill="#4deeea" opacity="0.45">
            <rect x="396" y="130" width="3.5" height="4.5"/><rect x="372" y="145" width="3.5" height="4.5"/>
            <rect x="360" y="160" width="3.5" height="4.5"/><rect x="396" y="160" width="3.5" height="4.5"/>
            <rect x="384" y="175" width="3.5" height="4.5"/>
            <rect x="422" y="160" width="3.5" height="4.5"/><rect x="412" y="175" width="3.5" height="4.5"/>
            <rect x="280" y="150" width="3.5" height="4.5"/><rect x="300" y="150" width="3.5" height="4.5"/>
            <rect x="270" y="165" width="3.5" height="4.5"/><rect x="290" y="195" width="3.5" height="4.5"/>
        </g>

        <!-- Volumetric Horizon Fog & Distant Street Haze (separating background from midground) -->
        <ellipse cx="${VP_X}" cy="${VP_Y - 25}" rx="260" ry="90" fill="#142133" opacity="0.65" filter="url(#heavyMist)"/>
        <ellipse cx="${VP_X - 70}" cy="${VP_Y - 10}" rx="160" ry="60" fill="#ff1a8c" opacity="0.18" filter="url(#heavyMist)"/>
        <ellipse cx="${VP_X + 80}" cy="${VP_Y - 15}" rx="150" ry="55" fill="#00f2ff" opacity="0.20" filter="url(#heavyMist)"/>
        <ellipse cx="${VP_X + 15}" cy="${VP_Y}" rx="120" ry="45" fill="#ffaa1a" opacity="0.22" filter="url(#heavyMist)"/>

        <!-- Soft Distant Headlight Bokeh Circles -->
        <g opacity="0.55" filter="url(#subtleMist)">
            <circle cx="310" cy="498" r="16" fill="#ffe266"/>
            <circle cx="340" cy="495" r="20" fill="#ff2e63"/>
            <circle cx="365" cy="500" r="17" fill="#4fe3ff"/>
            <circle cx="275" cy="490" r="14" fill="#ffa726"/>
            <circle cx="385" cy="492" r="13" fill="#ff1a8c"/>
        </g>

        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <!-- LAYER 1: MIDGROUND STREET ARCHITECTURE & STOREFRONTS                -->
        <!-- Converges to Vanishing Point (VP_X=330, VP_Y=512)                   -->
        <!-- ═══════════════════════════════════════════════════════════════════ -->

        <!-- LEFT SIDE BUILDINGS -->
        <!-- Left Building Block A (Mid-depth: x 150..260) -->
        <polygon points="150,230 260,330 260,${VP_Y} 150,${VP_Y}" fill="#0d1420"/>
        <!-- Brick bands & window bays -->
        <polygon points="160,265 245,342 245,362 160,285" fill="#141e2e"/>
        <polygon points="160,305 245,382 245,402 160,325" fill="#141e2e"/>
        <!-- Amber & Teal warm window glow -->
        <polygon points="170,274 195,296 195,306 170,284" fill="#ffba33" opacity="0.75"/>
        <polygon points="208,308 230,328 230,338 208,318" fill="#00f2ff" opacity="0.65"/>
        <polygon points="180,322 205,344 205,354 180,332" fill="#ff2a85" opacity="0.70"/>

        <!-- Left Building Block B (Foreground Left: x 0..170) -->
        <polygon points="0,170 170,305 170,${VP_Y} 0,${VP_Y}" fill="#080c14"/>
        <polygon points="0,205 155,325 155,${VP_Y} 0,${VP_Y}" fill="#0b101a"/>
        <!-- Air conditioning unit on wall -->
        <polygon points="65,280 105,310 105,335 65,305" fill="#131c2a" stroke="#1f2c40" stroke-width="1.8"/>
        <line x1="75" y1="298" x2="98" y2="315" stroke="#2a3b54" stroke-width="1.5"/>
        <line x1="75" y1="305" x2="98" y2="322" stroke="#2a3b54" stroke-width="1.5"/>

        <!-- Fire Escape (Multi-tier steel stairs and railings) -->
        <g stroke="#05070a" stroke-width="3.5" fill="none">
            <!-- Platform 1 -->
            <polygon points="25,315 88,360 88,374 25,329" fill="#090d14" stroke="#172232" stroke-width="2"/>
            <line x1="25" y1="305" x2="88" y2="350" stroke="#172232" stroke-width="2"/>
            <line x1="25" y1="305" x2="25" y2="315"/>
            <line x1="45" y1="319" x2="45" y2="329"/>
            <line x1="68" y1="335" x2="68" y2="345"/>
            <line x1="88" y1="350" x2="88" y2="360"/>
            <!-- Stairs to Platform 2 -->
            <line x1="78" y1="374" x2="35" y2="425" stroke="#1e2c40" stroke-width="2.8"/>
            <!-- Platform 2 -->
            <polygon points="15,420 78,465 78,479 15,434" fill="#090d14" stroke="#172232" stroke-width="2"/>
            <line x1="15" y1="410" x2="78" y2="455" stroke="#172232" stroke-width="2"/>
            <line x1="15" y1="410" x2="15" y2="420"/>
            <line x1="35" y1="424" x2="35" y2="434"/>
            <line x1="58" y1="440" x2="58" y2="450"/>
            <line x1="78" y1="455" x2="78" y2="465"/>
        </g>

        <!-- RIGHT SIDE BUILDINGS (Receding to VP, kept low-clutter for Bob OTS overlay) -->
        <!-- Right Building Block A (Mid-depth: x 410..530) -->
        <polygon points="410,335 530,245 530,${VP_Y} 410,${VP_Y}" fill="#0c121d"/>
        <polygon points="425,350 515,282 515,302 425,370" fill="#131c2a"/>
        <polygon points="440,338 462,322 462,334 440,350" fill="#ffd566" opacity="0.65"/>
        <polygon points="475,312 498,295 498,307 475,324" fill="#00f2ff" opacity="0.55"/>

        <!-- Right Building Block B (Foreground Right: x 510..720) -->
        <polygon points="510,265 720,160 720,${VP_Y} 510,${VP_Y}" fill="#090d15"/>
        <!-- Rooftop Water Tank Silhouette -->
        <rect x="585" y="135" width="75" height="45" fill="#05080d"/>
        <polygon points="570,135 675,135 622,105" fill="#030508"/>

        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <!-- LAYER 2: VIBRANT NEON SIGNS & GLOWING ACCENTS                       -->
        <!-- ═══════════════════════════════════════════════════════════════════ -->

        <!-- SIGN 1 (Left): Tall Vertical Magenta Cyber Neon Sign -->
        <g transform="translate(110, 260)">
            <rect x="-16" y="0" width="32" height="155" rx="5" fill="#12040e" stroke="#2b0a21" stroke-width="2"/>
            <g stroke="#ff2a8d" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none" filter="url(#glowHeavyMagenta)">
                <!-- Abstract Glyph 1 -->
                <path d="M-8,16 L8,16 M0,16 L0,32 M-8,32 L8,32"/>
                <!-- Abstract Glyph 2 -->
                <path d="M-8,44 L8,44 L-5,62 L8,62"/>
                <!-- Abstract Glyph 3 (Circle with inner slash) -->
                <circle cx="0" cy="80" r="8.5"/>
                <line x1="-5" y1="85" x2="5" y2="75"/>
                <!-- Abstract Glyph 4 -->
                <path d="M-8,100 L3,100 L8,114 L-8,114 L0,128"/>
                <!-- Abstract Glyph 5 -->
                <path d="M-6,138 L6,138 M-6,145 L6,145"/>
            </g>
            <!-- Hot White Core for intense neon burn -->
            <g stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.95">
                <path d="M-8,16 L8,16 M0,16 L0,32 M-8,32 L8,32"/>
                <path d="M-8,44 L8,44 L-5,62 L8,62"/>
                <circle cx="0" cy="80" r="8.5"/>
                <path d="M-8,100 L3,100 L8,114 L-8,114 L0,128"/>
                <path d="M-6,138 L6,138 M-6,145 L6,145"/>
            </g>
        </g>

        <!-- SIGN 2 (Left Mid): Horizontal Cyan Kanji Neon Sign Bar -->
        <g transform="translate(170, 395)">
            <rect x="0" y="0" width="85" height="28" rx="4" fill="#031018" stroke="#07293b" stroke-width="2"/>
            <g stroke="#00f2ff" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round" fill="none" filter="url(#glowHeavyCyan)">
                <path d="M10,14 L26,14 M18,7 L18,21"/>
                <path d="M32,9 L46,9 L40,21"/>
                <path d="M52,7 L52,21 M52,14 L66,14 M66,7 L66,21"/>
                <circle cx="76" cy="14" r="4"/>
            </g>
            <g stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.95">
                <path d="M10,14 L26,14 M18,7 L18,21"/>
                <path d="M32,9 L46,9 L40,21"/>
                <path d="M52,7 L52,21 M52,14 L66,14 M66,7 L66,21"/>
            </g>
        </g>

        <!-- SIGN 3 (Right Mid): Warm Amber Diamond Neon Sign -->
        <g transform="translate(460, 355)">
            <polygon points="30,0 60,26 30,52 0,26" fill="#190e02" stroke="#3d2205" stroke-width="2"/>
            <g stroke="#ffaa1a" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round" fill="none" filter="url(#glowHeavyAmber)">
                <polygon points="30,8 50,26 30,44 10,26"/>
                <line x1="18" y1="26" x2="42" y2="26"/>
            </g>
            <polygon points="30,8 50,26 30,44 10,26" stroke="#fff4cc" stroke-width="1.2" fill="none" opacity="0.95"/>
        </g>

        <!-- Hanging Power Lines across the street with natural gravity sag -->
        <g stroke="#06090e" stroke-width="2.5" fill="none" opacity="0.90">
            <path d="M0,190 Q330,315 720,205"/>
            <path d="M0,210 Q335,340 720,230"/>
            <path d="M110,325 Q325,415 520,365"/>
            <path d="M70,355 Q275,435 450,400"/>
            <path d="M165,385 Q295,450 410,425"/>
        </g>

        <!-- Sodium Street Lamp on Left Sidewalk (Amber Volumetric Light Cone) -->
        <g>
            <!-- Heavy Goose-neck Steel Pole -->
            <path d="M190,${VP_Y} L190,385 Q190,330 225,330 L238,330" stroke="#141d2a" stroke-width="5.5" fill="none"/>
            <polygon points="230,330 250,330 255,340 225,340" fill="#1e2a3c"/>
            <!-- Sodium Lamp Core -->
            <ellipse cx="240" cy="340" rx="8" ry="4.5" fill="#ffffff" filter="url(#glowHeavyAmber)"/>
            <circle cx="240" cy="340" r="12" fill="#ffb833" opacity="0.85"/>
            <circle cx="240" cy="340" r="4" fill="#ffffff"/>

            <!-- Volumetric Light Cone cutting through the rain -->
            <polygon points="240,340 90,${H} 440,${H}" fill="url(#lampCone)" style="mix-blend-mode: screen;"/>

            <!-- Anamorphic Lens Flare Horizontal Streak -->
            <line x1="40" y1="340" x2="440" y2="340" stroke="#ffb833" stroke-width="2.2" opacity="0.75" filter="url(#subtleMist)"/>
            <line x1="110" y1="340" x2="370" y2="340" stroke="#ffffff" stroke-width="1.2" opacity="0.90"/>
        </g>

        <!-- Midground Props: Parked Car Silhouette & Trash Cans -->
        <!-- Parked Sedan Silhouette on Left Curb -->
        <g fill="#070b11">
            <path d="M92,488 Q118,460 155,460 Q182,460 198,488 Z"/>
            <path d="M97,486 Q118,464 150,464 Q178,464 193,486 Z" fill="#0e141f" opacity="0.8"/>
            <rect x="75" y="486" width="138" height="26" rx="4"/>
            <circle cx="104" cy="512" r="12" fill="#040608"/>
            <circle cx="184" cy="512" r="12" fill="#040608"/>
            <circle cx="104" cy="512" r="5.5" fill="#182230"/>
            <circle cx="184" cy="512" r="5.5" fill="#182230"/>
            <!-- Tail light red glow -->
            <rect x="73" y="491" width="5" height="7" rx="1.5" fill="#ff1f3d" filter="url(#glowHeavyMagenta)"/>
        </g>

        <!-- Metal Trash Cans on Left Sidewalk -->
        <g fill="#090d14" stroke="#141c28" stroke-width="1.8">
            <rect x="48" y="522" width="24" height="38" rx="2.5"/>
            <ellipse cx="60" cy="522" rx="12" ry="3.5"/>
            <polygon points="8,542 42,535 42,582 8,592" fill="#06090e"/>
        </g>

        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <!-- LAYER 3: WET BLACK ASPHALT GROUND PLANE & DIFFUSE MIRROR REFLECTIONS-->
        <!-- Ground plane starts at VP_Y (512) and extends to H (1280)           -->
        <!-- ═══════════════════════════════════════════════════════════════════ -->

        <!-- Base Dark Asphalt -->
        <polygon points="0,${VP_Y} ${W},${VP_Y} ${W},${H} 0,${H}" fill="url(#asphaltGrad)"/>

        <!-- Left Sidewalk & Curb Line (Perspective to VP_X, VP_Y) -->
        <polygon points="${VP_X - 105},${VP_Y} ${VP_X - 70},${VP_Y} 0,840 0,910" fill="url(#sidewalkGrad)"/>
        <line x1="${VP_X - 70}" y1="${VP_Y}" x2="0" y2="840" stroke="#223044" stroke-width="3"/>
        <line x1="${VP_X - 70}" y1="${VP_Y + 4}" x2="0" y2="844" stroke="#070a0e" stroke-width="2"/>

        <!-- Faded Road Markings (Perspective Dashed Yellow Highway Centerline) -->
        <g stroke="#ffea75" stroke-linecap="round" opacity="0.32">
            <line x1="${VP_X + 16}" y1="${VP_Y + 12}" x2="${VP_X + 24}" y2="${VP_Y + 45}" stroke-width="2.2"/>
            <line x1="${VP_X + 32}" y1="${VP_Y + 75}" x2="${VP_X + 46}" y2="${VP_Y + 130}" stroke-width="3.5"/>
            <line x1="${VP_X + 60}" y1="${VP_Y + 180}" x2="${VP_X + 82}" y2="${VP_Y + 265}" stroke-width="5.0"/>
            <line x1="${VP_X + 110}" y1="${VP_Y + 345}" x2="${VP_X + 148}" y2="${VP_Y + 475}" stroke-width="7.5"/>
            <line x1="${VP_X + 190}" y1="${VP_Y + 580}" x2="${VP_X + 250}" y2="${VP_Y + 760}" stroke-width="11.0"/>
        </g>

        <!-- WET ASPHALT MIRROR REFLECTIONS (Smeared Diffuse Glowing Columns) -->
        <!-- Smeared Magenta Reflection (Left Sign) -->
        <g filter="url(#asphaltSmear)">
            <polygon points="85,${VP_Y} 135,${VP_Y} 165,${H} 55,${H}" fill="url(#smearMagenta)"/>
            <polygon points="98,${VP_Y + 40} 122,${VP_Y + 40} 138,${H} 82,${H}" fill="url(#smearMagenta)" opacity="0.8"/>
        </g>

        <!-- Smeared Cyan Reflection (Mid-Left Sign) -->
        <g filter="url(#asphaltSmear)">
            <polygon points="175,${VP_Y} 225,${VP_Y} 265,${H} 135,${H}" fill="url(#smearCyan)"/>
            <polygon points="188,${VP_Y + 30} 212,${VP_Y + 30} 235,${H} 165,${H}" fill="url(#smearCyan)" opacity="0.85"/>
        </g>

        <!-- Smeared Amber Reflection (Sodium Street Lamp) -->
        <g filter="url(#asphaltSmear)">
            <polygon points="220,${VP_Y} 260,${VP_Y} 330,${H} 190,${H}" fill="url(#smearAmber)"/>
            <polygon points="232,${VP_Y + 15} 248,${VP_Y + 15} 290,${H} 225,${H}" fill="url(#smearAmber)" opacity="0.9"/>
        </g>

        <!-- Smeared Amber Reflection (Right Sign) -->
        <g filter="url(#asphaltSmear)">
            <polygon points="450,${VP_Y} 490,${VP_Y} 555,${H} 420,${H}" fill="url(#smearAmber)" opacity="0.55"/>
        </g>

        <!-- Horizontal Specular Wet Water Ripple Lines (Breaking up the mirror) -->
        <g stroke-linecap="round" opacity="0.55">
            <!-- Magenta wet glints -->
            <line x1="85" y1="580" x2="145" y2="580" stroke="#ff80bf" stroke-width="1.8"/>
            <line x1="75" y1="670" x2="155" y2="670" stroke="#ff80bf" stroke-width="2.2"/>
            <line x1="70" y1="780" x2="165" y2="780" stroke="#ff80bf" stroke-width="2.5"/>
            <line x1="60" y1="910" x2="175" y2="910" stroke="#ff80bf" stroke-width="3.2"/>
            <line x1="50" y1="1060" x2="185" y2="1060" stroke="#ff80bf" stroke-width="4.0"/>
            <line x1="40" y1="1200" x2="195" y2="1200" stroke="#ff80bf" stroke-width="4.5"/>
            
            <!-- Cyan wet glints -->
            <line x1="170" y1="550" x2="235" y2="550" stroke="#80f5ff" stroke-width="1.8"/>
            <line x1="165" y1="640" x2="245" y2="640" stroke="#80f5ff" stroke-width="2.2"/>
            <line x1="160" y1="740" x2="255" y2="740" stroke="#80f5ff" stroke-width="2.8"/>
            <line x1="150" y1="860" x2="265" y2="860" stroke="#80f5ff" stroke-width="3.5"/>
            <line x1="140" y1="1000" x2="275" y2="1000" stroke="#80f5ff" stroke-width="4.2"/>
            <line x1="130" y1="1160" x2="290" y2="1160" stroke="#80f5ff" stroke-width="5.0"/>

            <!-- Amber sodium wet glints -->
            <line x1="215" y1="535" x2="270" y2="535" stroke="#ffe080" stroke-width="2.0"/>
            <line x1="210" y1="610" x2="280" y2="610" stroke="#ffe080" stroke-width="2.5"/>
            <line x1="205" y1="710" x2="295" y2="710" stroke="#ffe080" stroke-width="3.2"/>
            <line x1="195" y1="830" x2="310" y2="830" stroke="#ffe080" stroke-width="4.0"/>
            <line x1="185" y1="970" x2="325" y2="970" stroke="#ffe080" stroke-width="4.8"/>
            <line x1="175" y1="1130" x2="340" y2="1130" stroke="#ffe080" stroke-width="5.5"/>
        </g>

        <!-- Round Cast-Iron Sewer Manhole Cover on Left Foreground (x: 215, y: 840) -->
        <g transform="translate(215, 840)">
            <ellipse cx="0" cy="0" rx="46" ry="18" fill="#06090e" stroke="#16202c" stroke-width="3.5"/>
            <ellipse cx="0" cy="0" rx="36" ry="14" fill="#0b111a" stroke="#223247" stroke-width="2.5"/>
            <!-- Texture ribs -->
            <line x1="-30" y1="0" x2="30" y2="0" stroke="#16202c" stroke-width="2.5"/>
            <line x1="0" y1="-12" x2="0" y2="12" stroke="#16202c" stroke-width="2.5"/>
            <line x1="-22" y1="-8" x2="22" y2="8" stroke="#16202c" stroke-width="2"/>
            <line x1="-22" y1="8" x2="22" y2="-8" stroke="#16202c" stroke-width="2"/>
            <!-- Wet specular rim highlight -->
            <path d="M-42,2 Q0,18 42,2" stroke="#80bdff" stroke-width="2.0" fill="none" opacity="0.75"/>
        </g>

        <!-- Volumetric Illuminated Steam billowing from Manhole into the Cold Rain -->
        <g filter="url(#subtleMist)">
            <!-- Steam Puff 1 (Low core) -->
            <ellipse cx="215" cy="815" rx="40" ry="26" fill="url(#steamBall)"/>
            <!-- Steam Puff 2 (Rising and expanding right) -->
            <ellipse cx="232" cy="755" rx="56" ry="40" fill="url(#steamBall)" opacity="0.9"/>
            <!-- Steam Puff 3 (Caught in sodium lamp light cone) -->
            <ellipse cx="250" cy="685" rx="72" ry="52" fill="url(#steamBall)" opacity="0.75"/>
            <!-- Amber lamp rim glow on steam -->
            <ellipse cx="242" cy="740" rx="38" ry="30" fill="#ffb833" opacity="0.25"/>
            <!-- Faint cyan cold ambient rim on steam -->
            <ellipse cx="210" cy="790" rx="30" ry="22" fill="#00f2ff" opacity="0.18"/>
        </g>

        <!-- ═══════════════════════════════════════════════════════════════════ -->
        <!-- LAYER 4: TWO-LAYER PROCEDURAL RAIN (Fine Drizzle + Near Streaks)    -->
        <!-- ═══════════════════════════════════════════════════════════════════ -->

        <!-- Layer A: Fine Distant Drizzle (Dense, semi-transparent) -->
        <g stroke="#99d6ff" stroke-width="1.3" stroke-linecap="round" opacity="0.30">
            ${Array.from({ length: 110 }, (_, i) => {
                const rx = 10 + ((i * 67) % 700);
                const ry = 15 + ((i * 91) % 1250);
                const len = 16 + (i % 14);
                return `<line x1="${rx}" y1="${ry}" x2="${rx + 4}" y2="${ry + len}"/>`;
            }).join('\n            ')}
        </g>

        <!-- Layer B: Foreground Bold Rain Streaks (Dynamic motion blur) -->
        <g stroke="#e6f5ff" stroke-width="2.4" stroke-linecap="round" opacity="0.52">
            ${Array.from({ length: 55 }, (_, i) => {
                const rx = 20 + ((i * 131) % 680);
                const ry = 30 + ((i * 157) % 1220);
                const len = 32 + (i % 26);
                return `<line x1="${rx}" y1="${ry}" x2="${rx + 8}" y2="${ry + len}"/>`;
            }).join('\n            ')}
        </g>

        <!-- Puddle Impact Splash Rings on the wet ground -->
        <g stroke="#cceeff" stroke-width="1.4" fill="none" opacity="0.45">
            <ellipse cx="145" cy="670" rx="8" ry="2.5"/>
            <ellipse cx="285" cy="735" rx="10" ry="3"/>
            <ellipse cx="395" cy="815" rx="9" ry="2.8"/>
            <ellipse cx="185" cy="915" rx="12" ry="3.8"/>
            <ellipse cx="325" cy="1005" rx="14" ry="4.5"/>
            <ellipse cx="115" cy="1115" rx="15" ry="5"/>
            <ellipse cx="265" cy="1195" rx="16" ry="5.5"/>
        </g>

    </svg>`;
}

function render() {
    console.log("Generating ultra-rich 9:16 cinematic street SVG plate...");
    const svg = generateStreetSvg();
    fs.writeFileSync(RAW_SVG_PATH, svg, 'utf-8');

    const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
    const pngData = resvg.render().asPng();

    fs.writeFileSync(OUT_PATH, pngData);
    fs.writeFileSync(CINEMATIC_PATH, pngData);
    console.log(`[OK] Saved to: ${OUT_PATH} (${pngData.length} bytes)`);
    console.log(`[OK] Saved to: ${CINEMATIC_PATH} (${pngData.length} bytes)`);
}

render();
