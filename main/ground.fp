// ground.fp: stretches the vertical strips of coastal_bg.png onto the zone widths of lanes.lua.
// segN = (screen_x_a, art_x_a, screen_x_b, art_x_b), piecewise linear, set by background.script.
// uvmap.x == 0 (remap unavailable): flat zone colours drawn from the zone borders instead,
// so the ground always matches lanes.lua.
// Same declaration style as water.fp (explicit qualifiers, no precision block):
// Defold converts this legacy GLSL for each platform.

varying highp vec2 var_texcoord0;
varying highp vec4 var_world;

uniform lowp sampler2D texture_sampler;
// uvmap.x: atlas u per art px (0 = remap off), y: sprite left world x, z: world px per art px
uniform highp vec4 uvmap;
// grade.x: desaturation 0..1, y: brightness
uniform highp vec4 grade;
// zones0: sea|beach, beach|sidewalk, sidewalk|road, oncoming|same_dir
// zones1: same_dir|parking, curb width, brown line width, tile centre y
uniform highp vec4 zones0;
uniform highp vec4 zones1;
// shore.x: px over which the sand fades in past the sea|beach border; the sea itself is
// transparent and drawn by the water layer below (water.fp)
uniform highp vec4 shore;
uniform highp vec4 seg0;
uniform highp vec4 seg1;
uniform highp vec4 seg2;
uniform highp vec4 seg3;
uniform highp vec4 seg4;
uniform highp vec4 seg5;
uniform highp vec4 seg6;
uniform highp vec4 seg7;

highp float seg(highp float x, highp vec4 k)
{
    highp float t = clamp((x - k.x) / max(k.z - k.x, 0.001), 0.0, 1.0);
    return mix(k.y, k.w, t);
}

// Placeholder ground: one flat colour per zone plus the painted lines, all from the zone table
lowp vec4 flat_ground(highp float x, highp float y)
{
    lowp vec3 c = vec3(0.05, 0.55, 0.80);                              // sea
    c = mix(c, vec3(0.91, 0.80, 0.58), step(zones0.x, x));             // beach
    c = mix(c, vec3(0.68, 0.67, 0.68), step(zones0.y, x));             // sidewalk
    c = mix(c, vec3(0.17, 0.17, 0.19), step(zones0.z, x));             // road
    c = mix(c, vec3(0.20, 0.20, 0.22), step(zones1.x, x));             // parking (overlay sits on top)
    c = mix(c, vec3(0.45, 0.30, 0.17), step(abs(x - zones0.y), zones1.z * 0.5));  // brown line
    c = mix(c, vec3(0.80, 0.80, 0.80), step(abs(x - zones0.z), zones1.y * 0.5));  // curb
    highp float period = 160.0 * uvmap.z;   // 8 dashes per tile, seamless across tiles
    highp float dash = step(mod(y - zones1.w, period), period * 0.5);
    c = mix(c, vec3(0.95), dash * step(abs(x - zones0.w), 3.0));       // dashed divider
    c = mix(c, vec3(0.75), step(abs(x - zones1.x), 2.0));              // road edge
    return vec4(c, 1.0);
}

void main()
{
    highp float x = var_world.x;
    lowp vec4 color;
    if (uvmap.x > 0.0) {
        highp float art = seg(x, seg0);
        art = mix(art, seg(x, seg1), step(seg1.x, x));
        art = mix(art, seg(x, seg2), step(seg2.x, x));
        art = mix(art, seg(x, seg3), step(seg3.x, x));
        art = mix(art, seg(x, seg4), step(seg4.x, x));
        art = mix(art, seg(x, seg5), step(seg5.x, x));
        art = mix(art, seg(x, seg6), step(seg6.x, x));
        art = mix(art, seg(x, seg7), step(seg7.x, x));
        art = clamp(art, 1.0, 719.0);

        highp float native = (x - uvmap.y) / max(uvmap.z, 0.001);
        highp vec2 uv = var_texcoord0;
        uv.x += (art - native) * uvmap.x;
        color = texture2D(texture_sampler, uv);
    } else {
        color = flat_ground(x, var_world.y);
    }

    mediump float luma = dot(color.rgb, vec3(0.299, 0.587, 0.114));
    color.rgb = mix(color.rgb, vec3(luma), grade.x) * grade.y;
    highp float land = smoothstep(zones0.x - shore.x * 0.2, zones0.x + shore.x, x);
    gl_FragColor = color * land;   // premultiplied alpha
}
