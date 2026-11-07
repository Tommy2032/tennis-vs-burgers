#!/usr/bin/env python3
"""gen_level3_music.py: generates an atmospheric gothic metal / dark doom-jazz BGM for Level 3 (Night Forest Runner).
Pure Python - zero external dependencies.
Outputs TWO synchronized 16-bar circular loops at 128 BPM (exactly 30.00 seconds):
1. l2_music_loop.wav: Base atmospheric layer (heavy gothic guitar chords, dark nocturnal Rhodes chords, eerie bells, deep pulsing bass, spacious half-time groove).
2. l2_music_hi_loop.wav: High-intensity drive layer (heavy palm-muted chugs, double-kick drive, soaring metal arpeggio riffs) which the engine dynamically blends in as intensity/combo increases.
"""

import math
import os
import random
import struct
import wave

SR = 44100
BPM = 128.0
BEAT_DUR = 60.0 / BPM
BAR_DUR = BEAT_DUR * 4.0
NUM_BARS = 16
TOTAL_DUR = NUM_BARS * BAR_DUR # 30.00s exactly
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

def soft_distort(x, pre_gain=14.0):
    xg = x * pre_gain
    if xg >= 0:
        return math.tanh(xg) * 0.85 + 0.15 * math.tanh(xg * 2.2)
    else:
        return math.tanh(xg * 1.35) * 0.74

def guitar_cabinet_emulation(buf):
    c_hp = biquad_coeffs('hp', 75.0, 0.707)
    buf = apply_filter(buf, c_hp)
    c_peak = biquad_coeffs('peak', 2400.0, 1.6, gain_db=5.5)
    buf = apply_filter(buf, c_peak)
    c_lp = biquad_coeffs('lp', 3800.0, 0.707)
    buf = apply_filter(buf, c_lp)
    return buf

# ── Frequencies ────────────────────────────────────────────────────────────────
NOTES = {
    'A1': 55.00, 'B1': 61.74, 'C2': 65.41, 'D2': 73.42, 'E2': 82.41, 'F2': 87.31, 'G2': 98.00,
    'A2': 110.00, 'B2': 123.47, 'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00,
    'A3': 220.00, 'B3': 246.94, 'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00,
    'A4': 440.00, 'B4': 493.88, 'C5': 523.25, 'D5': 587.33, 'E5': 659.25
}

# ── Synthesizers ───────────────────────────────────────────────────────────────
def render_gothic_chords(root_name, dur, seed=12):
    """Heavy low-tuned atmospheric gothic metal chords with deep reverb body."""
    root_f = NOTES.get(root_name, 110.0)
    fifth_f = root_f * 1.498307
    oct_f = root_f * 2.0
    n = int(dur * SR)
    raw = [0.0] * n
    r = random.Random(seed)
    d1 = 1.0 + r.uniform(-0.003, 0.003)
    d2 = 1.0 + r.uniform(-0.003, 0.003)
    d3 = 1.0 + r.uniform(-0.003, 0.003)
    p1, p2, p3 = r.random(), r.random(), r.random()
    
    for i in range(n):
        t = i / SR
        # Slow atmospheric attack, long sustain
        env = min(1.0, t * 80.0) * (0.65 * math.exp(-t * 1.2) + 0.35 * math.exp(-t * 0.4))
        s1 = math.sin(2 * math.pi * root_f * d1 * t + p1) + 0.5 * math.sin(4 * math.pi * root_f * d1 * t)
        s2 = math.sin(2 * math.pi * fifth_f * d2 * t + p2) + 0.4 * math.sin(4 * math.pi * fifth_f * d2 * t)
        s3 = math.sin(2 * math.pi * oct_f * d3 * t + p3) * 0.35
        raw[i] = (s1 + s2 + s3) * env * 0.40
        
    dist = [soft_distort(x, pre_gain=12.0) for x in raw]
    return guitar_cabinet_emulation(dist)

