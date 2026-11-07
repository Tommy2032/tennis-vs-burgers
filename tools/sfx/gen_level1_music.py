#!/usr/bin/env python3
"""gen_level1_music.py: generates a driving, high-energy jazz-metal action pursuit BGM loop for Level 1 (Trunk Escape) & Cutscene 2 (Black Car).
Pure Python - zero external dependencies.
Features:
- Driving tempo at 132 BPM with high-energy action groove
- Punchy funk-metal slap/finger bass with octave bounces and low-end grit
- Crisp driving drum break: punchy kick, snapping snare with ghost notes, 16th hats, ride cymbal drive
- Muted overdriven funk/metal rhythm guitar chops on the syncopated upbeats
- Warm Rhodes 9th chords + punchy brass/horn action stabs
- Cinematic noir brass & soaring guitar lead melody with stereo tape echo
- Seamless 16-bar circular loop at 132 BPM (~29.09s)
"""

import math
import os
import random
import struct
import wave

SR = 44100
BPM = 132.0
BEAT_DUR = 60.0 / BPM
BAR_DUR = BEAT_DUR * 4.0
NUM_BARS = 16
TOTAL_DUR = NUM_BARS * BAR_DUR
TOTAL_SAMPLES = int(TOTAL_DUR * SR)

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "audio")

# ── DSP Biquad Filters ────────────────────────────────────────────────────────
def biquad_coeffs(filter_type, f0, Q=0.707, gain_db=0.0):
    w0 = 2.0 * math.pi * f0 / SR
    cos_w0 = math.cos(w0)
    sin_w0 = math.sin(w0)
    alpha = sin_w0 / (2.0 * Q)
    
    if filter_type == 'lp':
        b0 = (1.0 - cos_w0) / 2.0
        b1 = 1.0 - cos_w0
        b2 = (1.0 - cos_w0) / 2.0
        a0 = 1.0 + alpha
        a1 = -2.0 * cos_w0
        a2 = 1.0 - alpha
    elif filter_type == 'hp':
        b0 = (1.0 + cos_w0) / 2.0
        b1 = -(1.0 + cos_w0)
        b2 = (1.0 + cos_w0) / 2.0
        a0 = 1.0 + alpha
        a1 = -2.0 * cos_w0
        a2 = 1.0 - alpha
    elif filter_type == 'bp':
        b0 = alpha
        b1 = 0.0
        b2 = -alpha
        a0 = 1.0 + alpha
        a1 = -2.0 * cos_w0
        a2 = 1.0 - alpha
    elif filter_type == 'peak':
        A = 10.0 ** (gain_db / 40.0)
        b0 = 1.0 + alpha * A
        b1 = -2.0 * cos_w0
        b2 = 1.0 - alpha * A
        a0 = 1.0 + alpha / A
        a1 = -2.0 * cos_w0
        a2 = 1.0 - alpha / A
    else:
        return (1.0, 0.0, 0.0, 0.0, 0.0)
    return (b0/a0, b1/a0, b2/a0, a1/a0, a2/a0)

def apply_filter(buf, coeffs):
    b0, b1, b2, a1, a2 = coeffs
    x1 = x2 = y1 = y2 = 0.0
    out = [0.0] * len(buf)
    for i in range(len(buf)):
        x = buf[i]
        y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        out[i] = y
        x2, x1 = x1, x
        y2, y1 = y1, y
    return out

def soft_distort(x, pre_gain=8.0):
    xg = x * pre_gain
    if xg >= 0:
        return math.tanh(xg) * 0.82 + 0.18 * math.tanh(xg * 2.0)
    else:
        return math.tanh(xg * 1.3) * 0.72

