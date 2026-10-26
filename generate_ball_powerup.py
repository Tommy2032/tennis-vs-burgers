from PIL import Image, ImageDraw

def generate_weapon_powerup():
    w, h = 64, 64
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    
    cx, cy = w/2, h/2
    radius = 20
    
    # Glowing aura
    for i in range(15, 0, -1):
        alpha = int(255 * (1 - i/15))
        draw.ellipse([cx - radius - i, cy - radius - i, cx + radius + i, cy + radius + i], fill=(255, 150, 0, alpha))
        
    # Main golden ball
    draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], fill=(255, 220, 50, 255))
    
    # Tennis ball curves (white)
    draw.arc([cx - radius - 10, cy - radius, cx - 5, cy + radius], start=-60, end=60, fill=(255, 255, 255, 255), width=3)
    draw.arc([cx + 5, cy - radius, cx + radius + 10, cy + radius], start=120, end=240, fill=(255, 255, 255, 255), width=3)
    
    # Up arrow icon
    draw.polygon([(cx, cy - 10), (cx - 10, cy + 5), (cx - 4, cy + 5), (cx - 4, cy + 12), (cx + 4, cy + 12), (cx + 4, cy + 5), (cx + 10, cy + 5)], fill=(255, 80, 0, 255))
    
    im.save('assets/weapon_powerup.png')
    print("Weapon powerup generated.")

generate_weapon_powerup()
