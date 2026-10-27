"""gen_level2_sfx.py: synthesises the Level 2 (night forest runner) sounds -> assets/audio/l2_*.wav / l2_*.ogg

Run from the project root:   python tools/sfx/gen_level2_sfx.py            (all)
                             python tools/sfx/gen_level2_sfx.py l2_ball    (only names that start with the arguments)
Needs numpy, scipy, soundfile (pip install numpy scipy soundfile; soundfile ships libsndfile with Ogg Vorbis).

Style: 8-bit / chiptune to match the pixel art, but warm: band-limited (PolyBLEP) pulses, a 4-bit stepped triangle, NES-like
LFSR noise, every voice through a gentle low-pass, soft attacks. Short SFX -> 16-bit mono 44.1 kHz WAV like the rest of
assets/audio; the music and the forest ambience -> stereo Ogg Vorbis loops (rendered circularly, so the seam is silent).

Loudness: one-shots are normalised to a target "loud RMS" (the loudest 50 ms window) per kind, never above PEAK_DB, so they
sit at the same level before the per-sound gains in main/level2/level2_config.lua (SOUND). The table printed at the end is
the check: peak and loud RMS of every file. Every sound has its own seed, so a rerun gives the same files.

Where each sound plays: main/level2/level2_director.script (search "play(").
"""
import os
import sys

import numpy as np
import soundfile as sf
from scipy import signal

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "audio")
PEAK_DB = -1.0                        # never louder than this (no clipping, headroom for the Ogg encoder)
TARGET = {"soft": -20.0, "sfx": -15.0, "big": -12.0, "ui": -18.0, "jingle": -16.0}   # loud RMS, dBFS

R = np.random.default_rng(1)


# ── basics ──────────────────────────────────────────────────────────────────────────────────────────────────────────
def N(sec): return max(1, int(round(sec * SR)))
def tt(sec): return np.arange(N(sec)) / SR
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def db(x): return 20 * np.log10(max(x, 1e-12))


def mix(dst, src, at=0.0, g=1.0):
    o = int(round(at * SR))
    if o >= len(dst): return dst
    n = min(len(src), len(dst) - o)
    dst[o:o + n] += src[:n] * g
    return dst


def mix_circ(dst, src, at=0.0, g=1.0):
    """mix into a loop buffer, wrapping the tail round to the start"""
    o = int(round(at * SR)) % len(dst)
    idx = (np.arange(len(src)) + o) % len(dst)
    np.add.at(dst, idx, src * g)
    return dst


def env_ad(n, a, d, shape=1.0):
    """attack (s, linear) then exponential decay (time constant d s); shape > 1 makes the attack softer"""
    t = np.arange(n) / SR
    att = np.clip(t / max(a, 1e-4), 0, 1) ** shape
    return att * np.exp(-np.maximum(0, t - a) / d)


def env_adsr(n, a, d, s, r, hold):
    """a / d / r in s, s = sustain level, hold = s from the start to the release"""
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = t > hold
    e[rel] = e[rel] * np.exp(-(t[rel] - hold) / max(r, 1e-4))
    return e


def bell(n, peak=0.5, pw=1.0):
    u = np.arange(n) / n
    k = np.where(u < peak, u / peak, (1 - u) / (1 - peak))
    return np.sin(np.clip(k, 0, 1) * np.pi / 2) ** pw


# ── filters ─────────────────────────────────────────────────────────────────────────────────────────────────────────
def _biquad(kind, fc, q):
    fc = min(max(fc, 10.0), SR * 0.45)
    w = 2 * np.pi * fc / SR
    c, s = np.cos(w), np.sin(w)
    al = s / (2 * q)
    if kind == "lp": b = [(1 - c) / 2, 1 - c, (1 - c) / 2]
    elif kind == "hp": b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]
    else: b = [al, 0, -al]                                  # band-pass, 0 dB peak
    a = [1 + al, -2 * c, 1 - al]
    return np.array(b) / a[0], np.array(a) / a[0]


def filt(x, kind, fc, q=0.707):
    """biquad; fc may be a function of time (s) -> swept in 64-sample blocks with the state carried over"""
    if not callable(fc):
        b, a = _biquad(kind, fc, q)
        return signal.lfilter(b, a, x)
    y = np.empty_like(x)
    zi = np.zeros(2)
    for i in range(0, len(x), 64):
        b, a = _biquad(kind, fc(i / SR), q)
        y[i:i + 64], zi = signal.lfilter(b, a, x[i:i + 64], zi=zi)
    return y


def lp(x, fc, q=0.707): return filt(x, "lp", fc, q)
def hp(x, fc, q=0.707): return filt(x, "hp", fc, q)
def bp(x, fc, q=1.0): return filt(x, "bp", fc, q)


def circ(x, fn):
    """filter a periodic signal without a seam: run it twice, keep the second pass"""
    return fn(np.concatenate([x, x]))[len(x):]


# ── chip voices ─────────────────────────────────────────────────────────────────────────────────────────────────────
def _phase(f, n):
    f = np.broadcast_to(np.asarray(f, float), (n,))
    return np.cumsum(f) / SR, f / SR


def _blep(t, dt):
    y = np.zeros_like(t)
    m = t < dt
    u = t[m] / dt[m]; y[m] = u + u - u * u - 1
    m = t > 1 - dt
    u = (t[m] - 1) / dt[m]; y[m] = u * u + u + u + 1
    return y


def pulse(f, n, duty=0.5):
    """band-limited pulse (PolyBLEP), -1..1; duty 0.125 / 0.25 / 0.5 like the NES"""
    ph, dt = _phase(f, n)
    t = ph % 1.0
    y = np.where(t < duty, 1.0, -1.0)
    y += _blep(t, dt)
    y -= _blep((t - duty) % 1.0, dt)
    return y - (2 * duty - 1)                               # remove DC


