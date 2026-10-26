// Synthesises the boat / fishing / manhole-pizza sounds -> assets/audio/*.wav (16-bit mono 44.1 kHz, like the rest).
// Run from the project root:  node tools/gen_sfx.js
// Pure Node, no dependencies. Every sound is seeded, so the output is reproducible.
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'assets', 'audio');
const SR = 44100, TAU = Math.PI * 2;

// ── DSP helpers ──────────────────────────────────────────────────────────────
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let R = rng(1);
const N = s => Math.max(1, Math.round(s * SR));
const zeros = n => new Float64Array(n);
const noise = n => { const x = zeros(n); for (let i = 0; i < n; i++) x[i] = R() * 2 - 1; return x; };
const cat = (a, b) => { const y = zeros(a.length + b.length); y.set(a); y.set(b, a.length); return y; };
const gen = (n, fn) => { const x = zeros(n); for (let i = 0; i < n; i++) x[i] = fn(i / SR, i); return x; };
const mulv = (x, e) => { for (let i = 0; i < x.length; i++) x[i] *= (typeof e === 'function' ? e(i / SR) : e[i]); return x; };
const scale = (x, g) => { for (let i = 0; i < x.length; i++) x[i] *= g; return x; };
const nz = x => Math.abs(x) < 1e-20 ? 0 : x;

function biquad(x, type, f, q = 0.707) {
  const y = zeros(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0;
  const upd = fc => {
    fc = Math.min(Math.max(fc, 10), SR * 0.45);
    const w = TAU * fc / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), a0 = 1 + al; let B0, B1, B2;
    if (type === 'lp') { B0 = (1 - c) / 2; B1 = 1 - c; B2 = B0; } else if (type === 'hp') { B0 = (1 + c) / 2; B1 = -(1 + c); B2 = B0; } else { B0 = al; B1 = 0; B2 = -al; }
    b0 = B0 / a0; b1 = B1 / a0; b2 = B2 / a0; a1 = -2 * c / a0; a2 = (1 - al) / a0;
  };
  const fn = typeof f === 'function'; if (!fn) upd(f);
  for (let i = 0; i < x.length; i++) {
    if (fn && (i & 31) === 0) upd(f(i / SR));
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = nz(v); y[i] = y1;
  }
  return y;
}
const lp = (x, f, q) => biquad(x, 'lp', f, q), hp = (x, f, q) => biquad(x, 'hp', f, q), bp = (x, f, q) => biquad(x, 'bp', f, q);
// filter a periodic signal without a seam: run it twice, keep the second pass
const circ = (x, fn) => fn(cat(x, x)).slice(x.length);

function mix(dst, src, at = 0, g = 1) { const o = Math.round(at * SR); for (let i = 0; i < src.length; i++) { const j = i + o; if (j >= 0 && j < dst.length) dst[j] += src[i] * g; } return dst; }
function mixC(dst, src, at = 0, g = 1) { const o = Math.round(at * SR); for (let i = 0; i < src.length; i++) dst[((i + o) % dst.length + dst.length) % dst.length] += src[i] * g; return dst; }
const decay = (n, tau) => gen(n, t => Math.exp(-t / tau));
const bell = (n, peak = 0.5, pw = 1) => gen(n, (t, i) => { const u = i / n; const k = u < peak ? u / peak : (1 - u) / (1 - peak); return Math.pow(Math.max(0, Math.sin(k * Math.PI / 2)), pw); });
const drive = (x, d) => { for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * d) / Math.tanh(d); return x; };
const wob = (n, hz, amt) => { const w = lp(noise(n), hz, 0.7); let m = 1e-9; for (const v of w) m = Math.max(m, Math.abs(v)); return w.map(v => 1 + amt * v / m); };
function sweep(dur, fn, amp) { const n = N(dur), x = zeros(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * fn(t) / SR; if (ph > 1e6) ph %= TAU; x[i] = Math.sin(ph) * (amp ? amp(t) : 1); } return x; }

