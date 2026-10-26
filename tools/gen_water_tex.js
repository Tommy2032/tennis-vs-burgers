// gen_water_tex.js: tileable 256x256 noise for main/water.fp (pure Node, no npm packages).
// r = swell height (low-frequency fBm), g/b = ripple normal x/y (finer fBm), 0.5 = flat.
// Every octave's lattice period divides the image size, so the texture repeats without a seam.
// Run from the project root: node tools/gen_water_tex.js -> assets/water/water_noise.png
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const N = 256;
let seed = 1337;
function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

// Periodic gradient noise with `cells` lattice cells across the image
function perlin(cells) {
    const g = [];
    for (let i = 0; i < cells * cells; i++) {
        const a = rand() * Math.PI * 2;
        g.push([Math.cos(a), Math.sin(a)]);
    }
    const grad = (ix, iy) => g[((iy % cells) * cells) + (ix % cells)];
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    return (x, y) => {
        const fx = x / N * cells, fy = y / N * cells;
        const ix = Math.floor(fx), iy = Math.floor(fy);
        const tx = fx - ix, ty = fy - iy;
        const dot = (gx, gy, dx, dy) => { const v = grad(gx, gy); return v[0] * dx + v[1] * dy; };
        const n00 = dot(ix, iy, tx, ty), n10 = dot(ix + 1, iy, tx - 1, ty);
        const n01 = dot(ix, iy + 1, tx, ty - 1), n11 = dot(ix + 1, iy + 1, tx - 1, ty - 1);
        const u = fade(tx), v = fade(ty);
        return (n00 * (1 - u) + n10 * u) * (1 - v) + (n01 * (1 - u) + n11 * u) * v;
    };
}

function fbm(octaves) {
    const layers = octaves.map(([cells, amp]) => [perlin(cells), amp]);
    const h = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        let s = 0;
        for (const [f, a] of layers) s += f(x, y) * a;
        h[y * N + x] = s;
    }
    return h;
}

const swell = fbm([[4, 1.0], [8, 0.5], [16, 0.25], [32, 0.12]]);
const ripple = fbm([[8, 1.0], [16, 0.6], [32, 0.35], [64, 0.2]]);

let lo = Infinity, hi = -Infinity;
for (const v of swell) { lo = Math.min(lo, v); hi = Math.max(hi, v); }

const NORMAL_K = 9.0;   // ripple steepness
const at = (h, x, y) => h[((y + N) % N) * N + ((x + N) % N)];
const raw = Buffer.alloc((N * 3 + 1) * N);
for (let y = 0; y < N; y++) {
    raw[y * (N * 3 + 1)] = 0;   // PNG filter: none
    for (let x = 0; x < N; x++) {
        const dx = (at(ripple, x + 1, y) - at(ripple, x - 1, y)) * NORMAL_K;
        const dy = (at(ripple, x, y + 1) - at(ripple, x, y - 1)) * NORMAL_K;
        const len = Math.hypot(dx, dy, 1);
        const o = y * (N * 3 + 1) + 1 + x * 3;
        raw[o]     = Math.round((swell[y * N + x] - lo) / (hi - lo) * 255);
        raw[o + 1] = Math.round((-dx / len * 0.5 + 0.5) * 255);
        raw[o + 2] = Math.round((-dy / len * 0.5 + 0.5) * 255);
    }
}

// Minimal PNG writer (8-bit RGB)
const CRC = new Int32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
});
function crc32(buf) {
    let c = -1;
    for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
}
function chunk(type, data) {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
]);

const out = path.join(__dirname, "..", "assets", "water", "water_noise.png");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, png);
console.log("wrote " + out);