def tri(f, n, steps=16):
    """NES-ish triangle: 4-bit stepped (16 levels), softened later by the voice low-pass"""
    ph, _ = _phase(f, n)
    t = ph % 1.0
    y = 1 - 4 * np.abs(t - 0.5)
    return np.round(y * steps / 2) / (steps / 2)


def sine(f, n, ph0=0.0):
    ph, _ = _phase(f, n)
    return np.sin(2 * np.pi * ph + ph0)


_LFSR = None


def lfsr_noise(n, clock_hz, short=False):
    """NES noise channel: a 15-bit LFSR clocked at clock_hz (low = dark rumble, high = hiss); short = metallic mode"""
    global _LFSR
    if _LFSR is None:
        _LFSR = {}
        for mode, tap in (("long", 1), ("short", 6)):
            reg, out = 1, np.empty(32767)
            for i in range(32767):
                bit = (reg ^ (reg >> tap)) & 1
                reg = (reg >> 1) | (bit << 14)
                out[i] = 1.0 if reg & 1 else -1.0
            _LFSR[mode] = out
    seq = _LFSR["short" if short else "long"]
    off = R.integers(len(seq))
    idx = (off + np.floor(np.arange(n) * clock_hz / SR).astype(int)) % len(seq)
    return seq[idx]


def noise(n): return R.uniform(-1, 1, n)


def vib(n, rate=5.5, depth=0.012, delay=0.08):
    """pitch multiplier: vibrato that fades in after `delay`"""
    t = np.arange(n) / SR
    k = np.clip((t - delay) / 0.12, 0, 1)
    return 1 + depth * k * np.sin(2 * np.pi * rate * t)


def note(f, dur, kind="pulse", duty=0.5, a=0.004, d=0.12, s=0.6, r=0.05, gate=None, cutoff=5000, vibr=None, glide=None):
    """one chip note: f in Hz, dur = whole length incl. the release, gate = s until the release (default dur - r)"""
    n = N(dur)
    fa = np.full(n, float(f))
    if glide is not None:                                   # (to_hz, seconds): exponential slide
        to, gs = glide
        u = np.clip(np.arange(n) / SR / gs, 0, 1)
        fa = f * (to / f) ** u
    if vibr: fa = fa * vib(n, *vibr)
    if kind == "pulse": y = pulse(fa, n, duty)
    elif kind == "tri": y = tri(fa, n)
    else: y = sine(fa, n)
    y = y * env_adsr(n, a, d, s, r, gate if gate is not None else dur - r * 3)
    return lp(y, cutoff, 0.6)


def seq(notes, step, total=None, **kw):
    """notes = [(start in steps, length in steps, midi or None), ...] -> one buffer"""
    end = max(s0 + ln for s0, ln, _ in notes) * step + 0.4
    x = np.zeros(N(total or end))
    for s0, ln, m in notes:
        if m is None: continue
        mix(x, note(midi(m), ln * step + 0.06, gate=ln * step * 0.92, **kw), s0 * step)
    return x


# ── foley-ish building blocks (soft, warm) ─────────────────────────────────────────────────────────────────────────
def thump(dur, f0, f1, tau, g=1.0):
    """pitch-dropping sine: body of a footfall / a hit"""
    n = N(dur)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / (tau * 0.5))
    return sine(f, n) * env_ad(n, 0.002, tau) * g


