import os
import zlib

stats = []
total_uncompressed = 0
total_compressed = 0

ignore_files = {'game.arcd', 'game.arci', 'game.dmanifest', 'liveupdate.game.dmanifest', 'digest_cache', 'game.graph.json'}

for root, dirs, files in os.walk('build/default_bundle'):
    for f in files:
        if f in ignore_files:
            continue
        fp = os.path.join(root, f)
        rel = os.path.relpath(fp, 'build/default_bundle')
        try:
            with open(fp, 'rb') as fp_in:
                data = fp_in.read()
            unc_sz = len(data)
            comp_sz = len(zlib.compress(data, 6))
            stats.append((rel, unc_sz, comp_sz))
            total_uncompressed += unc_sz
            total_compressed += comp_sz
        except Exception as e:
            pass

stats.sort(key=lambda x: x[2], reverse=True)

print(f"Total uncompressed: {total_uncompressed / (1024 * 1024):.2f} MB")
print(f"Total compressed:   {total_compressed / (1024 * 1024):.2f} MB")
print()
print(f"{'Asset':<60} | {'Raw (MB)':>8} | {'Zlib (MB)':>9} | {'%':>5}")
print("-" * 88)
for rel, unc_sz, comp_sz in stats[:40]:
    pct = (comp_sz / total_compressed) * 100
    print(f"{rel:<60} | {unc_sz / (1024*1024):8.2f} | {comp_sz / (1024*1024):9.2f} | {pct:4.1f}%")

# Category breakdown
categories = {}
for rel, unc, comp in stats:
    ext = os.path.splitext(rel)[1]
    if 'audio' in rel or ext in ['.wavc', '.oggc']:
        cat = 'Audio (.wav/.ogg)'
    elif ext == '.texturec':
        cat = 'Textures (.texturec)'
    elif 'font' in rel or ext in ['.fontc', '.glyph_bankc']:
        cat = 'Fonts / Glyphs'
    elif ext in ['.scriptc', '.luac']:
        cat = 'Scripts'
    else:
        cat = f'Other ({ext})'
    
    if cat not in categories:
        categories[cat] = {'unc': 0, 'comp': 0, 'count': 0}
    categories[cat]['unc'] += unc
    categories[cat]['comp'] += comp
    categories[cat]['count'] += 1

print("\nCategory breakdown:")
print(f"{'Category':<25} | {'Count':>5} | {'Raw (MB)':>9} | {'Zlib (MB)':>9} | {'% of total':>10}")
print("-" * 65)
for cat, d in sorted(categories.items(), key=lambda x: x[1]['comp'], reverse=True):
    pct = (d['comp'] / total_compressed) * 100
    print(f"{cat:<25} | {d['count']:5d} | {d['unc']/(1024*1024):9.2f} | {d['comp']/(1024*1024):9.2f} | {pct:9.1f}%")
