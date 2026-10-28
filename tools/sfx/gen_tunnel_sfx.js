// tools/sfx/gen_tunnel_sfx.js - the sounds of the hollow-tree tunnel of Level 2, synthesised on plain Node (no dependencies):
//   assets/audio/l2_tstep_1..4.wav   the four footsteps (l2_step_1..4.wav) with a hollow, wooden echo (comb taps + a body resonance)
//   assets/audio/l2_tn_wind.wav      a soft wind through the trunk (4 s seamless loop: noise through two slow formants)
//     node tools/sfx/gen_tunnel_sfx.js        (from the project root; run after gen_level2_sfx.py if the steps change)
// Fixed seed: the same files every run. The mix is level2_config SOUND.GAIN (tstep, tn_wind).
'use strict';
const fs = require('fs'), path = require('path');
const OUT = path.resolve(__dirname, '..', '..', 'assets', 'audio');
const SR = 44100;

function readWav(file) {                       // 16-bit PCM mono
  const b = fs.readFileSync(file);
  let p = 12, fmt = null, data = null;
  while (p + 8 <= b.length) {
    const id = b.toString('ascii', p, p + 4), n = b.readUInt32LE(p + 4);
    if (id === 'fmt ') fmt = { ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) };
    if (id === 'data') { data = b.subarray(p + 8, p + 8 + n); break; }
    p += 8 + n + (n & 1);
  }
  if (!fmt || !data || fmt.bits !== 16 || fmt.ch !== 1) throw new Error(file + ': need 16-bit mono wav');
  const x = new Float32Array(data.length / 2);
  for (let i = 0; i < x.length; i++) x[i] = data.readInt16LE(i * 2) / 32768;
  return { x, sr: fmt.sr };
}
function writeWav(file, x, sr = SR) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(file, b);
}
const peak = x => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return m; };
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
// two-pole resonator (band-pass): centre f Hz, quality q
function resonator(x, f, q) {
  const w = 2 * Math.PI * f / SR, a = Math.sin(w) / (2 * q), b0 = a, a0 = 1 + a, a1 = -2 * Math.cos(w), a2 = 1 - a;
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = (b0 * x[i] - b0 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
function lowpass(x, f) {
  const k = 1 - Math.exp(-2 * Math.PI * f / SR), y = new Float32Array(x.length); let s = 0;
  for (let i = 0; i < x.length; i++) { s += k * (x[i] - s); y[i] = s; }
  return y;
}

// a step in a hollow trunk: the dry step, comb echoes off the curved walls, a woody body resonance
function hollow(step) {
  const tail = Math.round(0.55 * SR), n = step.length + tail;
  const dry = new Float32Array(n); dry.set(step);
  const wet = new Float32Array(n);
  for (const [ms, g] of [[9, 0.5], [17, 0.4], [29, 0.32], [47, 0.24], [71, 0.17], [103, 0.11], [149, 0.07]]) {
    const d = Math.round(ms * SR / 1000);
    for (let i = 0; i + d < n; i++) wet[i + d] += dry[i] * g;
  }
  const comb = [0.023, 0.031, 0.041].map(t => Math.round(t * SR));      // feedback combs give the ringing tail
  const ring = new Float32Array(n);
  for (const d of comb) {
    const y = new Float32Array(n);
    for (let i = 0; i < n; i++) y[i] = dry[i] * 0.25 + (i >= d ? y[i - d] * 0.55 : 0);
    for (let i = 0; i < n; i++) ring[i] += y[i];
  }
  const body = resonator(dry, 190, 9);                                 // the hollow "knock"
  const body2 = resonator(dry, 410, 7);
  const w = lowpass(wet.map((v, i) => v + ring[i] * 0.6), 2600);
  const y = new Float32Array(n);
  for (let i = 0; i < n; i++) y[i] = dry[i] * 0.85 + w[i] * 0.75 + body[i] * 1.6 + body2[i] * 0.8;
  const fade = Math.round(0.08 * SR);                                  // the tail ends smoothly
  for (let i = 0; i < fade; i++) y[n - 1 - i] *= i / fade;
  const k = peak(step) / peak(y);                                      // the same peak as the dry step: the mix stays in SOUND.GAIN
  return y.map(v => v * k);
}

// wind: white noise through two slowly moving formants, a gentle swell, looped seamlessly by crossfading the end into the start
function wind() {
  const loop = 4 * SR, xf = Math.round(0.9 * SR), n = loop + xf, r = rng(7);
  const noise = new Float32Array(n); for (let i = 0; i < n; i++) noise[i] = r() * 2 - 1;
  const a = resonator(noise, 250, 5), b = resonator(noise, 640, 4), c = resonator(noise, 1250, 3);
  const y = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR, tt = t / 4 * 2 * Math.PI;                          // the modulation rates fit the 4 s loop: seamless
    const swell = 0.55 + 0.45 * Math.sin(tt * 2 + 0.6) * Math.sin(tt * 1 + 1.9);
    y[i] = (a[i] * (0.9 + 0.1 * Math.sin(tt * 3)) + b[i] * (0.5 + 0.4 * Math.sin(tt * 1 + 2.4)) + c[i] * 0.16) * Math.max(0.2, swell);
  }
  const out = new Float32Array(loop);
  for (let i = 0; i < loop; i++) {
    let v = y[i];
    if (i < xf) { const t = i / xf; v = y[i] * t + y[loop + i] * (1 - t); }       // the tail (past the loop point) fades out as the head fades in
    out[i] = v;
  }
  const k = 0.5 / peak(out);
  return out.map(v => v * k);
}

for (let i = 1; i <= 4; i++) {
  const { x, sr } = readWav(path.join(OUT, `l2_step_${i}.wav`));
  if (sr !== SR) throw new Error('step sample rate ' + sr);
  writeWav(path.join(OUT, `l2_tstep_${i}.wav`), hollow(x));
}
writeWav(path.join(OUT, 'l2_tn_wind.wav'), wind());
console.log('wrote l2_tstep_1..4.wav and l2_tn_wind.wav');