def dirt(dur, fc, tau, g=1.0, crunch=0.3):
    """a scuff of dirt and dry leaves: low-passed noise + a few bright grains (8-bit flavoured LFSR)"""
    n = N(dur)
    x = lp(lfsr_noise(n, 9000) * 0.6 + noise(n) * 0.4, fc, 0.8) * env_ad(n, 0.003, tau)
    for _ in range(int(6 * crunch * 10) // 10 + 2):
        gn = N(0.004 + 0.008 * R.random())
        grain = bp(noise(gn), 2500 + 2500 * R.random(), 1.4) * env_ad(gn, 0.0005, 0.002)
        mix(x, grain, R.random() * dur * 0.6, crunch * (0.4 + 0.6 * R.random()))
    return x * g


def rustle(dur, fc=3200, density=60, g=1.0):
    """leaves: many short band-passed noise grains under a bell envelope"""
    n = N(dur)
    x = np.zeros(n)
    for _ in range(int(density * dur)):
        gn = N(0.006 + 0.02 * R.random())
        grain = bp(noise(gn), fc * (0.6 + 0.8 * R.random()), 1.2) * bell(gn, 0.3, 1.0)
        mix(x, grain, R.random() * dur, 0.3 + 0.7 * R.random())
    bed = bp(noise(n), fc * 0.8, 0.7) * 0.25
    return (x + bed) * bell(n, 0.25, 1.2) * g


def whoosh(dur, f_lo, f_hi, peak=0.45, q=1.4, g=1.0):
    n = N(dur)
    fc = lambda t: f_lo + (f_hi - f_lo) * np.sin(np.pi * min(1.0, t / dur))
    return bp(noise(n), fc, q) * bell(n, peak, 1.3) * g


def knock(dur, base, g=1.0):
    """hollow wood: a few inharmonic decaying partials + a click"""
    n = N(dur)
    x = np.zeros(n)
    for r_, a_, tau in ((1.0, 1.0, 0.09), (2.31, 0.5, 0.05), (3.9, 0.25, 0.03)):
        x += sine(base * r_, n, R.random() * 6) * env_ad(n, 0.001, tau) * a_
    x += bp(noise(n), 3000, 1.0) * env_ad(n, 0.0003, 0.004) * 0.6
    return x * g


def twigs(dur, count, g=1.0):
    """twig snaps: sharp band-passed clicks spread over dur"""
    n = N(dur)
    x = np.zeros(n)
    for _ in range(count):
        gn = N(0.012)
        c = bp(noise(gn), 1800 + 3000 * R.random(), 2.0) * env_ad(gn, 0.0003, 0.003)
        c += sine(700 + 900 * R.random(), gn) * env_ad(gn, 0.0005, 0.004) * 0.5
        mix(x, c, (R.random() ** 1.6) * dur, 0.4 + 0.6 * R.random())
    return x * g


def echo(x, delay, fb, taps=4, cutoff=3000):
    y = np.concatenate([x, np.zeros(N(delay * taps + 0.05))])
    tap = x.copy()
    for k in range(1, taps + 1):
        tap = lp(tap, cutoff) * fb
        mix(y, tap, delay * k)
    return y


# ── loudness / output ───────────────────────────────────────────────────────────────────────────────────────────────
def loud_rms(x):
    w = N(0.05)
    if len(x) < w: return np.sqrt(np.mean(x ** 2))
    p = np.convolve(x ** 2, np.ones(w) / w, mode="valid")
    return np.sqrt(p.max())


def finish(x, kind, fin=0.002, fout=0.015):
    x = x - np.mean(x)
    x = hp(x, 30)                                           # no DC / sub rumble
    g_rms = 10 ** (TARGET[kind] / 20) / max(loud_rms(x), 1e-9)
    g_pk = 10 ** (PEAK_DB / 20) / max(np.max(np.abs(x)), 1e-9)
    y = x * min(g_rms, g_pk)
    a, b = min(N(fin), len(y)), min(N(fout), len(y))
    y[:a] *= np.linspace(0, 1, a)
    y[len(y) - b:] *= np.linspace(1, 0, b)
    return y


REPORT = []


def write_wav(name, x):
    sf.write(os.path.join(OUT, name + ".wav"), x.astype(np.float32), SR, subtype="PCM_16")
    REPORT.append((name + ".wav", len(x) / SR, db(np.max(np.abs(x))), db(loud_rms(x))))


def write_ogg(name, x):
    """x: (n,) or (n, 2); a loop, so no fades"""
    pk = np.max(np.abs(x))
    y = x * (10 ** (-1.5 / 20) / pk) if pk > 10 ** (-1.5 / 20) else x
    y = y.astype(np.float32)
    # in blocks: one big write overflows the stack inside libsndfile's Vorbis encoder on Windows
    with sf.SoundFile(os.path.join(OUT, name + ".ogg"), "w", SR, 1 if y.ndim == 1 else y.shape[1], format="OGG",
                      subtype="VORBIS") as f:
        for i in range(0, len(y), 4096):
            f.write(y[i:i + 4096])
    mono = y if y.ndim == 1 else y.mean(axis=1)
    REPORT.append((name + ".ogg", len(y) / SR, db(np.max(np.abs(y))), db(np.sqrt(np.mean(mono ** 2)))))


SOUNDS = []


def sfx(name, seed, kind):
    def deco(fn):
        SOUNDS.append((name, seed, kind, fn))
        return fn
    return deco


# ═════════════════════════════ HERO ═════════════════════════════
# footsteps on a dirt path with dry leaves: 4 variants (the director never repeats one twice in a row); very soft
def _step(v):
    x = np.zeros(N(0.13))
    mix(x, thump(0.09, 150 + 25 * v, 70, 0.022), 0, 0.9)
    mix(x, dirt(0.11, 1100 + 250 * v, 0.03, crunch=0.25 + 0.1 * v), 0.002, 0.8)
    return x


for _v in range(4):
    sfx("l2_step_%d" % (_v + 1), 100 + _v, "soft")(lambda v=_v: _step(v))


@sfx("l2_jump", 110, "sfx")
def _jump():
    # chip "boing" up: 25 % pulse sliding up an octave + a puff of dust from the push-off
    x = note(330, 0.2, duty=0.25, a=0.003, d=0.09, s=0.3, r=0.04, glide=(700, 0.11), cutoff=4200)
    mix(x, dirt(0.08, 900, 0.02, crunch=0.15), 0, 0.5)
    return x


@sfx("l2_splash", 113, "sfx")
def _splash():
    # a small splash: a wet burst of filtered noise, a short "bloop" and a few droplets falling back
    x = np.zeros(N(0.45))
    n = N(0.18)
    mix(x, bp(noise(n), 1800, 0.8) * env_ad(n, 0.004, 0.09), 0, 0.9)
    mix(x, bp(noise(n), 4200, 1.2) * env_ad(n, 0.002, 0.05), 0.01, 0.5)
    mix(x, sine(np.linspace(520, 260, N(0.09)), N(0.09)) * env_ad(N(0.09), 0.003, 0.05), 0.02, 0.35)
    for at in (0.12, 0.19, 0.27, 0.33):
        m = N(0.04)
        mix(x, sine(np.linspace(1500 + 900 * R.random(), 800, m), m) * env_ad(m, 0.002, 0.02), at, 0.22)
    return x


@sfx("l2_splash_big", 114, "big")
def _splash_big():
    # the hero falls into the stream: a heavy wet slap, a burst of spray, bubbles gurgling up
    x = np.zeros(N(1.0))
    mix(x, thump(0.22, 150, 45, 0.07), 0, 1.0)
    n = N(0.5)
    mix(x, bp(noise(n), 1500, 0.7) * env_ad(n, 0.004, 0.2), 0.0, 1.0)
    mix(x, bp(noise(n), 4200, 1.0) * env_ad(n, 0.003, 0.12), 0.02, 0.5)
    for at in (0.18, 0.27, 0.36, 0.5, 0.62, 0.74):
        m = N(0.07)
        mix(x, sine(np.linspace(300 + 500 * R.random(), 900, m), m) * env_ad(m, 0.003, 0.04), at, 0.2)
    return x


@sfx("l2_splash_far", 115, "soft")
def _splash_far():
    # a splash far below, at the bottom of the ravine: dull, with an echo off the walls
    x = np.zeros(N(1.3))
    n = N(0.35)
    mix(x, lp(bp(noise(n), 900, 0.6), 1800) * env_ad(n, 0.006, 0.18), 0, 1.0)
    mix(x, thump(0.2, 110, 50, 0.07), 0, 0.5)
    return echo(x, 0.22, 0.45, taps=4, cutoff=1500)


@sfx("l2_fall_whoosh", 116, "sfx")
def _fall_whoosh():
    # "aaah!": a short yelp that slides down, over a whoosh of air rushing past
    x = np.zeros(N(1.0))
    n = N(0.4)
    f = np.linspace(620, 330, n) * (1 + 0.025 * np.sin(2 * np.pi * 9 * np.arange(n) / SR))
    yelp = (sine(f, n) + 0.35 * sine(f * 2, n) + 0.12 * sine(f * 3, n)) * env_ad(n, 0.02, 0.3)
    mix(x, lp(yelp, 2600), 0.0, 0.55)
    mix(x, whoosh(0.9, 1800, 350, peak=0.5, q=1.0), 0.05, 0.8)
    return x


@sfx("l2_plank_creak", 117, "sfx")
def _plank_creak():
    # old wood about to give way: a slow groan, then two cracks
    x = np.zeros(N(0.7))
    n = N(0.45)
    f = np.linspace(210, 150, n) * (1 + 0.08 * np.sin(2 * np.pi * 16 * np.arange(n) / SR))
    groan = bp(pulse(f, n, 0.3) * (0.5 + 0.5 * noise(n)), 700, 1.2) * env_ad(n, 0.08, 0.3)
    mix(x, groan, 0, 0.8)
    for at in (0.4, 0.5):
        m = N(0.05)
        mix(x, noise(m) * env_ad(m, 0.001, 0.02), at, 0.9)
    return x


@sfx("l2_drips", 118, "soft")
def _drips():
    # water dripping off him: a few plinks
    x = np.zeros(N(0.8))
    for at, f in ((0.0, 1500), (0.22, 1100), (0.41, 1700), (0.63, 1250)):
        m = N(0.06)
        mix(x, sine(np.linspace(f, f * 0.6, m), m) * env_ad(m, 0.002, 0.04), at, 0.8)
    return x


@sfx("l2_land", 111, "sfx")
def _land():
    x = np.zeros(N(0.2))
    mix(x, thump(0.16, 130, 52, 0.045), 0, 1.0)
    mix(x, dirt(0.16, 1300, 0.04, crunch=0.4), 0.003, 0.9)
    return x


@sfx("l2_slide", 112, "sfx")
def _slide():
    # sliding on the seat of his shorts through dirt and leaves: a gritty scrape that slows down
    d = 0.62
    n = N(d)
    grit = lfsr_noise(n, 7000) * 0.5 + noise(n) * 0.5
    scrape = bp(grit, lambda t: 1500 - 900 * t / d, 0.9)
    am = 0.75 + 0.25 * np.abs(lp(noise(n), 18))
    x = scrape * env_adsr(n, 0.02, 0.15, 0.65, 0.12, d * 0.62) * am
    mix(x, rustle(0.45, 3000, 50), 0.03, 0.35)
    mix(x, note(392, 0.16, duty=0.25, d=0.06, s=0.2, r=0.03, glide=(240, 0.12), cutoff=3000), 0, 0.25)   # chip "zip" down
    return x


@sfx("l2_turn", 113, "sfx")
def _turn():
    # quick body swing round the corner: an airy whoosh + a brush of leaves
    x = whoosh(0.3, 450, 2300, peak=0.35)
    mix(x, rustle(0.22, 3600, 70), 0.04, 0.35)
    return x


@sfx("l2_stumble", 114, "big")
def _stumble():
    # trips (log clipped / slid too late): a thud + a two-note chip "uh-oh"
    x = np.zeros(N(0.5))
    mix(x, thump(0.18, 120, 50, 0.05), 0, 1.0)
    mix(x, dirt(0.15, 1200, 0.04, crunch=0.5), 0, 0.8)
    mix(x, knock(0.12, 260), 0, 0.25)
    uh = seq([(0, 1, 76), (1, 2, 71)], 0.085, duty=0.5, d=0.08, s=0.5, r=0.04, cutoff=3200, vibr=(9, 0.02, 0.05))
    mix(x, uh, 0.05, 0.5)
    return x


def _sad_arp():
    """descending chip arpeggio that ends the crashes (the stars start spinning)"""
    return seq([(0, 1, 79), (1, 1, 76), (2, 1, 72), (3, 3, 67)], 0.07, duty=0.25, d=0.1, s=0.45, r=0.08, cutoff=3500,
               vibr=(7, 0.015, 0.1))


@sfx("l2_crash_trees", 120, "big")
def _crash_trees():
    # runs into the wall of trees: a deep body thump on a trunk, a hollow wood knock, a shower of leaves
    x = np.zeros(N(1.2))
    mix(x, thump(0.35, 95, 38, 0.09), 0, 1.0)
    mix(x, knock(0.3, 170), 0.002, 0.6)
    mix(x, dirt(0.2, 1500, 0.05, crunch=0.6), 0, 0.6)
    mix(x, rustle(0.9, 3000, 90), 0.06, 0.5)
    mix(x, _sad_arp(), 0.22, 0.42)
    return x


@sfx("l2_crash_thicket", 121, "big")
def _crash_thicket():
    # into the thicket of the blocked branch: twigs snapping, leaves, a softer body thump
    x = np.zeros(N(1.2))
    mix(x, thump(0.25, 110, 45, 0.06), 0, 0.8)
    mix(x, twigs(0.35, 18), 0, 0.7)
    mix(x, rustle(0.8, 2600, 110), 0.0, 0.7)
    mix(x, _sad_arp(), 0.22, 0.42)
    return x


@sfx("l2_crash_hit", 122, "big")
def _crash_hit():
    # caught on a log / branch without jumping / sliding: a cartoon "bonk" + a falling chip slide
    x = np.zeros(N(0.9))
    mix(x, thump(0.25, 140, 50, 0.07), 0, 1.0)
    mix(x, knock(0.25, 330), 0, 0.7)
    mix(x, note(620, 0.4, duty=0.5, d=0.15, s=0.3, r=0.08, glide=(150, 0.35), cutoff=3000), 0.02, 0.4)
    mix(x, dirt(0.2, 1300, 0.05, crunch=0.5), 0.0, 0.6)
    return x


# ═════════════════════════════ PICKUPS ═════════════════════════════
@sfx("l2_ball", 130, "sfx")
def _ball():
    # tennis ball: a soft felt "pock" + a bright two-note chip ding (B5 -> E6). Quick pickups step the pitch up (speed).
    x = np.zeros(N(0.3))
    mix(x, sine(900, N(0.03)) * env_ad(N(0.03), 0.001, 0.008), 0, 0.5)
    mix(x, note(midi(83), 0.07, duty=0.25, a=0.002, d=0.05, s=0.6, r=0.02, cutoff=6000), 0.0, 0.55)
    mix(x, note(midi(88), 0.24, duty=0.25, a=0.002, d=0.08, s=0.35, r=0.07, cutoff=6000), 0.055, 0.6)
    return echo(x, 0.075, 0.25, taps=2, cutoff=2500)


# ═════════════════════════════ THE CHASER ═════════════════════════════
def _stomps(times, g=1.0):
    x = np.zeros(N(max(times) + 0.15))
    for t in times:
        mix(x, thump(0.12, 90, 45, 0.035), t, g)
        mix(x, dirt(0.08, 800, 0.025, crunch=0.15), t, g * 0.5)
    return x


@sfx("l2_burger_peek", 140, "sfx")
def _peek():
    # the burger pops up behind him: two heavy stomps + a low comic "hm-hmm!" (wobbly low pulse)
    x = np.zeros(N(0.6))
    mix(x, _stomps([0.0, 0.17]), 0, 0.7)
    hm = seq([(0, 1, 50), (1, 2, 55)], 0.11, duty=0.5, a=0.01, d=0.1, s=0.6, r=0.05, cutoff=1400, vibr=(11, 0.03, 0.02))
    mix(x, hm, 0.08, 0.8)
    return x


@sfx("l2_burger_lunge", 141, "big")
def _lunge():
    # after a stumble: it lunges, closer and hungrier: quick stomps, a rising growly chip run, jaws clacking
    x = np.zeros(N(0.65))
    mix(x, _stomps([0.0, 0.1, 0.2]), 0, 0.7)
    run = seq([(0, 1, 45), (1, 1, 48), (2, 1, 51), (3, 2, 54)], 0.07, duty=0.25, a=0.005, d=0.08, s=0.6, r=0.04,
              cutoff=1800, vibr=(14, 0.03, 0.0))
    mix(x, run, 0.04, 0.8)
    for t in (0.36, 0.46):
        c = knock(0.06, 520)
        mix(x, c, t, 0.35)
    return x


@sfx("l2_swing", 142, "sfx")
def _swing():
    # the camera swings round to face the burger: a slow low whoosh
    return whoosh(0.45, 260, 1300, peak=0.5, q=1.1)


@sfx("l2_chew", 143, "soft")
def _chew():
    # one chew (the bun bobs): a muffled squish
    n = N(0.13)
    x = lp(noise(n), 700) * env_ad(n, 0.01, 0.04) * (1 + 0.6 * np.sin(2 * np.pi * 30 * np.arange(n) / SR))
    mix(x, thump(0.08, 140, 90, 0.02), 0, 0.5)
    return x


# ═════════════════════════════ SET-PIECES (hard remix) ═════════════════════════════
@sfx("l2_rumble", 150, "sfx")
def _rumble():
    # the rolling log, far off and coming: a low rolling rumble that swells (wobbling noise + deep thumps)
    n = N(1.5)
    t = tt(1.5)
    body = lp(noise(n), 260) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * bell(n, 0.7, 1.4)
    x = body * 1.0
    for k in range(9):
        mix(x, thump(0.12, 80, 42, 0.04), 0.12 + k * 0.14, 0.3 + 0.05 * k)
    mix(x, dirt(1.2, 700, 0.5, crunch=0.2), 0.1, 0.25)
    return x


@sfx("l2_growl", 151, "sfx")
def _growl():
    # the burger in the bush: a low rattling growl (buzzy low pulse, fast wobble) and rustling leaves
    x = np.zeros(N(0.75))
    g = note(midi(40), 0.6, duty=0.35, a=0.04, d=0.3, s=0.7, r=0.15, cutoff=900, vibr=(22, 0.06, 0.0), glide=(midi(36), 0.5))
    mix(x, g, 0.0, 0.9)
    mix(x, rustle(0.6, 2800, 120), 0.0, 0.6)
    return x


@sfx("l2_vine", 152, "sfx")
def _vine():
    # a vine swishing across the path: a short airy whoosh with a creak
    x = whoosh(0.45, 700, 2600, 0.4, 1.8, 0.9)
    mix(x, knock(0.1, 460), 0.0, 0.2)
    return x


@sfx("l2_plank", 153, "sfx")
def _plank():
    # a plank gives way: a dry crack and a short falling clatter
    x = np.zeros(N(0.5))
    mix(x, twigs(0.12, 3), 0, 0.9)
    mix(x, knock(0.2, 240), 0.0, 0.8)
    mix(x, knock(0.18, 190), 0.14, 0.5)
    mix(x, thump(0.2, 130, 50, 0.06), 0.25, 0.5)
    return x


@sfx("l2_stamp", 154, "sfx")
def _stamp():
    # the herd: a heavy double stomp (several burgers)
    x = np.zeros(N(0.4))
    mix(x, _stomps([0.0, 0.06, 0.2, 0.25]), 0, 0.9)
    mix(x, thump(0.3, 70, 36, 0.09), 0.0, 0.6)
    return x


@sfx("l2_stinger_up", 155, "sfx")
def _stinger_up():
    # a section gets harder: a short rising chip fanfare
    return seq([(0, 1, 57), (1, 1, 60), (2, 1, 64), (3, 3, 69)], 0.07, duty=0.25, a=0.004, d=0.08, s=0.6, r=0.05, cutoff=4800)


@sfx("l2_stinger_calm", 156, "sfx")
def _stinger_calm():
    # relief after a peak: a soft falling two-note sigh
    return seq([(0, 2, 69), (2, 4, 64)], 0.12, duty=0.5, a=0.01, d=0.12, s=0.5, r=0.1, cutoff=2600)


@sfx("l2_close", 157, "sfx")
def _close():
    # "CLOSE!": a fast whoosh that dives past the ear and a bright ping
    x = whoosh(0.28, 3200, 600, 0.3, 1.6, 0.9)
    mix(x, note(midi(91), 0.2, duty=0.25, a=0.002, d=0.06, s=0.4, r=0.08, cutoff=6500), 0.05, 0.6)
    return x


@sfx("l2_combo", 158, "sfx")
def _combo():
    # the combo multiplier goes up: a bright pentatonic double chime
    x = np.zeros(N(0.35))
    mix(x, note(midi(79), 0.08, duty=0.25, a=0.002, d=0.05, s=0.6, r=0.02, cutoff=6500), 0.0, 0.6)
    mix(x, note(midi(86), 0.25, duty=0.25, a=0.002, d=0.08, s=0.4, r=0.1, cutoff=6500), 0.07, 0.65)
    return echo(x, 0.09, 0.3, taps=2, cutoff=3000)


@sfx("l2_combo_lost", 159, "sfx")
def _combo_lost():
    # the combo breaks: a short falling buzz
    return note(midi(64), 0.25, duty=0.5, a=0.002, d=0.1, s=0.3, r=0.08, glide=(midi(48), 0.22), cutoff=2200)


@sfx("l2_sprint", 160, "sfx")
def _sprint():
    # the downhill burst: a rising wind rush
    x = whoosh(0.9, 400, 3000, 0.7, 1.2, 0.9)
    mix(x, thump(0.2, 110, 60, 0.06), 0.0, 0.3)
    return x


# ═════════════════════════════ START / END / UI ═════════════════════════════
@sfx("l2_start", 150, "jingle")
def _start():
    # "let's go!": a bright rising arpeggio C5 E5 G5 C6 with a sparkle
    x = seq([(0, 1, 72), (1, 1, 76), (2, 1, 79), (3, 4, 84)], 0.075, duty=0.25, d=0.12, s=0.5, r=0.1, cutoff=5500,
            vibr=(6, 0.01, 0.12))
    mix(x, seq([(0, 1, 60), (1, 1, 64), (2, 1, 67), (3, 4, 72)], 0.075, kind="tri", d=0.2, s=0.6, r=0.1, cutoff=3000), 0, 0.6)
    return echo(x, 0.12, 0.25, taps=2, cutoff=3000)


@sfx("l2_caught", 151, "jingle")
def _caught():
    # the "caught" panel: a gentle, slightly comic "wah-wah-wah-waaah" (falling half steps, the last one wobbles)
    x = seq([(0, 2, 67), (2, 2, 66), (4, 2, 65), (6, 7, 64)], 0.12, duty=0.5, a=0.02, d=0.2, s=0.7, r=0.12,
            cutoff=2600, vibr=(5.5, 0.025, 0.06))
    mix(x, seq([(0, 2, 55), (2, 2, 54), (4, 2, 53), (6, 7, 52)], 0.12, kind="tri", a=0.02, d=0.3, s=0.7, r=0.12, cutoff=2000), 0, 0.7)
    return x


@sfx("l2_ui_click", 152, "ui")
def _click():
    # a soft chip click for the pause pill and the panel buttons (the director pitches it down for "back" / menu)
    x = note(1046, 0.05, duty=0.5, a=0.001, d=0.02, s=0.2, r=0.01, cutoff=4500)
    mix(x, note(1568, 0.04, duty=0.25, a=0.001, d=0.015, s=0.1, r=0.01, cutoff=4500), 0.018, 0.5)
    return x


# ═════════════════════════════ LOOPS (Ogg) ═════════════════════════════
def pan2(x, p):
    """mono -> stereo, constant power, p = -1 (left) .. 1 (right)"""
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1)