function reverb(x, { decay: dec = 0.6, wet = 0.3, tail = 0.6 } = {}) {
  const n = x.length + N(tail), src = zeros(n); src.set(x);
  const combs = [1557, 1617, 1491, 1422, 1277, 1356].map(d => Math.round(d * 1.1));
  const acc = zeros(n);
  for (const d of combs) {
    const g = Math.pow(10, -3 * d / (dec * SR)), y = zeros(n); let l = 0;
    for (let i = 0; i < n; i++) { const o = i >= d ? y[i - d] : 0; l = o * 0.6 + l * 0.4; y[i] = src[i] + l * g; }
    for (let i = 0; i < n; i++) acc[i] += y[i] / combs.length;
  }
  let w = acc;
  for (const [d, g] of [[225, 0.5], [556, 0.5]]) { const y = zeros(n); for (let i = 0; i < n; i++) { const xd = i >= d ? w[i - d] : 0, yd = i >= d ? y[i - d] : 0; y[i] = -g * w[i] + xd + g * yd; } w = y; }
  const out = zeros(n); for (let i = 0; i < n; i++) out[i] = src[i] + w[i] * wet * 2.2; return out;
}
function echo(x, taps, tail) { const y = zeros(x.length + N(tail)); y.set(x); for (const [d, g, f] of taps) mix(y, lp(x, f), d, g); return y; }

// metallic ring: inharmonic partials of a cast-iron plate + a stick transient
function clang(dur, base, g = 1, ring = 1, partials = 7) {
  const n = N(dur), x = zeros(n), ratios = [1, 1.59, 2.14, 2.65, 3.5, 4.2, 5.4, 6.7], taus = [0.35, 0.25, 0.2, 0.14, 0.1, 0.07, 0.05, 0.04];
  for (let k = 0; k < partials; k++) {
    const f = base * ratios[k] * (0.99 + 0.02 * R()), ph = R() * TAU, tau = taus[k] * ring, a = 1 / (1 + k * 0.6);
    const f2 = f * 1.004;
    for (let i = 0; i < n; i++) { const t = i / SR; const e = Math.exp(-t / tau); if (e < 1e-4) break; x[i] += (Math.sin(ph + TAU * f * t) + (k < 2 ? 0.6 * Math.sin(ph * 1.3 + TAU * f2 * t) : 0)) * e * a; }
  }
  const tk = mulv(bp(noise(N(0.025)), 3500, 1.5), t => Math.exp(-t / 0.003)); mix(x, tk, 0, 1.4);
  return scale(x, g * 0.45);
}

// vowel-ish voice: additive harmonic source -> parallel formant band-passes
function voice(f0a, ampa, forms, { tilt = 1.2, breath = 0, hmaxHz = 5500 } = {}) {
  const n = f0a.length, src = zeros(n); let ph = 0;
  for (let i = 0; i < n; i++) {
    const f = f0a[i]; ph = (ph + TAU * f / SR) % TAU;
    const hm = Math.min(32, Math.floor(hmaxHz / Math.max(f, 30))); let s = 0;
    for (let h = 1; h <= hm; h++) s += Math.sin(h * ph) / Math.pow(h, tilt);
    src[i] = s * ampa[i];
  }
  const y = zeros(n);
  for (const [f, q, g] of forms) { const b = bp(src, f, q); for (let i = 0; i < n; i++) y[i] += b[i] * g; }
  if (breath > 0) { const b = bp(noise(n), 2600, 1.2); for (let i = 0; i < n; i++) y[i] += b[i] * ampa[i] * breath; }
  return y;
}
// "ha-ha" syllable contour: syls = [start, len, f0a, f0b, amp]
function syllables(dur, syls, vib = 0.012) {
  const n = N(dur), f0 = zeros(n).fill(250), amp = zeros(n);
  for (const [s, len, fa, fb, a] of syls) {
    const i0 = N(s), i1 = Math.min(n, N(s + len));
    for (let i = i0; i < i1; i++) { const u = (i - i0) / (i1 - i0); const t = i / SR; f0[i] = (fa + (fb - fa) * u) * (1 + vib * Math.sin(TAU * 6.5 * t)); amp[i] = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 0.55) * a * (u < 0.1 ? u * 10 : 1); }
  }
  return [f0, amp];
}

