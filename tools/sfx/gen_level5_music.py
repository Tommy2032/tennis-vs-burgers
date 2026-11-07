#!/usr/bin/env python3
"""gen_level5_music.py: generates an authentic, driving rock-metal BGM loop for Level 5.
Pure Python - zero external dependencies.
Features:
- Dual-tracked distorted rhythm guitars (palm-muted chugs + open power chords)
- Tube overdrive waveshaping + 4x12 cabinet speaker emulation filter
- Punchy metal drum kit (double-kick rolls, snappy snare, metallic cymbals, crash)
- Overdriven bass guitar locking with the kick drum
- Soaring melodic lead guitar with singing vibrato and ping-pong delay
- Seamless 16-bar circular looping at 148 BPM
"""

import math
import os
import random
import struct
import wave

SR = 44100
BPM = 148.0
BEAT_DUR = 60.0 / BPM
BAR_DUR = BEAT_DUR * 4.0
NUM_BARS = 16
TOTAL_DUR = NUM_BARS * BAR_DUR
TOTAL_SAMPLES = int(TOTAL_DUR * SR)

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "audio")

# ==========================================
# DSP FILTERS & UTILITIES
# ==========================================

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
    """Asymmetric tube-style clipping waveshaper"""
    xg = x * pre_gain
    if xg >= 0:
        return math.tanh(xg) * 0.85 + 0.15 * math.tanh(xg * 2.2)
    else:
        return math.tanh(xg * 1.35) * 0.74

def guitar_cabinet_emulation(buf):
    """Speaker cabinet response: cut sub-rumble, presence boost at 2.6 kHz, cut harsh sizzle at 4.2 kHz"""
    c_hp = biquad_coeffs('hp', 85.0, 0.707)
    buf = apply_filter(buf, c_hp)
    c_peak = biquad_coeffs('peak', 2600.0, 1.8, gain_db=5.5)
    buf = apply_filter(buf, c_peak)
    c_lp = biquad_coeffs('lp', 4200.0, 0.707)
    buf = apply_filter(buf, c_lp)
    return buf

# ==========================================
# INSTRUMENT SOUND SYNTHESIZERS
# ==========================================

# Note frequencies (Hz)
NOTES = {
    'E1': 41.20, 'F1': 43.65, 'G1': 49.00, 'A1': 55.00, 'B1': 61.74,
    'C2': 65.41, 'D2': 73.42, 'E2': 82.41, 'F2': 87.31, 'F#2': 92.50,
    'G2': 98.00, 'A2': 110.00, 'Bb2': 116.54, 'B2': 123.47,
    'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00,
    'A3': 220.00, 'Bb3': 233.08, 'B3': 246.94,
    'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00,
    'A4': 440.00, 'Bb4': 466.16, 'B4': 493.88, 'C5': 523.25, 'D5': 587.33,
    'E5': 659.25
}

def render_power_chord(root_name, dur, is_chug=False, seed=42):
    """Generates a raw power chord (Root + Fifth + Octave) with rich harmonics."""
    root_f = NOTES.get(root_name, 82.41)
    fifth_f = root_f * 1.498307
    oct_f = root_f * 2.0
    
    n_samples = int(dur * SR)
    r = random.Random(seed)
    raw = [0.0] * n_samples
    
    p1 = r.random()
    p2 = r.random()
    p3 = r.random()
    
    # Detune slightly for fatness
    d1 = 1.0 + r.uniform(-0.002, 0.002)
    d2 = 1.0 + r.uniform(-0.002, 0.002)
    d3 = 1.0 + r.uniform(-0.002, 0.002)
    
    for i in range(n_samples):
        t = i / SR
        
        # Envelope
        if is_chug:
            # Palm mute: fast attack (2ms), quick punchy decay (0.09s)
            env = min(1.0, t * 500.0) * math.exp(-t * 22.0)
        else:
            # Open power chord: sharp attack, sustained body decaying over 0.7s
            env = min(1.0, t * 400.0) * (0.65 * math.exp(-t * 3.5) + 0.35 * math.exp(-t * 1.2))
            
        # Rich multi-harmonic pulse-saw oscillators
        s1 = (math.sin(2 * math.pi * root_f * d1 * t + p1) + 
              0.55 * math.sin(4 * math.pi * root_f * d1 * t) +
              0.35 * math.sin(6 * math.pi * root_f * d1 * t))
        s2 = (math.sin(2 * math.pi * fifth_f * d2 * t + p2) +
              0.50 * math.sin(4 * math.pi * fifth_f * d2 * t))
        s3 = math.sin(2 * math.pi * oct_f * d3 * t + p3)
        
        pick_click = (r.uniform(-1, 1) * math.exp(-t * 450.0)) * 0.4
        raw[i] = (s1 * 0.5 + s2 * 0.35 + s3 * 0.25 + pick_click) * env
        
    # Pre-filter for palm mutes
    if is_chug:
        c_chug = biquad_coeffs('lp', 1200.0, 1.2)
        raw = apply_filter(raw, c_chug)
        c_thump = biquad_coeffs('peak', 140.0, 2.0, gain_db=6.0)
        raw = apply_filter(raw, c_thump)
        
    # Distortion waveshaper
    pre_gain = 16.0 if not is_chug else 22.0
    dist = [soft_distort(x, pre_gain) for x in raw]
    
    # Cabinet emulation
    cab = guitar_cabinet_emulation(dist)
    return cab