def music():
    """Night forest chase: A minor, 128 BPM, 16 bars (30 s), loops seamlessly.
    Triangle bass, soft 25 % pulse arpeggio, 50 % pulse lead with vibrato and an echo, gentle LFSR drums."""
    bpm = 128
    e = 60 / bpm / 2                                       # an eighth note, s
    bars = 16
    L = N(bars * 8 * e)
    chords = ["Am", "F", "C", "G", "Am", "F", "G", "E",
              "Dm", "Am", "F", "C", "Dm", "Am", "E", "E"]
    CH = {"Am": (57, [69, 72, 76]), "F": (53, [65, 69, 72]), "C": (48, [67, 72, 76]), "G": (55, [67, 71, 74]),
          "E": (52, [68, 71, 76]), "Dm": (50, [65, 69, 74])}
    lead = [
        [(0, 2, 76), (2, 2, 72), (4, 1, 69), (5, 1, 72), (6, 2, 76)],
        [(0, 3, 77), (3, 1, 76), (4, 2, 74), (6, 2, 72)],
        [(0, 2, 72), (2, 2, 76), (4, 2, 79), (6, 2, 76)],
        [(0, 4, 74), (4, 2, 71), (6, 2, 67)],
        [(0, 2, 76), (2, 2, 72), (4, 1, 69), (5, 1, 72), (6, 2, 76)],
        [(0, 2, 77), (2, 2, 81), (4, 2, 79), (6, 2, 77)],
        [(0, 2, 76), (2, 2, 74), (4, 2, 71), (6, 2, 74)],
        [(0, 6, 71), (6, 2, 68)],
        [(0, 4, 74), (4, 2, 77), (6, 2, 81)],
        [(0, 4, 76), (4, 4, 72)],
        [(0, 2, 72), (2, 2, 74), (4, 2, 77), (6, 2, 79)],
        [(0, 6, 76), (6, 2, 74)],
        [(0, 2, 77), (2, 2, 74), (4, 2, 69), (6, 2, 74)],
        [(0, 2, 76), (2, 2, 72), (4, 4, 69)],
        [(0, 2, 71), (2, 2, 68), (4, 2, 71), (6, 2, 74)],
        [(0, 4, 76), (4, 4, None)],
    ]
    bass_x, arp_x, lead_x, drum_x = np.zeros(L), np.zeros(L), np.zeros(L), np.zeros(L)
    bass_pat = [0, 0, 12, 0, 7, 0, 12, 7]                  # semitones over the root, one per eighth
    kick = lambda: tri(np.geomspace(150, 45, N(0.12)), N(0.12)) * env_ad(N(0.12), 0.001, 0.05)
    snare = lambda: lp(lfsr_noise(N(0.14), 11000), 5000) * env_ad(N(0.14), 0.001, 0.045)
    hat = lambda: hp(lfsr_noise(N(0.04), 40000, short=True), 6000) * env_ad(N(0.04), 0.0005, 0.012)
    for b, ch in enumerate(chords):
        root, tones = CH[ch]
        t0 = b * 8 * e
        for k, semi in enumerate(bass_pat):
            mix_circ(bass_x, note(midi(root - 12 + semi), e * 0.95, kind="tri", a=0.003, d=0.15, s=0.7, r=0.03,
                                  gate=e * 0.8, cutoff=2500), t0 + k * e)
        for k in range(16):                               # sixteenth arpeggio up and down the chord
            m = (tones + [tones[1] + 12])[[0, 1, 2, 3, 2, 1, 0, 1][k % 8]]
            mix_circ(arp_x, note(midi(m), e * 0.5, duty=0.25, a=0.002, d=0.05, s=0.15, r=0.02, cutoff=3200),
                     t0 + k * e / 2, 0.6 if k % 4 == 0 else 0.42)
        for s0, ln, m in lead[b]:
            if m is None: continue
            mix_circ(lead_x, note(midi(m), ln * e + 0.08, duty=0.5, a=0.01, d=0.2, s=0.6, r=0.06, gate=ln * e * 0.9,
                                  cutoff=3600, vibr=(5.5, 0.012, 0.12)), t0 + s0 * e)
        for k in range(8):
            if k in (0, 4) or (k == 7 and b % 2 == 1): mix_circ(drum_x, kick(), t0 + k * e, 0.9)
            if k in (2, 6): mix_circ(drum_x, snare(), t0 + k * e, 0.45)
            mix_circ(drum_x, hat(), t0 + k * e + e * 0.5, 0.18 if k % 2 else 0.12)
    # echo on the lead (dotted eighth), circular so the repeats wrap round the seam
    d3 = 3 * e / 2
    lead_echo = np.zeros(L)
    tap = lead_x.copy()
    for k in range(1, 4):
        tap = circ(tap, lambda s: lp(s, 2400)) * 0.32
        mix_circ(lead_echo, tap, d3 * k)
    st = pan2(bass_x, 0) * 0.9 + pan2(arp_x, -0.35) * 0.32 + pan2(lead_x, 0.15) * 0.5 + pan2(lead_echo, -0.45) * 0.5 \
        + pan2(drum_x, 0.05) * 0.55
    for c in range(2):
        st[:, c] = circ(st[:, c], lambda s: lp(hp(s, 35), 7500))
    return st / np.max(np.abs(st)) * 0.84