# ── Frequencies ────────────────────────────────────────────────────────────────
NOTES = {
    'D1': 36.71, 'E1': 41.20, 'F1': 43.65, 'G1': 49.00, 'A1': 55.00, 'Bb1': 58.27, 'B1': 61.74,
    'C2': 65.41, 'D2': 73.42, 'E2': 82.41, 'F2': 87.31, 'G2': 98.00, 'A2': 110.00, 'Bb2': 116.54, 'C#3': 138.59,
    'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00, 'A3': 220.00, 'Bb3': 233.08, 'C4': 261.63, 'C#4': 277.18,
    'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'Bb4': 466.16, 'C5': 523.25, 'D5': 587.33,
    'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00
}

# ── Instrument Synthesizers ───────────────────────────────────────────────────
def render_driving_bass(note_name, dur, is_slap=False):
    """Punchy overdriven slap/finger bass with high-energy attack."""
    f = NOTES.get(note_name, 73.42)
    n = int(dur * SR)
    raw = [0.0] * n
    r = random.Random(int(f * 17))
    for i in range(n):
        t = i / SR
        # Snappy fast attack (1ms), punchy decay
        decay = 18.0 if is_slap else 5.5
        env = min(1.0, t * 550.0) * math.exp(-t * decay)
        fund = math.sin(2 * math.pi * f * t)
        h2 = 0.55 * math.sin(4 * math.pi * f * t)
        h3 = 0.35 * math.sin(6 * math.pi * f * t)
        h4 = 0.20 * math.sin(8 * math.pi * f * t)
        pop = (r.uniform(-1, 1) * math.exp(-t * 220.0)) * (0.6 if is_slap else 0.25)
        raw[i] = (fund * 0.95 + h2 * 0.5 + h3 * 0.3 + h4 * 0.15 + pop) * env
    # Mild tube drive for punchy metal presence
    dist = [soft_distort(x, pre_gain=3.5) for x in raw]
    c_lp = biquad_coeffs('lp', 1600.0, 0.707)
    return apply_filter(dist, c_lp)

def render_funk_guitar_chop(chord_notes, dur):
    """Driving muted funk/metal rhythm guitar stabs with envelope wah filter."""
    n = int(dur * SR)
    buf = [0.0] * n
    r = random.Random(88)
    for name in chord_notes:
        f = NOTES.get(name, 220.0)
        p = r.random()
        for i in range(n):
            t = i / SR
            env = min(1.0, t * 600.0) * math.exp(-t * 22.0)
            saw = (2.0 * ((f * t + p) % 1.0) - 1.0)
            buf[i] += saw * env * 0.15
    # Overdrive bite
    dist = [soft_distort(x, pre_gain=6.5) for x in buf]
    c_bp = biquad_coeffs('bp', 1800.0, 1.8)
    return apply_filter(dist, c_bp)

def render_brass_stab(chord_notes, dur):
    """Aggressive jazz-rock brass horn stabs."""
    n = int(dur * SR)
    buf = [0.0] * n
    for name in chord_notes:
        f = NOTES.get(name, 293.66)
        for i in range(n):
            t = i / SR
            env = min(1.0, t * 200.0) * math.exp(-t * 6.5)
            s1 = math.sin(2 * math.pi * f * t)
            s2 = 0.6 * math.sin(4 * math.pi * f * t)
            s3 = 0.4 * math.sin(6 * math.pi * f * t)
            s4 = 0.25 * math.sin(8 * math.pi * f * t)
            buf[i] += (s1 + s2 + s3 + s4) * env * 0.14
    c_peak = biquad_coeffs('peak', 2200.0, 1.6, gain_db=4.5)
    c_lp = biquad_coeffs('lp', 4500.0, 0.707)
    return apply_filter(apply_filter(buf, c_peak), c_lp)

