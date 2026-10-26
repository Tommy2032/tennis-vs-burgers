from PIL import Image, ImageDraw, ImageFilter
import math
import random

def draw_car(draw, cx, cy, color, w_car, h_car, roof_offset_y, is_damaged=False):
    # Chassis base shadow
    draw.rounded_rectangle([cx - w_car/2 - 2, cy - h_car/2, cx + w_car/2 + 2, cy + h_car/2 + 4], radius=6, fill=(0,0,0,80))
    
    # Main body
    draw.rounded_rectangle([cx - w_car/2, cy - h_car/2, cx + w_car/2, cy + h_car/2], radius=8, fill=color)
    
    # Roof
    roof_w = w_car * 0.8
    roof_h = h_car * 0.6
    roof_y = cy + roof_offset_y
    
    # Rear window
    draw.polygon([
        (cx - roof_w/2, roof_y + roof_h/2),
        (cx + roof_w/2, roof_y + roof_h/2),
        (cx + w_car/2 - 2, cy + h_car/2 - 10),
        (cx - w_car/2 + 2, cy + h_car/2 - 10)
    ], fill=(40, 50, 60, 200))
    
    # Roof top
    draw.rounded_rectangle([cx - roof_w/2, roof_y - roof_h/2, cx + roof_w/2, roof_y + roof_h/2], radius=5, fill=(min(color[0]+30, 255), min(color[1]+30, 255), min(color[2]+30, 255), 255))
    
    if is_damaged:
        # Shattered glass web
        glass_cx = cx
        glass_cy = roof_y + roof_h/2 + 5
        for _ in range(8):
            dx = random.randint(-10, 10)
            dy = random.randint(-5, 5)
            draw.line([(glass_cx, glass_cy), (glass_cx + dx, glass_cy + dy)], fill=(200, 220, 255, 180), width=1)
            
        # Rear bumper dent
        draw.ellipse([cx + w_car/2 - 12, cy + h_car/2 - 6, cx + w_car/2 + 2, cy + h_car/2 + 2], fill=(40, 40, 40, 150))
        draw.line([(cx + w_car/2 - 8, cy + h_car/2 - 2), (cx + w_car/2 - 2, cy + h_car/2 - 4)], fill=(20, 20, 20, 255), width=2)
        
        # Smoke wisp
        draw.ellipse([cx + w_car/2 - 5, cy + h_car/2 - 15, cx + w_car/2 + 10, cy + h_car/2], fill=(150, 150, 150, 100))

def generate_cars():
    w, h = 64, 128
    # Sedan, Hatchback, Truck
    cars = [
        {"name": "sedan", "color": (220, 60, 60, 255), "w": 38, "h": 80, "roof": -10},
        {"name": "hatchback", "color": (60, 200, 220, 255), "w": 36, "h": 66, "roof": -5},
        {"name": "truck", "color": (240, 240, 240, 255), "w": 42, "h": 90, "roof": -25}
    ]
    
    for c in cars:
        # Normal
        im_n = Image.new('RGBA', (w, h), (0,0,0,0))
        draw_n = ImageDraw.Draw(im_n)
        draw_car(draw_n, w/2, h/2, c["color"], c["w"], c["h"], c["roof"], False)
        im_n.save('assets/{}_normal.png'.format(c["name"]))
        
        # Damaged
        im_d = Image.new('RGBA', (w, h), (0,0,0,0))
        draw_d = ImageDraw.Draw(im_d)
        draw_car(draw_d, w/2, h/2, c["color"], c["w"], c["h"], c["roof"], True)
        im_d.save('assets/{}_damaged.png'.format(c["name"]))
        
    print("Normal and Damaged cars generated.")

generate_cars()
