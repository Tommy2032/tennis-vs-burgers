// tools/render_film_fx.js
// Renders visual assets for the vintage film reel rewind transition and film aesthetic.
// Output directory: assets/cutscenes/film_fx/

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const OUT = path.join(__dirname, '..', 'assets', 'cutscenes', 'film_fx');
fs.mkdirSync(OUT, { recursive: true });

const CW = 720;
const CH = 1280;

function renderSvg(name, svgStr) {
    const resvg = new Resvg(svgStr, { fitTo: { mode: 'width', value: CW } });
    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();
    const filePath = path.join(OUT, `${name}.png`);
    fs.writeFileSync(filePath, pngBuffer);
    console.log(`Rendered: ${name}.png (${CW}x${CH})`);
}

// 1. FILM STRIP FRAME (720 x 1280)
// Authentic 35mm film strip with sprocket perforation and frame dividing bars.
function buildFilmStrip() {
    const margin = 72;
    const holeW = 34;
    const holeH = 24;
    const holeR = 6;
    const holePitch = 64;

    // Sprocket holes along left and right borders
    let holesLeft = '';
    let holesRight = '';
    for (let y = 16; y < CH; y += holePitch) {
        const xL = (margin - holeW) / 2;
        const xR = CW - margin + (margin - holeW) / 2;
        // Outer glow/shadow for physical depth of cut-out hole
        holesLeft += `
          <rect x="${xL}" y="${y}" width="${holeW}" height="${holeH}" rx="${holeR}" fill="#08080a"/>
          <rect x="${xL + 1}" y="${y + 1}" width="${holeW - 2}" height="${holeH - 2}" rx="${holeR - 1}" fill="#000000"/>
          <rect x="${xL + 2}" y="${y + 2}" width="${holeW - 4}" height="${holeH - 4}" rx="${holeR - 2}" fill="#141418"/>
          <!-- subtle edge highlight on perforation hole -->
          <line x1="${xL + 2}" y1="${y + holeH}" x2="${xL + holeW - 2}" y2="${y + holeH}" stroke="#3a3a44" stroke-width="1.2" opacity="0.6"/>
        `;
        holesRight += `
          <rect x="${xR}" y="${y}" width="${holeW}" height="${holeH}" rx="${holeR}" fill="#08080a"/>
          <rect x="${xR + 1}" y="${y + 1}" width="${holeW - 2}" height="${holeH - 2}" rx="${holeR - 1}" fill="#000000"/>
          <rect x="${xR + 2}" y="${y + 2}" width="${holeW - 4}" height="${holeH - 4}" rx="${holeR - 2}" fill="#141418"/>
          <line x1="${xR + 2}" y1="${y + holeH}" x2="${xR + holeW - 2}" y2="${y + holeH}" stroke="#3a3a44" stroke-width="1.2" opacity="0.6"/>
        `;
    }

    // Frame separator bars: height 36px at top (0), middle (622), and bottom (1244)
    const frameDividers = `
      <!-- Top Frame Divider -->
      <rect x="0" y="0" width="${CW}" height="36" fill="#0d0d12"/>
      <line x1="0" y1="36" x2="${CW}" y2="36" stroke="#262630" stroke-width="1.5"/>
      <text x="${CW / 2}" y="24" fill="#6a6a7c" font-family="monospace, sans-serif" font-weight="bold" font-size="13" letter-spacing="3" text-anchor="middle">
        • KODAK 5247 • SAFETY FILM • 13 NOV • [04]
      </text>

      <!-- Center Frame Divider -->
      <rect x="0" y="622" width="${CW}" height="36" fill="#0d0d12"/>
      <line x1="0" y1="622" x2="${CW}" y2="622" stroke="#262630" stroke-width="1.5"/>
      <line x1="0" y1="658" x2="${CW}" y2="658" stroke="#262630" stroke-width="1.5"/>
      <text x="${CW / 2}" y="646" fill="#6a6a7c" font-family="monospace, sans-serif" font-weight="bold" font-size="13" letter-spacing="3" text-anchor="middle">
        • MEMORY REEL • 13 NOV • [05] • 24 FPS
      </text>

      <!-- Bottom Frame Divider -->
      <rect x="0" y="1244" width="${CW}" height="36" fill="#0d0d12"/>
      <line x1="0" y1="1244" x2="${CW}" y2="1244" stroke="#262630" stroke-width="1.5"/>
      <text x="${CW / 2}" y="1268" fill="#6a6a7c" font-family="monospace, sans-serif" font-weight="bold" font-size="13" letter-spacing="3" text-anchor="middle">
        • ARCHIVE ROLL 09 • FLASHBACK • [06]
      </text>
    `;

    return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}">
      <!-- Left Film Strip Edge -->
      <rect x="0" y="0" width="${margin}" height="${CH}" fill="#0d0d12"/>
      <line x1="${margin}" y1="0" x2="${margin}" y2="${CH}" stroke="#262630" stroke-width="2"/>
      <line x1="${margin + 2}" y1="0" x2="${margin + 2}" y2="${CH}" stroke="#0a0a0e" stroke-width="1.5"/>
      ${holesLeft}

      <!-- Right Film Strip Edge -->
      <rect x="${CW - margin}" y="0" width="${margin}" height="${CH}" fill="#0d0d12"/>
      <line x1="${CW - margin}" y1="0" x2="${CW - margin}" y2="${CH}" stroke="#262630" stroke-width="2"/>
      <line x1="${CW - margin - 2}" y1="0" x2="${CW - margin - 2}" y2="${CH}" stroke="#0a0a0e" stroke-width="1.5"/>
      ${holesRight}

      <!-- Horizontal Frame Separators -->
      ${frameDividers}
    </svg>
    `;
}

// 2. FILM REWIND BLUR & SPEED STREAKS (720 x 1280)
function buildFilmRewindBlur() {
    let lines = '';
    // Generate vertical motion blur streak lines
    for (let i = 0; i < 90; i++) {
        const x = 70 + (i * 6.5) + (Math.sin(i * 9) * 4);
        const w = (i % 3 === 0) ? 2.5 : ((i % 2 === 0) ? 1.5 : 0.8);
        const op = 0.08 + (Math.sin(i * 13) * 0.5 + 0.5) * 0.22;
        const col = (i % 5 === 0) ? '#ffe0a0' : ((i % 7 === 0) ? '#ffb060' : '#ffffff');
        lines += `<line x1="${x}" y1="0" x2="${x}" y2="${CH}" stroke="${col}" stroke-width="${w}" opacity="${op.toFixed(2)}"/>`;
    }

    // Heavy vertical motion bands
    let bands = '';
    for (let b = 0; b < 6; b++) {
        const bx = 80 + b * 95;
        const bw = 50 + (b % 3) * 20;
        bands += `<rect x="${bx}" y="0" width="${bw}" height="${CH}" fill="#ffffff" opacity="0.04"/>`;
    }

    return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}">
      <defs>
        <linearGradient id="blurGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.35"/>
          <stop offset="25%" stop-color="#ffcc66" stop-opacity="0.15"/>
          <stop offset="50%" stop-color="#ffffff" stop-opacity="0.45"/>
          <stop offset="75%" stop-color="#ff9933" stop-opacity="0.20"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.35"/>
        </linearGradient>
      </defs>
      <!-- Overall ghosting bands -->
      ${bands}
      <!-- High-speed streak lines -->
      ${lines}
      <!-- Rapid rewind horizontal flash bar -->
      <rect x="0" y="580" width="${CW}" height="120" fill="url(#blurGrad)" opacity="0.30"/>
    </svg>
    `;
}

