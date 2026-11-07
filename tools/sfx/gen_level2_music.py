#!/usr/bin/env python3
"""gen_level2_music.py: generates an authentic, high-speed driving metal / hard jazz-rock fusion BGM loop for Level 2 (Red Car Chase / Getaway).
Pure Python - zero external dependencies.
Features:
- Aggressive dual-tracked rhythm guitars with palm-muted fast gallops + open power chords
- Tube saturation waveshaper + 4x12 cabinet filter response
- Driving double-kick metal drums with snappy snare crack and open hi-hat/crash intensity
- Overdriven bass guitar locking into the guitar riffs and kick drums
- Overdriven rock-organ / aggressive brass chords for rich fusion power
- Searing guitar lead melody and speed-run licks soaring over the chase
- Seamless 16-bar circular loop at 152 BPM (~25.26s)
"""

import math
import os
import random
import struct
import wave

SR = 44100
BPM = 152.0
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

def soft_distort(x, pre_gain=12.0):
    xg = x * pre_gain
    if xg >= 0:
        return math.tanh(xg) * 0.82 + 0.18 * math.tanh(xg * 2.0)
    else:
        return math.tanh(xg * 1.3) * 0.72

def guitar_cabinet_emulation(buf):
    c_hp = biquad_coeffs('hp', 85.0, 0.707)
    buf = apply_filter(buf, c_hp)
    c_peak = biquad_coeffs('peak', 2800.0, 1.8, gain_db=5.0)
    buf = apply_filter(buf, c_peak)
    c_lp = biquad_coeffs('lp', 4500.0, 0.707)
    buf = apply_filter(buf, c_lp)
    return buf

# ── Frequencies ────────────────────────────────────────────────────────────────
NOTES = {
    'E1': 41.20, 'F1': 43.65, 'G1': 49.00, 'A1': 55.00, 'B1': 61.74,
    'C2': 65.41, 'D2': 73.42, 'E2': 82.41, 'F#2': 92.50, 'G2': 98.00,
    'A2': 110.00, 'B2': 123.47, 'C3': 130.81, 'D3': 146.83, 'E3': 164.81,
    'G3': 196.00, 'A3': 220.00, 'B3': 246.94, 'C4': 261.63, 'D4': 293.66,
    'E4': 329.63, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88, 'C5': 523.25,
    'D5': 587.33, 'E5': 659.25, 'G5': 783.99, 'A5': 880.00
}

# ── Guitar & Bass Synthesis ───────────────────────────────────────────────────
def render_metal_power_chord(root_name, dur, is_chug=False, seed=42):
    root_f = NOTES.get(root_name, 82.41)
    fifth_f = root_f * 1.498307
    oct_f = root_f * 2.0
    n = int(dur * SR)
    r = random.Random(seed)
    raw = [0.0] * n
    p1, p2, p3 = r.random(), r.random(), r.random()
    d1 = 1.0 + r.uniform(-0.002, 0.002)
    d2 = 1.0 + r.uniform(-0.002, 0.002)
    d3 = 1.0 + r.uniform(-0.002, 0.002)
    
    for i in range(n):
        t = i / SR
        if is_chug:
            env = min(1.0, t * 500.0) * math.exp(-t * 24.0)
        else:
            env = min(1.0, t * 380.0) * (0.65 * math.exp(-t * 3.8) + 0.35 * math.exp(-t * 1.2))
        s1 = math.sin(2 * math.pi * root_f * d1 * t + p1) + 0.5 * math.sin(4 * math.pi * root_f * d1 * t)
        s2 = math.sin(2 * math.pi * fifth_f * d2 * t + p2) + 0.4 * math.sin(4 * math.pi * fifth_f * d2 * t)
        s3 = math.sin(2 * math.pi * oct_f * d3 * t + p3) * 0.4
        raw[i] = (s1 + s2 + s3) * env * 0.45
        
    dist = [soft_distort(x, pre_gain=14.0 if is_chug else 11.0) for x in raw]
    return guitar_cabinet_emulation(dist)

def render_overdrive_bass(note_name, dur):
    f = NOTES.get(note_name, 41.20)
    n = int(dur * SR)
    raw = [0.0] * n
    for i in range(n):
        t = i / SR
        env = min(1.0, t * 350.0) * math.exp(-t * 4.2)
        fund = math.sin(2 * math.pi * f * t)
        h2 = 0.6 * math.sin(4 * math.pi * f * t)
        h3 = 0.3 * math.sin(6 * math.pi * f * t)
        raw[i] = (fund + h2 + h3) * env
    dist = [math.tanh(x * 3.5) * 0.85 for x in raw]
    c_lp = biquad_coeffs('lp', 1200.0, 0.707)
    return apply_filter(dist, c_lp)