def music_hi():
    """The drive layer, bar for bar the same length as music() (they loop in sync): four-on-the-floor kick, backbeat snare,
    sixteenth hats, a pumping octave bass and a bright octave-up arpeggio. The game fades it in with the section intensity."""
    bpm = 128
    e = 60 / bpm / 2
    L = N(16 * 8 * e)
    chords = ["Am", "F", "C", "G", "Am", "F", "G", "E", "Dm", "Am", "F", "C", "Dm", "Am", "E", "E"]
    CH = {"Am": (57, [69, 72, 76]), "F": (53, [65, 69, 72]), "C": (48, [67, 72, 76]), "G": (55, [67, 71, 74]),
          "E": (52, [68, 71, 76]), "Dm": (50, [65, 69, 74])}
    bass_x, arp_x, drum_x = np.zeros(L), np.zeros(L), np.zeros(L)
    kick = lambda: tri(np.geomspace(170, 45, N(0.13)), N(0.13)) * env_ad(N(0.13), 0.001, 0.06)
    snare = lambda: lp(lfsr_noise(N(0.16), 11000), 5500) * env_ad(N(0.16), 0.001, 0.055)
    hat = lambda: hp(lfsr_noise(N(0.03), 40000, short=True), 6500) * env_ad(N(0.03), 0.0005, 0.009)
    for b, ch in enumerate(chords):
        root, tones = CH[ch]
        t0 = b * 8 * e
        for k in range(8):
            mix_circ(drum_x, kick(), t0 + k * e, 0.8 if k % 2 == 0 else 0.0)
            if k in (2, 6): mix_circ(drum_x, snare(), t0 + k * e, 0.6)
            mix_circ(drum_x, hat(), t0 + k * e, 0.16)
            mix_circ(drum_x, hat(), t0 + k * e + e * 0.5, 0.1)
            mix_circ(bass_x, note(midi(root - 12 + (12 if k % 2 else 0)), e * 0.9, kind="tri", a=0.003, d=0.1, s=0.6, r=0.03,
                                  gate=e * 0.7, cutoff=2200), t0 + k * e, 0.8)
        for k in range(16):
            m = (tones + [tones[1] + 12])[[0, 1, 2, 3, 2, 1, 3, 2][k % 8]] + 12
            mix_circ(arp_x, note(midi(m), e * 0.45, duty=0.125, a=0.002, d=0.04, s=0.1, r=0.02, cutoff=4200),
                     t0 + k * e / 2, 0.5 if k % 4 == 0 else 0.34)
    st = pan2(bass_x, 0) * 0.6 + pan2(arp_x, 0.3) * 0.28 + pan2(drum_x, 0.05) * 0.7
    for c in range(2):
        st[:, c] = circ(st[:, c], lambda s: lp(hp(s, 35), 8000))
    return st / np.max(np.abs(st)) * 0.8