// 3. VINTAGE FILM GRAIN (720 x 1280)
function buildFilmGrain() {
    let dots = '';
    // Seeded pseudo-random generator for reproducible organic grain distribution
    let seed = 1234567;
    function rnd() {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
    }

    for (let i = 0; i < 4200; i++) {
        const x = Math.floor(rnd() * CW);
        const y = Math.floor(rnd() * CH);
        const r = 0.6 + rnd() * 1.4;
        const isWarm = rnd() > 0.65;
        const isBright = rnd() > 0.5;
        const fill = isBright ? (isWarm ? '#ffe8c2' : '#ffffff') : (isWarm ? '#3a2b1e' : '#111116');
        const op = (0.07 + rnd() * 0.16).toFixed(2);
        dots += `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${fill}" opacity="${op}"/>`;
    }

    return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}">
      ${dots}
    </svg>
    `;
}

// 4. VINTAGE FILM SCRATCHES & DUST (720 x 1280)
function buildFilmScratches() {
    // 5 classic vertical hairline scratch lines typical of 16mm/35mm projector gates
    const scratchLines = `
      <!-- Prominent projector gate scratch on right-center -->
      <path d="M 442 0 Q 441 320 443 640 T 442 1280" stroke="#f0e8d8" stroke-width="1.2" opacity="0.45"/>
      <path d="M 443 0 Q 442 320 444 640 T 443 1280" stroke="#1a1410" stroke-width="0.8" opacity="0.35"/>

      <!-- Faint green/cyan emulsion scrape -->
      <path d="M 218 0 Q 219 400 217 800 T 219 1280" stroke="#d5ecd5" stroke-width="0.9" opacity="0.30"/>

      <!-- Left gate scratch -->
      <path d="M 160 0 Q 159 500 161 900 T 160 1280" stroke="#e8dfd0" stroke-width="0.8" opacity="0.25"/>

      <!-- Far right scratch -->
      <path d="M 585 0 Q 587 350 584 750 T 586 1280" stroke="#f4efe6" stroke-width="1.0" opacity="0.35"/>
      <path d="M 586 0 Q 588 350 585 750 T 587 1280" stroke="#221a14" stroke-width="0.7" opacity="0.25"/>

      <!-- Center hairline scratch -->
      <path d="M 330 0 Q 329 450 331 920 T 330 1280" stroke="#ffffff" stroke-width="0.7" opacity="0.20"/>
    `;

    // Organic dust motes, hair lint fibers
    const dustMotes = `
      <!-- Curved hair fiber 1 -->
      <path d="M 180 340 Q 192 346 188 362 T 198 375" fill="none" stroke="#221a14" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
      <path d="M 180 340 Q 192 346 188 362 T 198 375" fill="none" stroke="#e8dec8" stroke-width="0.8" stroke-linecap="round" opacity="0.55"/>

      <!-- Curved hair fiber 2 -->
      <path d="M 510 820 Q 502 835 515 850" fill="none" stroke="#1e1812" stroke-width="1.6" stroke-linecap="round" opacity="0.60"/>

      <!-- Dust spots -->
      <ellipse cx="260" cy="180" rx="2.5" ry="1.8" fill="#201a14" opacity="0.7"/>
      <circle cx="262" cy="182" r="1.2" fill="#fff" opacity="0.4"/>

      <ellipse cx="480" cy="420" rx="3.0" ry="2.0" fill="#18120c" opacity="0.65"/>
      <circle cx="390" cy="740" r="2.2" fill="#241c16" opacity="0.6"/>
      <circle cx="150" cy="980" r="1.8" fill="#ffffff" opacity="0.5"/>
      <ellipse cx="560" cy="220" rx="2.2" ry="3.2" fill="#2a2018" opacity="0.6"/>
      <circle cx="310" cy="1120" r="2.5" fill="#140e0a" opacity="0.7"/>
      <ellipse cx="430" cy="950" rx="3.2" ry="1.5" fill="#f4ece0" opacity="0.55"/>
    `;

    return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}">
      ${scratchLines}
      ${dustMotes}
    </svg>
    `;
}

