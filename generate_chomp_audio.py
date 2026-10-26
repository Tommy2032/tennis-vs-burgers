"""generate_chomp_audio.py  (dev-only, placeholder SFX for the burger eat animation)
Synthesises 5 short mono WAVs into assets/audio/. Replace them with real recordings later:
  sfx_chomp_open.wav  loud jaw-open "RAAWR" + whoosh
  sfx_chomp_bite.wav  wet heavy CHOMP with a bass thump (the loudest)
  sfx_wood_crack.wav  crate splintering
  sfx_gulp.wav        swallow
  sfx_burp.wav        small burp
"""
import os, wave
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "audio")
rng = np.random.default_rng(7)


def t_of(d): return np.arange(int(SR * d)) / SR


def env(t, a, d):  # attack / exponential decay
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)


def lowpass(x, cutoff):
    """one-pole low-pass, cutoff may be an array (sweeps)"""
    c = np.broadcast_to(np.asarray(cutoff, float), x.shape)
    k = 1 - np.exp(-2 * np.pi * c / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s += k[i] * (x[i] - s); y[i] = s
    return y


def bandpass(x, lo, hi): return lowpass(x, hi) - lowpass(x, lo)


def save(name, x, peak):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    fade = min(len(x), int(SR * 0.01))
    x[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    print(name, f"{len(x) / SR:.2f}s peak {peak}")


def saw(f, t):
    ph = np.cumsum(np.broadcast_to(f, t.shape)) / SR
    return 2 * (ph % 1) - 1


# jaw open: growl (saw with vibrato, rising) + noise whoosh sweeping up
t = t_of(0.38)
f = 95 + 80 * t / 0.38 + 9 * np.sin(2 * np.pi * 28 * t)
growl = lowpass(saw(f, t) + 0.5 * saw(f * 1.5, t), 900) * env(t, 0.03, 0.16)
whoosh = bandpass(rng.standard_normal(len(t)), 300 + 1800 * t / 0.38, 900 + 4000 * t / 0.38) * env(t, 0.06, 0.12)
save("sfx_chomp_open.wav", growl * 0.9 + whoosh * 1.4, 0.75)

# chomp: bass thump (pitch drop) + wet crunch (filtered noise bursts) + click
t = t_of(0.42)
thump = np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-t / 0.03)) / SR) * env(t, 0.002, 0.12)
crunch = np.zeros_like(t)
for k, at in enumerate((0.0, 0.025, 0.05, 0.085)):
    m = t >= at
    crunch[m] += bandpass(rng.standard_normal(m.sum()), 500, 3500 - k * 500) * env(t[m] - at, 0.001, 0.025 + k * 0.01)
wet = lowpass(rng.standard_normal(len(t)), 700) * env(t, 0.01, 0.09) * (1 + 0.8 * np.sin(2 * np.pi * 38 * t))
click = bandpass(rng.standard_normal(len(t)), 2000, 9000) * env(t, 0.0005, 0.004)
save("sfx_chomp_bite.wav", thump * 1.6 + crunch * 1.2 + wet * 0.9 + click * 0.8, 0.98)

# wood crack: sharp transient + resonant knocks + splinter rattle
t = t_of(0.34)
x = bandpass(rng.standard_normal(len(t)), 1500, 8000) * env(t, 0.0005, 0.012) * 1.6
for f0, at in ((420, 0.0), (610, 0.012), (330, 0.03), (780, 0.05)):
    m = t >= at
    x[m] += np.sin(2 * np.pi * f0 * (t[m] - at)) * env(t[m] - at, 0.0008, 0.035) * 0.7
for at in rng.uniform(0.04, 0.3, 14):
    m = t >= at
    x[m] += bandpass(rng.standard_normal(m.sum()), 2500, 7000) * env(t[m] - at, 0.0005, 0.006) * 0.35
save("sfx_wood_crack.wav", x, 0.72)

# gulp: falling "gloop" with a bubbly wobble
t = t_of(0.26)
f = 320 * np.exp(-t / 0.12) + 110
gl = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 0.015, 0.08) * (1 + 0.5 * np.sin(2 * np.pi * 22 * t))
gl += lowpass(rng.standard_normal(len(t)), 400) * env(t, 0.01, 0.05) * 0.4
save("sfx_gulp.wav", gl, 0.6)

# burp: low buzzy saw with amplitude flutter, slight pitch fall
t = t_of(0.42)
f = 105 - 25 * t / 0.42 + 6 * np.sin(2 * np.pi * 7 * t)
b = lowpass(saw(f, t) + 0.6 * saw(f * 2.01, t), 650) * env(t, 0.03, 0.2) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 31 * t)))
save("sfx_burp.wav", b, 0.55)
