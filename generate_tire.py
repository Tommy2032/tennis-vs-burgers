from PIL import Image, ImageDraw
import math

def generate_tire_spritesheet():
    # 4 frames of a rolling tire, each 64x64. Total 256x64
    w, h = 64, 64
    sheet = Image.new('RGBA', (w * 4, h), (0, 0, 0, 0))
    
    for frame in range(4):
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        draw = ImageDraw.Draw(im)
        
        # Center coordinates
        cx, cy = w/2, h/2
        radius = 28
        inner_radius = 16
        hub_radius = 6
        
        # Draw shadow
        draw.ellipse([cx - radius, cy + 15, cx + radius, cy + 30], fill=(0, 0, 0, 80))
        
        # Draw tire main body (Dark grey)
        draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], fill=(40, 40, 45, 255))
        
        # Draw tire inner rim (Lighter grey)
        draw.ellipse([cx - inner_radius, cy - inner_radius, cx + inner_radius, cy + inner_radius], fill=(160, 160, 165, 255))
        
        # Draw hubcap center
        draw.ellipse([cx - hub_radius, cy - hub_radius, cx + hub_radius, cy + hub_radius], fill=(200, 200, 200, 255))
        
        # Draw treads (rotating based on frame)
        angle_offset = (frame / 4.0) * (math.pi / 2.0) # 90 degree rotation across 4 frames
        for i in range(8):
            angle = angle_offset + i * (math.pi / 4.0)
            x1 = cx + math.cos(angle) * inner_radius
            y1 = cy + math.sin(angle) * inner_radius
            x2 = cx + math.cos(angle) * radius
            y2 = cy + math.sin(angle) * radius
            draw.line([(x1, y1), (x2, y2)], fill=(20, 20, 25, 255), width=4)
            
        # Draw rim spokes
        for i in range(5):
            angle = angle_offset + i * (math.pi * 2.0 / 5.0)
            x1 = cx + math.cos(angle) * hub_radius
            y1 = cy + math.sin(angle) * hub_radius
            x2 = cx + math.cos(angle) * inner_radius
            y2 = cy + math.sin(angle) * inner_radius
            draw.line([(x1, y1), (x2, y2)], fill=(120, 120, 125, 255), width=2)
            
        sheet.paste(im, (frame * w, 0))
        
    sheet.save('assets/tire_roll.png')
    print("Tire spritesheet generated.")

generate_tire_spritesheet()