def render_bass_note(root_name, dur):
    """Deep overdriven bass guitar locking with the kick."""
    root_f = NOTES.get(root_name, 41.20)
    n_samples = int(dur * SR)
    buf = [0.0] * n_samples
    for i in range(n_samples):
        t = i / SR
        env = min(1.0, t * 300.0) * math.exp(-t * 4.2)
        # Sub sine + overdriven saw
        sub = math.sin(2 * math.pi * root_f * t)
        harm = 0.45 * math.sin(4 * math.pi * root_f * t) + 0.25 * math.sin(6 * math.pi * root_f * t)
        val = (sub * 0.8 + harm * 0.5) * env
        buf[i] = soft_distort(val, pre_gain=3.5)
        
    # Low-pass filter for bass
    c_lp = biquad_coeffs('lp', 700.0, 0.8)
    return apply_filter(buf, c_lp)

def render_kick():
    """Tight, punchy metal kick with beater click transient and sub drop."""
    dur = 0.16
    n = int(dur * SR)
    buf = [0.0] * n
    r = random.Random(101)
    for i in range(n):
        t = i / SR
        # Exponential pitch drop from 180 Hz to 46 Hz
        freq = 46.0 + 134.0 * math.exp(-t * 45.0)
        phase = 2 * math.pi * (46.0 * t - (134.0 / 45.0) * math.exp(-t * 45.0))
        sub = math.sin(phase) * math.exp(-t * 20.0)
        
        # Click transient: 3.2 kHz click in first 6 ms
        click = (r.uniform(-1, 1) * math.sin(2 * math.pi * 3200 * t)) * math.exp(-t * 280.0) * 0.7
        buf[i] = (sub * 1.2 + click) * min(1.0, t * 1200.0)
    return buf

def render_snare():
    """Cracking metal rimshot snare with body and noise wires."""
    dur = 0.22
    n = int(dur * SR)
    buf = [0.0] * n
    r = random.Random(202)
    for i in range(n):
        t = i / SR
        # Snare body pitch drop 210 -> 145 Hz
        body = math.sin(2 * math.pi * (145 * t + 65 * math.exp(-t * 35))) * math.exp(-t * 22.0)
        # Wires white noise
        wires = r.uniform(-1, 1) * math.exp(-t * 16.0)
        # Sharp rim transient
        snap = math.sin(2 * math.pi * 1250 * t) * math.exp(-t * 120.0) * 0.6
        buf[i] = (body * 0.75 + wires * 0.85 + snap) * min(1.0, t * 1500.0)
        
    c_bp = biquad_coeffs('peak', 2200.0, 1.2, gain_db=4.0)
    return apply_filter(buf, c_bp)

def render_hat(is_open=False):
    """Metallic hi-hat."""
    dur = 0.16 if is_open else 0.045
    n = int(dur * SR)
    buf = [0.0] * n
    r = random.Random(303)
    decay = 18.0 if is_open else 85.0
    for i in range(n):
        t = i / SR
        # High metallic noise
        val = r.uniform(-1, 1) * math.exp(-t * decay)
        buf[i] = val * min(1.0, t * 3000.0)
        
    c_hp = biquad_coeffs('hp', 6500.0, 1.0)
    return apply_filter(buf, c_hp)

