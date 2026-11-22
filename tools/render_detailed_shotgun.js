// tools/render_detailed_shotgun.js
const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

function buildShotgunSvg(w = 640, h = 220) {
    return `
<svg width="${w}" height="${h}" viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Walnut Stock Gradient -->
    <linearGradient id="walnutWood" x1="0%" y1="20%" x2="10%" y2="100%">
      <stop offset="0%" stop-color="#963f16"/>
      <stop offset="25%" stop-color="#ba531e"/>
      <stop offset="55%" stop-color="#7a2e0e"/>
      <stop offset="85%" stop-color="#4e1a06"/>
      <stop offset="100%" stop-color="#2d0e03"/>
    </linearGradient>

    <!-- Stock Highlight Streak -->
    <linearGradient id="woodHighlight" x1="0%" y1="0%" x2="100%" y2="10%">
      <stop offset="0%" stop-color="#ea7a38" stop-opacity="0.8"/>
      <stop offset="50%" stop-color="#f59e0b" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#963f16" stop-opacity="0"/>
    </linearGradient>

    <!-- Blued Steel Cylindrical Barrels -->
    <linearGradient id="barrelSteelTop" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="12%" stop-color="#475569"/>
      <stop offset="26%" stop-color="#94a3b8"/>
      <stop offset="42%" stop-color="#f1f5f9"/>
      <stop offset="60%" stop-color="#64748b"/>
      <stop offset="85%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>

    <linearGradient id="barrelSteelBot" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="15%" stop-color="#334155"/>
      <stop offset="35%" stop-color="#64748b"/>
      <stop offset="55%" stop-color="#cbd5e1"/>
      <stop offset="75%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#090d16"/>
    </linearGradient>

    <!-- Case-Hardened / Engraved Receiver -->
    <linearGradient id="receiverMetal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#475569"/>
      <stop offset="25%" stop-color="#64748b"/>
      <stop offset="45%" stop-color="#334155"/>
      <stop offset="70%" stop-color="#475569"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>

    <!-- Polished Brass Elements -->
    <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="35%" stop-color="#facc15"/>
      <stop offset="70%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#854d0e"/>
    </linearGradient>

    <!-- Rubber Buttplate -->
    <linearGradient id="buttplate" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#18181b"/>
      <stop offset="50%" stop-color="#27272a"/>
      <stop offset="100%" stop-color="#09090b"/>
    </linearGradient>

    <!-- Checkered Grip Pattern -->
    <pattern id="checkering" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="5" stroke="#381204" stroke-width="1.0"/>
      <line x1="0" y1="0" x2="5" y2="0" stroke="#381204" stroke-width="1.0"/>
    </pattern>
  </defs>

  <g transform="translate(15, 20)">
    <!-- 1. BUTTSTOCK -->
    <!-- Recoil Butt Pad -->
    <path d="M 12 58 C 18 88, 18 132, 8 162 L 22 158 C 30 128, 30 92, 26 62 Z" fill="url(#buttplate)" stroke="#09090b" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="19" cy="80" r="2.5" fill="#71717a" stroke="#09090b" stroke-width="1"/>
    <circle cx="15" cy="140" r="2.5" fill="#71717a" stroke="#09090b" stroke-width="1"/>

    <!-- Main Walnut Stock with ergonomic contours -->
    <path d="M 26 62 
             C 70 65, 120 74, 185 86
             L 205 92 
             L 205 130
             L 182 130
             C 170 138, 158 150, 142 155
             C 120 162, 70 164, 22 158
             C 30 128, 30 92, 26 62 Z" 
          fill="url(#walnutWood)" stroke="#151922" stroke-width="3.5" stroke-linejoin="round"/>

    <!-- Wood Grain Curves -->
    <path d="M 32 75 C 75 78, 125 88, 175 100" fill="none" stroke="url(#woodHighlight)" stroke-width="4.5" stroke-linecap="round" opacity="0.85"/>
    <path d="M 38 96 C 80 104, 120 116, 162 122" fill="none" stroke="#381204" stroke-width="2.2" opacity="0.55"/>
    <path d="M 42 122 C 78 130, 110 140, 138 146" fill="none" stroke="#381204" stroke-width="2.2" opacity="0.55"/>

    <!-- Pistol Grip Checkered Inset -->
    <path d="M 148 112 C 160 115, 175 120, 182 128 L 175 144 C 160 146, 148 138, 142 126 Z" fill="#8c330e" stroke="#381204" stroke-width="1.5"/>
    <path d="M 148 112 C 160 115, 175 120, 182 128 L 175 144 C 160 146, 148 138, 142 126 Z" fill="url(#checkering)" opacity="0.9"/>

    <!-- Inset Brass Monogram Shield -->
    <path d="M 85 108 L 94 108 C 94 118, 85 123, 85 123 C 85 123, 76 118, 76 108 Z" fill="url(#brassGrad)" stroke="#151922" stroke-width="1.5"/>
    <circle cx="85" cy="114" r="1.5" fill="#451a03"/>

    <!-- 2. TRIGGER GUARD & TRIGGERS -->
    <path d="M 180 128 C 190 152, 215 152, 225 132 L 235 132 C 224 162, 182 160, 172 130 Z" fill="#0f172a" stroke="#151922" stroke-width="2.8"/>
    <!-- Highlight on bottom of trigger guard -->
    <path d="M 185 145 C 196 156, 212 156, 222 142" fill="none" stroke="#475569" stroke-width="1.2"/>
    <!-- Twin Triggers (Front & Rear) -->
    <path d="M 200 132 C 200 142, 206 146, 208 147 C 207 141, 204 136, 204 132 Z" fill="url(#brassGrad)" stroke="#151922" stroke-width="1.5"/>
    <path d="M 212 132 C 212 140, 217 144, 219 145 C 218 139, 216 135, 216 132 Z" fill="url(#brassGrad)" stroke="#151922" stroke-width="1.5"/>

    <!-- 3. STEEL RECEIVER & ACTION -->
    <!-- Receiver Box -->
    <path d="M 198 88 L 285 92 L 285 132 L 202 132 Z" fill="url(#receiverMetal)" stroke="#151922" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Receiver Top Bevel Highlight -->
    <line x1="202" y1="90" x2="284" y2="94" stroke="#94a3b8" stroke-width="1.5"/>
    <!-- Receiver Decorative Inset Border -->
    <path d="M 205 96 L 278 99 L 278 126 L 208 126 Z" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="14 3 4 3" opacity="0.8"/>
    
    <!-- Top Break Thumb Lever -->
    <path d="M 206 88 C 204 78, 200 70, 196 66 C 200 66, 208 74, 212 88 Z" fill="#475569" stroke="#0f172a" stroke-width="2"/>
    <line x1="198" y1="72" x2="204" y2="76" stroke="#cbd5e1" stroke-width="1.2"/>
    <line x1="200" y1="76" x2="206" y2="80" stroke="#cbd5e1" stroke-width="1.2"/>

    <!-- External Knurled Hammer -->
    <path d="M 200 86 C 194 80, 192 72, 195 68 C 198 68, 202 75, 204 84 Z" fill="#334155" stroke="#0f172a" stroke-width="2"/>
    <circle cx="194" cy="70" r="2.5" fill="#94a3b8" stroke="#151922" stroke-width="1"/>

    <!-- Hinge Pin / Pivot Trunnion -->
    <circle cx="270" cy="122" r="5.5" fill="url(#brassGrad)" stroke="#151922" stroke-width="2"/>
    <circle cx="270" cy="122" r="2" fill="#451a03"/>

    <!-- Scrollwork Engravings on Receiver -->
    <path d="M 215 106 C 230 102, 245 118, 260 110" fill="none" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M 220 114 C 235 110, 245 122, 255 116" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round"/>

    <!-- 4. FOREND (WOODEN HANDGUARD) -->
    <path d="M 285 108 L 415 110 C 418 110, 420 114, 416 118 C 395 129, 320 134, 285 132 Z" fill="url(#walnutWood)" stroke="#151922" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 300 114 L 398 116 C 390 123, 325 128, 300 126 Z" fill="url(#checkering)" opacity="0.85"/>
    <!-- Forend Release Latch -->
    <rect x="345" y="122" width="14" height="4" rx="1.5" fill="url(#receiverMetal)" stroke="#151922" stroke-width="1"/>
    <circle cx="352" cy="124" r="1" fill="#94a3b8"/>

    <!-- 5. TWIN BARRELS -->
    <!-- Bottom Barrel -->
    <path d="M 285 106 L 590 106 L 590 120 L 285 120 Z" fill="url(#barrelSteelBot)" stroke="#151922" stroke-width="3"/>
    <line x1="285" y1="113" x2="590" y2="113" stroke="#94a3b8" stroke-width="1.8" opacity="0.8"/>

    <!-- Top Barrel -->
    <path d="M 285 92 L 590 92 L 590 106 L 285 106 Z" fill="url(#barrelSteelTop)" stroke="#151922" stroke-width="3"/>
    <!-- Sharp Specular Highlight streak -->
    <line x1="285" y1="96" x2="588" y2="96" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.95"/>
    <line x1="285" y1="99" x2="588" y2="99" stroke="#cbd5e1" stroke-width="1.6" opacity="0.6"/>

    <!-- Ventilated Top Rib -->
    <rect x="285" y="88" width="305" height="4" fill="#1e293b" stroke="#151922" stroke-width="1.5"/>
    <!-- Rib vents -->
    <g fill="#0f172a">
      <rect x="310" y="89" width="12" height="2" rx="1"/>
      <rect x="340" y="89" width="12" height="2" rx="1"/>
      <rect x="370" y="89" width="12" height="2" rx="1"/>
      <rect x="400" y="89" width="12" height="2" rx="1"/>
      <rect x="430" y="89" width="12" height="2" rx="1"/>
      <rect x="460" y="89" width="12" height="2" rx="1"/>
      <rect x="490" y="89" width="12" height="2" rx="1"/>
      <rect x="520" y="89" width="12" height="2" rx="1"/>
      <rect x="550" y="89" width="12" height="2" rx="1"/>
    </g>

    <!-- Barrel Monobloc Join Collar -->
    <rect x="285" y="91" width="10" height="30" fill="#1e293b" stroke="#151922" stroke-width="2"/>

    <!-- Muzzle Crown & Front Bead Sight -->
    <path d="M 590 88 L 594 88 L 594 120 L 590 120 Z" fill="#0f172a" stroke="#151922" stroke-width="2"/>
    <ellipse cx="594" cy="99" rx="2" ry="5" fill="#050811"/>
    <ellipse cx="594" cy="113" rx="2" ry="5" fill="#050811"/>

    <!-- Brass Bead Sight -->
    <circle cx="586" cy="86" r="3.5" fill="url(#brassGrad)" stroke="#151922" stroke-width="1.5"/>
    <!-- Golden Star Glint -->
    <path d="M 586 76 L 588 83 L 595 86 L 588 89 L 586 96 L 584 89 L 577 86 L 584 83 Z" fill="#fef08a" opacity="0.95"/>
    <circle cx="586" cy="86" r="1.5" fill="#ffffff"/>
  </g>
</svg>
`;
}

function main() {
    const svg = buildShotgunSvg();
    const resvg = new Resvg(svg, { fitTo: { mode: 'original' } });
    const png = resvg.render().asPng();
    const outPath = 'C:/Users/MadKalmar/.gemini/antigravity/brain/7fd65260-c38b-46ae-95a1-75d5add19831/detailed_shotgun_preview.png';
    fs.writeFileSync(outPath, png);
    console.log('Saved detailed shotgun preview to:', outPath);

    // Also save in assets/level_bakery/l5_detailed_shotgun.png so other tools can use it!
    fs.writeFileSync(path.resolve(__dirname, '../assets/level_bakery/l5_detailed_shotgun.png'), png);
}

main();
