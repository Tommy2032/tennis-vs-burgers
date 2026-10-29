// Synthesises the sounds of the Level 2 hanging obstacles -> assets/audio/l2_vine_rustle.wav, l2_rope_creak.wav, l2_log_whoosh.wav
// (16-bit mono 44.1 kHz). Pure Node, seeded, reproducible.   node tools/gen_pendulum_sfx.js   (from the project root)
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'assets', 'audio');
const SR = 44100, TAU = Math.PI * 2;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const N = s => Math.round(s * SR);
function biquad(x, type, f, q = 0.8) {                       // f: number or function(t) (Hz)
  const y = new Float64Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0, b1, b2, a1, a2;
  const upd = fc => {
    fc = Math.min(Math.max(fc, 20), SR * 0.45); const w = TAU * fc / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), a0 = 1 + al; let B0, B1, B2;
    if (type === 'lp') { B0 = (1 - c) / 2; B1 = 1 - c; B2 = B0; } else if (type === 'hp') { B0 = (1 + c) / 2; B1 = -(1 + c); B2 = B0; } else { B0 = al; B1 = 0; B2 = -al; }
    b0 = B0 / a0; b1 = B1 / a0; b2 = B2 / a0; a1 = -2 * c / a0; a2 = (1 - al) / a0;
  };
  const fn = typeof f === 'function'; if (!fn) upd(f);
  for (let i = 0; i < x.length; i++) {
    if (fn && (i & 31) === 0) upd(f(i / SR));
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = Math.abs(v) < 1e-20 ? 0 : v; y[i] = y1;
  }
  return y;
}
function finish(x, name, peak = 0.8, fade = 0.02) {
  let m = 0; for (const v of x) m = Math.max(m, Math.abs(v));
  const g = peak / (m || 1), n = x.length, f = N(fade), buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) { const e = Math.min(1, i / f, (n - 1 - i) / f); buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i] * g * e)) * 32767), 44 + i * 2); }
  fs.writeFileSync(path.join(OUT, name), buf);
  console.log(name, (n / SR).toFixed(2) + ' s');
}

// leaves rustling: many tiny bright noise grains at random times under a slow swell (the curtain moves)
{
  const R = rng(11), n = N(1.0), x = new Float64Array(n);
  for (let k = 0; k < 70; k++) {
    const at = N(0.03 + R() * 0.8), len = N(0.012 + R() * 0.03), a = 0.3 + R() * 0.7, sw = Math.sin(Math.PI * at / n) ** 1.4;
    for (let i = 0; i < len && at + i < n; i++) x[at + i] += (R() * 2 - 1) * a * sw * (1 - i / len) ** 2;
  }
  const body = new Float64Array(n); for (let i = 0; i < n; i++) body[i] = (R() * 2 - 1) * 0.16 * Math.sin(Math.PI * i / n) ** 2;
  const lo = biquad(body, 'bp', 1500, 0.7);
  const hi = biquad(biquad(x, 'hp', 2400, 0.7), 'lp', 8500, 0.7);
  for (let i = 0; i < n; i++) hi[i] += lo[i] * 1.5;
  finish(hi, 'l2_vine_rustle.wav', 0.8, 0.04);
}
// rope / wood creak: stick-slip pulses whose rate and pitch wander, through a wooden band-pass
{
  const R = rng(23), n = N(0.9), x = new Float64Array(n);
  let ph = 0, slip = 0, lastJ = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, env = Math.sin(Math.PI * Math.min(1, t / 0.9)) ** 0.8;
    const f = 95 + 70 * Math.sin(t * 5.1) + 38 * t * 6 + (i % 2205 === 0 ? (lastJ = (R() - 0.5) * 24) : 0) + lastJ;
    ph += TAU * f / SR;
    const saw = ((ph / TAU) % 1) * 2 - 1;
    slip = 0.55 + 0.45 * Math.sin(t * 31 + Math.sin(t * 7) * 2);
    x[i] = saw * slip * env + (R() * 2 - 1) * 0.1 * env;
  }
  const y = biquad(biquad(x, 'bp', t => 520 + 260 * Math.sin(t * 4.2 + 1), 2.4), 'lp', 3000, 0.7);
  const z = biquad(x, 'bp', 1450, 3.2); for (let i = 0; i < n; i++) y[i] += z[i] * 0.45;
  finish(y, 'l2_rope_creak.wav', 0.78, 0.03);
}
// heavy whoosh: a swept low-pass noise with a bell envelope and a dull low body (a log's mass moving air)
{
  const R = rng(37), n = N(0.85), x = new Float64Array(n), body = new Float64Array(n);
  for (let i = 0; i < n; i++) { x[i] = R() * 2 - 1; const t = i / SR; body[i] = Math.sin(TAU * (62 + 22 * Math.sin(Math.PI * t / 0.85)) * t); }
  const y = biquad(x, 'bp', t => 260 + 1500 * Math.sin(Math.PI * Math.min(1, t / 0.85)) ** 1.5, 1.4), lo = biquad(body, 'lp', 160, 0.7);
  for (let i = 0; i < n; i++) { const t = i / n, e = Math.sin(Math.PI * t) ** 2.2; y[i] = y[i] * e * 1.6 + lo[i] * e * 0.5; }
  finish(y, 'l2_log_whoosh.wav', 0.85, 0.06);
}