function finish(x, { loop = false, peakDb = -1.5, fin = 0.002, fout = 0.02 } = {}) {
  let pk = 1e-9; for (const v of x) pk = Math.max(pk, Math.abs(v));
  const g = Math.pow(10, peakDb / 20) / pk; const y = new Float64Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * g;
  if (!loop) {
    const a = Math.min(N(fin), y.length), b = Math.min(N(fout), y.length);
    for (let i = 0; i < a; i++) y[i] *= i / a;
    for (let i = 0; i < b; i++) y[y.length - 1 - i] *= i / b;
  }
  return y;
}
function writeWav(name, x) {
  const n = x.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
  fs.writeFileSync(path.join(OUT, name + '.wav'), b);
}

const sounds = [];
function def(name, seed, opts, fn) { sounds.push({ name, seed, opts, fn }); }

// ═════════════════════════ BOAT ═════════════════════════
// outboard motor: 12 firings in 2.4 s, uneven, one misfire; periodic (circular mixing) -> seamless
def('boat_motor_loop', 11, { loop: true, peakDb: -3 }, () => {
  const L = N(2.4), x = zeros(L), per = 0.2;
  for (let k = 0; k < 12; k++) {
    const t = k * per + (R() - 0.5) * 0.018, amp = (k % 2 ? 0.78 : 1) * (0.78 + 0.22 * R()) * (k === 5 ? 0.4 : 1);
    const dur = 0.12;
    const thump = sweep(dur, tt => 46 + 52 * Math.exp(-tt / 0.02), tt => Math.exp(-tt / 0.034));
    const body = mulv(bp(noise(N(dur)), 650 + 120 * R(), 1.3), tt => Math.exp(-tt / 0.013));
    const rat = mulv(bp(noise(N(dur)), 2300, 4), tt => Math.exp(-tt / 0.02));
    mixC(x, thump, t, 1.0 * amp); mixC(x, body, t, 0.9 * amp); mixC(x, rat, t + 0.011, 0.28 * amp);
    if (k === 9) { mixC(x, thump, t + 0.065, 0.45); mixC(x, body, t + 0.065, 0.4); }
  }
  const rumble = circ(noise(L), s => lp(s, 150)); let m = 1e-9; for (const v of rumble) m = Math.max(m, Math.abs(v));
  mixC(x, scale(rumble, 0.5 / m), 0, 1);
  for (let i = 0; i < L; i++) x[i] *= 1 + 0.12 * Math.sin(TAU * 2 * i / L);
  return drive(x, 1.4);
});

// foam / water rush at the bow: noise bed with periodic swells + sparse fizz
def('boat_wake_loop', 12, { loop: true, peakDb: -3 }, () => {
  const L = N(3.0);
  const n1 = circ(noise(L), s => bp(s, 850, 0.6)), n2 = circ(noise(L), s => bp(s, 2300, 0.8)), n3 = circ(noise(L), s => hp(s, 5200));
  const x = zeros(L);
  for (let i = 0; i < L; i++) {
    const u = i / L, sw = 1 + 0.32 * Math.sin(TAU * u + 0.5) + 0.2 * Math.sin(TAU * 2 * u + 1.7) + 0.1 * Math.sin(TAU * 5 * u);
    x[i] = (n1[i] * 1.0 + n2[i] * 0.55 + n3[i] * 0.16) * sw;
  }
  for (let k = 0; k < 420; k++) { const f = mulv(bp(noise(N(0.014)), 3500 + R() * 3000, 2.5), t => Math.exp(-t / 0.004)); mixC(x, f, R() * 3.0, 0.18 + 0.25 * R()); }
  return x;
});