// 5. CELLULOID FILM BURN & LIGHT LEAK FLASH (720 x 1280)
function buildFilmBurn() {
    return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}">
      <defs>
        <!-- Intense organic warm light leak from top-right corner -->
        <radialGradient id="leakTopRight" cx="0.85" cy="0.15" r="0.75">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
          <stop offset="25%" stop-color="#fff0aa" stop-opacity="0.95"/>
          <stop offset="50%" stop-color="#ff9922" stop-opacity="0.75"/>
          <stop offset="75%" stop-color="#d63806" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>

        <!-- Secondary film melt bloom from left edge -->
        <radialGradient id="leakLeft" cx="0.10" cy="0.60" r="0.65">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/>
          <stop offset="30%" stop-color="#ffc855" stop-opacity="0.75"/>
          <stop offset="60%" stop-color="#ff5511" stop-opacity="0.50"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>

        <!-- Central exposure wash -->
        <linearGradient id="centerWash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff6d9" stop-opacity="0.6"/>
          <stop offset="50%" stop-color="#ffb84d" stop-opacity="0.4"/>
          <stop offset="100%" stop-color="#fff2c2" stop-opacity="0.5"/>
        </linearGradient>
      </defs>

      <rect width="${CW}" height="${CH}" fill="url(#centerWash)"/>
      <rect width="${CW}" height="${CH}" fill="url(#leakTopRight)"/>
      <rect width="${CW}" height="${CH}" fill="url(#leakLeft)"/>

      <!-- Organic melted edge blisters -->
      <path d="M 600 0 Q 520 180 620 280 T 720 340 L 720 0 Z" fill="#ffffff" opacity="0.85"/>
      <path d="M 0 520 Q 140 600 80 720 T 0 840 Z" fill="#ffffff" opacity="0.75"/>
    </svg>
    `;
}

// 6. VINTAGE PROJECTOR VIGNETTE & GATE MASK (720 x 1280)
function buildFilmVignette() {
    return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}">
      <defs>
        <!-- Soft projector lens radial falloff with warm aged tone -->
        <radialGradient id="vignetteGrad" cx="0.5" cy="0.5" r="0.62">
          <stop offset="0%" stop-color="#fffaee" stop-opacity="0"/>
          <stop offset="55%" stop-color="#fffaee" stop-opacity="0"/>
          <stop offset="78%" stop-color="#2a1e12" stop-opacity="0.45"/>
          <stop offset="92%" stop-color="#140d08" stop-opacity="0.82"/>
          <stop offset="100%" stop-color="#050302" stop-opacity="0.96"/>
        </radialGradient>
      </defs>
      <rect width="${CW}" height="${CH}" fill="url(#vignetteGrad)"/>

      <!-- Classic rounded cinema projector aperture frame -->
      <rect x="6" y="6" width="${CW - 12}" height="${CH - 12}" rx="36" fill="none" stroke="#050302" stroke-width="12" opacity="0.65"/>
      <rect x="2" y="2" width="${CW - 4}" height="${CH - 4}" rx="42" fill="none" stroke="#000000" stroke-width="8" opacity="0.85"/>
    </svg>
    `;
}

console.log('Rendering film fx assets...');
renderSvg('film_strip_frame', buildFilmStrip());
renderSvg('film_rewind_blur', buildFilmRewindBlur());
renderSvg('film_grain', buildFilmGrain());
renderSvg('film_scratches', buildFilmScratches());
renderSvg('film_burn', buildFilmBurn());
renderSvg('film_vignette', buildFilmVignette());
console.log('All film fx assets generated successfully!');
