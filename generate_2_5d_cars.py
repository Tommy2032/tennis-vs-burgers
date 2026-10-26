from PIL import Image, ImageDraw

def draw_25d_vehicle(filename, color_side, color_top, color_front, style="sedan"):
    # 2.5D angled view: We see Top, Left side, and Front/Rear slightly
    im = Image.new('RGBA', (80, 160), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    
    # Drop shadow (down and left)
    draw.polygon([(10, 25), (65, 25), (65, 155), (10, 155)], fill=(0, 0, 0, 80))
    
    if style == "sedan": # Accent
        # Left Side
        draw.polygon([(18, 20), (28, 15), (28, 140), (18, 145)], fill=color_side)
        # Top Roof/Hood
        draw.polygon([(28, 15), (65, 15), (65, 140), (28, 140)], fill=color_top)
        # Front Bumper
        draw.polygon([(18, 145), (28, 140), (65, 140), (55, 145)], fill=color_front)
        
        # Windshield
        draw.polygon([(30, 45), (60, 45), (60, 55), (30, 55)], fill=(40, 50, 60, 255))
        draw.line([(35, 47), (55, 53)], fill=(255, 255, 255, 150), width=2)
        # Rear Windshield
        draw.polygon([(30, 105), (60, 105), (60, 115), (30, 115)], fill=(40, 50, 60, 255))
        # Left Window
        draw.polygon([(22, 50), (28, 45), (28, 105), (22, 110)], fill=(30, 40, 50, 255))
        # Mirror
        draw.rectangle([(16, 55), (22, 60)], fill=color_side)

    elif style == "ignis": # Boxy SUV
        draw.polygon([(18, 15), (28, 10), (28, 130), (18, 135)], fill=color_side)
        draw.polygon([(28, 10), (68, 10), (68, 130), (28, 130)], fill=color_top)
        draw.polygon([(18, 135), (28, 130), (68, 130), (58, 135)], fill=color_front)
        
        draw.polygon([(32, 35), (64, 35), (64, 45), (32, 45)], fill=(40, 50, 60, 255))
        draw.line([(35, 37), (60, 43)], fill=(255, 255, 255, 150), width=2)
        draw.polygon([(32, 110), (64, 110), (64, 120), (32, 120)], fill=(40, 50, 60, 255))
        draw.polygon([(22, 40), (28, 35), (28, 110), (22, 115)], fill=(30, 40, 50, 255))
        draw.rectangle([(16, 45), (22, 50)], fill=color_side)

    elif style == "note": # Hatchback
        draw.polygon([(20, 20), (30, 15), (30, 125), (20, 130)], fill=color_side)
        draw.polygon([(30, 15), (66, 15), (66, 125), (30, 125)], fill=color_top)
        draw.polygon([(20, 130), (30, 125), (66, 125), (56, 130)], fill=color_front)
        
        draw.polygon([(32, 40), (62, 40), (62, 52), (32, 52)], fill=(40, 50, 60, 255))
        draw.line([(35, 43), (58, 49)], fill=(255, 255, 255, 150), width=2)
        draw.polygon([(32, 115), (62, 115), (62, 122), (32, 122)], fill=(40, 50, 60, 255))
        draw.polygon([(24, 45), (30, 40), (30, 115), (24, 120)], fill=(30, 40, 50, 255))
        draw.rectangle([(18, 52), (24, 57)], fill=color_side)

    elif style == "k3": # Sporty
        draw.polygon([(16, 25), (26, 20), (26, 150), (16, 155)], fill=color_side)
        draw.polygon([(26, 20), (66, 20), (66, 150), (26, 150)], fill=color_top)
        draw.polygon([(16, 155), (26, 150), (66, 150), (56, 155)], fill=color_front)
        
        draw.polygon([(28, 50), (62, 50), (62, 60), (28, 60)], fill=(40, 50, 60, 255))
        draw.line([(32, 53), (58, 58)], fill=(255, 255, 255, 150), width=2)
        draw.polygon([(28, 115), (62, 115), (62, 125), (28, 125)], fill=(40, 50, 60, 255))
        draw.polygon([(20, 55), (26, 50), (26, 115), (20, 120)], fill=(30, 40, 50, 255))
        draw.rectangle([(14, 60), (20, 65)], fill=color_side)

    elif style == "box_truck": # Box truck
        # Cab side
        draw.polygon([(18, 10), (28, 5), (28, 40), (18, 45)], fill=color_side)
        # Cab top
        draw.polygon([(28, 5), (66, 5), (66, 40), (28, 40)], fill=color_top)
        # Cab front
        draw.polygon([(18, 45), (28, 40), (66, 40), (56, 45)], fill=color_front)
        
        # Box side
        draw.polygon([(14, 40), (28, 30), (28, 150), (14, 160)], fill=(200, 200, 200, 255))
        # Box top
        draw.polygon([(28, 30), (74, 30), (74, 150), (28, 150)], fill=(240, 240, 240, 255))
        # Box front
        draw.polygon([(14, 160), (28, 150), (74, 150), (60, 160)], fill=(220, 220, 220, 255))
        
        # Cab Windshield
        draw.polygon([(30, 10), (62, 10), (62, 20), (30, 20)], fill=(40, 50, 60, 255))
        draw.line([(32, 13), (58, 18)], fill=(255, 255, 255, 150), width=2)
        # Cab Window
        draw.polygon([(22, 15), (28, 10), (28, 35), (22, 40)], fill=(30, 40, 50, 255))
        # Mirror
        draw.rectangle([(14, 20), (18, 30)], fill=(20, 20, 20, 255))
        draw.rectangle([(66, 20), (70, 30)], fill=(20, 20, 20, 255))
    
    im.save('assets/' + filename)

draw_25d_vehicle('ignis_25d.png', (0, 180, 200, 255), (40, 220, 240, 255), (0, 150, 170, 255), "ignis")
draw_25d_vehicle('note_25d.png', (140, 140, 150, 255), (180, 180, 190, 255), (120, 120, 130, 255), "note")
draw_25d_vehicle('accent_25d.png', (180, 20, 20, 255), (220, 40, 40, 255), (150, 10, 10, 255), "sedan")
draw_25d_vehicle('k3_25d.png', (20, 30, 150, 255), (40, 50, 190, 255), (10, 20, 120, 255), "k3")
draw_25d_vehicle('box_truck_25d.png', (220, 220, 220, 255), (255, 255, 255, 255), (180, 180, 180, 255), "box_truck")

print("2.5D vehicles generated.")