// ═════════════════════════ FISHING ═════════════════════════
const VOW = {
  i: [[330, 9, 1], [2350, 14, 0.55], [3050, 18, 0.3]],
  e: [[520, 9, 1], [1900, 12, 0.6], [2800, 18, 0.3]],
  a: [[760, 8, 1], [1250, 10, 0.6], [2600, 16, 0.25]],
  m: [[260, 8, 1], [1100, 14, 0.18]],
};
function giggle(dur, syls, vowel, vib) {
  const [f0, amp] = syllables(dur, syls, vib);
  const y = voice(f0, amp, VOW[vowel], { tilt: 1.05, breath: 0.12 });
  for (const [s] of syls) mix(y, mulv(bp(noise(N(0.03)), 2800, 1.1), t => Math.exp(-t / 0.008)), s - 0.004, 0.35);   // breathy "h"
  return y;
}
def('fries_giggle_a', 21, {}, () => giggle(0.7, [[0.02, 0.1, 330, 400, 0.9], [0.15, 0.1, 350, 430, 1], [0.28, 0.1, 370, 450, 1], [0.41, 0.1, 380, 470, 0.9], [0.54, 0.13, 400, 360, 0.7]], 'i', 0.02));
def('fries_giggle_b', 22, {}, () => giggle(0.62, [[0.02, 0.09, 270, 330, 0.9], [0.14, 0.09, 280, 340, 1], [0.26, 0.09, 290, 350, 1], [0.38, 0.17, 300, 240, 0.85]], 'e', 0.018));
def('fries_victory', 23, {}, () => {
  const g = giggle(0.55, [[0.02, 0.11, 340, 420, 0.9], [0.16, 0.11, 330, 410, 1], [0.30, 0.11, 320, 390, 0.95]], 'i', 0.02);
  const [f0, amp] = syllables(0.55, [[0.0, 0.5, 250, 200, 0.7]], 0.03);
  const hmm = voice(f0, amp.map((a, i) => a * (i > N(0.2) ? 1 : 0)), VOW.m, { tilt: 1.3 });
  return mix(g, hmm, 0.24, 0.9);
});

def('rod_swing', 24, {}, () => {
  const d = 0.38, n = N(d), x = bp(noise(n), t => 500 + 3200 * Math.sin(Math.PI * Math.pow(t / d, 0.8)) + 400, 2.2);
  mulv(x, bell(n, 0.55, 1.4));
  const w = sweep(d, t => 900 + 1500 * Math.sin(Math.PI * t / d), t => 0.05 * Math.sin(Math.PI * t / d));   // thin rod "zing"
  mix(x, w, 0, 1); return x;
});

def('reel_spin_out', 25, {}, () => {
  const d = 0.5, n = N(d), x = zeros(n); let ph = 0;
  const click = () => { const c = mulv(bp(noise(N(0.008)), 3200, 3), t => Math.exp(-t / 0.0018)); mix(c, sweep(0.01, () => 2100, t => 0.5 * Math.exp(-t / 0.003)), 0, 1); return c; };
  const c0 = click();
  for (let i = 0; i < n; i++) { const t = i / SR; ph += (115 - 70 * (t / d)) / SR; if (ph >= 1) { ph -= 1; mix(x, c0, t, 0.6 + 0.4 * R()); } }
  mix(x, mulv(bp(noise(n), 2400, 1.2), t => Math.exp(-t / 0.25)), 0, 0.12);
  return mulv(x, t => Math.exp(-t / 0.45));
});

def('hook_warning', 26, {}, () => {
  const d = 0.45, n = N(d), fr = t => 700 * Math.pow(2600 / 700, t / d), x = zeros(n); let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR; ph += TAU * (fr(t) + 45 * Math.sin(TAU * 30 * t)) / SR; ph %= 1e6;
    const a = Math.pow(t / d, 2.0) * (0.75 + 0.25 * Math.sin(TAU * 22 * t));
    x[i] = (Math.sin(ph) + 0.25 * Math.sin(2 * ph)) * a;
  }
  const air = bp(noise(n), t => fr(t), 5); mulv(air, t => 0.35 * Math.pow(t / d, 2)); mix(x, air, 0, 1);
  return x;
});

def('hook_splash', 27, {}, () => {
  const n = N(0.55), x = zeros(n);
  mix(x, sweep(0.12, t => 280 + 700 * (1 - Math.exp(-t / 0.03)), t => Math.exp(-t / 0.035)), 0.01, 0.9);           // "bul"
  mix(x, sweep(0.1, t => 420 + 900 * (1 - Math.exp(-t / 0.025)), t => Math.exp(-t / 0.03)), 0.085, 0.45);         // "k"
  const sp = lp(noise(N(0.35)), t => 5200 * Math.exp(-t / 0.15) + 500); mulv(sp, t => Math.exp(-t / 0.09)); mix(x, sp, 0, 0.55);
  for (let k = 0; k < 7; k++) mix(x, sweep(0.05, t => 900 + 600 * R() + 1500 * t * 10, t => Math.exp(-t / 0.015)), 0.12 + R() * 0.25, 0.1 + 0.12 * R());
  return x;
});

