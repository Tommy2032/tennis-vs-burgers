#!/usr/bin/env python3
"""gen_menu_jazz.py: generates a warm, calm, relaxing jazz lounge loop for the Main Menu.
Pure Python - zero external dependencies.
Features:
- Lush jazz harmony: Electric Piano / Rhodes 7th and 9th chords (Fmaj9 - Em7 - Dm9 - G13/Cmaj7)
- Warm acoustic upright bass with swinging pizzicato walking notes
- Brushed jazz drum kit (feathered soft kick, brushed rim/snare, swinging ride cymbal)
- Mellow vibraphone / jazz lead melody with gentle tremolo and stereo warmth
- Seamless 8-bar circular loop at 76 BPM
"""

import math
import os
import random
import struct
import wave

SR = 44100
BPM = 76.0
BEAT_DUR = 60.0 / BPM
BAR_DUR = BEAT_DUR * 4.0
NUM_BARS = 8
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

# Note frequencies (Hz)
NOTES = {
    'C1': 32.70, 'D1': 36.71, 'E1': 41.20, 'F1': 43.65, 'G1': 49.00, 'A1': 55.00, 'B1': 61.74,
    'C2': 65.41, 'D2': 73.42, 'E2': 82.41, 'F2': 87.31, 'G2': 98.00, 'A2': 110.00, 'Bb2': 116.54, 'B2': 123.47,
    'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00, 'A3': 220.00, 'Bb3': 233.08, 'B3': 246.94,
    'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
    'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'G5': 783.99, 'A5': 880.00
}

# ==========================================
# JAZZ INSTRUMENT SYNTHESIZERS
# ==========================================

def render_rhodes_chord(note_names, dur):
    """Warm Electric Piano / Rhodes chord with bell chime and soft tines."""
    n_samples = int(dur * SR)
    buf = [0.0] * n_samples
    
    for note in note_names:
        f = NOTES.get(note, 261.63)
        for i in range(n_samples):
            t = i / SR
            # Tine bell decay (fast chime) + body decay (warm tone)
            bell_env = math.exp(-t * 9.0) * 0.28
            body_env = min(1.0, t * 180.0) * math.exp(-t * 1.6)
            
            # Pure sine fundamental + subtle 2nd & 3rd harmonics + chime (7th harmonic)
            fund = math.sin(2 * math.pi * f * t)
            h2 = 0.25 * math.sin(4 * math.pi * f * t)
            h3 = 0.12 * math.sin(6 * math.pi * f * t)
            chime = bell_env * math.sin(2 * math.pi * f * 5.8 * t)
            
            # Gentle stereo tremolo (LFO at 4.2 Hz)
            trem = 1.0 + 0.12 * math.sin(2 * math.pi * 4.2 * t)
            
            buf[i] += ((fund + h2 + h3) * body_env + chime) * trem * 0.22
            
    # Warm lowpass filter to remove digital hardness
    c_lp = biquad_coeffs('lp', 2200.0, 0.707)
    return apply_filter(buf, c_lp)

def render_upright_bass(note_name, dur):
    """Deep acoustic pizzicato double bass with wooden thump and finger release."""
    f = NOTES.get(note_name, 43.65)
    n_samples = int(dur * SR)
    buf = [0.0] * n_samples
    r = random.Random(int(f * 10))
    
    for i in range(n_samples):
        t = i / SR
        # Pluck attack (finger slip)
        env = min(1.0, t * 220.0) * math.exp(-t * 2.8)
        
        # Sub sine fundamental + warm 2nd harmonic + slight body resonance
        fund = math.sin(2 * math.pi * f * t)
        h2 = 0.45 * math.sin(4 * math.pi * f * t)
        h3 = 0.20 * math.sin(6 * math.pi * f * t)
        
        # Wooden finger pluck transient in first 12 ms
        pluck = (r.uniform(-1, 1) * math.exp(-t * 180.0)) * 0.35
        
        buf[i] = (fund * 0.85 + h2 * 0.4 + h3 * 0.2 + pluck) * env
        
    c_lp = biquad_coeffs('lp', 650.0, 0.8)
    return apply_filter(buf, c_lp)