def forest():
    """Night forest ambience, 32 s stereo loop: soft wind, two crickets left and right, a distant cricket bed, leaves
    stirring now and then, one owl far away. Everything is rendered circularly, so the loop has no seam."""
    D = 32.0
    L = N(D)
    t = np.arange(L) / D                                  # 0..1 over the loop
    # wind: low-passed noise, its level drifting (whole cycles over the loop -> seamless)
    wl = circ(noise(L), lambda s: lp(s, 420, 0.6))
    wr = circ(noise(L), lambda s: lp(s, 380, 0.6))
    gust = 0.55 + 0.25 * np.sin(2 * np.pi * 2 * t + 0.6) + 0.15 * np.sin(2 * np.pi * 5 * t + 2.1) + 0.05 * np.sin(2 * np.pi * 11 * t)
    st = np.stack([wl * gust, wr * gust], axis=1) * 0.55
    # a distant bed of crickets: high, faint, shimmering
    bed = circ(noise(L), lambda s: bp(s, 4600, 6)) * (0.6 + 0.4 * np.sin(2 * np.pi * 37 * t) ** 2)
    st += pan2(bed, 0.0) * 0.05

    def cricket(fc, pulses, rate, period, jitter, p, g):
        x = np.zeros(L)
        at = R.random() * period
        while at < D:
            for k in range(pulses):
                n = N(0.016)
                ch = sine(fc * (1 + 0.004 * k), n) * np.sin(np.pi * np.arange(n) / n) ** 2
                mix_circ(x, ch, at + k / rate, g * (0.75 + 0.25 * R.random()))
            at += period * (1 + jitter * (R.random() * 2 - 1))
        return pan2(lp(x, 7000), p)

    st += cricket(4400, 3, 32, 0.72, 0.12, -0.55, 0.11)
    st += cricket(3850, 4, 28, 1.15, 0.15, 0.6, 0.08)
    # leaves stirring with the gusts
    for k in range(7):
        at = (k + 0.3 + 0.4 * R.random()) * D / 7
        mix_circ(st[:, 0], rustle(1.4, 2600, 45), at, 0.05 * (0.5 + R.random()))
        mix_circ(st[:, 1], rustle(1.4, 2600, 45), at + 0.05, 0.05 * (0.5 + R.random()))
    # the owl, far away on the right: "hoo ... hoo-hoo"
    owl = np.zeros(N(2.2))
    for at, ln in ((0.0, 0.5), (0.85, 0.22), (1.12, 0.6)):
        n = N(ln)
        f = 390 * (1 + 0.04 * np.sin(np.pi * np.arange(n) / n)) * (1 - 0.06 * np.arange(n) / n)
        h = (sine(f, n) + 0.12 * sine(f * 2, n)) * bell(n, 0.3, 1.5)
        h += bp(noise(n), 800, 2) * bell(n, 0.3, 1.5) * 0.08
        mix(owl, h, at)
    owl = echo(lp(owl, 1500), 0.31, 0.3, taps=3, cutoff=900)
    for c, g in ((0, 0.035), (1, 0.06)):
        mix_circ(st[:, c], owl, 19.5, g)
    for c in range(2):
        st[:, c] = circ(st[:, c], lambda s: hp(s, 40))
    return st / np.max(np.abs(st)) * 0.84