def render_crash():
    """Explosive crash cymbal for bar accents."""
    dur = 1.8
    n = int(dur * SR)
    buf = [0.0] * n
    r = random.Random(404)
    for i in range(n):
        t = i / SR
        # Explosive swell and long shimmering decay
        val = r.uniform(-1, 1) * (0.6 * math.exp(-t * 2.8) + 0.4 * math.exp(-t * 1.1))
        buf[i] = val * min(1.0, t * 800.0)
        
    c_hp = biquad_coeffs('hp', 4800.0, 0.7)
    return apply_filter(buf, c_hp)

def render_lead_note(note_name, dur, vibrato=True):
    """Singing lead guitar note with overdrive and natural vibrato."""
    f0 = NOTES.get(note_name, 329.63)
    n = int(dur * SR)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        vib_f = f0
        if vibrato and t > 0.08:
            # 5.5 Hz vibrato depth 1.8%
            vib_f = f0 * (1.0 + 0.018 * math.sin(2 * math.pi * 5.5 * (t - 0.08)))
            
        env = min(1.0, t * 450.0) * math.exp(-t * 1.5)
        raw = (math.sin(2 * math.pi * vib_f * t) + 
               0.5 * math.sin(4 * math.pi * vib_f * t) +
               0.25 * math.sin(6 * math.pi * vib_f * t)) * env
        buf[i] = soft_distort(raw, pre_gain=12.0)
        
    return guitar_cabinet_emulation(buf)

# ==========================================
# SONG COMPOSITION (16-BAR SEAMLESS LOOP)
# ==========================================

def mix_into(dest_l, dest_r, src, start_sample, pan=0.0, gain=1.0):
    """Mixes mono src into stereo dest with circular loop wrapping and panning."""
    L = len(dest_l)
    l_gain = gain * math.sqrt(0.5 * (1.0 - pan))
    r_gain = gain * math.sqrt(0.5 * (1.0 + pan))
    
    for i, s in enumerate(src):
        idx = (start_sample + i) % L
        dest_l[idx] += s * l_gain
        dest_r[idx] += s * r_gain