def render_lead_solo_note(note_name, dur):
    f = NOTES.get(note_name, 329.63)
    n = int(dur * SR)
    raw = [0.0] * n
    for i in range(n):
        t = i / SR
        vib = math.sin(2 * math.pi * 5.6 * t) * 0.015 if t > 0.12 else 0.0
        fv = f * (1.0 + vib)
        env = min(1.0, t * 300.0) * (0.85 * math.exp(-t * 1.8) + 0.15)
        s1 = math.sin(2 * math.pi * fv * t)
        s2 = 0.5 * math.sin(4 * math.pi * fv * t)
        s3 = 0.35 * math.sin(6 * math.pi * fv * t)
        s4 = 0.2 * math.sin(8 * math.pi * fv * t)
        raw[i] = (s1 + s2 + s3 + s4) * env
    dist = [soft_distort(x, pre_gain=15.0) for x in raw]
    c_peak = biquad_coeffs('peak', 3100.0, 2.0, gain_db=6.0)
    c_lp = biquad_coeffs('lp', 5500.0, 0.707)
    return apply_filter(apply_filter(dist, c_peak), c_lp)

def render_rock_organ_stab(root_name, dur):
    root_f = NOTES.get(root_name, 164.81)
    notes_f = [root_f, root_f * 1.189207, root_f * 1.498307, root_f * 2.0]
    n = int(dur * SR)
    buf = [0.0] * n
    for f in notes_f:
        for i in range(n):
            t = i / SR
            env = min(1.0, t * 250.0) * math.exp(-t * 3.5)
            # Hammond tonewheel drawbars
            s = (math.sin(2 * math.pi * f * t) +
                 0.6 * math.sin(4 * math.pi * f * t) +
                 0.4 * math.sin(6 * math.pi * f * t) +
                 0.3 * math.sin(8 * math.pi * f * t))
            buf[i] += s * env * 0.12
    # Tube drive warmth on organ
    dist = [math.tanh(x * 2.2) * 0.8 for x in buf]
    return apply_filter(dist, biquad_coeffs('lp', 3500.0, 0.707))

