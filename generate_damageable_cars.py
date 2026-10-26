from PIL import Image, ImageDraw

def draw_2_5d_car(draw, cx, cy, color, w_car, h_car, roof_offset_y, is_damaged=False, is_truck=False):
    # Soft drop shadow
    draw.rounded_rectangle([cx - w_car/2 - 4, cy - h_car/2 + 10, cx + w_car/2 + 4, cy + h_car/2 + 8], radius=8, fill=(0,0,0,90))
    
    # Base Chassis / Rear Bumper
    draw.rounded_rectangle([cx - w_car/2, cy - h_car/2, cx + w_car/2, cy + h_car/2], radius=6, fill=(max(0, color[0]-40), max(0, color[1]-40), max(0, color[2]-40), 255))
    
    # Taillights
    draw.rounded_rectangle([cx - w_car/2 + 2, cy + h_car/2 - 6, cx - w_car/2 + 12, cy + h_car/2 - 2], radius=2, fill=(255, 40, 40, 255))
    draw.rounded_rectangle([cx + w_car/2 - 12, cy + h_car/2 - 6, cx + w_car/2 - 2, cy + h_car/2 - 2], radius=2, fill=(255, 40, 40, 255))
    
    # Side Mirrors
    mirror_y = cy - h_car/4
    draw.rounded_rectangle([cx - w_car/2 - 4, mirror_y - 3, cx - w_car/2 + 2, mirror_y + 3], radius=2, fill=color)
    draw.rounded_rectangle([cx + w_car/2 - 2, mirror_y - 3, cx + w_car/2 + 4, mirror_y + 3], radius=2, fill=color)
    
    # Main Body (slightly shifted up for 2.5D effect)
    body_offset = -4
    draw.rounded_rectangle([cx - w_car/2 + 1, cy - h_car/2 + body_offset, cx + w_car/2 - 1, cy + h_car/2 - 4 + body_offset], radius=6, fill=color)
    
    # Roof and Windows
    roof_w = w_car * 0.75
    roof_h = h_car * 0.45
    roof_y = cy + roof_offset_y
    
    if is_truck:
        # Box truck has a large square cargo box
        box_w = w_car - 2
        box_h = h_car * 0.65
        box_y = cy + h_car * 0.15
        draw.rounded_rectangle([cx - box_w/2, box_y - box_h/2, cx + box_w/2, box_y + box_h/2], radius=2, fill=(220, 220, 225, 255))
        # Truck Cab
        cab_w = w_car * 0.8
        cab_h = h_car * 0.25
        cab_y = cy - h_car * 0.3
        draw.rounded_rectangle([cx - cab_w/2, cab_y - cab_h/2, cx + cab_w/2, cab_y + cab_h/2], radius=4, fill=color)
        # Rear cargo door lines
        draw.rectangle([cx - box_w/2 + 4, box_y - box_h/2 + 4, cx + box_w/2 - 4, box_y + box_h/2 - 4], outline=(180, 180, 185, 255), width=2)
        draw.line([(cx, box_y - box_h/2 + 4), (cx, box_y + box_h/2 - 4)], fill=(180, 180, 185, 255), width=2)
    else:
        # Rear Window (Dark Glossy Blue)
        draw.polygon([
            (cx - roof_w/2 + 2, roof_y + roof_h/2),
            (cx + roof_w/2 - 2, roof_y + roof_h/2),
            (cx + w_car/2 - 4, cy + h_car/2 - 10 + body_offset),
            (cx - w_car/2 + 4, cy + h_car/2 - 10 + body_offset)
        ], fill=(30, 45, 65, 255))
        
        # Windshield (visible at top)
        draw.polygon([
            (cx - roof_w/2 + 2, roof_y - roof_h/2),
            (cx + roof_w/2 - 2, roof_y - roof_h/2),
            (cx + w_car/2 - 4, cy - h_car/2 + 6 + body_offset),
            (cx - w_car/2 + 4, cy - h_car/2 + 6 + body_offset)
        ], fill=(30, 45, 65, 255))
        
        # Roof Top (Highlight color)
        draw.rounded_rectangle([cx - roof_w/2, roof_y - roof_h/2, cx + roof_w/2, roof_y + roof_h/2], radius=4, fill=(min(color[0]+40, 255), min(color[1]+40, 255), min(color[2]+40, 255), 255))
        
    if is_damaged:
        if is_truck:
            # Truck damage: scratched cargo door
            draw.line([(cx - 10, cy + 10), (cx + 5, cy + 25)], fill=(120, 120, 120, 255), width=2)
            draw.line([(cx + 5, cy + 25), (cx + 15, cy + 20)], fill=(120, 120, 120, 255), width=2)
        else:
            # Shattered glass web on rear window
            glass_cx = cx
            glass_cy = roof_y + roof_h/2 + 4
            draw.ellipse([glass_cx - 2, glass_cy - 2, glass_cx + 2, glass_cy + 2], fill=(200, 240, 255, 255))
            draw.line([(glass_cx, glass_cy), (glass_cx - 8, glass_cy - 4)], fill=(200, 240, 255, 200), width=1)
            draw.line([(glass_cx, glass_cy), (glass_cx + 8, glass_cy - 2)], fill=(200, 240, 255, 200), width=1)
            draw.line([(glass_cx, glass_cy), (glass_cx - 4, glass_cy + 6)], fill=(200, 240, 255, 200), width=1)
            draw.line([(glass_cx, glass_cy), (glass_cx + 6, glass_cy + 5)], fill=(200, 240, 255, 200), width=1)
            
        # Rear bumper dent & scratch
        dent_y = cy + h_car/2 - 3
        draw.ellipse([cx + w_car/2 - 14, dent_y - 4, cx + w_car/2 - 2, dent_y + 4], fill=(40, 40, 40, 180))
        draw.line([(cx + w_car/2 - 12, dent_y), (cx + w_car/2 - 4, dent_y - 2)], fill=(200, 200, 200, 255), width=1)
        
        # Cartoon smoke wisp
        draw.ellipse([cx + w_car/2 - 8, cy + h_car/2 - 18, cx + w_car/2 + 6, cy + h_car/2 - 4], fill=(180, 180, 180, 150))
        draw.ellipse([cx + w_car/2 + 2, cy + h_car/2 - 25, cx + w_car/2 + 14, cy + h_car/2 - 12], fill=(200, 200, 200, 100))

