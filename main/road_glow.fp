// road_glow.fp: Level 1 night road, moon light on the wet asphalt. Drawn additively over road_night.fp
// (sprite blend_mode ADD): even streaks of reflection that shimmer slightly, a sheen over the whole road,
// brighter puddles, gloss on the markings and a few glints. Nothing here darkens the picture.
// Uses the same world + scroll coordinates as road_night.fp, so both layers stay locked together.
// All numbers come from main/night_road_config.lua.

varying highp vec2 var_texcoord0;
varying highp vec4 var_world;

uniform lowp sampler2D texture_sampler;
// geo / geo2 / per: as in road_night.fp
uniform highp vec4 geo;
uniform highp vec4 geo2;
uniform highp vec4 per;
// moon: x reflection column world x, y streak half width, z streak strength, w wet sheen
uniform highp vec4 moon;
// wet : x flicker amount, y time phase (0..2pi, wraps), z marking gloss, w shoulder light share
uniform highp vec4 wet;
// pud : x puddle chance, y puddle strength, z min size, w max size
uniform highp vec4 pud;
// spk : x sparkle chance, y sparkle strength, z puddle rows per period, w sparkle cell px
uniform highp vec4 spk;
uniform highp vec4 mcol;

const highp float TWO_PI = 6.2831853;

highp float hash21(highp vec2 p)
{
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main()
{
    highp float x = var_world.x;
    highp float y = mod(var_world.y + per.y, per.x);
    highp float ph = wet.y;

    highp float ground = step(geo.x, x) * step(x, geo2.x);
    highp float road = step(geo.y, x) * step(x, geo.w);
    highp float light = road + (ground - road) * wet.w;    // gravel gets only a share of the moon light

    // Reflection column: straight and even, with a slow ripple along the road and a slight shimmer
    highp float dx = (x - moon.x) / moon.y;
    highp float core = exp(-dx * dx);
    highp float sd = (abs(dx) - 2.3) / 0.4;
    highp float side = exp(-sd * sd) * 0.3;
    highp float k = TWO_PI / per.x;
    highp float ripple = 0.86 + 0.09 * sin(y * k * 4.0 + sin(x * 0.02) * 1.5 + ph)
                              + 0.05 * sin(y * k * 11.0 - ph * 2.0);
    highp float shimmer = 1.0 + wet.x * (0.6 * sin(ph * 3.0 + y * k * 6.0) + 0.4 * sin(ph * 2.0 - x * 0.05));
    highp float streak = (core + side) * ripple * shimmer;

    // Wet sheen over the whole road, a bit stronger towards the moon
    highp float sheen = moon.w * (0.65 + 0.35 * exp(-dx * dx * 0.12)) * (1.0 + 0.4 * wet.x * sin(ph + x * 0.03));

    highp float glow = moon.z * streak + sheen;

    // Puddles: one cell per lane column and PERIOD / rows along the road, hashed per cell
    highp float cw = geo.z - geo.y;                    // lane width (all 4 running lanes are equal)
    highp float ch = per.x / spk.z;
    highp vec2 q = vec2((x - geo.x) / cw, y / ch);
    highp vec2 id = floor(q);
    highp vec2 f = q - id;
    highp float h0 = hash21(id + 3.7);
    highp float chance = pud.x * mix(1.0, 0.5, step(1.5, abs(id.x - 1.5)));   // shoulders: half as many
    highp float present = step(h0, chance);
    highp float h1 = hash21(id + 11.1);
    highp float h2 = hash21(id + 23.9);
    highp float h3 = hash21(id + 41.3);
    highp vec2 c = vec2(0.28 + 0.44 * h1, 0.28 + 0.44 * h2);
    highp float sz = mix(pud.z, pud.w, h3) * 0.5;      // radius as a fraction of the lane width
    highp vec2 rad = vec2(min(sz, min(c.x, 1.0 - c.x)), min(sz * cw / ch * 1.6, min(c.y, 1.0 - c.y)));
    highp float e = length((f - c) / max(rad, vec2(0.01)));
    e += 0.08 * sin(f.x * 21.0 + f.y * 13.0 + h0 * 40.0);
    highp float pm = (1.0 - smoothstep(0.78, 1.0, e)) * present * ground;
    highp float pud_ripple = 0.8 + 0.2 * sin(ph * 2.0 + h0 * 40.0 + e * 6.0);
    glow += pud.y * pm * pud_ripple * (1.1 - 0.5 * e) * (0.55 + 0.9 * exp(-dx * dx * 0.2)) * (0.6 + 0.4 * road);

    // Gloss on the markings
    highp float lw = geo2.y * 0.5;
    highp float edge_l = 1.0 - smoothstep(lw - 0.8, lw + 0.8, abs(x - (geo.y + per.z)));
    highp float edge_r = 1.0 - smoothstep(lw - 0.8, lw + 0.8, abs(x - (geo.w - per.z)));
    highp float centre = 1.0 - smoothstep(lw - 0.8, lw + 0.8, abs(x - geo.z));
    highp float m = mod(y, geo2.z);
    centre *= smoothstep(0.0, 1.5, m) * (1.0 - smoothstep(geo2.w - 1.5, geo2.w, m));
    highp float line_m = max(max(edge_l, edge_r), centre);
    glow += wet.z * line_m * road * (0.45 + 0.55 * streak);

    // Glints that twinkle inside the reflection
    highp vec2 sid = floor(vec2(x, y) / spk.w);
    highp vec2 sf = fract(vec2(x, y) / spk.w) - 0.5 - (vec2(hash21(sid + 5.0), hash21(sid + 9.0)) - 0.5) * 0.5;
    highp float sh = hash21(sid);
    highp float on = step(1.0 - spk.x, sh);
    highp float tw = 0.5 + 0.5 * sin(ph * 2.0 + sh * 80.0);
    highp float spark = on * tw * tw * tw * (1.0 - smoothstep(0.0, 0.4, length(sf)));
    glow += spk.y * spark * road * (0.25 + 0.75 * exp(-dx * dx * 0.3));

    gl_FragColor = vec4(mcol.rgb * glow * light, texture2D(texture_sampler, var_texcoord0).a);
}
