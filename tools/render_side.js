// render_side.js: decor tiles for the side bars of wide screens (fit-height letterbox).
// Writes assets/side/*.png, main/side.atlas and tools/preview_side.png.
// Run from the project root: node tools/render_side.js
// Tiles are 512 x 1280 world px (one ground tile), rendered at half resolution and scaled x2
// in background.script. Every tile wraps vertically; colours are sampled from the ground art.
const fs = require('fs');
const path = require('path');
const { Resvg } = require(path.join(__dirname, 'node_modules', '@resvg/resvg-js'));

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'side');
const W = 512, H = 1280, RES = 0.5;
fs.mkdirSync(OUT, { recursive: true });

const dataUri = f => 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'assets', f)).toString('base64');
const BG = dataUri('coastal_bg.png');
const WAVE = dataUri('wave_frame_01.png');
const CARS = ['hatchback_normal', 'sedan_normal', 'ignis_brown_normal', 'lancer_normal', 'ignis_khaki_normal'].map(n => dataUri(n + '.png'));

// Average colour of a region of an embedded image (rendered through resvg)
function sample(uri, iw, ih, x, y, w, h) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}">
    <image x="${-x}" y="${-y}" width="${iw}" height="${ih}" xlink:href="${uri}"/></svg>`;
  const px = new Resvg(svg).render().pixels;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200) { r += px[i]; g += px[i + 1]; b += px[i + 2]; n++; }
  return [r / n, g / n, b / n].map(Math.round);
}
const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const SEA = sample(WAVE, 128, 1280, 0, 0, 6, 1280);          // left column of the shoreline wave
const SEA_DEEP = mix(SEA, [8, 40, 80], 0.45);
const ASPHALT = sample(BG, 720, 1280, 690, 0, 20, 1280);
console.log('sea', hex(SEA), 'deep', hex(SEA_DEEP), 'asphalt', hex(ASPHALT));

// seeded rng so the tiles are stable between runs
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const rr = (a, b) => a + (b - a) * rnd();

// Draw an element and its copies one tile above/below: the tile wraps vertically
const wrap = f => [-H, 0, H].map(dy => `<g transform="translate(0 ${dy})">${f}</g>`).join('');

function svg(body, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
    width="${W * RES}" height="${H * RES}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>`;
}

// Soft dark band on the edge that touches the playable area
function vignette(side) {
  const id = 'vig' + side;
  const [x1, x2] = side === 'right' ? [1, 0] : [0, 1];
  return {
    defs: `<linearGradient id="${id}" x1="${x1}" x2="${x2}" y1="0" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity="0.32"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`,
    body: `<rect x="${side === 'right' ? W - 70 : 0}" y="0" width="70" height="${H}" fill="url(#${id})"/>`,
  };
}

