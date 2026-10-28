#!/usr/bin/env python3
"""
gen_cabin_sfx.py
Downloads CC0 audio from FreeSound and processes project sounds for Level 2 Cabin Cutscene.
Outputs to main/cutscenes/level2_cabin/sounds/ with LICENSE.txt.
"""

import os
import urllib.request
import numpy as np
import soundfile as sf
import scipy.signal

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_DIR = os.path.join(ROOT, "main", "cutscenes", "level2_cabin", "sounds")
os.makedirs(OUT_DIR, exist_ok=True)

def download_file(url, target_path):
    print(f"Downloading {url} -> {target_path}...")
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req) as resp, open(target_path, 'wb') as f:
        f.write(resp.read())
    print("Download complete.")

def lowpass(data, sr, cutoff_hz=700, order=4):
    sos = scipy.signal.butter(order, cutoff_hz, btype='lowpass', fs=sr, output='sos')
    return scipy.signal.sosfilt(sos, data)

def normalize(data, peak_db=-1.0):
    max_val = np.max(np.abs(data))
    if max_val > 0:
        target = 10 ** (peak_db / 20.0)
        return data * (target / max_val)
    return data

def main():
    # 1. Download Heavy Breathing (CC0 by skyfarmer on Freesound, ID 514224)
    breathing_raw = os.path.join(OUT_DIR, "raw_breathing.ogg")
    if not os.path.exists(breathing_raw):
        download_file("https://cdn.freesound.org/previews/514/514224_5632650-hq.ogg", breathing_raw)

    data, sr = sf.read(breathing_raw)
    if data.ndim > 1:
        data = np.mean(data, axis=1) # to mono

    # Cut a ~8.5 second intense panting section that slows down
    # skyfarmer's recording is very high quality and close-mic
    # Let's inspect length and take an optimal 8.5s window
    total_len_s = len(data) / sr
    print(f"Raw breathing length: {total_len_s:.2f} s")
    
    # Take from start up to ~9.0 seconds, apply gentle fade in and fade out
    end_sample = min(len(data), int(8.8 * sr))
    breathing_clip = data[0:end_sample].copy()
    
    # Fade in 0.05s, fade out 0.8s
    fade_in_n = int(0.05 * sr)
    fade_out_n = int(0.8 * sr)
    breathing_clip[:fade_in_n] *= np.linspace(0, 1, fade_in_n)
    breathing_clip[-fade_out_n:] *= np.linspace(1, 0, fade_out_n)
    
    # Normalize loud and close (main sound of the scene)
    breathing_clip = normalize(breathing_clip, peak_db=-0.8)
    sf.write(os.path.join(OUT_DIR, "l2cabin_breathing.wav"), breathing_clip, sr)
    print("Wrote l2cabin_breathing.wav")

    # 2. Fireplace Crackle (CC0 by WavJunction.com on Freesound, ID 512685)
    fire_raw = os.path.join(OUT_DIR, "raw_fireplace.mp3")
    if not os.path.exists(fire_raw):
        download_file("https://cdn.freesound.org/previews/512/512685_9514571-hq.mp3", fire_raw)

    fdata, fsr = sf.read(fire_raw)
    if fdata.ndim > 1:
        fdata = np.mean(fdata, axis=1)
    # Take a 12s loopable segment
    fire_clip = fdata[:int(12.0 * fsr)].copy()
    # Normalize warm and background quiet
    fire_clip = normalize(fire_clip, peak_db=-6.0)
    sf.write(os.path.join(OUT_DIR, "l2cabin_fireplace.wav"), fire_clip, fsr)
    print("Wrote l2cabin_fireplace.wav")

    # 3. Door slam (reuse project's punchy l1_door_slam.wav)
    slam_path = os.path.join(ROOT, "assets", "audio", "l1_door_slam.wav")
    sdata, ssr = sf.read(slam_path)
    sdata = normalize(sdata, peak_db=-1.0)
    sf.write(os.path.join(OUT_DIR, "l2cabin_door_slam.wav"), sdata, ssr)
    print("Wrote l2cabin_door_slam.wav")

    # 4. Bolt clack (reuse project's l1_lock_click.wav)
    bolt_path = os.path.join(ROOT, "assets", "audio", "l1_lock_click.wav")
    bdata, bsr = sf.read(bolt_path)
    bdata = normalize(bdata, peak_db=-1.5)
    sf.write(os.path.join(OUT_DIR, "l2cabin_bolt_clack.wav"), bdata, bsr)
    print("Wrote l2cabin_bolt_clack.wav")

    # 5. Floor creak (reuse project's intro_creak.wav)
    creak_path = os.path.join(ROOT, "assets", "audio", "intro_creak.wav")
    cdata, csr = sf.read(creak_path)
    cdata = normalize(cdata, peak_db=-4.0)
    sf.write(os.path.join(OUT_DIR, "l2cabin_creak.wav"), cdata, csr)
    print("Wrote l2cabin_creak.wav")

    # 6. Muffled door thumps (two heavy thuds against wood outside)
    knock_path = os.path.join(ROOT, "assets", "audio", "l1_knock.wav")
    kdata, ksr = sf.read(knock_path)
    # Lowpass filter at 450 Hz to sound muffled through solid wood
    k_muffled = lowpass(kdata, ksr, cutoff_hz=420)
    k_muffled = normalize(k_muffled, peak_db=-2.0)
    # Create two thumps spaced by 0.32s
    gap = int(0.32 * ksr)
    thumps = np.zeros(len(k_muffled) + gap + len(k_muffled))
    thumps[:len(k_muffled)] = k_muffled * 0.9
    thumps[gap + int(len(k_muffled)*0.2):gap + int(len(k_muffled)*0.2) + len(k_muffled)] += k_muffled * 1.0
    thumps = normalize(thumps, peak_db=-2.0)
    sf.write(os.path.join(OUT_DIR, "l2cabin_door_thumps.wav"), thumps, ksr)
    print("Wrote l2cabin_door_thumps.wav")

    # 7. Muffled burger growl (monster outside the door)
    growl_path = os.path.join(ROOT, "assets", "audio", "l2_growl.wav")
    gdata, gsr = sf.read(growl_path)
    # Filter at 550 Hz for distant muffled rumble/growl outside
    g_muffled = lowpass(gdata, gsr, cutoff_hz=520)
    g_muffled = normalize(g_muffled, peak_db=-4.0)
    sf.write(os.path.join(OUT_DIR, "l2cabin_growl_muffled.wav"), g_muffled, gsr)
    print("Wrote l2cabin_growl_muffled.wav")

    # 8. Racket drop
    racket_path = os.path.join(ROOT, "assets", "audio", "sfx_racket_hit.wav")
    rdata, rsr = sf.read(racket_path)
    rdata = normalize(rdata, peak_db=-3.0)
    sf.write(os.path.join(OUT_DIR, "l2cabin_racket_drop.wav"), rdata, rsr)
    print("Wrote l2cabin_racket_drop.wav")

    # 9. Write LICENSE.txt
    license_content = """Sound Attribution and Licenses for Level 2 Cabin Cutscene
=============================================================

1. Heavy Breathing / Panting (l2cabin_breathing.wav)
   - Source: Freesound sound #514224 ("Heavy Breathing")
   - Author: skyfarmer (https://freesound.org/people/skyfarmer/)
   - URL: https://freesound.org/s/514224/
   - License: Creative Commons 0 (CC0 1.0 Universal - Public Domain Dedication)
     http://creativecommons.org/publicdomain/zero/1.0/

2. Fireplace Crackles (l2cabin_fireplace.wav)
   - Source: Freesound sound #512685 ("Fireplace Crackles")
   - Author: WavJunction.com (https://freesound.org/people/WavJunction.com/)
   - URL: https://freesound.org/s/512685/
   - License: Creative Commons 0 (CC0 1.0 Universal - Public Domain Dedication)
     http://creativecommons.org/publicdomain/zero/1.0/

3. Door Slam, Bolt Clack, Wood Creak, Thumps, Growl, Racket Drop
   - Derived / adapted from existing project sound effects (Level 1 and Level 2)
   - Processed with acoustic lowpass muffling and timing for cabin door occlusion.
"""
    with open(os.path.join(OUT_DIR, "LICENSE.txt"), "w", encoding="utf-8") as f:
        f.write(license_content)
    print("Wrote LICENSE.txt")

    # Clean temporary raw files
    for tmp in [breathing_raw, fire_raw]:
        if os.path.exists(tmp):
            os.remove(tmp)

if __name__ == "__main__":
    main()