def render_rhodes_chord(notes, dur):
    """Rich Rhodes chords with bite and warmth."""
    n = int(dur * SR)
    buf = [0.0] * n
    for name in notes:
        f = NOTES.get(name, 261.63)
        for i in range(n):
            t = i / SR
            bell = math.exp(-t * 12.0) * 0.35
            body = min(1.0, t * 220.0) * math.exp(-t * 2.8)
            fund = math.sin(2 * math.pi * f * t)
            h2 = 0.3 * math.sin(4 * math.pi * f * t)
            tine = bell * math.sin(2 * math.pi * f * 5.8 * t)
            trem = 1.0 + 0.12 * math.sin(2 * math.pi * 6.5 * t)
            buf[i] += ((fund + h2) * body + tine) * trem * 0.16
    return apply_filter(buf, biquad_coeffs('lp', 2800.0, 0.707))

def render_lead_hook(note_name, dur):
    """Overdriven jazz-metal lead guitar/sax melody."""
    f = NOTES.get(note_name, 349.23)
    n = int(dur * SR)
    raw = [0.0] * n
    for i in range(n):
        t = i / SR
        vib = math.sin(2 * math.pi * 6.0 * t) * 0.012 if t > 0.08 else 0.0
        fv = f * (1.0 + vib)
        env = min(1.0, t * 350.0) * (0.85 * math.exp(-t * 2.5) + 0.15)
        s1 = math.sin(2 * math.pi * fv * t)
        s2 = 0.45 * math.sin(4 * math.pi * fv * t)
        s3 = 0.30 * math.sin(6 * math.pi * fv * t)
        raw[i] = (s1 + s2 + s3) * env * 0.40
    dist = [soft_distort(x, pre_gain=9.0) for x in raw]
    c_peak = biquad_coeffs('peak', 2800.0, 1.8, gain_db=5.0)
    c_lp = biquad_coeffs('lp', 4800.0, 0.707)
    return apply_filter(apply_filter(dist, c_peak), c_lp)

def render_driving_drums():
    # Punchy action kick
    n_k = int(0.22 * SR)
    k_buf = [0.0] * n_k
    for i in range(n_k):
        t = i / SR
        f = 58.0 + 105.0 * math.exp(-t * 32.0)
        p = 2 * math.pi * (58.0 * t - (105.0 / 32.0) * math.exp(-t * 32.0))
        click = math.sin(2 * math.pi * 2800.0 * t) * math.exp(-t * 110.0) * 0.35
        k_buf[i] = (math.sin(p) + click) * math.exp(-t * 18.0) * min(1.0, t * 650.0) * 0.95
    
    # Snappy action snare (crack + wire rattle)
    n_s = int(0.24 * SR)
    s_buf = [0.0] * n_s
    r = random.Random(515)
    for i in range(n_s):
        t = i / SR
        crack = math.sin(2 * math.pi * 240.0 * t) * math.exp(-t * 32.0)
        noise = r.uniform(-1, 1) * math.exp(-t * 16.0)
        s_buf[i] = (crack * 0.6 + noise * 0.8) * min(1.0, t * 800.0) * 0.95
    s_buf = apply_filter(s_buf, biquad_coeffs('peak', 2400.0, 1.5, gain_db=4.0))

    # Closed hi-hat
    n_h = int(0.08 * SR)
    h_buf = [0.0] * n_h
    r2 = random.Random(212)
    for i in range(n_h):
        t = i / SR
        h_buf[i] = r2.uniform(-1, 1) * math.exp(-t * 45.0) * 0.45
    h_buf = apply_filter(h_buf, biquad_coeffs('hp', 6800.0, 0.707))

    # Ride cymbal
    n_r = int(0.35 * SR)
    r_buf = [0.0] * n_r
    for i in range(n_r):
        t = i / SR
        shimmer = (math.sin(2 * math.pi * 3200.0 * t) * 0.4 + math.sin(2 * math.pi * 5800.0 * t) * 0.3)
        wash = r2.uniform(-1, 1) * 0.3
        r_buf[i] = (shimmer + wash) * math.exp(-t * 7.5) * 0.35
    r_buf = apply_filter(r_buf, biquad_coeffs('hp', 5000.0, 0.707))

    # Crash
    n_c = int(0.85 * SR)
    c_buf = [0.0] * n_c
    for i in range(n_c):
        t = i / SR
        c_buf[i] = r2.uniform(-1, 1) * math.exp(-t * 4.2) * 0.65
    c_buf = apply_filter(c_buf, biquad_coeffs('hp', 4500.0, 0.707))

    return k_buf, s_buf, h_buf, r_buf, c_buf