def generate_cars():
    w, h = 64, 128
    # Sedan, Hatchback, Truck
    cars = [
        {"name": "sedan", "color": (210, 40, 40, 255), "w": 40, "h": 84, "roof": -8, "truck": False},
        {"name": "hatchback", "color": (40, 180, 210, 255), "w": 38, "h": 70, "roof": -4, "truck": False},
        {"name": "truck", "color": (250, 200, 50, 255), "w": 46, "h": 100, "roof": -15, "truck": True}
    ]
    
    for c in cars:
        # Normal
        im_n = Image.new('RGBA', (w, h), (0,0,0,0))
        draw_n = ImageDraw.Draw(im_n)
        draw_2_5d_car(draw_n, w/2, h/2, c["color"], c["w"], c["h"], c["roof"], False, c["truck"])
        im_n.save('assets/{}_normal.png'.format(c["name"]))
        
        # Damaged
        im_d = Image.new('RGBA', (w, h), (0,0,0,0))
        draw_d = ImageDraw.Draw(im_d)
        draw_2_5d_car(draw_d, w/2, h/2, c["color"], c["w"], c["h"], c["roof"], True, c["truck"])
        im_d.save('assets/{}_damaged.png'.format(c["name"]))
        
    print("Highly detailed 2.5D normal and damaged cars generated.")

if __name__ == "__main__":
    generate_cars()