def render_brushed_snare():
    """Soft brushed jazz snare / rim tap."""
    dur = 0.28
    n = int(dur * SR)
    buf = [0.0] * n
    r = random.Random(505)
    for i in range(n):
        t = i / SR
        # Gentle brush sweep: shaped noise with gentle rise and long tail
        brush = r.uniform(-1, 1) * math.exp(-t * 11.0) * min(1.0, t * 350.0)
        # Soft rim tap body
        rim = math.sin(2 * math.pi * 260.0 * t) * math.exp(-t * 35.0) * 0.4
        buf[i] = (brush * 0.65 + rim) * 0.45
        
    c_bp = biquad_coeffs('peak', 1800.0, 1.2, gain_db=2.0)
    return apply_filter(buf, c_bp)

def render_jazz_kick():
    """Feathered jazz bass drum: deep, soft, round (no sharp click)."""
    dur = 0.22
    n = int(dur * SR)
    buf = [0.0] * n
    for i in range(n):
        t = i / SR
        # Gentle pitch glide from 90 Hz -> 48 Hz
        f = 48.0 + 42.0 * math.exp(-t * 22.0)
        phase = 2 * math.pi * (48.0 * t - (42.0 / 22.0) * math.exp(-t * 22.0))
        sub = math.sin(phase) * math.exp(-t * 14.0) * min(1.0, t * 600.0)
        buf[i] = sub * 0.6
    return buf

def render_ride_cymbal(is_accent=False):
    """Silky swinging jazz ride cymbal with ping and warm shimmer."""
    dur = 0.65 if not is_accent else 1.2
    n = int(dur * SR)
    buf = [0.0] * n
    r = random.Random(606 if is_accent else 707)
    for i in range(n):
        t = i / SR
        # Metallic high frequencies + ping
        shimmer = r.uniform(-1, 1) * math.exp(-t * (5.5 if is_accent else 8.5))
        ping = math.sin(2 * math.pi * 3850.0 * t) * math.exp(-t * 45.0) * 0.4
        buf[i] = (shimmer * 0.5 + ping) * min(1.0, t * 2500.0) * 0.35
        
    c_hp = biquad_coeffs('hp', 5500.0, 0.8)
    return apply_filter(buf, c_hp)

def render_vibraphone_note(note_name, dur):
    """Mellow jazz vibraphone / lead chime with motor vibrato."""
    f = NOTES.get(note_name, 440.0)
    n_samples = int(dur * SR)
    buf = [0.0] * n_samples
    for i in range(n_samples):
        t = i / SR
        # 3.8 Hz motor tremolo
        trem = 1.0 + 0.25 * math.sin(2 * math.pi * 3.8 * t)
        env = min(1.0, t * 400.0) * math.exp(-t * 1.8)
        
        fund = math.sin(2 * math.pi * f * t)
        h2 = 0.22 * math.sin(4 * math.pi * f * t)
        bar_chime = 0.35 * math.sin(2 * math.pi * f * 3.98 * t) * math.exp(-t * 14.0)
        
        buf[i] = ((fund + h2) * env + bar_chime) * trem * 0.38
        
    c_lp = biquad_coeffs('lp', 3200.0, 0.707)
    return apply_filter(buf, c_lp)

# ==========================================
# MIXING & CIRCULAR LOOPING
# ==========================================

def mix_into(dest_l, dest_r, src, start_sample, pan=0.0, gain=1.0):
    L = len(dest_l)
    l_gain = gain * math.sqrt(0.5 * (1.0 - pan))
    r_gain = gain * math.sqrt(0.5 * (1.0 + pan))
    
    for i, s in enumerate(src):
        idx = (start_sample + i) % L
        dest_l[idx] += s * l_gain
        dest_r[idx] += s * r_gain