def mix_into(track_l, track_r, sample, start_idx, pan=0.0, gain=1.0):
    n = len(sample)
    gl = gain * math.cos((pan + 1.0) * math.pi / 4.0)
    gr = gain * math.sin((pan + 1.0) * math.pi / 4.0)
    for i in range(n):
        idx = (start_idx + i) % TOTAL_SAMPLES
        s = sample[i]
        track_l[idx] += s * gl
        track_r[idx] += s * gr

# ── Main Composition ──────────────────────────────────────────────────────────
def main():
    print("=== Generating High-Energy Driving Jazz-Metal BGM (Cutscene 2 & Level 1) ===")
    print(f"BPM: {BPM}, Bars: {NUM_BARS}, Duration: {TOTAL_DUR:.2f}s ({TOTAL_SAMPLES} samples)")
    
    track_l = [0.0] * TOTAL_SAMPLES
    track_r = [0.0] * TOTAL_SAMPLES
    
    e = BEAT_DUR / 2.0   # eighth note
    s16 = e / 2.0        # sixteenth
    
    # Harmony: Dm9 (Bars 0-3) -> Bbmaj7#11 (Bars 4-5) -> Gm9 (Bars 6-7)
    #          Dm9 Climax (Bars 8-11) -> Bbmaj7 (Bars 12-13) -> A7alt Turnaround (Bars 14-15)
    chord_prog = [
        ["D3", "F3", "A3", "C4", "E4"],
        ["D3", "F3", "A3", "C4", "E4"],
        ["D3", "F3", "A3", "C4", "E4"],
        ["D3", "F3", "A3", "C4", "E4"],
        
        ["Bb2", "F3", "A3", "D4"],
        ["Bb2", "F3", "A3", "D4"],
        ["G2", "F3", "Bb3", "D4", "A4"],
        ["G2", "F3", "Bb3", "D4", "A4"],
        
        ["D3", "F3", "A3", "C4", "E4"],
        ["D3", "F3", "A3", "C4", "E4"],
        ["D3", "F3", "A3", "C4", "E4"],
        ["D3", "F3", "A3", "C4", "E4"],
        
        ["Bb2", "F3", "A3", "D4"],
        ["Bb2", "F3", "A3", "D4"],
        ["A2", "G3", "C#4", "F4", "C5"],
        ["A2", "G3", "C#4", "E4", "C5"],
    ]

    # 1. SLAP & DRIVING FUNK-METAL BASS
    print("Synthesizing Driving Funk-Metal Slap/Finger Bass...")
    bass_patterns = [
        # Dm9 driving action groove: Root - 16th slap octave - bounce - fifth
        [('D2', 0.0, False), ('D3', 0.5, True), ('D2', 1.0, False), ('F2', 2.0, False),
         ('G2', 2.5, False), ('D2', 3.0, False), ('D3', 3.5, True), ('C2', 3.75, False)],
        [('D2', 0.0, False), ('D3', 0.5, True), ('D2', 1.0, False), ('F2', 2.0, False),
         ('A2', 2.5, False), ('G2', 3.0, False), ('F2', 3.5, False), ('E2', 3.75, False)],
        [('D2', 0.0, False), ('D3', 0.5, True), ('D2', 1.0, False), ('F2', 2.0, False),
         ('G2', 2.5, False), ('D2', 3.0, False), ('D3', 3.5, True), ('C2', 3.75, False)],
        [('D2', 0.0, False), ('D3', 0.5, True), ('F2', 1.5, False), ('G2', 2.0, False),
         ('A2', 2.5, False), ('C3', 3.0, True), ('A2', 3.5, False), ('G2', 3.75, False)],
         
        # Bbmaj7
        [('Bb1', 0.0, False), ('Bb2', 0.5, True), ('Bb1', 1.0, False), ('D2', 2.0, False),
         ('F2', 2.5, False), ('Bb1', 3.0, False), ('Bb2', 3.5, True), ('A1', 3.75, False)],
        [('Bb1', 0.0, False), ('Bb2', 0.5, True), ('D2', 1.5, False), ('F2', 2.0, False),
         ('G2', 2.5, False), ('F2', 3.0, False), ('D2', 3.5, False), ('C2', 3.75, False)],
         
        # Gm9
        [('G1', 0.0, False), ('G2', 0.5, True), ('G1', 1.0, False), ('Bb1', 2.0, False),
         ('D2', 2.5, False), ('G1', 3.0, False), ('G2', 3.5, True), ('F1', 3.75, False)],
        [('G1', 0.0, False), ('G2', 0.5, True), ('Bb1', 1.5, False), ('C2', 2.0, False),
         ('C#2', 2.5, False), ('D2', 3.0, False), ('E2', 3.5, False), ('F2', 3.75, False)],
         
        # Dm9 Climax (Double driving slap)
        [('D2', 0.0, False), ('D3', 0.5, True), ('D2', 1.0, False), ('F2', 2.0, False),
         ('G2', 2.5, False), ('D2', 3.0, False), ('D3', 3.5, True), ('C2', 3.75, False)],
        [('D2', 0.0, False), ('D3', 0.5, True), ('D2', 1.0, False), ('F2', 2.0, False),
         ('A2', 2.5, False), ('G2', 3.0, False), ('F2', 3.5, False), ('E2', 3.75, False)],
        [('D2', 0.0, False), ('D3', 0.5, True), ('D2', 1.0, False), ('F2', 2.0, False),
         ('G2', 2.5, False), ('D2', 3.0, False), ('D3', 3.5, True), ('C2', 3.75, False)],
        [('D2', 0.0, False), ('D3', 0.5, True), ('F2', 1.5, False), ('G2', 2.0, False),
         ('A2', 2.5, False), ('C3', 3.0, True), ('A2', 3.5, False), ('G2', 3.75, False)],
         
        # Bbmaj7
        [('Bb1', 0.0, False), ('Bb2', 0.5, True), ('Bb1', 1.0, False), ('D2', 2.0, False),
         ('F2', 2.5, False), ('Bb1', 3.0, False), ('Bb2', 3.5, True), ('A1', 3.75, False)],
        [('Bb1', 0.0, False), ('Bb2', 0.5, True), ('D2', 1.5, False), ('F2', 2.0, False),
         ('G2', 2.5, False), ('F2', 3.0, False), ('D2', 3.5, False), ('C2', 3.75, False)],
         
        # A7alt Turnaround
        [('A1', 0.0, False), ('A2', 0.5, True), ('C#2', 1.5, False), ('E2', 2.0, False),
         ('G2', 2.5, False), ('A1', 3.0, False), ('Bb1', 3.5, False), ('B1', 3.75, False)],
        [('C#2', 0.0, False), ('E2', 1.0, False), ('G2', 2.0, False), ('Bb2', 2.5, False),
         ('A1', 3.0, False), ('A1', 3.5, False), ('A1', 3.75, False)],
    ]
    
    for bar in range(NUM_BARS):
        t0 = bar * BAR_DUR
        pat = bass_patterns[bar]
        for note, beat_offset, is_slap in pat:
            b_sample = render_driving_bass(note, e * 0.85, is_slap=is_slap)
            mix_into(track_l, track_r, b_sample, int((t0 + beat_offset * BEAT_DUR) * SR), pan=0.0, gain=1.1)

    # 2. GUITAR CHOPS & BRASS ACTION STABS
    print("Synthesizing Funk-Metal Guitar Chops & Brass Stabs...")
    for bar in range(NUM_BARS):
        t0 = bar * BAR_DUR
        ch = chord_prog[bar]
        
        # Rhodes bed
        rh = render_rhodes_chord(ch, BAR_DUR * 0.95)
        mix_into(track_l, track_r, rh, int(t0 * SR), pan=-0.35, gain=0.75)
        
        # Muted funk-metal guitar chops on upbeat eighths (1, 3, 5, 7)
        mg = render_funk_guitar_chop(ch, e * 0.8)
        for k in [1, 3, 5, 7]:
            mix_into(track_l, track_r, mg, int((t0 + k * e) * SR), pan=0.45, gain=0.65)
            
        # Brass action stabs on key punch beats (Beat 1, and Beat 3.5)
        if bar % 2 == 0:
            stab = render_brass_stab(ch, e * 1.5)
            mix_into(track_l, track_r, stab, int(t0 * SR), pan=0.25, gain=0.85)
            mix_into(track_l, track_r, stab, int((t0 + 5 * e) * SR), pan=-0.25, gain=0.80)

    # 3. HIGH-ENERGY DRUM BREAK
    print("Synthesizing High-Energy Drum Kit (Punchy Kicks, Snapping Snare, 16th Hats)...")
    kick, snare, hat, ride, crash = render_driving_drums()
    for bar in range(NUM_BARS):
        t0 = bar * BAR_DUR
        
        # Crash on section markers (Bars 0, 4, 8, 12)
        if bar % 4 == 0:
            mix_into(track_l, track_r, crash, int(t0 * SR), pan=-0.2, gain=0.9)
            mix_into(track_l, track_r, crash, int(t0 * SR), pan=0.2, gain=0.9)
            
        # 16th hi-hat pulse for constant driving momentum!
        for k16 in range(16):
            # Accent eighths slightly more than sixteenth offbeats
            gain_h = 0.55 if k16 % 2 == 0 else 0.35
            mix_into(track_l, track_r, hat, int((t0 + k16 * s16) * SR), pan=-0.35, gain=gain_h)
            
        # Steady ride drive on eighth notes
        for k in range(8):
            mix_into(track_l, track_r, ride, int((t0 + k * e) * SR), pan=0.35, gain=0.40)
            
        # Snare solid crack on 2 and 4 (indices 2 and 6 of eighths)
        mix_into(track_l, track_r, snare, int((t0 + 2 * e) * SR), pan=0.05, gain=1.0)
        mix_into(track_l, track_r, snare, int((t0 + 6 * e) * SR), pan=0.05, gain=1.0)
        
        # Snare syncopated ghost notes
        mix_into(track_l, track_r, snare, int((t0 + 4.5 * e) * SR), pan=-0.05, gain=0.4)
        if bar % 2 == 1:
            mix_into(track_l, track_r, snare, int((t0 + 7 * e) * SR), pan=0.08, gain=0.65)
            
        # Driving kick pattern: Beat 1, Beat 2 offbeat, Beat 3 offbeat, Beat 4 offbeat
        mix_into(track_l, track_r, kick, int(t0 * SR), pan=0.0, gain=1.1)
        mix_into(track_l, track_r, kick, int((t0 + 2.5 * e) * SR), pan=0.0, gain=0.95)
        mix_into(track_l, track_r, kick, int((t0 + 4 * e) * SR), pan=0.0, gain=1.0)
        mix_into(track_l, track_r, kick, int((t0 + 5.5 * e) * SR), pan=0.0, gain=0.95)

    # 4. CINEMATIC NOIR & ACTION LEAD HOOK
    print("Synthesizing Driving Action Lead Riffs...")
    def play_lead(note_name, start_t, dur_e):
        dur_s = dur_e * e
        s = render_lead_hook(note_name, dur_s)
        mix_into(track_l, track_r, s, int(start_t * SR), pan=0.15, gain=0.88)
        # Stereo tape echo delay (dotted eighth)
        d_tap = e * 1.5
        mix_into(track_l, track_r, s, int((start_t + d_tap) * SR), pan=-0.45, gain=0.32)
        mix_into(track_l, track_r, s, int((start_t + d_tap * 2) * SR), pan=0.45, gain=0.16)

    # Lead Motif Phase 1 (Bars 2 to 6)
    t_m1 = 2 * BAR_DUR
    play_lead('A4', t_m1, 2.0)
    play_lead('F4', t_m1 + 2 * e, 1.5)
    play_lead('D4', t_m1 + 3.5 * e, 2.5)
    play_lead('E4', t_m1 + 6 * e, 2.0)
    
    t_m2 = 3 * BAR_DUR
    play_lead('F4', t_m2, 2.0)
    play_lead('G4', t_m2 + 2 * e, 1.5)
    play_lead('A4', t_m2 + 3.5 * e, 2.5)
    play_lead('D5', t_m2 + 6 * e, 2.0)
    
    t_m3 = 4 * BAR_DUR
    play_lead('C5', t_m3, 2.0)
    play_lead('A4', t_m3 + 2 * e, 1.5)
    play_lead('F4', t_m3 + 3.5 * e, 2.5)
    
    t_m4 = 5 * BAR_DUR
    play_lead('G4', t_m4, 1.5)
    play_lead('A4', t_m4 + 1.5 * e, 1.5)
    play_lead('F4', t_m4 + 3 * e, 2.0)
    play_lead('D4', t_m4 + 5 * e, 3.0)

    # Lead Climax Phase 2 (Bars 10 to 14)
    t_c1 = 10 * BAR_DUR
    play_lead('D5', t_c1, 2.5)
    play_lead('E5', t_c1 + 2.5 * e, 1.5)
    play_lead('F5', t_c1 + 4 * e, 3.0)
    
    t_c2 = 11 * BAR_DUR
    play_lead('E5', t_c2, 1.5)
    play_lead('D5', t_c2 + 1.5 * e, 1.5)
    play_lead('C5', t_c2 + 3 * e, 2.0)
    play_lead('A4', t_c2 + 5 * e, 3.0)
    
    t_c3 = 12 * BAR_DUR
    play_lead('D5', t_c3, 2.0)
    play_lead('F5', t_c3 + 2 * e, 2.0)
    play_lead('E5', t_c3 + 4 * e, 2.5)
    
    t_c4 = 14 * BAR_DUR
    play_lead('C#5', t_c4, 2.0)
    play_lead('D5', t_c4 + 2 * e, 2.0)
    play_lead('E5', t_c4 + 4 * e, 4.0)

    # 5. MASTERING
    print("Mastering & Normalizing Track...")
    max_peak = max(max(abs(track_l[i]), abs(track_r[i])) for i in range(TOTAL_SAMPLES))
    print(f"Pre-normalization Peak: {max_peak:.3f}")
    
    target_peak = 0.94
    norm_gain = target_peak / (max_peak or 1.0)
    
    master_frames = []
    for i in range(TOTAL_SAMPLES):
        vl = track_l[i] * norm_gain
        vr = track_r[i] * norm_gain
        if abs(vl) > 0.85: vl = 0.85 * math.tanh(vl / 0.85)
        if abs(vr) > 0.85: vr = 0.85 * math.tanh(vr / 0.85)
        il = int(max(-32767, min(32767, vl * 32767.0)))
        ir = int(max(-32767, min(32767, vr * 32767.0)))
        master_frames.append(struct.pack("<hh", il, ir))
        
    raw_bytes = b"".join(master_frames)
    
    out1 = os.path.join(OUT_DIR, "l1_escape_loop.wav")
    out2 = os.path.join(OUT_DIR, "bgm_loop.wav")
    os.makedirs(OUT_DIR, exist_ok=True)
    
    for path in [out1, out2]:
        with wave.open(path, "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(raw_bytes)
        print(f"SUCCESS! Rendered {path} ({TOTAL_DUR:.2f}s, 2ch Stereo)")

if __name__ == '__main__':
    main()
