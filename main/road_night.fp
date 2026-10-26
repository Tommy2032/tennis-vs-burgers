// road_night.fp: Level 1 night road, base layer (no moon light yet; road_glow.fp adds it on top).
//   forest | shoulder | lane 1 | lane 2 | shoulder | forest
// Everything is drawn from the world position plus a scroll offset that background.script wraps at `per.x`,
// so the ground loops seamlessly and stays correct while the camera turns (the quad never rotates, the camera does).
// All numbers come from main/night_road_config.lua.
// Same declaration style as ground.fp (explicit qualifiers, no precision block).

varying highp vec2 var_texcoord0;
varying highp vec4 var_world;

uniform lowp sampler2D texture_sampler;
// geo : x forest|shoulder edge (left), y shoulder|road edge (left), z centre line, w road|shoulder edge (right)
uniform highp vec4 geo;
// geo2: x shoulder|forest edge (right), y line width, z dash period, w dash length
uniform highp vec4 geo2;
// per : x pattern period, y scroll offset (0..period), z edge line inset
uniform highp vec4 per;
// look: x tree cell, y tree visibility, z gravel grain, w asphalt grain
uniform highp vec4 look;
uniform highp vec4 c_asphalt;
uniform highp vec4 c_shoulder;
uniform highp vec4 c_forest;
uniform highp vec4 c_crown;
uniform highp vec4 c_line;
uniform highp vec4 night_tint;

highp float hash21(highp vec2 p)
{
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// Soft round crown inside one cell; never reaches the cell border, so the grid does not show
highp float crown(highp vec2 p, highp float cell, highp float seed)
{
    highp vec2 id = floor(p / cell);
    highp vec2 f = p / cell - id;
    highp vec2 c = vec2(0.3 + 0.4 * hash21(id + seed), 0.3 + 0.4 * hash21(id + seed + 17.3));
    highp float r = 0.2 + 0.22 * hash21(id + seed + 5.1);
    r = min(r, 0.5 - max(abs(c.x - 0.5), abs(c.y - 0.5)));
    highp float d = length(f - c) / max(r, 0.01);
    return 1.0 - smoothstep(0.45, 1.0, d);
}

void main()
{
    highp float x = var_world.x;
    highp float y = mod(var_world.y + per.y, per.x);

    highp float ground = step(geo.x, x) * step(x, geo2.x);   // 1 between the two forests
    highp float road = step(geo.y, x) * step(x, geo.w);

    // Gravel shoulder and wet asphalt with a little grain
    highp float g1 = hash21(floor(vec2(x, y) / 3.0));
    highp float g2 = hash21(floor(vec2(x, y) / 19.0) + 7.0);
    highp vec3 shoulder = c_shoulder.rgb * (1.0 + look.z * ((g1 - 0.5) + 0.6 * (g2 - 0.5)));
    highp vec3 asphalt = c_asphalt.rgb * (1.0 + look.w * (hash21(floor(vec2(x, y) / 2.0)) - 0.5));
    // the trees throw their shade a little way onto the shoulder
    highp float edge_d = min(x - geo.x, geo2.x - x);
    shoulder *= mix(0.5, 1.0, smoothstep(0.0, 36.0, edge_d));
    highp vec3 col = mix(shoulder, asphalt, road);

    // Markings: solid edge lines and a dashed centre line
    highp float lw = geo2.y * 0.5;
    highp float edge_l = 1.0 - smoothstep(lw - 0.8, lw + 0.8, abs(x - (geo.y + per.z)));
    highp float edge_r = 1.0 - smoothstep(lw - 0.8, lw + 0.8, abs(x - (geo.w - per.z)));
    highp float centre = 1.0 - smoothstep(lw - 0.8, lw + 0.8, abs(x - geo.z));
    highp float m = mod(y, geo2.z);
    centre *= smoothstep(0.0, 1.5, m) * (1.0 - smoothstep(geo2.w - 1.5, geo2.w, m));
    highp float wear = 0.8 + 0.2 * hash21(floor(vec2(x, y) / 2.0) + 3.0);
    col = mix(col, c_line.rgb * wear, max(max(edge_l, edge_r), centre));

    // Forest: near black with the faint silhouettes of two crown layers
    highp float crowns = max(crown(vec2(x, y), look.x, 1.0),
                             crown(vec2(x + look.x * 0.37, mod(y + look.x * 0.5, per.x)), look.x, 9.0) * 0.8);
    highp vec3 forest = c_forest.rgb + (c_crown.rgb - c_forest.rgb) * crowns * look.y;
    col = mix(forest, col, ground);

    col *= night_tint.rgb;
    gl_FragColor = vec4(col, texture2D(texture_sampler, var_texcoord0).a);
}
