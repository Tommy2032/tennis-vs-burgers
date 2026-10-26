from PIL import Image, ImageDraw

def draw_large_car(draw, cx, cy, color, w_car, h_car, roof_offset_y, is_damaged=False, is_truck=False):
    # Stronger, wider drop shadow
    draw.rounded_rectangle([cx - w_car/2 - 6, cy - h_car/2 + 12, cx + w_car/2 + 8, cy + h_car/2 + 10], radius=10, fill=(0,0,0,100))
    
    # Base Chassis / Rear Bumper
    draw.rounded_rectangle([cx - w_car/2, cy - h_car/2, cx + w_car/2, cy + h_car/2], radius=8, fill=(max(0, color[0]-40), max(0, color[1]-40), max(0, color[2]-40), 255))
    
    # Taillights
    draw.rounded_rectangle([cx - w_car/2 + 3, cy + h_car/2 - 8, cx - w_car/2 + 16, cy + h_car/2 - 3], radius=3, fill=(255, 30, 30, 255))
    draw.rounded_rectangle([cx + w_car/2 - 16, cy + h_car/2 - 8, cx + w_car/2 - 3, cy + h_car/2 - 3], radius=3, fill=(255, 30, 30, 255))
    
    # Side Mirrors
    mirror_y = cy - h_car/4
    draw.rounded_rectangle([cx - w_car/2 - 6, mirror_y - 4, cx - w_car/2 + 2, mirror_y + 4], radius=3, fill=color)
    draw.rounded_rectangle([cx + w_car/2 - 2, mirror_y - 4, cx + w_car/2 + 6, mirror_y + 4], radius=3, fill=color)
    
    # Main Body (shifted up for 2.5D effect)
    body_offset = -6
    draw.rounded_rectangle([cx - w_car/2 + 1, cy - h_car/2 + body_offset, cx + w_car/2 - 1, cy + h_car/2 - 6 + body_offset], radius=8, fill=color)
    
    # Roof and Windows
    roof_w = w_car * 0.75
    roof_h = h_car * 0.45
    roof_y = cy + roof_offset_y
    
    if is_truck:
        box_w = w_car - 2
        box_h = h_car * 0.65
        box_y = cy + h_car * 0.15
        draw.rounded_rectangle([cx - box_w/2, box_y - box_h/2, cx + box_w/2, box_y + box_h/2], radius=4, fill=(230, 230, 235, 255))
        # Truck Cab
        cab_w = w_car * 0.8
        cab_h = h_car * 0.25
        cab_y = cy - h_car * 0.3
        draw.rounded_rectangle([cx - cab_w/2, cab_y - cab_h/2, cx + cab_w/2, cab_y + cab_h/2], radius=6, fill=color)
        
        # Cargo door details
        draw.rectangle([cx - box_w/2 + 6, box_y - box_h/2 + 6, cx + box_w/2 - 6, box_y + box_h/2 - 6], outline=(180, 180, 185, 255), width=3)
        draw.line([(cx, box_y - box_h/2 + 6), (cx, box_y + box_h/2 - 6)], fill=(180, 180, 185, 255), width=3)
    else:
        # Rear Window (Dark Glossy Blue with glare)
        draw.polygon([
            (cx - roof_w/2 + 2, roof_y + roof_h/2),
            (cx + roof_w/2 - 2, roof_y + roof_h/2),
            (cx + w_car/2 - 5, cy + h_car/2 - 12 + body_offset),
            (cx - w_car/2 + 5, cy + h_car/2 - 12 + body_offset)
        ], fill=(30, 50, 75, 255))
        # Glare line on rear window
        draw.polygon([
            (cx - roof_w/2 + 8, roof_y + roof_h/2),
            (cx - roof_w/2 + 14, roof_y + roof_h/2),
            (cx + w_car/2 - 16, cy + h_car/2 - 12 + body_offset),
            (cx + w_car/2 - 24, cy + h_car/2 - 12 + body_offset)
        ], fill=(100, 140, 180, 120))
        
        # Windshield
        draw.polygon([
            (cx - roof_w/2 + 2, roof_y - roof_h/2),
            (cx + roof_w/2 - 2, roof_y - roof_h/2),
            (cx + w_car/2 - 5, cy - h_car/2 + 8 + body_offset),
            (cx - w_car/2 + 5, cy - h_car/2 + 8 + body_offset)
        ], fill=(30, 50, 75, 255))
        
        # Roof Top (Metallic Highlight)
        draw.rounded_rectangle([cx - roof_w/2, roof_y - roof_h/2, cx + roof_w/2, roof_y + roof_h/2], radius=6, fill=(min(color[0]+50, 255), min(color[1]+50, 255), min(color[2]+50, 255), 255))
        # Center roof ridge line
        draw.line([(cx, roof_y - roof_h/2 + 4), (cx, roof_y + roof_h/2 - 4)], fill=(min(color[0]+80, 255), min(color[1]+80, 255), min(color[2]+80, 255), 150), width=2)
        
    if is_damaged:
        if is_truck:
            # Truck damage: scratched cargo door
            draw.line([(cx - 15, cy + 15), (cx + 10, cy + 35)], fill=(120, 120, 120, 255), width=3)
            draw.line([(cx + 10, cy + 35), (cx + 25, cy + 25)], fill=(120, 120, 120, 255), width=3)
        else:
            # Shattered glass web on rear window
            glass_cx = cx
            glass_cy = roof_y + roof_h/2 + 5
            draw.ellipse([glass_cx - 3, glass_cy - 3, glass_cx + 3, glass_cy + 3], fill=(200, 240, 255, 255))
            draw.line([(glass_cx, glass_cy), (glass_cx - 12, glass_cy - 6)], fill=(200, 240, 255, 200), width=2)
            draw.line([(glass_cx, glass_cy), (glass_cx + 12, glass_cy - 3)], fill=(200, 240, 255, 200), width=2)
            draw.line([(glass_cx, glass_cy), (glass_cx - 6, glass_cy + 8)], fill=(200, 240, 255, 200), width=2)
            draw.line([(glass_cx, glass_cy), (glass_cx + 10, glass_cy + 7)], fill=(200, 240, 255, 200), width=2)
            
        # Rear bumper dent & scratch
        dent_y = cy + h_car/2 - 4
        draw.ellipse([cx + w_car/2 - 20, dent_y - 6, cx + w_car/2 - 2, dent_y + 6], fill=(40, 40, 40, 180))
        draw.line([(cx + w_car/2 - 16, dent_y), (cx + w_car/2 - 6, dent_y - 3)], fill=(200, 200, 200, 255), width=2)
        
        # Cartoon smoke wisp
        draw.ellipse([cx + w_car/2 - 10, cy + h_car/2 - 25, cx + w_car/2 + 10, cy + h_car/2 - 5], fill=(180, 180, 180, 150))
        draw.ellipse([cx + w_car/2 + 5, cy + h_car/2 - 40, cx + w_car/2 + 20, cy + h_car/2 - 15], fill=(200, 200, 200, 100))