def('hook_sand', 28, {}, () => {
  const n = N(0.3), x = zeros(n);
  mix(x, sweep(0.12, t => 62 + 55 * Math.exp(-t / 0.02), t => Math.exp(-t / 0.035)), 0, 1.0);
  mix(x, mulv(lp(noise(N(0.15)), 900), t => Math.exp(-t / 0.04)), 0, 0.9);
  for (let k = 0; k < 40; k++) mix(x, mulv(hp(noise(N(0.01)), 2500), t => Math.exp(-t / 0.003)), 0.01 + R() * 0.15 * R(), 0.12 + 0.15 * R());
  return x;
});

def('hook_drag_loop', 29, { loop: true, peakDb: -4 }, () => {
  const L = N(1.6), x = zeros(L);
  const g = circ(noise(L), s => bp(s, 3200, 0.5));
  const grains = zeros(L); for (let k = 0; k < 130; k++) { const w = N(0.01 + 0.03 * R()), a = 0.3 + 0.7 * R(), s = Math.floor(R() * L); for (let i = 0; i < w; i++) grains[(s + i) % L] += Math.sin(Math.PI * i / w) * a; }
  for (let i = 0; i < L; i++) x[i] = g[i] * (0.18 + grains[i]);
  const low = circ(noise(L), s => lp(s, 380)); for (let i = 0; i < L; i++) x[i] += low[i] * 0.55 * (1 + 0.5 * Math.sin(TAU * 3 * i / L));
  return x;
});

def('reel_in', 30, {}, () => {
  const d = 1.25, n = N(d), x = zeros(n);
  const click = amp => { const c = mulv(bp(noise(N(0.012)), 2600, 2.5), t => Math.exp(-t / 0.003)); mix(c, sweep(0.03, () => 1650, t => 0.5 * Math.exp(-t / 0.006)), 0, 1); mix(c, sweep(0.02, () => 420, t => 0.7 * Math.exp(-t / 0.006)), 0, 1); return scale(c, amp); };
  let t = 0.01, iv = 0.115; while (t < d - 0.03) { mix(x, click(0.7 + 0.3 * R()), t, 1); t += iv; iv = Math.max(0.034, iv * 0.93); }
  mix(x, mulv(bp(noise(n), 1900, 1.2), u => 0.05 + 0.1 * u / d), 0, 1);
  return x;
});

def('catch_hit', 31, {}, () => {
  const n = N(1.0), x = zeros(n);
  mix(x, sweep(0.25, t => 55 + 90 * Math.exp(-t / 0.03), t => Math.exp(-t / 0.08)), 0, 1.0);                       // grab thud
  mix(x, mulv(lp(noise(N(0.1)), 2400), t => Math.exp(-t / 0.018)), 0, 0.8);
  const base = 640; const str = zeros(n);                                                                               // line "dzin'": plucked string, tension bends it
  for (const [r, a, tau] of [[1, 1, 0.55], [2.01, 0.5, 0.35], [3.03, 0.3, 0.22], [4.06, 0.18, 0.14], [5.1, 0.1, 0.1]]) {
    let ph = R() * TAU; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * base * r * (1 + 0.035 * Math.exp(-t / 0.12)) / SR; str[i] += Math.sin(ph) * a * Math.exp(-t / tau); }
  }
  mix(x, str, 0.02, 0.5);
  mix(x, sweep(0.3, t => 2100 + 350 * t / 0.3, t => 0.22 * Math.sin(Math.PI * t / 0.3)), 0.03, 0.4);                  // taut line whine
  const cr = bp(noise(N(0.6)), t => 520 + 480 * t / 0.6, 6); mulv(cr, t => Math.pow(Math.max(0, Math.sin(TAU * 27 * t)), 2) * Math.sin(Math.PI * t / 0.6)); mix(x, cr, 0.14, 0.7);   // rod creak
  return x;
});

def('yank_whoosh', 32, {}, () => {
  const d = 0.95, n = N(d);
  const x = bp(noise(n), t => 380 + 2300 * Math.sin(Math.PI * Math.pow(t / d, 0.75)), 1.3); mulv(x, bell(n, 0.4, 1.3));
  mix(x, sweep(d, t => 170 + 220 * Math.sin(Math.PI * t / d) + 6 * Math.sin(TAU * 7 * t), t => 0.35 * Math.sin(Math.PI * t / d)), 0, 1);
  mix(x, sweep(d, t => 1800 + 1200 * Math.sin(Math.PI * t / d), t => 0.04 * Math.sin(Math.PI * t / d)), 0, 1);
  return x;
});

