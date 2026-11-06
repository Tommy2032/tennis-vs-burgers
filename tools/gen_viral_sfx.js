// tools/gen_viral_sfx.js
// Synthesizes sound effects for Level 5 viral shooter mechanics:
// - sfx_upgrade.wav: Uplifting ascending chime arpeggio (C5-E5-G5-C6) with sparkle
// - sfx_barrel_boom.wav: Heavy deep explosive blast with metal crackle
// - sfx_gate_ding.wav: Crisp cybernetic chime on bullet hit

const fs = require('fs');
const path = require('path');
const S = require('./gen_sfx.js');
const { SR, TAU, N, zeros, gen, mulv, mix, clang, finish, writeWav, noise, lp, hp, bp, sweep, drive, reverb } = S;

const OUT = path.join(__dirname, '..', 'assets', 'audio');
fs.mkdirSync(OUT, { recursive: true });

// 1. SFX UPGRADE (0.65s)
function genUpgrade() {
    const dur = 0.65;
    const n = N(dur);
    const x = zeros(n);

    // 4 ascending sparkling notes: C5 (523), E5 (659), G5 (784), C6 (1046)
    const notes = [
        { t: 0.00, f: 523.25, d: 0.22, g: 0.45 },
        { t: 0.08, f: 659.25, d: 0.24, g: 0.50 },
        { t: 0.16, f: 783.99, d: 0.28, g: 0.55 },
        { t: 0.24, f: 1046.50, d: 0.38, g: 0.65 },
    ];

    for (const note of notes) {
        const nn = N(note.d);
        const wave = gen(nn, (t) => {
            const env = Math.exp(-t * 9.0);
            // Fundamental + 2nd harmonic + shimmer
            const s1 = Math.sin(TAU * note.f * t);
            const s2 = 0.35 * Math.sin(TAU * note.f * 2 * t);
            const s3 = 0.15 * Math.sin(TAU * note.f * 3 * t);
            return (s1 + s2 + s3) * env;
        });
        mix(x, wave, note.t, note.g);
    }

    // High sparkle shimmer
    const shimmer = mulv(hp(noise(N(0.35)), 6000), (t) => Math.exp(-t * 12.0) * 0.18);
    mix(x, shimmer, 0.24, 0.6);

    return finish(x, { peakDb: -1.0, fin: 0.001, fout: 0.03 });
}

// 2. SFX BARREL BOOM (0.95s)
function genBarrelBoom() {
    const dur = 0.95;
    const n = N(dur);
    const x = zeros(n);

    // Deep sub-bass boom (drops from 180 Hz to 35 Hz)
    const boom = sweep(0.45, (t) => 180 * Math.exp(-t / 0.12) + 38, (t) => Math.exp(-t / 0.18));
    drive(boom, 2.5);
    mix(x, boom, 0, 0.9);

    // Heavy explosive noise burst with low-pass decay
    const blastNoise = mulv(lp(noise(N(0.6)), 800), (t) => Math.exp(-t / 0.15));
    drive(blastNoise, 1.8);
    mix(x, blastNoise, 0, 0.85);

    // Resonant metallic drum clatter
    const metal = clang(0.35, 420, 0.7, 0.4);
    mix(x, metal, 0.01, 0.6);

    // Crackle / debris sizzle
    const crackle = mulv(bp(noise(N(0.5)), 2800, 1.2), (t) => Math.exp(-t / 0.2) * (0.8 + 0.2 * Math.sin(TAU * 45 * t)));
    mix(x, crackle, 0.05, 0.45);

    return finish(x, { peakDb: -0.8, fin: 0.001, fout: 0.04 });
}

// 3. SFX GATE DING (0.28s)
function genGateDing() {
    const dur = 0.28;
    const n = N(dur);
    const x = zeros(n);

    // High clear bell-like ting (1760 Hz - A6)
    const ting = gen(n, (t) => {
        const env = Math.exp(-t * 16.0);
        return (Math.sin(TAU * 1760 * t) + 0.3 * Math.sin(TAU * 3520 * t)) * env;
    });
    mix(x, ting, 0, 0.75);

    return finish(x, { peakDb: -1.5, fin: 0.001, fout: 0.02 });
}

// 4. SFX COLA POP & FIZZ (0.45s)
function genColaPop() {
    const dur = 0.45;
    const n = N(dur);
    const x = zeros(n);

    // 1. Sharp bottle cap pressure POP! (starts 850 Hz drops fast to 180 Hz)
    const pop = sweep(0.08, (t) => 850 * Math.exp(-t / 0.02) + 160, (t) => Math.exp(-t / 0.025));
    drive(pop, 1.8);
    mix(x, pop, 0, 0.85);

    // 2. High-pressure escaping fizz hiss (Psssssh!)
    const fizz = mulv(hp(noise(N(0.38)), 4200), (t) => {
        const attack = Math.min(1.0, t / 0.015);
        return attack * Math.exp(-t / 0.12);
    });
    mix(x, fizz, 0.01, 0.7);

    // 3. Bubbling effervescence / liquid gurgle
    const bubble = sweep(0.25, (t) => 450 + 200 * Math.sin(TAU * 18 * t), (t) => Math.exp(-t / 0.1));
    mix(x, bubble, 0.04, 0.4);

    return finish(x, { peakDb: -1.0, fin: 0.001, fout: 0.03 });
}

writeWav('sfx_upgrade', genUpgrade());
writeWav('sfx_barrel_boom', genBarrelBoom());
writeWav('sfx_gate_ding', genGateDing());
writeWav('sfx_cola_pop', genColaPop());

console.log('Synthesized viral sfx: sfx_upgrade.wav, sfx_barrel_boom.wav, sfx_gate_ding.wav, sfx_cola_pop.wav');