def generate_cars():
    # Larger canvas
    w, h = 96, 200
    # Scaled up Sedan, Hatchback, Truck
    cars = [
        {"name": "sedan", "color": (210, 40, 40, 255), "w": 60, "h": 126, "roof": -12, "truck": False},
        {"name": "hatchback", "color": (40, 180, 210, 255), "w": 58, "h": 105, "roof": -6, "truck": False},
        {"name": "truck", "color": (250, 200, 50, 255), "w": 70, "h": 150, "roof": -22, "truck": True}
    ]
    
    for c in cars:
        # Normal
        im_n = Image.new('RGBA', (w, h), (0,0,0,0))
        draw_n = ImageDraw.Draw(im_n)
        draw_large_car(draw_n, w/2, h/2, c["color"], c["w"], c["h"], c["roof"], False, c["truck"])
        im_n.save('assets/{}_normal.png'.format(c["name"]))
        
        # Damaged
        im_d = Image.new('RGBA', (w, h), (0,0,0,0))
        draw_d = ImageDraw.Draw(im_d)
        draw_large_car(draw_d, w/2, h/2, c["color"], c["w"], c["h"], c["roof"], True, c["truck"])
        im_d.save('assets/{}_damaged.png'.format(c["name"]))
        
    print("Larger detailed 2.5D normal and damaged cars generated.")

if __name__ == "__main__":
    generate_cars()
