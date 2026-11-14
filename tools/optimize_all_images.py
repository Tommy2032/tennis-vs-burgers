import os
import sys
import time
import subprocess
from collections import defaultdict

OXIPNG_BIN = os.path.abspath(r"tools\bin\oxipng.exe")
if not os.path.exists(OXIPNG_BIN):
    print(f"Error: {OXIPNG_BIN} not found!")
    sys.exit(1)

TARGET_DIRS = ["assets", "docs", "tools", "main"]
ARTIFACT_DIR = r"C:\Users\Agate\.gemini\antigravity-cli\brain\17c46942-2d21-475e-b29c-341f91d5b04f"

all_files = []

for tdir in TARGET_DIRS:
    for root, dirs, files in os.walk(tdir):
        parts = root.split(os.sep)
        if any(p in [".git", ".claude", "build", "scratch", "tmp", "node_modules", "bin"] for p in parts):
            continue
        for f in files:
            if f.lower().endswith(".png"):
                all_files.append(os.path.abspath(os.path.join(root, f)))

# Also add generated screens from artifact dir if present
if os.path.exists(ARTIFACT_DIR):
    for f in os.listdir(ARTIFACT_DIR):
        if f.startswith("screen_death_") and f.lower().endswith(".png"):
            all_files.append(os.path.abspath(os.path.join(ARTIFACT_DIR, f)))

print(f"Total PNG files queued for lossless compression: {len(all_files)}")

# Record initial sizes
initial_sizes = {f: os.path.getsize(f) for f in all_files}
total_initial = sum(initial_sizes.values())

print(f"Initial total size: {total_initial:,} bytes ({total_initial / (1024 * 1024):.2f} MB)")

# Process in chunks of 150 files to avoid command line length limits
CHUNK_SIZE = 150
start_time = time.time()
num_reduced = 0

for i in range(0, len(all_files), CHUNK_SIZE):
    chunk = all_files[i:i + CHUNK_SIZE]
    cmd = [OXIPNG_BIN, "--strip", "safe", "--nc", "--np", "-o", "3", "-t", "16"] + chunk
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        print(f"Warning in chunk {i // CHUNK_SIZE}: {res.stderr[:200]}")
    done = min(i + CHUNK_SIZE, len(all_files))
    pct = (done / len(all_files)) * 100
    print(f"[{pct:5.1f}%] Processed {done}/{len(all_files)} files...", end="\r", flush=True)

print()
elapsed = time.time() - start_time
print(f"Compression finished in {elapsed:.2f} seconds.")

# Record final sizes and calculate savings
final_sizes = {f: os.path.getsize(f) for f in all_files}
total_final = sum(final_sizes.values())
total_saved = total_initial - total_final
pct_saved = (total_saved / total_initial) * 100 if total_initial > 0 else 0

savings_per_file = []
folder_initial = defaultdict(int)
folder_final = defaultdict(int)

for f in all_files:
    init = initial_sizes[f]
    fin = final_sizes[f]
    diff = init - fin
    if diff > 0:
        num_reduced += 1
        savings_per_file.append((f, init, fin, diff, (diff / init) * 100))
    
    # Folder category
    rel = os.path.relpath(f, os.getcwd())
    parts = rel.split(os.sep)
    cat = parts[0]
    if len(parts) > 1 and parts[0] == "assets":
        cat = f"assets/{parts[1]}"
    folder_initial[cat] += init
    folder_final[cat] += fin

print("\n" + "=" * 65)
print("LOSSLESS COMPRESSION SUMMARY")
print("=" * 65)
print(f"Total files scanned:       {len(all_files)}")
print(f"Files reduced in size:     {num_reduced} ({(num_reduced / len(all_files)) * 100:.1f}%)")
print(f"Original total size:       {total_initial / (1024 * 1024):.2f} MB ({total_initial:,} bytes)")
print(f"Optimized total size:      {total_final / (1024 * 1024):.2f} MB ({total_final:,} bytes)")
print(f"Total saved:               {total_saved / (1024 * 1024):.2f} MB ({total_saved:,} bytes, {pct_saved:.2f}%)")
print(f"Processing time:           {elapsed:.2f}s ({elapsed / len(all_files) * 1000:.1f} ms/file)")

print("\n" + "-" * 65)
print(f"{'Folder / Category':<25} {'Files':<8} {'Saved (KB)':<14} {'Reduction'}")
print("-" * 65)
for cat in sorted(folder_initial.keys()):
    init = folder_initial[cat]
    fin = folder_final[cat]
    saved = init - fin
    pct = (saved / init) * 100 if init > 0 else 0
    cnt = sum(1 for f in all_files if (os.path.relpath(f, os.getcwd()).startswith(cat.replace('/', os.sep))))
    print(f"{cat:<25} {cnt:<8} {saved / 1024:<14.1f} {pct:.2f}%")

print("\n" + "-" * 65)
print("TOP 15 BIGGEST FILE REDUCTIONS:")
print("-" * 65)
savings_per_file.sort(key=lambda x: x[3], reverse=True)
for f, init, fin, diff, pct in savings_per_file[:15]:
    rel = os.path.relpath(f, os.getcwd())
    print(f"{os.path.basename(f):<32} {init/1024:>8.1f} KB -> {fin/1024:>8.1f} KB  (-{diff/1024:>7.1f} KB, -{pct:>5.1f}%)")