// ═════════════════════════ MANHOLE ═════════════════════════
def('steam_hiss_loop', 41, { loop: true, peakDb: -4 }, () => {
  const L = N(2.6), a = circ(noise(L), s => bp(s, 5800, 0.5)), b = circ(noise(L), s => hp(s, 2600)), x = zeros(L);
  for (let i = 0; i < L; i++) { const u = i / L; x[i] = (a[i] + 0.45 * b[i]) * (0.6 + 0.22 * Math.sin(TAU * u + 1) + 0.15 * Math.sin(TAU * 3 * u + 0.4) + 0.08 * Math.sin(TAU * 7 * u)); }
  return x;
});

def('lid_rattle_loop', 42, { loop: true, peakDb: -3 }, () => {
  const L = N(1.4), x = zeros(L);
  for (let k = 0; k < 30; k++) { const c = clang(0.11, 850 + R() * 1300, 0.25 + 0.75 * R(), 0.22, 4); mixC(x, c, R() * 1.4, 1); }
  const buzz = circ(noise(L), s => bp(s, 1800, 2)); for (let i = 0; i < L; i++) x[i] += buzz[i] * 0.2 * Math.pow(0.5 + 0.5 * Math.sin(TAU * 40 * i / L), 2);
  return x;
});

def('lid_blast', 43, { peakDb: -1.2, fout: 0.05 }, () => {
  const n = N(1.1), x = zeros(n);
  mix(x, sweep(0.5, t => 34 + 70 * Math.exp(-t / 0.1), t => Math.exp(-t / 0.2)), 0, 1.2);                          // low boom
  mix(x, mulv(lp(noise(N(0.3)), t => 5000 * Math.exp(-t / 0.08) + 500), t => Math.exp(-t / 0.06)), 0, 0.9);       // pop
  mix(x, clang(0.9, 300, 1.0, 1.1), 0.005, 1);                                                                       // lid clang
  const wh = bp(noise(N(0.5)), t => 400 + 1300 * t / 0.5, 1.6); mulv(wh, bell(wh.length, 0.35, 1.2)); mix(x, wh, 0.05, 0.4);   // spinning lid
  drive(x, 2.0);
  return reverb(x, { decay: 0.35, wet: 0.12, tail: 0.1 });
});

def('lid_bounce', 44, { fout: 0.05 }, () => {
  const n = N(1.9), x = zeros(n);
  for (const [t, g, p] of [[0, 1, 1], [0.24, 0.6, 1.06], [0.335, 0.3, 1.12]]) {
    mix(x, clang(0.55, 430 * p, g, 0.85), t, 1);
    mix(x, sweep(0.1, tt => 150 * p * Math.exp(-tt / 0.05) + 70, tt => Math.exp(-tt / 0.03)), t, 0.5 * g);
  }
  let t = 0.43, iv = 0.075, amp = 0.34;                                                                                // spin-down: accelerating rattle
  while (iv > 0.012 && t < 1.55) { mix(x, clang(0.1, 650 + R() * 500, amp * (0.7 + 0.3 * R()), 0.22, 4), t, 1); t += iv; iv *= 0.87; amp *= 0.93; }
  mix(x, mulv(bp(noise(N(0.5)), 2300, 4), u => 0.16 * Math.exp(-u / 0.14)), t - 0.02, 1);
  return x;
});

def('pizza_emerge', 45, {}, () => {
  const n = N(0.7), x = zeros(n);
  mix(x, mulv(bp(noise(N(0.04)), 1300, 1.5), t => Math.exp(-t / 0.01)), 0.0, 0.9);                                  // lip smack
  const sq = lp(noise(N(0.35)), t => 700 + 1400 * Math.sin(Math.PI * t / 0.35)); mulv(sq, t => (0.5 + 0.5 * Math.sin(TAU * 17 * t)) * Math.sin(Math.PI * t / 0.35)); mix(x, sq, 0.02, 1.0);   // squelch
  for (let k = 0; k < 9; k++) mix(x, sweep(0.07, t => 220 + 120 * k + 700 * t * 4, t => Math.exp(-t / 0.02)), 0.02 + R() * 0.28, 0.25 + 0.3 * R());   // bubbles
  mix(x, sweep(0.5, t => 480 + 420 * Math.sin(Math.PI * Math.min(1, t / 0.5)) + 25 * Math.sin(TAU * 11 * t), t => 0.1 * Math.sin(Math.PI * t / 0.5)), 0.12, 1);   // stretching cheese
  return x;
});