def main():
    print(f"=== Generating Driving Rock-Metal BGM for Level 5 ===")
    print(f"BPM: {BPM}, Bars: {NUM_BARS}, Duration: {TOTAL_DUR:.2f}s ({TOTAL_SAMPLES} samples)")
    
    track_l = [0.0] * TOTAL_SAMPLES
    track_r = [0.0] * TOTAL_SAMPLES
    
    e = BEAT_DUR / 2.0  # Eighth note duration
    s16 = BEAT_DUR / 4.0 # Sixteenth note duration
    
    # ----------------------------------------------------
    # 1. RHYTHM GUITAR SECTION (Stereo Double-Tracked)
    # ----------------------------------------------------
    # Riff 1 (Bars 1-8): Heavy chug in E with tritone/blues metal hooks (G, Bb, A, D)
    # Riff 2 (Bars 9-16): Double-time gallop with rising power chords (C, D, E, G, A)
    
    print("Synthesizing Rhythm Guitars (Stereo Left & Right)...")
    
    # Pre-render power chords to optimize speed
    chug_E = render_power_chord('E2', e * 0.95, is_chug=True, seed=11)
    chug_E_r = render_power_chord('E2', e * 0.95, is_chug=True, seed=12)
    
    open_E = render_power_chord('E2', BEAT_DUR * 1.5, is_chug=False, seed=21)
    open_G = render_power_chord('G2', BEAT_DUR * 0.9, is_chug=False, seed=22)
    open_Bb = render_power_chord('Bb2', BEAT_DUR * 0.9, is_chug=False, seed=23)
    open_A = render_power_chord('A2', BEAT_DUR * 0.9, is_chug=False, seed=24)
    open_D = render_power_chord('D2', BEAT_DUR * 0.9, is_chug=False, seed=25)
    open_C = render_power_chord('C2', BEAT_DUR * 1.8, is_chug=False, seed=26)
    open_Fsharp = render_power_chord('F#2', BEAT_DUR * 0.8, is_chug=False, seed=27)
    
    for bar in range(NUM_BARS):
        bar_start_s = bar * BAR_DUR
        
        if bar < 8:
            # 8-bar main heavy groove:
            # Bar 0, 2, 4, 6: E5 chug-chug-OPEN-chug-chug-G5
            # Bar 1, 3, 5: E5 chug-chug-Bb5-A5
            # Bar 7: Turnaround G5 - F#5 - D5
            b_mod = bar % 4
            if b_mod == 0 or b_mod == 2:
                # E5 open hit, then chugs, then G5
                t0 = bar_start_s
                mix_into(track_l, track_r, open_E, int(t0 * SR), pan=-0.85, gain=0.82)
                mix_into(track_l, track_r, open_E, int(t0 * SR), pan=0.85, gain=0.82)
                for k in [2, 3, 4, 5]:
                    tk = t0 + k * e
                    mix_into(track_l, track_r, chug_E, int(tk * SR), pan=-0.85, gain=0.88)
                    mix_into(track_l, track_r, chug_E_r, int(tk * SR), pan=0.85, gain=0.88)
                mix_into(track_l, track_r, open_G, int((t0 + 6 * e) * SR), pan=-0.85, gain=0.85)
                mix_into(track_l, track_r, open_G, int((t0 + 6 * e) * SR), pan=0.85, gain=0.85)
            elif b_mod == 1:
                # Chug-chug-Bb5-A5
                t0 = bar_start_s
                for k in [0, 1, 2, 3]:
                    tk = t0 + k * e
                    mix_into(track_l, track_r, chug_E, int(tk * SR), pan=-0.85, gain=0.88)
                    mix_into(track_l, track_r, chug_E_r, int(tk * SR), pan=0.85, gain=0.88)
                mix_into(track_l, track_r, open_Bb, int((t0 + 4 * e) * SR), pan=-0.85, gain=0.9)
                mix_into(track_l, track_r, open_Bb, int((t0 + 4 * e) * SR), pan=0.85, gain=0.9)
                mix_into(track_l, track_r, open_A, int((t0 + 6 * e) * SR), pan=-0.85, gain=0.9)
                mix_into(track_l, track_r, open_A, int((t0 + 6 * e) * SR), pan=0.85, gain=0.9)
            else: # b_mod == 3
                # Turnaround
                t0 = bar_start_s
                for k in [0, 1]:
                    tk = t0 + k * e
                    mix_into(track_l, track_r, chug_E, int(tk * SR), pan=-0.85, gain=0.88)
                    mix_into(track_l, track_r, chug_E_r, int(tk * SR), pan=0.85, gain=0.88)
                mix_into(track_l, track_r, open_G, int((t0 + 2 * e) * SR), pan=-0.85, gain=0.85)
                mix_into(track_l, track_r, open_G, int((t0 + 2 * e) * SR), pan=0.85, gain=0.85)
                mix_into(track_l, track_r, open_Fsharp, int((t0 + 4 * e) * SR), pan=-0.85, gain=0.85)
                mix_into(track_l, track_r, open_Fsharp, int((t0 + 4 * e) * SR), pan=0.85, gain=0.85)
                mix_into(track_l, track_r, open_D, int((t0 + 6 * e) * SR), pan=-0.85, gain=0.85)
                mix_into(track_l, track_r, open_D, int((t0 + 6 * e) * SR), pan=0.85, gain=0.85)
        else:
            # Bars 8-15: Speed metal gallop!
            # Bar 8: C5 power chord hold
            # Bar 9: D5 power chord hold
            # Bar 10-11: E5 full-speed gallop
            # Bar 12: C5
            # Bar 13: D5
            # Bar 14-15: E5 climax with Bb-A-G stabs
            b8 = bar - 8
            t0 = bar_start_s
            if b8 == 0 or b8 == 4:
                mix_into(track_l, track_r, open_C, int(t0 * SR), pan=-0.85, gain=0.88)
                mix_into(track_l, track_r, open_C, int(t0 * SR), pan=0.85, gain=0.88)
                for k in [4, 5, 6, 7]:
                    tk = t0 + k * e
                    mix_into(track_l, track_r, chug_E, int(tk * SR), pan=-0.85, gain=0.82)
                    mix_into(track_l, track_r, chug_E_r, int(tk * SR), pan=0.85, gain=0.82)
            elif b8 == 1 or b8 == 5:
                mix_into(track_l, track_r, open_D, int(t0 * SR), pan=-0.85, gain=0.88)
                mix_into(track_l, track_r, open_D, int(t0 * SR), pan=0.85, gain=0.88)
                for k in [4, 5, 6, 7]:
                    tk = t0 + k * e
                    mix_into(track_l, track_r, chug_E, int(tk * SR), pan=-0.85, gain=0.82)
                    mix_into(track_l, track_r, chug_E_r, int(tk * SR), pan=0.85, gain=0.82)
            else:
                # Intense galloping 16ths on E5
                for k in range(8):
                    tk = t0 + k * e
                    mix_into(track_l, track_r, chug_E, int(tk * SR), pan=-0.85, gain=0.86)
                    mix_into(track_l, track_r, chug_E_r, int(tk * SR), pan=0.85, gain=0.86)
                if b8 == 7:
                    # Final resolving stab
                    mix_into(track_l, track_r, open_Bb, int((t0 + 4 * e) * SR), pan=-0.85, gain=0.92)
                    mix_into(track_l, track_r, open_Bb, int((t0 + 4 * e) * SR), pan=0.85, gain=0.92)
                    mix_into(track_l, track_r, open_A, int((t0 + 6 * e) * SR), pan=-0.85, gain=0.95)
                    mix_into(track_l, track_r, open_A, int((t0 + 6 * e) * SR), pan=0.85, gain=0.95)

    # ----------------------------------------------------
    # 2. BASS GUITAR SECTION
    # ----------------------------------------------------
    print("Synthesizing Bass Guitar...")
    bass_E = render_bass_note('E1', e * 0.9)
    bass_G = render_bass_note('G1', e * 0.9)
    bass_Bb = render_bass_note('Bb1', e * 0.9)
    bass_A = render_bass_note('A1', e * 0.9)
    bass_C = render_bass_note('C2', e * 0.9)
    bass_D = render_bass_note('D2', e * 0.9)
    
    for bar in range(NUM_BARS):
        t0 = bar * BAR_DUR
        if bar < 8:
            b_mod = bar % 4
            if b_mod == 0 or b_mod == 2:
                for k in range(6):
                    mix_into(track_l, track_r, bass_E, int((t0 + k * e) * SR), pan=0.0, gain=0.9)
                mix_into(track_l, track_r, bass_G, int((t0 + 6 * e) * SR), pan=0.0, gain=0.9)
                mix_into(track_l, track_r, bass_G, int((t0 + 7 * e) * SR), pan=0.0, gain=0.9)
            elif b_mod == 1:
                for k in range(4):
                    mix_into(track_l, track_r, bass_E, int((t0 + k * e) * SR), pan=0.0, gain=0.9)
                mix_into(track_l, track_r, bass_Bb, int((t0 + 4 * e) * SR), pan=0.0, gain=0.9)
                mix_into(track_l, track_r, bass_Bb, int((t0 + 5 * e) * SR), pan=0.0, gain=0.9)
                mix_into(track_l, track_r, bass_A, int((t0 + 6 * e) * SR), pan=0.0, gain=0.9)
                mix_into(track_l, track_r, bass_A, int((t0 + 7 * e) * SR), pan=0.0, gain=0.9)
            else:
                for k in range(2):
                    mix_into(track_l, track_r, bass_E, int((t0 + k * e) * SR), pan=0.0, gain=0.9)
                mix_into(track_l, track_r, bass_G, int((t0 + 2 * e) * SR), pan=0.0, gain=0.9)
                mix_into(track_l, track_r, bass_D, int((t0 + 6 * e) * SR), pan=0.0, gain=0.9)
        else:
            b8 = bar - 8
            if b8 == 0 or b8 == 4:
                for k in range(4):
                    mix_into(track_l, track_r, bass_C, int((t0 + k * e) * SR), pan=0.0, gain=0.9)
                for k in range(4, 8):
                    mix_into(track_l, track_r, bass_E, int((t0 + k * e) * SR), pan=0.0, gain=0.9)
            elif b8 == 1 or b8 == 5:
                for k in range(4):
                    mix_into(track_l, track_r, bass_D, int((t0 + k * e) * SR), pan=0.0, gain=0.9)
                for k in range(4, 8):
                    mix_into(track_l, track_r, bass_E, int((t0 + k * e) * SR), pan=0.0, gain=0.9)
            else:
                for k in range(8):
                    mix_into(track_l, track_r, bass_E, int((t0 + k * e) * SR), pan=0.0, gain=0.9)

    # ----------------------------------------------------
    # 3. METAL DRUM KIT SECTION
    # ----------------------------------------------------
    print("Synthesizing Metal Drum Kit (Kicks, Snare, Cymbals, Crash)...")
    kick = render_kick()
    snare = render_snare()
    hat_c = render_hat(is_open=False)
    hat_o = render_hat(is_open=True)
    crash = render_crash()
    
    for bar in range(NUM_BARS):
        t0 = bar * BAR_DUR
        
        # Crash cymbal on section starts (Bars 0, 4, 8, 12)
        if bar % 4 == 0:
            mix_into(track_l, track_r, crash, int(t0 * SR), pan=-0.25, gain=0.85)
            mix_into(track_l, track_r, crash, int(t0 * SR), pan=0.25, gain=0.85)
            
        # Hi-hats: steady 8th notes
        for k in range(8):
            is_open = (k == 6 and bar % 2 == 1)
            h = hat_o if is_open else hat_c
            mix_into(track_l, track_r, h, int((t0 + k * e) * SR), pan=-0.35, gain=0.45)
            
        # Snare: solid backbeat on beats 2 and 4 (indices 2 and 6 of eighths)
        mix_into(track_l, track_r, snare, int((t0 + 2 * e) * SR), pan=0.05, gain=0.95)
        mix_into(track_l, track_r, snare, int((t0 + 6 * e) * SR), pan=0.05, gain=0.95)
        
        # Snare ghost notes / fills on bar 7 and 15
        if bar == 7 or bar == 15:
            mix_into(track_l, track_r, snare, int((t0 + 7 * e) * SR), pan=-0.1, gain=0.85)
            mix_into(track_l, track_r, snare, int((t0 + 7.5 * e) * SR), pan=0.1, gain=0.9)
            
        # Kicks:
        if bar < 8:
            # Driving rock-metal kick pattern:
            # Beat 1 (0), Beat 2 offbeat (3), Beat 3 (4), Beat 3 offbeat (5)
            mix_into(track_l, track_r, kick, int(t0 * SR), pan=0.0, gain=1.1)
            mix_into(track_l, track_r, kick, int((t0 + 3 * e) * SR), pan=0.0, gain=1.0)
            mix_into(track_l, track_r, kick, int((t0 + 4 * e) * SR), pan=0.0, gain=1.1)
            mix_into(track_l, track_r, kick, int((t0 + 5 * e) * SR), pan=0.0, gain=1.0)
        else:
            # Double-bass gallop! 16th note double kicks (insane drive!)
            for k16 in [0, 1, 2, 4, 5, 8, 9, 10, 12, 13]:
                tk = t0 + k16 * s16
                mix_into(track_l, track_r, kick, int(tk * SR), pan=0.0, gain=0.95)

    # ----------------------------------------------------
    # 4. LEAD GUITAR HOOK / SOLO (Bars 4-8 and 12-16)
    # ----------------------------------------------------
    print("Synthesizing Melodic Lead Guitar & Solos...")
    
    # Lead riff in Pentatonic / Blues scale (E4, G4, A4, Bb4, B4, D5, E5)
    def play_lead(note_name, start_t, dur_e):
        dur_s = dur_e * e
        s = render_lead_note(note_name, dur_s)
        # Direct dry signal
        mix_into(track_l, track_r, s, int(start_t * SR), pan=0.15, gain=0.85)
        # Stereo ping-pong delay (echo 1 at +3 sixteenths, echo 2 at +6 sixteenths)
        mix_into(track_l, track_r, s, int((start_t + 3 * s16) * SR), pan=-0.5, gain=0.32)
        mix_into(track_l, track_r, s, int((start_t + 6 * s16) * SR), pan=0.5, gain=0.18)
        
    # Phase 1 Lead Riff (Bars 4 to 7)
    t_lead1 = 4 * BAR_DUR
    play_lead('E4', t_lead1, 2.0)
    play_lead('G4', t_lead1 + 2 * e, 1.5)
    play_lead('A4', t_lead1 + 3.5 * e, 2.5)
    play_lead('Bb4', t_lead1 + 6 * e, 1.0)
    play_lead('B4', t_lead1 + 7 * e, 1.0)
    
    t_lead2 = 5 * BAR_DUR
    play_lead('D5', t_lead2, 2.0)
    play_lead('B4', t_lead2 + 2 * e, 2.0)
    play_lead('A4', t_lead2 + 4 * e, 2.0)
    play_lead('G4', t_lead2 + 6 * e, 2.0)
    
    t_lead3 = 6 * BAR_DUR
    play_lead('E4', t_lead3, 2.0)
    play_lead('G4', t_lead3 + 2 * e, 1.5)
    play_lead('A4', t_lead3 + 3.5 * e, 2.5)
    play_lead('Bb4', t_lead3 + 6 * e, 1.0)
    play_lead('B4', t_lead3 + 7 * e, 1.0)
    
    t_lead4 = 7 * BAR_DUR
    play_lead('D5', t_lead4, 1.5)
    play_lead('E5', t_lead4 + 1.5 * e, 3.0)
    play_lead('B4', t_lead4 + 5 * e, 1.5)
    play_lead('G4', t_lead4 + 6.5 * e, 1.5)
    
    # Phase 2 High Climax Lead Riff (Bars 12 to 15)
    t_climax = 12 * BAR_DUR
    play_lead('E5', t_climax, 3.0)
    play_lead('D5', t_climax + 3 * e, 1.5)
    play_lead('B4', t_climax + 4.5 * e, 2.0)
    play_lead('G4', t_climax + 6.5 * e, 1.5)
    
    t_c2 = 13 * BAR_DUR
    play_lead('A4', t_c2, 2.0)
    play_lead('Bb4', t_c2 + 2 * e, 1.0)
    play_lead('B4', t_c2 + 3 * e, 2.5)
    play_lead('D5', t_c2 + 6 * e, 2.0)
    
    t_c3 = 14 * BAR_DUR
    play_lead('E5', t_c3, 3.0)
    play_lead('G4', t_c3 + 3 * e, 1.5)
    play_lead('A4', t_c3 + 4.5 * e, 1.5)
    play_lead('Bb4', t_c3 + 6 * e, 2.0)
    
    t_c4 = 15 * BAR_DUR
    play_lead('B4', t_c4, 1.5)
    play_lead('D5', t_c4 + 1.5 * e, 1.5)
    play_lead('E5', t_c4 + 3 * e, 4.0)

    # ----------------------------------------------------
    # 5. MASTERING & NORMALIZATION
    # ----------------------------------------------------
    print("Mastering & Normalizing Audio...")
    max_peak = 0.0
    for i in range(TOTAL_SAMPLES):
        max_peak = max(max_peak, abs(track_l[i]), abs(track_r[i]))
        
    print(f"Pre-normalization Peak: {max_peak:.3f}")
    target_peak = 0.94
    norm_gain = target_peak / (max_peak or 1.0)
    
    # Soft limiter curve on master
    master_frames = []
    for i in range(TOTAL_SAMPLES):
        vl = track_l[i] * norm_gain
        vr = track_r[i] * norm_gain
        # Soft saturation limiter
        if abs(vl) > 0.85:
            vl = 0.85 * math.tanh(vl / 0.85)
        if abs(vr) > 0.85:
            vr = 0.85 * math.tanh(vr / 0.85)
            
        il = int(max(-32767, min(32767, vl * 32767.0)))
        ir = int(max(-32767, min(32767, vr * 32767.0)))
        master_frames.append(struct.pack("<hh", il, ir))
        
    out_file = os.path.join(OUT_DIR, "l5_rock_metal_loop.wav")
    os.makedirs(OUT_DIR, exist_ok=True)
    with wave.open(out_file, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(master_frames))
        
    print(f"SUCCESS! Rendered {out_file} (Duration: {TOTAL_DUR:.2f}s, Channels: 2 Stereo)")

if __name__ == '__main__':
    main()
