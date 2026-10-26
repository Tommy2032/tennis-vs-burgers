import os
import sys
from PIL import Image

def process():
    img_path = r"C:\Users\MadKalmar\.gemini\antigravity-ide\brain\7e86f913-93ea-4e57-8949-6886465472b7\burger_lick_spritesheet_v2_1790939414584.jpg"
    out_dir = r"c:\Users\MadKalmar\Scroll to Fit\assets"
    
    img = Image.open(img_path).convert("RGBA")
    data = img.getdata()
    
    new_data = []
    for item in data:
        # replace white-ish background with transparent
        if item[0] > 240 and item[1] > 240 and item[2] > 240:
            new_data.append((255, 255, 255, 0))
        else:
            new_data.append(item)
    
    img.putdata(new_data)
    
    width, height = img.size
    
    # Crop out the text at top and bottom.
    top = int(height * 0.2)
    bottom = int(height * 0.8)
    
    # Divide width into 3
    w3 = width // 3
    
    for i in range(3):
        left = i * w3
        right = (i + 1) * w3
        cropped = img.crop((left, top, right, bottom))
        
        # Now find the actual bounding box of non-transparent pixels to tightly crop
        bbox = cropped.getbbox()
        if bbox:
            cropped = cropped.crop(bbox)
            
        out_path = f"{out_dir}\\burger_lick_{i+1}.png"
        cropped.save(out_path, "PNG")
        print(f"Saved {out_path}")

if __name__ == "__main__":
    process()