def render_doom_chug(root_name, dur, seed=23):
    """Heavy tight palm-muted metal chug."""
    root_f = NOTES.get(root_name, 110.0)
    fifth_f = root_f * 1.498307
    n = int(dur * SR)
    raw = [0.0] * n
    for i in range(n):
        t = i / SR
        env = min(1.0, t * 500.0) * math.exp(-t * 22.0)
        s = math.sin(2 * math.pi * root_f * t) + 0.5 * math.sin(2 * math.pi * fifth_f * t)
        raw[i] = s * env * 0.45
    dist = [soft_distort(x, pre_gain=15.0) for x in raw]
    return guitar_cabinet_emulation(dist)

def render_dark_rhodes(notes, dur):
    """Atmospheric dark jazz Rhodes chord with eerie nocturnal bells."""
    n = int(dur * SR)
    buf = [0.0] * n
    for name in notes:
        f = NOTES.get(name, 220.0)
        for i in range(n):
            t = i / SR
            bell = math.exp(-t * 6.0) * 0.28
            body = min(1.0, t * 120.0) * math.exp(-t * 1.2)
            fund = math.sin(2 * math.pi * f * t)
            h2 = 0.25 * math.sin(4 * math.pi * f * t)
            tine = bell * math.sin(2 * math.pi * f * 6.0 * t)
            trem = 1.0 + 0.18 * math.sin(2 * math.pi * 3.8 * t)
            buf[i] += ((fund + h2) * body + tine) * trem * 0.16
    return apply_filter(buf, biquad_coeffs('lp', 2000.0, 0.707))

def render_nocturnal_bell(note_name, dur):
    """Eerie forest music-box / vibraphone chime."""
    f = NOTES.get(note_name, 440.0)
    n = int(dur * SR)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        env = min(1.0, t * 300.0) * math.exp(-t * 2.2)
        s1 = math.sin(2 * math.pi * f * t)
        s2 = 0.35 * math.sin(2 * math.pi * f * 2.76 * t) * math.exp(-t * 4.0)
        buf[i] = (s1 + s2) * env * 0.22
    return apply_filter(buf, biquad_coeffs('lp', 3200.0, 0.707))

def render_pulsing_bass(note_name, dur):
    f = NOTES.get(note_name, 55.0)
    n = int(dur * SR)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        env = min(1.0, t * 250.0) * math.exp(-t * 2.2)
        fund = math.sin(2 * math.pi * f * t)
        h2 = 0.5 * math.sin(4 * math.pi * f * t)
        sub = 0.6 * math.sin(math.pi * f * t)
        buf[i] = (fund + h2 + sub) * env
    dist = [math.tanh(x * 2.5) * 0.85 for x in buf]
    return apply_filter(dist, biquad_coeffs('lp', 650.0, 0.8))