// ── Sea ─────────────────────────────────────────────────────────────────────
function glints(n) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = rr(30, W - 60), y = rr(0, H), w = rr(18, 44), o = rr(0.10, 0.22).toFixed(2);
    s += wrap(`<path d="M${x} ${y} q${w / 2} -7 ${w} 0" stroke="#fff" stroke-opacity="${o}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  }
  return s;
}
function seaTile(near) {
  const v = vignette('right');
  const defs = `<linearGradient id="sea" x1="1" x2="0" y1="0" y2="0">
      <stop offset="0" stop-color="${hex(near ? SEA : SEA_DEEP)}"/><stop offset="1" stop-color="${hex(SEA_DEEP)}"/></linearGradient>` + (near ? v.defs : '');
  return svg(`<rect width="${W}" height="${H}" fill="url(#sea)"/>${glints(near ? 22 : 18)}${near ? v.body : ''}`, defs);
}

// ── City ────────────────────────────────────────────────────────────────────
const ROOFS = ['#b5654a', '#9a9a96', '#c9b79a', '#7d8a92', '#a8806a', '#8f9c84'];
function tree(x, y, r) {
  return wrap(`<circle cx="${x + r * 0.25}" cy="${y + r * 0.3}" r="${r}" fill="#000" opacity="0.22"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="#3f7a3a"/>
    <circle cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.6}" fill="#5c9a4c"/>
    <circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.22}" fill="#86bf6a" opacity="0.8"/>`);
}
function roof(x, y, w, h) {
  const c = ROOFS[Math.floor(rnd() * ROOFS.length)];
  let s = `<rect x="${x + 10}" y="${y + 12}" width="${w}" height="${h}" fill="#000" opacity="0.25"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>
    <rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" fill="none" stroke="#000" stroke-opacity="0.18" stroke-width="5"/>`;
  const n = Math.floor(rr(1, 4));
  for (let i = 0; i < n; i++) {   // AC units / vents
    const bw = rr(22, 40), bh = rr(18, 30);
    const bx = rr(x + 16, x + w - bw - 16), by = rr(y + 16, y + h - bh - 16);
    s += `<rect x="${bx + 4}" y="${by + 5}" width="${bw}" height="${bh}" fill="#000" opacity="0.2"/>
      <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#d9d9d6" stroke="#8a8a88" stroke-width="2"/>
      <circle cx="${bx + bw / 2}" cy="${by + bh / 2}" r="${Math.min(bw, bh) * 0.3}" fill="#7a7a78"/>`;
  }
  if (rnd() < 0.5 && w > 120 && h > 120) {   // solar panels
    const px = x + w - 90, py = y + 20;
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++)
      s += `<rect x="${px + k * 34}" y="${py + r * 26}" width="30" height="22" fill="#2c3e66" stroke="#9fb3d9" stroke-width="1.5"/>`;
  }
  return wrap(s);
}
function lot(x, y, w, h) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${hex(ASPHALT)}"/>`;
  const slots = Math.floor((w - 10) / 110);
  for (let i = 0; i <= slots; i++) s += `<rect x="${x + 6 + i * 110}" y="${y + 8}" width="4" height="${Math.min(h - 16, 216)}" fill="#e6e6e6"/>`;
  for (let i = 0; i < slots; i++) if (rnd() < 0.75) {
    const car = CARS[Math.floor(rnd() * CARS.length)];
    s += `<image x="${x + 14 + i * 110}" y="${y + 14}" width="96" height="200" xlink:href="${car}"/>`;
  }
  return wrap(s);
}
// Buildings, lots and tree rows stacked down one column of the tile
function cityColumn(x0, x1) {
  let s = '', y = rr(0, 60);
  const end = y + H;   // one full tile height, wrapped
  while (y < end - 120) {
    const gap = 28, kind = rnd();
    let h;
    if (kind < 0.5) { h = Math.min(rr(220, 420), end - y - gap); s += roof(x0, y, x1 - x0, h); }
    else if (kind < 0.8 && x1 - x0 >= 140 && end - y - gap >= 232) { h = 232; s += lot(x0, y, x1 - x0, h); }
    else { h = Math.min(rr(140, 220), end - y - gap); for (let t = 0; t < 3; t++) s += tree(rr(x0 + 40, x1 - 40), rr(y + 40, y + h - 40), rr(30, 46)); }
    y += h + gap;
  }
  return s;
}
const GRASS = '#6f9a58';
function cityTile(near) {
  const v = vignette('left');
  let s = `<rect width="${W}" height="${H}" fill="${GRASS}"/>`;
  let x = 0;
  if (near) {
    // curb + sidewalk pavers cut from the ground art (they already tile at 1280)
    s += `<rect x="0" y="0" width="8" height="${H}" fill="#c9c9c9"/>`;
    s += `<svg x="8" y="0" width="146" height="${H}" viewBox="210 0 146 1280" preserveAspectRatio="none">
      <image width="720" height="1280" xlink:href="${BG}"/></svg>`;
    for (let i = 0; i < 6; i++) s += tree(8 + 146 - 22, i * H / 6 + 100, 30);   // street trees
    x = 170;
  }
  // two columns of blocks separated by an alley
  const mid = x + (W - x) * rr(0.45, 0.55);
  s += `<rect x="${mid - 8}" y="0" width="16" height="${H}" fill="#8d8b86"/>`;
  s += cityColumn(x + 14, mid - 16) + cityColumn(mid + 16, W - 12);
  return svg(s + (near ? v.body : ''), near ? v.defs : '');
}

const tiles = {
  side_sea_near: seaTile(true),
  side_sea_far: seaTile(false),
  side_city_near: cityTile(true),
  side_city_far_a: cityTile(false),
  side_city_far_b: cityTile(false),
};

let atlas = '';
const previews = [];
for (const [name, s] of Object.entries(tiles)) {
  const png = new Resvg(s).render().asPng();
  fs.writeFileSync(path.join(OUT, name + '.png'), png);
  atlas += `animations {\n  id: "${name}"\n  images {\n    image: "/assets/side/${name}.png"\n  }\n  playback: PLAYBACK_NONE\n  fps: 1\n}\n`;
  previews.push('data:image/png;base64,' + png.toString('base64'));
}
fs.writeFileSync(path.join(ROOT, 'main', 'side.atlas'), atlas + 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n');

// preview: far sea | near sea | ground | near city | far city
const pw = W * RES, ph = H * RES;
const order = [1, 0, -1, 2, 3];
let pv = '';
order.forEach((idx, i) => {
  const href = idx < 0 ? BG : previews[idx];
  const w = idx < 0 ? 720 * RES : pw;
  const x = order.slice(0, i).reduce((a, j) => a + (j < 0 ? 720 * RES : pw), 0);
  pv += `<image x="${x}" y="0" width="${w}" height="${ph}" preserveAspectRatio="none" xlink:href="${href}"/>`;
});
const totalW = pw * 4 + 720 * RES;
fs.writeFileSync(path.join(__dirname, 'preview_side.png'),
  new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${totalW}" height="${ph}">${pv}</svg>`).render().asPng());
console.log('wrote', Object.keys(tiles).length, 'tiles');