def render_metal_drums():
    # Double-kick
    n_k = int(0.20 * SR)
    k_buf = [0.0] * n_k
    for i in range(n_k):
        t = i / SR
        f = 56.0 + 110.0 * math.exp(-t * 36.0)
        p = 2 * math.pi * (56.0 * t - (110.0 / 36.0) * math.exp(-t * 36.0))
        click = math.sin(2 * math.pi * 3200.0 * t) * math.exp(-t * 120.0) * 0.4
        k_buf[i] = (math.sin(p) + click) * math.exp(-t * 18.0) * min(1.0, t * 600.0) * 0.95
        
    # Snare crack
    n_s = int(0.22 * SR)
    s_buf = [0.0] * n_s
    r = random.Random(999)
    for i in range(n_s):
        t = i / SR
        crack = math.sin(2 * math.pi * 220.0 * t) * math.exp(-t * 35.0)
        noise = r.uniform(-1, 1) * math.exp(-t * 16.0)
        s_buf[i] = (crack * 0.65 + noise * 0.75) * min(1.0, t * 800.0) * 0.95
    s_buf = apply_filter(s_buf, biquad_coeffs('peak', 2600.0, 1.4, gain_db=4.0))

    # Cymbals / Hats
    n_h = int(0.12 * SR)
    h_buf = [0.0] * n_h
    r2 = random.Random(444)
    for i in range(n_h):
        t = i / SR
        noise = r2.uniform(-1, 1) * math.exp(-t * 28.0)
        h_buf[i] = noise * 0.45
    h_buf = apply_filter(h_buf, biquad_coeffs('hp', 6500.0, 0.707))

    # Crash
    n_c = int(0.9 * SR)
    c_buf = [0.0] * n_c
    for i in range(n_c):
        t = i / SR
        c_buf[i] = r2.uniform(-1, 1) * math.exp(-t * 3.8) * 0.65
    c_buf = apply_filter(c_buf, biquad_coeffs('hp', 4800.0, 0.707))

    return k_buf, s_buf, h_buf, c_buf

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
    print("=== Generating Level 2 BGM: High-Speed Highway Pursuit (Speed Metal Fusion) ===")
    print(f"BPM: {BPM}, Bars: {NUM_BARS}, Duration: {TOTAL_DUR:.2f}s ({TOTAL_SAMPLES} samples)")
    
    track_l = [0.0] * TOTAL_SAMPLES
    track_r = [0.0] * TOTAL_SAMPLES
    
    e = BEAT_DUR / 2.0
    s16 = e / 2.0
    
    # Pre-render guitar riffs (E, G, A, C, D)
    chug_E_l = render_metal_power_chord('E2', e * 0.85, is_chug=True, seed=11)
    chug_E_r = render_metal_power_chord('E2', e * 0.85, is_chug=True, seed=22)
    open_E_l = render_metal_power_chord('E2', e * 2.0, is_chug=False, seed=33)
    open_E_r = render_metal_power_chord('E2', e * 2.0, is_chug=False, seed=44)
    open_G_l = render_metal_power_chord('G2', e * 1.5, is_chug=False, seed=55)
    open_G_r = render_metal_power_chord('G2', e * 1.5, is_chug=False, seed=66)
    open_A_l = render_metal_power_chord('A2', e * 1.5, is_chug=False, seed=77)
    open_A_r = render_metal_power_chord('A2', e * 1.5, is_chug=False, seed=88)
    open_C_l = render_metal_power_chord('C2', e * 1.5, is_chug=False, seed=99)
    open_C_r = render_metal_power_chord('C2', e * 1.5, is_chug=False, seed=101)
    open_D_l = render_metal_power_chord('D2', e * 1.5, is_chug=False, seed=102)
    open_D_r = render_metal_power_chord('D2', e * 1.5, is_chug=False, seed=103)

    # 1. RHYTHM GUITARS & BASS
    print("Synthesizing Stereo Rhythm Guitars & Bass...")
    bass_E = render_overdrive_bass('E1', e * 0.95)
    bass_G = render_overdrive_bass('G1', e * 0.95)
    bass_A = render_overdrive_bass('A1', e * 0.95)
    bass_C = render_overdrive_bass('C2', e * 0.95)
    bass_D = render_overdrive_bass('D2', e * 0.95)
    
    for bar in range(NUM_BARS):
        t0 = bar * BAR_DUR
        is_fill_bar = (bar % 4 == 3)
        
        if not is_fill_bar:
            # Driving E chug gallop
            mix_into(track_l, track_r, open_E_l, int(t0 * SR), pan=-0.8, gain=0.9)
            mix_into(track_l, track_r, open_E_r, int(t0 * SR), pan=0.8, gain=0.9)
            mix_into(track_l, track_r, bass_E, int(t0 * SR), pan=0.0, gain=1.1)
            
            for k in range(2, 8):
                mix_into(track_l, track_r, chug_E_l, int((t0 + k * e) * SR), pan=-0.8, gain=0.85)
                mix_into(track_l, track_r, chug_E_r, int((t0 + k * e) * SR), pan=0.8, gain=0.85)
                mix_into(track_l, track_r, bass_E, int((t0 + k * e) * SR), pan=0.0, gain=0.95)
        else:
            # Power progression turnaround: G -> A -> C -> D
            riffs = [(0, open_G_l, open_G_r, bass_G),
                     (2, open_A_l, open_A_r, bass_A),
                     (4, open_C_l, open_C_r, bass_C),
                     (6, open_D_l, open_D_r, bass_D)]
            for step, gl, gr, b in riffs:
                mix_into(track_l, track_r, gl, int((t0 + step * e) * SR), pan=-0.8, gain=0.95)
                mix_into(track_l, track_r, gr, int((t0 + step * e) * SR), pan=0.8, gain=0.95)
                mix_into(track_l, track_r, b, int((t0 + step * e) * SR), pan=0.0, gain=1.1)

    # 2. ROCK-ORGAN POWER STABS
    print("Synthesizing Rock-Organ Fusion Power Stabs...")
    for bar in range(NUM_BARS):
        t0 = bar * BAR_DUR
        if bar % 4 == 0:
            org = render_rock_organ_stab('E3', BAR_DUR * 0.75)
            mix_into(track_l, track_r, org, int(t0 * SR), pan=-0.35, gain=0.70)
        elif bar % 4 == 3:
            org_g = render_rock_organ_stab('G3', e * 1.8)
            org_a = render_rock_organ_stab('A3', e * 1.8)
            mix_into(track_l, track_r, org_g, int(t0 * SR), pan=-0.35, gain=0.75)
            mix_into(track_l, track_r, org_a, int((t0 + 2 * e) * SR), pan=0.35, gain=0.75)

    # 3. METAL DRUMS
    print("Synthesizing Metal Drums (Double Kicks, Snare, Crash)...")
    kick, snare, hat, crash = render_metal_drums()
    for bar in range(NUM_BARS):
        t0 = bar * BAR_DUR
        if bar % 4 == 0:
            mix_into(track_l, track_r, crash, int(t0 * SR), pan=-0.3, gain=0.9)
            mix_into(track_l, track_r, crash, int(t0 * SR), pan=0.3, gain=0.9)
            
        for k in range(8):
            mix_into(track_l, track_r, hat, int((t0 + k * e) * SR), pan=-0.4, gain=0.45)
            
        # Snare backbeat on 2 and 4
        mix_into(track_l, track_r, snare, int((t0 + 2 * e) * SR), pan=0.05, gain=1.0)
        mix_into(track_l, track_r, snare, int((t0 + 6 * e) * SR), pan=0.05, gain=1.0)
        
        # Double kick rolls
        kick_16ths = [0, 1, 2, 4, 5, 8, 9, 10, 12, 13]
        for k16 in kick_16ths:
            mix_into(track_l, track_r, kick, int((t0 + k16 * s16) * SR), pan=0.0, gain=0.95)

    # 4. SEARING LEAD GUITAR RIFFS
    print("Synthesizing Searing Lead Solo Riffs...")
    def play_solo(note_name, start_t, dur_e):
        dur_s = dur_e * e
        s = render_lead_solo_note(note_name, dur_s)
        mix_into(track_l, track_r, s, int(start_t * SR), pan=0.15, gain=0.88)
        # Stereo ping-pong echo
        mix_into(track_l, track_r, s, int((start_t + 3 * s16) * SR), pan=-0.5, gain=0.30)
        mix_into(track_l, track_r, s, int((start_t + 6 * s16) * SR), pan=0.5, gain=0.15)

    # Solo 1 (Bars 4-7)
    t_s1 = 4 * BAR_DUR
    play_solo('E4', t_s1, 2.0)
    play_solo('G4', t_s1 + 2 * e, 1.5)
    play_solo('A4', t_s1 + 3.5 * e, 2.0)
    play_solo('B4', t_s1 + 5.5 * e, 2.5)

    t_s2 = 5 * BAR_DUR
    play_solo('D5', t_s2, 2.0)
    play_solo('E5', t_s2 + 2 * e, 3.0)
    play_solo('D5', t_s2 + 5 * e, 1.5)
    play_solo('B4', t_s2 + 6.5 * e, 1.5)

    t_s3 = 6 * BAR_DUR
    play_solo('A4', t_s3, 2.0)
    play_solo('G4', t_s3 + 2 * e, 1.5)
    play_solo('E4', t_s3 + 3.5 * e, 3.5)

    # Solo 2 High Climax (Bars 12-15)
    t_c1 = 12 * BAR_DUR
    play_solo('E5', t_c1, 2.5)
    play_solo('G5', t_c1 + 2.5 * e, 2.0)
    play_solo('A5', t_c1 + 4.5 * e, 3.5)

    t_c2 = 13 * BAR_DUR
    play_solo('G5', t_c2, 1.5)
    play_solo('E5', t_c2 + 1.5 * e, 2.0)
    play_solo('D5', t_c2 + 3.5 * e, 2.0)
    play_solo('B4', t_c2 + 5.5 * e, 2.5)

    t_c3 = 14 * BAR_DUR
    play_solo('D5', t_c3, 2.0)
    play_solo('E5', t_c3 + 2 * e, 4.0)

    # 5. MASTERING
    print("Mastering & Normalizing...")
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
        
    out_file = os.path.join(OUT_DIR, "l2_drive_loop.wav")
    os.makedirs(OUT_DIR, exist_ok=True)
    with wave.open(out_file, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(master_frames))
        
    print(f"SUCCESS! Rendered {out_file} ({TOTAL_DUR:.2f}s, 2ch Stereo)")

if __name__ == '__main__':
    main()