def render_forest_drums():
    # Atmospheric deep kick
    n_k = int(0.3 * SR)
    k_buf = [0.0] * n_k
    for i in range(n_k):
        t = i / SR
        f = 48.0 + 85.0 * math.exp(-t * 22.0)
        p = 2 * math.pi * (48.0 * t - (85.0 / 22.0) * math.exp(-t * 22.0))
        k_buf[i] = math.sin(p) * math.exp(-t * 12.0) * min(1.0, t * 450.0) * 0.95
        
    # Cavernous reverb snare
    n_s = int(0.4 * SR)
    s_buf = [0.0] * n_s
    r = random.Random(717)
    for i in range(n_s):
        t = i / SR
        body = math.sin(2 * math.pi * 185.0 * t) * math.exp(-t * 28.0)
        reverb_tail = r.uniform(-1, 1) * math.exp(-t * 9.0)
        s_buf[i] = (body * 0.55 + reverb_tail * 0.75) * min(1.0, t * 600.0) * 0.90
    s_buf = apply_filter(s_buf, biquad_coeffs('peak', 1900.0, 1.2, gain_db=3.5))

    # Dark metallic shimmer hat
    n_h = int(0.25 * SR)
    h_buf = [0.0] * n_h
    r2 = random.Random(321)
    for i in range(n_h):
        t = i / SR
        h_buf[i] = r2.uniform(-1, 1) * math.exp(-t * 18.0) * 0.40
    h_buf = apply_filter(h_buf, biquad_coeffs('hp', 5200.0, 0.707))

    return k_buf, s_buf, h_buf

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
    print("=== Generating Level 3 BGM: Night Forest Run (Atmospheric Gothic Metal / Dark Doom-Jazz) ===")
    print(f"BPM: {BPM}, Bars: {NUM_BARS}, Duration: {TOTAL_DUR:.2f}s ({TOTAL_SAMPLES} samples)")
    
    # LAYER 1: BASE ATMOSPHERIC LAYER
    base_l = [0.0] * TOTAL_SAMPLES
    base_r = [0.0] * TOTAL_SAMPLES
    
    # LAYER 2: HIGH INTENSITY METAL DRIVE LAYER
    hi_l = [0.0] * TOTAL_SAMPLES
    hi_r = [0.0] * TOTAL_SAMPLES
    
    e = BEAT_DUR / 2.0   # eighth note
    s16 = e / 2.0        # sixteenth
    
    # Harmony: Am -> Fmaj7 -> C -> G -> Am -> Fmaj7 -> Dm9 -> E7#9
    chords_base = [
        # Bars 0-3: Am
        ("A2", ["A3", "C4", "E4", "G4"]),
        ("A2", ["A3", "C4", "E4", "G4"]),
        ("A2", ["A3", "C4", "E4", "B4"]),
        ("A2", ["A3", "C4", "E4", "G4"]),
        # Bars 4-5: Fmaj7
        ("F2", ["F3", "A3", "C4", "E4"]),
        ("F2", ["F3", "A3", "C4", "E4"]),
        # Bars 6-7: C / G
        ("C2", ["C3", "G3", "C4", "E4"]),
        ("G2", ["G3", "B3", "D4", "F4"]),
        # Bars 8-11: Am Dark Climax
        ("A2", ["A3", "C4", "E4", "G4"]),
        ("A2", ["A3", "C4", "E4", "G4"]),
        ("A2", ["A3", "C4", "E4", "B4"]),
        ("A2", ["A3", "C4", "E4", "G4"]),
        # Bars 12-13: Dm9
        ("D2", ["D3", "F3", "A3", "C4", "E4"]),
        ("D2", ["D3", "F3", "A3", "C4", "E4"]),
        # Bars 14-15: E7#9 / E7alt
        ("E2", ["E3", "G#3", "D4", "G4"]),
        ("E2", ["E3", "G#3", "D4", "G4"]),
    ]

    print("Synthesizing Base Layer (Gothic Guitars, Rhodes, Pulsing Bass, Atmosphere)...")
    kick, snare, hat = render_forest_drums()
    
    for bar in range(NUM_BARS):
        t0 = bar * BAR_DUR
        root, chord_notes = chords_base[bar]
        
        # Heavy gothic metal guitar swell (Stereo)
        g_l = render_gothic_chords(root, BAR_DUR * 0.95, seed=bar*17+1)
        g_r = render_gothic_chords(root, BAR_DUR * 0.95, seed=bar*17+2)
        mix_into(base_l, base_r, g_l, int(t0 * SR), pan=-0.75, gain=0.82)
        mix_into(base_l, base_r, g_r, int(t0 * SR), pan=0.75, gain=0.82)
        
        # Dark nocturnal Rhodes chord
        rh = render_dark_rhodes(chord_notes, BAR_DUR * 0.90)
        mix_into(base_l, base_r, rh, int(t0 * SR), pan=-0.25, gain=0.75)
        
        # Pulsing bass
        b_sample = render_pulsing_bass(root, e * 1.8)
        mix_into(base_l, base_r, b_sample, int(t0 * SR), pan=0.0, gain=1.1)
        mix_into(base_l, base_r, b_sample, int((t0 + 4 * e) * SR), pan=0.0, gain=0.95)
        
        # Spacious atmospheric half-time drum groove
        mix_into(base_l, base_r, kick, int(t0 * SR), pan=0.0, gain=0.95)
        if bar % 2 == 1:
            mix_into(base_l, base_r, kick, int((t0 + 5 * e) * SR), pan=0.0, gain=0.8)
        mix_into(base_l, base_r, snare, int((t0 + 4 * e) * SR), pan=0.05, gain=0.95) # Half-time snare on beat 3
        
        # Dark metallic shimmer hat
        for k in range(8):
            mix_into(base_l, base_r, hat, int((t0 + k * e) * SR), pan=-0.35, gain=0.35)

    # Nocturnal Forest Bells (Base Layer)
    print("Synthesizing Eerie Forest Bells (Base Layer)...")
    def play_bell(note_name, start_t):
        s = render_nocturnal_bell(note_name, e * 2.5)
        mix_into(base_l, base_r, s, int(start_t * SR), pan=0.30, gain=0.70)
        mix_into(base_l, base_r, s, int((start_t + e * 1.5) * SR), pan=-0.35, gain=0.35)

    for bar_group in [0, 8]:
        t_bg = bar_group * BAR_DUR
        play_bell('E5', t_bg)
        play_bell('C5', t_bg + 2 * e)
        play_bell('A4', t_bg + 4 * e)
        play_bell('B4', t_bg + 6 * e)
        
        play_bell('C5', t_bg + BAR_DUR)
        play_bell('B4', t_bg + BAR_DUR + 2 * e)
        play_bell('G4', t_bg + BAR_DUR + 4 * e)
        play_bell('A4', t_bg + BAR_DUR + 6 * e)

    # ----------------------------------------------------
    # SYNTHESIZING HIGH INTENSITY METAL LAYER
    # ----------------------------------------------------
    print("Synthesizing High-Intensity Drive Layer (Double Kicks, Metal Chugs, Arpeggios)...")
    for bar in range(NUM_BARS):
        t0 = bar * BAR_DUR
        root, _ = chords_base[bar]
        
        # Tight palm-muted chugs on every eighth
        chug = render_doom_chug(root, e * 0.85, seed=bar*31)
        for k in range(8):
            mix_into(hi_l, hi_r, chug, int((t0 + k * e) * SR), pan=-0.65, gain=0.75)
            mix_into(hi_l, hi_r, chug, int((t0 + k * e) * SR), pan=0.65, gain=0.75)
            
        # Driving double-kick pattern
        for k16 in [0, 1, 2, 4, 5, 8, 9, 10, 12, 13]:
            mix_into(hi_l, hi_r, kick, int((t0 + k16 * s16) * SR), pan=0.0, gain=0.90)
            
        # Hard rock snare on 2 and 4 (standard time over the chug)
        mix_into(hi_l, hi_r, snare, int((t0 + 2 * e) * SR), pan=0.05, gain=1.0)
        mix_into(hi_l, hi_r, snare, int((t0 + 6 * e) * SR), pan=0.05, gain=1.0)
        
        # High metal arpeggios
        arp_notes = ['A4', 'C5', 'E5', 'C5']
        for k in range(4):
            note = arp_notes[k]
            bell = render_nocturnal_bell(note, e * 0.9)
            mix_into(hi_l, hi_r, bell, int((t0 + k * e * 2) * SR), pan=0.4, gain=0.75)

    # ----------------------------------------------------
    # MASTERING & EXPORT
    # ----------------------------------------------------
    print("Mastering & Normalizing Both Layers...")
    
    def master_and_write(track_l, track_r, filename):
        max_peak = max(max(abs(track_l[i]), abs(track_r[i])) for i in range(TOTAL_SAMPLES))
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
            
        out_file = os.path.join(OUT_DIR, filename)
        os.makedirs(OUT_DIR, exist_ok=True)
        with wave.open(out_file, "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(b"".join(master_frames))
        print(f"SUCCESS! Rendered {out_file} ({TOTAL_DUR:.2f}s, 2ch Stereo)")

    master_and_write(base_l, base_r, "l2_music_loop.wav")
    master_and_write(hi_l, hi_r, "l2_music_hi_loop.wav")

if __name__ == '__main__':
    main()