function growl(dur, fa, fb, f1a, f1b, am, tilt) {
  const n = N(dur), f0 = zeros(n), amp = zeros(n), wf = wob(n, 22, 0.1), wa = wob(n, 40, 0.3);
  for (let i = 0; i < n; i++) { const t = i / SR, u = t / dur; f0[i] = (fa + (fb - fa) * u) * wf[i]; amp[i] = Math.pow(0.55 + 0.45 * Math.sin(TAU * am * t), 1.4) * wa[i] * Math.sin(Math.PI * Math.min(1, Math.pow(u, 0.6))) ; }
  const y = voice(f0, amp, [[f1a, 7, 1], [f1b, 8, 0.7], [2400, 10, 0.2]], { tilt, breath: 0.05, hmaxHz: 4500 });
  const gn = bp(noise(n), 500, 1.2); for (let i = 0; i < n; i++) y[i] += gn[i] * amp[i] * 0.25;
  return drive(y, 2.5);
}
def('pizza_growl_a', 46, { fout: 0.06 }, () => growl(0.85, 72, 58, 380, 950, 26, 0.85));
def('pizza_growl_b', 47, { fout: 0.06 }, () => growl(0.75, 105, 70, 520, 1200, 31, 0.95));

def('grab_squish', 48, { peakDb: -1.0 }, () => {
  const n = N(0.65), x = zeros(n);
  mix(x, mulv(hp(noise(N(0.02)), 1800), t => Math.exp(-t / 0.004)), 0, 1.0);                                          // accent click
  mix(x, mulv(lp(noise(N(0.2)), t => 3200 * Math.exp(-t / 0.05) + 400), t => Math.exp(-t / 0.045)), 0, 1.1);         // wet slap
  mix(x, sweep(0.25, t => 50 + 80 * Math.exp(-t / 0.03), t => Math.exp(-t / 0.07)), 0, 1.0);                          // thud
  const sq = lp(noise(N(0.45)), t => 900 + 700 * Math.sin(TAU * 9 * t)); mulv(sq, t => Math.exp(-t / 0.12) * (0.5 + 0.5 * Math.sin(TAU * 21 * t))); mix(x, sq, 0.03, 0.9);   // squelch
  mix(x, sweep(0.3, t => 1900 - 1300 * t / 0.3 + 60 * Math.sin(TAU * 18 * t), t => 0.4 * Math.exp(-t / 0.1)), 0.04, 0.6);   // squash squeak
  return drive(x, 1.5);
});

def('struggle', 49, {}, () => {
  const [f0, amp] = syllables(0.42, [[0.02, 0.15, 280, 520, 0.9], [0.2, 0.17, 300, 410, 1]], 0.03);
  const v = voice(f0, amp, VOW.a, { tilt: 0.9, breath: 0.15 });
  mix(v, sweep(0.4, t => 1000 + 700 * Math.sin(TAU * 2.3 * t), t => 0.12 * Math.sin(TAU * 2.4 * t) ** 2), 0, 1);
  mix(v, mulv(bp(noise(N(0.4)), 900, 0.8), t => 0.15 * Math.sin(Math.PI * t / 0.4)), 0, 1);
  return v;
});

def('drag_down_slurp', 50, { fout: 0.08 }, () => {
  const n = N(0.55), x = zeros(n);
  const w = bp(noise(n), t => 3600 * Math.exp(-t / 0.18) + 180, 1.5); mulv(w, t => Math.exp(-t / 0.25)); mix(x, w, 0, 1.2);        // vzhuh
  mix(x, sweep(0.5, t => 650 * Math.exp(-t / 0.17) + 55, t => Math.exp(-t / 0.18)), 0, 0.6);
  const sl = bp(noise(N(0.5)), t => 1100 - 700 * t / 0.5, 2); mulv(sl, t => (0.5 + 0.5 * Math.sin(TAU * (16 - 10 * t) * t)) * Math.exp(-t / 0.2)); mix(x, sl, 0.04, 0.9);
  const e = echo(x, [[0.13, 0.5, 1800], [0.27, 0.32, 1100], [0.44, 0.2, 700], [0.64, 0.1, 500]], 0.8);
  return reverb(e, { decay: 0.7, wet: 0.14, tail: 0.1 });
});

