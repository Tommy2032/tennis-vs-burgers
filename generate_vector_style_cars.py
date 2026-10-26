from PIL import Image, ImageDraw, ImageFilter

def draw_vector_car(v_type, color_body, color_roof):
    width, height = 64, 160
    # Create base layer for shadow
    shadow_layer = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(shadow_layer)
    
    # Create base layer for car body
    car_layer = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    c_draw = ImageDraw.Draw(car_layer)

    if v_type == 'hatchback':
        # Shadow
        s_draw.rounded_rectangle([8, 20, 56, 120], radius=12, fill=(0, 0, 0, 120))
        # Chassis / Bumper
        c_draw.rounded_rectangle([12, 15, 52, 115], radius=10, fill=(35, 40, 45, 255))
        # Body
        c_draw.rounded_rectangle([14, 17, 50, 112], radius=8, fill=color_body)
        
        # Ambient occlusion under roof
        c_draw.rounded_rectangle([14, 80, 50, 110], radius=4, fill=(0, 0, 0, 40))

        # Rear Glass (Dark cyan/blue)
        c_draw.polygon([(18, 90), (46, 90), (48, 106), (16, 106)], fill=(20, 40, 50, 240))
        # Glass Reflection (sharp 45 deg)
        c_draw.polygon([(20, 90), (28, 90), (18, 100), (16, 94)], fill=(255, 255, 255, 60))
        
        # Roof (Mint Green)
        c_draw.rounded_rectangle([16, 35, 48, 90], radius=12, fill=color_roof)

        # Mirrors
        c_draw.rounded_rectangle([10, 45, 16, 55], radius=2, fill=color_body)
        c_draw.rounded_rectangle([48, 45, 54, 55], radius=2, fill=color_body)

        # Taillights (modern LED strip look)
        c_draw.rounded_rectangle([16, 108, 24, 112], radius=2, fill=(255, 60, 60, 255))
        c_draw.rounded_rectangle([40, 108, 48, 112], radius=2, fill=(255, 60, 60, 255))

    elif v_type == 'sedan':
        # Shadow
        s_draw.rounded_rectangle([8, 15, 56, 125], radius=10, fill=(0, 0, 0, 120))
        # Chassis / Bumper
        c_draw.rounded_rectangle([12, 10, 52, 120], radius=8, fill=(35, 40, 45, 255))
        # Body
        c_draw.rounded_rectangle([14, 12, 50, 118], radius=6, fill=color_body)
        
        # Trunk area (Coral Red) - notice flat trunk
        c_draw.rounded_rectangle([16, 95, 48, 115], radius=4, fill=(color_body[0]-20, color_body[1]-10, color_body[2]-10, 255))

        # Ambient occlusion under roof
        c_draw.rounded_rectangle([14, 75, 50, 95], radius=4, fill=(0, 0, 0, 30))

        # Rear Glass
        c_draw.polygon([(18, 78), (46, 78), (48, 94), (16, 94)], fill=(20, 40, 50, 240))
        # Glass Reflection
        c_draw.polygon([(22, 78), (30, 78), (18, 90), (16, 82)], fill=(255, 255, 255, 60))
        
        # Roof
        c_draw.rounded_rectangle([18, 30, 46, 78], radius=8, fill=color_roof)

        # Mirrors
        c_draw.rounded_rectangle([10, 48, 16, 56], radius=2, fill=color_body)
        c_draw.rounded_rectangle([48, 48, 54, 56], radius=2, fill=color_body)

        # Taillights
        c_draw.rounded_rectangle([16, 114, 26, 118], radius=1, fill=(255, 50, 50, 255))
        c_draw.rounded_rectangle([38, 114, 48, 118], radius=1, fill=(255, 50, 50, 255))

    elif v_type == 'truck':
        # Shadow
        s_draw.rounded_rectangle([6, 10, 58, 155], radius=6, fill=(0, 0, 0, 120))
        # Chassis / Bumper
        c_draw.rounded_rectangle([10, 5, 54, 150], radius=4, fill=(30, 35, 40, 255))
        
        # Cab Body
        c_draw.rounded_rectangle([14, 8, 50, 40], radius=6, fill=(250, 250, 250, 255))
        # Cab Roof
        c_draw.rounded_rectangle([16, 15, 48, 35], radius=4, fill=(255, 255, 255, 255))
        
        # Cargo Box (White)
        c_draw.rectangle([12, 40, 52, 145], fill=(245, 245, 250, 255))
        
        # Roll-up door texture
        c_draw.rectangle([14, 140, 50, 148], fill=(200, 200, 205, 255))
        for y in range(141, 148, 2):
            c_draw.line([(14, y), (50, y)], fill=(160, 160, 165, 255), width=1)
        
        # Rear Bumper Step
        c_draw.rectangle([12, 148, 52, 152], fill=(50, 55, 60, 255))
        
        # Taillights
        c_draw.rounded_rectangle([14, 149, 20, 151], radius=1, fill=(255, 40, 40, 255))
        c_draw.rounded_rectangle([44, 149, 50, 151], radius=1, fill=(255, 40, 40, 255))

        # Mirrors
        c_draw.rounded_rectangle([6, 20, 12, 30], radius=1, fill=(40, 40, 40, 255))
        c_draw.rounded_rectangle([52, 20, 58, 30], radius=1, fill=(40, 40, 40, 255))

    # Apply blur to shadow
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=3))
    
    # Composite shadow and car
    final_car = Image.alpha_composite(shadow_layer, car_layer)
    return final_car

# Mint Green
hatchback = draw_vector_car('hatchback', (100, 220, 180, 255), (140, 240, 200, 255))
# Coral Red
sedan = draw_vector_car('sedan', (240, 100, 100, 255), (255, 130, 130, 255))
# White Delivery Truck
truck = draw_vector_car('truck', (255, 255, 255, 255), (255, 255, 255, 255))

# Create single vertical sprite sheet
sheet = Image.new('RGBA', (64, 160 * 3), (0, 0, 0, 0))
sheet.paste(hatchback, (0, 0))
sheet.paste(sedan, (0, 160))
sheet.paste(truck, (0, 320))

sheet.save('assets/polished_cars.png')

# Also save individually to auto-wire the project without breaking atlas layout!
hatchback.save('assets/hatchback_polished.png')
sedan.save('assets/sedan_polished.png')
truck.save('assets/truck_polished.png')

print("Advanced vector style vehicles generated.")