def main():
    print(f"=== Generating Calm Jazz Lounge BGM for Main Menu ===")
    print(f"BPM: {BPM}, Bars: {NUM_BARS}, Duration: {TOTAL_DUR:.2f}s ({TOTAL_SAMPLES} samples)")
    
    track_l = [0.0] * TOTAL_SAMPLES
    track_r = [0.0] * TOTAL_SAMPLES
    
    # ----------------------------------------------------
    # 1. RHODES ELECTRIC PIANO (Lush Jazz Chords)
    # ----------------------------------------------------
    # Chord Progression:
    # Bar 0-1: Fmaj9 (F3, A3, C4, E4, G4) - warm, dreamy
    # Bar 2-3: Em7 (E3, G3, B3, D4, G4)
    # Bar 4-5: Dm9 (D3, F3, A3, C4, E4)
    # Bar 6: G13 (G3, B3, F4, A4, E4)
    # Bar 7: Cmaj9 turnaround resolving to F (C3, E3, G3, B3, D4)
    
    print("Synthesizing Rhodes Chords...")
    chord_Fmaj9 = render_rhodes_chord(['F3', 'A3', 'C4', 'E4', 'G4'], BAR_DUR * 1.8)
    chord_Em7   = render_rhodes_chord(['E3', 'G3', 'B3', 'D4', 'G4'], BAR_DUR * 1.8)
    chord_Dm9   = render_rhodes_chord(['D3', 'F3', 'A3', 'C4', 'E4'], BAR_DUR * 1.8)
    chord_G13   = render_rhodes_chord(['G3', 'B3', 'F4', 'A4'], BAR_DUR * 0.95)
    chord_Cmaj9 = render_rhodes_chord(['C3', 'E3', 'G3', 'B3', 'D4'], BAR_DUR * 0.95)
    
    # Place chords with slight syncopation on offbeats (classic jazz comping)
    mix_into(track_l, track_r, chord_Fmaj9, int(0 * BAR_DUR * SR), pan=-0.25, gain=0.92)
    mix_into(track_l, track_r, chord_Em7,   int(2 * BAR_DUR * SR), pan=-0.25, gain=0.90)
    mix_into(track_l, track_r, chord_Dm9,   int(4 * BAR_DUR * SR), pan=-0.25, gain=0.90)
    mix_into(track_l, track_r, chord_G13,   int(6 * BAR_DUR * SR), pan=-0.25, gain=0.90)
    mix_into(track_l, track_r, chord_Cmaj9, int(7 * BAR_DUR * SR), pan=-0.25, gain=0.92)

    # ----------------------------------------------------
    # 2. ACOUSTIC WALKING DOUBLE BASS
    # ----------------------------------------------------
    print("Synthesizing Upright Walking Bass...")
    bass_notes = [
        # Bar 0 (Fmaj9): F -> A -> C -> D
        ('F1', 0.0), ('A1', 1.0), ('C2', 2.0), ('D2', 3.0),
        # Bar 1 (Fmaj9): E -> C -> A -> G
        ('E2', 4.0), ('C2', 5.0), ('A1', 6.0), ('G1', 7.0),
        # Bar 2 (Em7): E -> G -> B -> D
        ('E1', 8.0), ('G1', 9.0), ('B1', 10.0), ('D2', 11.0),
        # Bar 3 (Em7): E -> B -> G -> E
        ('E2', 12.0), ('B1', 13.0), ('G1', 14.0), ('E1', 15.0),
        # Bar 4 (Dm9): D -> F -> A -> C
        ('D1', 16.0), ('F1', 17.0), ('A1', 18.0), ('C2', 19.0),
        # Bar 5 (Dm9): D -> A -> F -> D
        ('D2', 20.0), ('A1', 21.0), ('F1', 22.0), ('D1', 23.0),
        # Bar 6 (G13): G -> B -> D -> F
        ('G1', 24.0), ('B1', 25.0), ('D2', 26.0), ('F2', 27.0),
        # Bar 7 (Cmaj9): C -> E -> G -> Bb (leading back to F)
        ('C2', 28.0), ('E2', 29.0), ('G1', 30.0), ('Bb1', 31.0),
    ]
    
    for note, beat_idx in bass_notes:
        b_audio = render_upright_bass(note, BEAT_DUR * 0.95)
        t_sample = int(beat_idx * BEAT_DUR * SR)
        mix_into(track_l, track_r, b_audio, t_sample, pan=0.0, gain=1.0)

    # ----------------------------------------------------
    # 3. BRUSHED JAZZ DRUM KIT
    # ----------------------------------------------------
    print("Synthesizing Brushed Jazz Drums (Ride, Kick, Snare)...")
    kick = render_jazz_kick()
    brush = render_brushed_snare()
    ride_norm = render_ride_cymbal(is_accent=False)
    ride_acc  = render_ride_cymbal(is_accent=True)
    
    for bar in range(NUM_BARS):
        b_start = bar * BAR_DUR
        
        # Feathered kick: beat 0 and soft syncopation on beat 2.66 (swing triplet)
        mix_into(track_l, track_r, kick, int(b_start * SR), pan=0.0, gain=0.85)
        mix_into(track_l, track_r, kick, int((b_start + 2.66 * BEAT_DUR) * SR), pan=0.0, gain=0.6)
        
        # Brushed snare on beats 1 and 3 (2 and 4 in 4/4 count)
        mix_into(track_l, track_r, brush, int((b_start + 1.0 * BEAT_DUR) * SR), pan=-0.1, gain=0.75)
        mix_into(track_l, track_r, brush, int((b_start + 3.0 * BEAT_DUR) * SR), pan=-0.1, gain=0.75)
        
        # Swinging ride cymbal pattern: 1, 2, 2.66, 3, 4, 4.66
        swing_beats = [0.0, 1.0, 1.66, 2.0, 3.0, 3.66]
        for sb in swing_beats:
            is_acc = (sb == 0.0 and bar % 2 == 0)
            r_audio = ride_acc if is_acc else ride_norm
            mix_into(track_l, track_r, r_audio, int((b_start + sb * BEAT_DUR) * SR), pan=0.35, gain=0.55)

    # ----------------------------------------------------
    # 4. MELLOW VIBRAPHONE JAZZ MELODY
    # ----------------------------------------------------
    print("Synthesizing Vibraphone Melody...")
    # Sweet, laid-back melodic phrases floating over the changes
    melody_notes = [
        # Bar 0-1: A4 -> C5 -> E5 -> D5 -> C5
        ('A4', 0.0, 1.8),
        ('C5', 2.0, 1.0),
        ('E5', 3.0, 2.5),
        ('D5', 6.0, 1.2),
        ('C5', 7.2, 1.5),
        
        # Bar 2-3: B4 -> D5 -> G5 -> E5
        ('B4', 8.5, 1.5),
        ('D5', 10.0, 1.5),
        ('G5', 11.5, 3.0),
        ('E5', 14.5, 2.0),
        
        # Bar 4-5: F4 -> A4 -> C5 -> E5 -> D5
        ('F4', 16.0, 1.5),
        ('A4', 17.5, 1.5),
        ('C5', 19.0, 2.0),
        ('E5', 21.0, 2.5),
        ('D5', 23.5, 1.5),
        
        # Bar 6-7: B4 -> D5 -> F5 -> E5 -> C5
        ('B4', 24.5, 1.5),
        ('D5', 26.0, 1.5),
        ('E5', 28.0, 2.0),
        ('C5', 30.0, 2.8)
    ]
    
    for note, beat_at, dur_beats in melody_notes:
        v_audio = render_vibraphone_note(note, dur_beats * BEAT_DUR)
        t_sample = int(beat_at * BEAT_DUR * SR)
        # Main melody (center-right)
        mix_into(track_l, track_r, v_audio, t_sample, pan=0.2, gain=0.75)
        # Warm stereo delay/reverb echo
        mix_into(track_l, track_r, v_audio, int(t_sample + 0.38 * SR), pan=-0.4, gain=0.25)

    # ----------------------------------------------------
    # 5. MASTERING & NORMALIZATION
    # ----------------------------------------------------
    print("Mastering & Normalizing Jazz Track...")
    max_peak = 0.0
    for i in range(TOTAL_SAMPLES):
        max_peak = max(max_peak, abs(track_l[i]), abs(track_r[i]))
        
    print(f"Pre-normalization Peak: {max_peak:.3f}")
    target_peak = 0.88
    norm_gain = target_peak / (max_peak or 1.0)
    
    master_frames = []
    for i in range(TOTAL_SAMPLES):
        vl = track_l[i] * norm_gain
        vr = track_r[i] * norm_gain
        
        # Very gentle warm tube saturation
        if abs(vl) > 0.8:
            vl = 0.8 * math.tanh(vl / 0.8)
        if abs(vr) > 0.8:
            vr = 0.8 * math.tanh(vr / 0.8)
            
        il = int(max(-32767, min(32767, vl * 32767.0)))
        ir = int(max(-32767, min(32767, vr * 32767.0)))
        master_frames.append(struct.pack("<hh", il, ir))
        
    out_file = os.path.join(OUT_DIR, "menu_jazz_loop.wav")
    os.makedirs(OUT_DIR, exist_ok=True)
    with wave.open(out_file, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(master_frames))
        
    print(f"SUCCESS! Rendered {out_file} (Duration: {TOTAL_DUR:.2f}s, Channels: 2 Stereo)")

if __name__ == '__main__':
    main()