def('lid_slam', 51, { peakDb: -1.0, fout: 0.1 }, () => {
  const n = N(1.5), x = zeros(n);
  const hit = (t, g, base, bf) => {
    mix(x, sweep(0.6, tt => bf + 60 * Math.exp(-tt / 0.15), tt => Math.exp(-tt / 0.2)), t, 1.3 * g);
    mix(x, mulv(lp(noise(N(0.3)), 3000), tt => Math.exp(-tt / 0.07)), t, 0.9 * g);
    mix(x, clang(1.0, base, 0.9, 1.5), t, g);
  };
  hit(0, 1, 205, 26); hit(0.34, 0.42, 235, 34);
  drive(x, 1.7);
  return reverb(x, { decay: 0.75, wet: 0.2, tail: 0.1 });
});

def('pizza_miss_grumble', 52, { fout: 0.06 }, () => {
  const d = 0.95, n = N(d), f0 = zeros(n), amp = zeros(n), wf = wob(n, 20, 0.06);
  for (let i = 0; i < n; i++) { const t = i / SR, u = t / d; f0[i] = (170 - 80 * u) * wf[i] * (1 + 0.02 * Math.sin(TAU * 5.5 * t)); amp[i] = Math.sin(Math.PI * Math.pow(u, 0.7)) * (0.7 + 0.3 * Math.pow(0.5 + 0.5 * Math.sin(TAU * 17 * t), 1.2)) * (u > 0.82 ? Math.max(0, (1 - u) / 0.18) : 1); }
  const v = voice(f0, amp, [[300 + 0 * 1, 6, 1], [900, 8, 0.6], [2200, 12, 0.15]], { tilt: 1.0, breath: 0.1, hmaxHz: 4000 });
  drive(v, 1.6);
  mix(v, mulv(bp(noise(N(0.25)), 3800, 0.9), t => 0.3 * Math.sin(Math.PI * t / 0.25)), 0.68, 1);                      // steam "pfff"
  return v;
});

def('lid_close_soft', 53, { fout: 0.06 }, () => {
  const n = N(0.8), x = zeros(n);
  mix(x, sweep(0.18, t => 70 + 70 * Math.exp(-t / 0.04), t => Math.exp(-t / 0.05)), 0, 0.8);
  mix(x, mulv(lp(noise(N(0.1)), 1800), t => Math.exp(-t / 0.02)), 0, 0.5);
  mix(x, clang(0.45, 380, 0.55, 0.35), 0, 1);
  mix(x, clang(0.25, 430, 0.24, 0.25), 0.17, 1);
  mix(x, clang(0.15, 500, 0.1, 0.2), 0.26, 1);
  return x;
});

// DSP helpers for other generators (tools/gen_intro_sfx.js)
module.exports = {
  SR, TAU, N, zeros, noise, cat, gen, mulv, scale, lp, hp, bp, circ, mix, mixC, decay, bell, drive, wob, sweep, reverb, echo,
  clang, voice, finish, writeWav, growl, setSeed: seed => { R = rng(seed); }, rand: () => R(),
};

// ── render ───────────────────────────────────────────────────────────────────
if (require.main === module) {
  fs.mkdirSync(OUT, { recursive: true });
  for (const s of sounds) {
    R = rng(s.seed);
    const raw = s.fn();
    const x = finish(raw, { loop: !!s.opts.loop, peakDb: s.opts.peakDb ?? -1.5, fin: s.opts.fin ?? 0.002, fout: s.opts.fout ?? 0.02 });
    writeWav(s.name, x);
    let sum = 0; for (const v of x) sum += v * v;
    console.log(s.name.padEnd(22), (x.length / SR).toFixed(2) + 's', 'rms', (20 * Math.log10(Math.sqrt(sum / x.length) + 1e-12)).toFixed(1), s.opts.loop ? 'loop' : '');
  }
}