def stream():
    """A shallow brook, 6 s mono loop (rendered circularly): a bed of band-passed noise with a slow swell, plus small
    bubbling plinks. Mono, so the director can pan / fade it with the distance."""
    D = 6.0
    n = N(D)
    bed = circ(noise(n), lambda s: lp(hp(s, 220), 3400)) * 0.5
    bed += circ(noise(n), lambda s: bp(s, 1100, 0.7)) * 0.6
    swell = 0.75 + 0.25 * np.sin(2 * np.pi * np.arange(n) / n * 3 + 0.8) + 0.12 * np.sin(2 * np.pi * np.arange(n) / n * 7)
    x = bed * swell
    for _ in range(26):
        at = R.random() * D
        m = N(0.05)
        f = 700 + 1500 * R.random()
        plink = sine(np.linspace(f, f * 1.5, m), m) * env_ad(m, 0.002, 0.03)
        mix_circ(x, plink, at, 0.05 + 0.05 * R.random())
    x = circ(x, lambda s: hp(s, 120))
    return x / np.max(np.abs(x)) * 0.8


LOOPS = [("l2_music_loop", 200, music), ("l2_forest_loop", 201, forest), ("l2_music_hi_loop", 202, music_hi), ("l2_stream_loop", 203, stream)]


def main(args):
    global R
    os.makedirs(OUT, exist_ok=True)
    pick = lambda name: not args or any(name.startswith(a) for a in args)
    for name, seed, kind, fn in SOUNDS:
        if not pick(name): continue
        R = np.random.default_rng(seed)
        write_wav(name, finish(fn(), kind))
    for name, seed, fn in LOOPS:
        if not pick(name): continue
        R = np.random.default_rng(seed)
        write_ogg(name, fn())
    print("%-24s %6s %8s %9s" % ("file", "sec", "peak dB", "loud dB"))
    for f, d, pk, lr in REPORT:
        print("%-24s %6.2f %8.1f %9.1f" % (f, d, pk, lr))


if __name__ == "__main__":
    main(sys.argv[1:])
