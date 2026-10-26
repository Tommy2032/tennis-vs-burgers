from PIL import Image, ImageDraw

def draw_vertical_25d(filename, color_body, color_roof, v_type):
    # 64x128 for cars, 64x160 for box truck
    height = 160 if v_type == 'box_truck' else 128
    im = Image.new('RGBA', (64, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    
    # Soft drop shadow centered underneath
    draw.rounded_rectangle([6, 10, 58, height - 2], radius=8, fill=(0, 0, 0, 100))
    
    if v_type == 'sedan':
        # Sedan (Red) - Facing UP
        # Roof (highest part, furthest away, drawn first or last depending on overlap)
        # Actually in 2.5D facing away, the roof overlaps the front hood. The rear window overlaps the roof?
        # No, from top-down tilted down, the order from back-to-front (lowest Y to highest Y):
        # Front bumper (top of sprite), hood, windshield, roof, rear window, trunk, rear bumper (bottom of sprite).
        # Wait! If the camera is looking down and *tilted downward* (towards the top of the screen), 
        # objects at the top are "further away". 
        # If the car is facing UP (away from camera):
        # Front of car is at the top of the sprite. Rear of car is at the bottom.
        # Since we see the Rear Bumper, Trunk, Rear Window, and Roof.
        # The roof is physically higher than the trunk. With camera tilted down, tall things shift UP on the screen.
        # So Roof is drawn higher up than its physical ground position.
        
        # Ground chassis/base
        draw.rounded_rectangle([12, 10, 52, 120], radius=8, fill=(40, 40, 40, 255))
        
        # Front Hood (barely visible at top)
        draw.rounded_rectangle([14, 12, 50, 40], radius=6, fill=color_body)
        
        # Roof
        draw.rounded_rectangle([16, 25, 48, 85], radius=6, fill=color_roof)
        
        # Trunk
        draw.rounded_rectangle([14, 85, 50, 118], radius=6, fill=color_body)
        
        # Rear Bumper
        draw.rectangle([14, 115, 50, 122], fill=(100, 100, 100, 255))
        
        # Rear Window (angled, so it reflects sky/light)
        draw.polygon([(18, 75), (46, 75), (50, 95), (14, 95)], fill=(40, 50, 60, 255))
        draw.line([(22, 80), (42, 80)], fill=(255, 255, 255, 120), width=2)
        
        # Taillights
        draw.rectangle([16, 114, 26, 120], fill=(255, 40, 40, 255))
        draw.rectangle([38, 114, 48, 120], fill=(255, 40, 40, 255))
        
        # Side mirrors
        draw.rectangle([10, 45, 14, 52], fill=color_body)
        draw.rectangle([50, 45, 54, 52], fill=color_body)

    elif v_type == 'hatchback':
        # Hatchback (Cyan)
        draw.rounded_rectangle([12, 15, 52, 115], radius=6, fill=(40, 40, 40, 255))
        
        # Hood
        draw.rounded_rectangle([14, 17, 50, 45], radius=4, fill=color_body)
        
        # Roof (longer for hatchback)
        draw.rounded_rectangle([16, 30, 48, 95], radius=6, fill=color_roof)
        
        # Rear Bumper
        draw.rectangle([14, 110, 50, 117], fill=(120, 120, 120, 255))
        
        # Rear Window (steeper angle)
        draw.polygon([(18, 90), (46, 90), (48, 105), (16, 105)], fill=(40, 50, 60, 255))
        draw.line([(20, 95), (44, 95)], fill=(255, 255, 255, 140), width=2)
        
        # Taillights
        draw.rectangle([14, 108, 22, 115], fill=(255, 40, 40, 255))
        draw.rectangle([42, 108, 50, 115], fill=(255, 40, 40, 255))

        # Side mirrors
        draw.rectangle([10, 45, 14, 52], fill=color_body)
        draw.rectangle([50, 45, 54, 52], fill=color_body)

    elif v_type == 'pickup':
        # Pickup Truck (Blue)
        draw.rounded_rectangle([12, 10, 52, 125], radius=4, fill=(40, 40, 40, 255))
        
        # Hood
        draw.rounded_rectangle([14, 12, 50, 40], radius=4, fill=color_body)
        
        # Cab Roof
        draw.rounded_rectangle([16, 25, 48, 65], radius=4, fill=color_roof)
        
        # Bed
        draw.rectangle([14, 75, 50, 120], fill=color_body)
        # Inside of bed (darker)
        draw.rectangle([18, 75, 46, 115], fill=(40, 40, 45, 255))
        
        # Rear Window of Cab (flat vertical drop)
        draw.rectangle([18, 65, 46, 70], fill=(30, 40, 50, 255))
        
        # Rear Bumper
        draw.rectangle([14, 120, 50, 126], fill=(150, 150, 150, 255))
        
        # Taillights
        draw.rectangle([14, 116, 18, 124], fill=(255, 40, 40, 255))
        draw.rectangle([46, 116, 50, 124], fill=(255, 40, 40, 255))
        
        # Side mirrors
        draw.rectangle([8, 40, 14, 48], fill=color_body)
        draw.rectangle([50, 40, 56, 48], fill=color_body)

    elif v_type == 'box_truck':
        # Box Truck (White)
        draw.rounded_rectangle([10, 5, 54, 155], radius=2, fill=(40, 40, 40, 255))
        
        # Cab Hood
        draw.rounded_rectangle([16, 8, 48, 30], radius=4, fill=color_body)
        
        # Cab Roof
        draw.rounded_rectangle([18, 15, 46, 35], radius=4, fill=color_roof)
        
        # Cargo Box Roof
        draw.rectangle([12, 35, 52, 145], fill=(240, 240, 245, 255))
        # Cargo Box Rear Door
        draw.rectangle([12, 145, 52, 155], fill=(200, 200, 205, 255))
        draw.line([(32, 145), (32, 155)], fill=(150, 150, 150, 255), width=1)
        
        # Rear Bumper
        draw.rectangle([12, 155, 52, 158], fill=(50, 50, 50, 255))
        
        # Taillights
        draw.rectangle([14, 154, 20, 157], fill=(255, 40, 40, 255))
        draw.rectangle([44, 154, 50, 157], fill=(255, 40, 40, 255))
        
        # Side mirrors
        draw.rectangle([8, 20, 16, 28], fill=(30, 30, 30, 255))
        draw.rectangle([48, 20, 56, 28], fill=(30, 30, 30, 255))

    im.save('assets/' + filename)

draw_vertical_25d('sedan_vert.png', (180, 20, 20, 255), (220, 40, 40, 255), 'sedan')
draw_vertical_25d('hatchback_vert.png', (20, 180, 200, 255), (40, 220, 240, 255), 'hatchback')
draw_vertical_25d('pickup_vert.png', (20, 40, 180, 255), (40, 60, 220, 255), 'pickup')
draw_vertical_25d('box_truck_vert.png', (220, 220, 220, 255), (255, 255, 255, 255), 'box_truck')

print("Vertical 2.5D vehicles generated.")
