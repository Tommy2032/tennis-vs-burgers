#version 140

// l2_ground.fp: the sky and the forest floor of Level 2, per pixel of the low-res frame (main/level2/l2_view.lua has the
// same projection for the billboards). Above the horizon: night sky in dithered bands, moon glow, stars. Below: every
// pixel is cast onto the ground plane in WORLD metres (the camera can turn), then tested against the path pieces:
//   A = the current segment, B = the one behind it, L / R = the branches of A's junction (each: origin, unit direction;
//   s = metres along it, lat = metres across it, minus the gentle bend of its segment). Path = dirt with speed bands and
//   pebbles, then a stony edge, then the forest floor. Fog toward the horizon in ordered-dither steps (pixel-art look).
in highp vec2 var_pos;

out vec4 out_fragColor;

uniform fs_uniforms
{
    highp vec4 view;    // cx, horizon y, fx, fy
    highp vec4 cam;     // camera position x, y (m), heading x, y (unit)
    highp vec4 misc;    // time (s), frame height (px), path half width (m), edge width (m)
    highp vec4 fogp;    // fog near, fog far (m), moon x, y (px)
    highp vec4 segA;    // start x, y, direction x, y
    highp vec4 bendA;   // length (centre to centre; < 0 = off), bend amplitude, wavelength, phase
    highp vec4 segB;
    highp vec4 bendB;
    highp vec4 brL;     // junction centre x, y, branch direction x, y
    highp vec4 brR;
    highp vec4 brInfo;  // drawn length of L, of R (< 0 = off), bend EDGE_M, RAMP_M
    highp vec4 brBend;  // the branch segment's: length, amplitude, wavelength, phase
    highp vec4 lt0;
    highp vec4 lt1;
    highp vec4 lt2;
    highp vec4 lt3;
    highp vec4 lt4;
    highp vec4 lt5;    // local lights: world x, y, radius, intensity (< 0 = warm)
    highp vec4 heroP;   // the hero on the ground: world x, y
    highp vec4 gfx;    // level2_config GFX: target pixels per design pixel (K), smooth shading (0/1), vignette
    highp vec4 stm0;    // streams (a log drawn as water): world x, y, path direction x, y; (0, 0, 0, 0) = off
    highp vec4 stm1;
    highp vec4 stm2;
    highp vec4 stmG;    // the bridge pit (the ravine floor is water): same layout
    highp vec4 stmI;    // stream half depth (m), bank width (m), lateral reach (m from the path axis), pit half depth (m)
};

const vec3 SKY_TOP  = vec3(0.051, 0.067, 0.090);
const vec3 SKY_HOR  = vec3(0.169, 0.227, 0.322);   // = fog
const vec3 GLOW     = vec3(0.62, 0.71, 0.84);
const vec3 STAR     = vec3(0.87, 0.90, 0.94);
const vec3 LIME     = vec3(0.651, 0.886, 0.180);
const vec3 DIRT_A   = vec3(0.380, 0.294, 0.212);
const vec3 DIRT_B   = vec3(0.333, 0.255, 0.180);
const vec3 PEBBLE   = vec3(0.560, 0.478, 0.372);
const vec3 STONE    = vec3(0.330, 0.372, 0.380);
const vec3 EDGE_D   = vec3(0.165, 0.215, 0.172);
const vec3 GRASS_A  = vec3(0.106, 0.200, 0.141);
const vec3 GRASS_B  = vec3(0.082, 0.160, 0.114);
const vec3 GRASS_L  = vec3(0.200, 0.360, 0.220);

highp float hash12(highp vec2 p)
{
    highp vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

// ordered dither threshold 0..1 (4x4 Bayer)
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }

// the bend of a segment of length len at s (same as l2_rules.bend)
highp float bendf(highp float s, highp vec4 b)
{
    if (b.y == 0.0) return 0.0;
    highp float e1 = clamp((s - brInfo.z) / brInfo.w, 0.0, 1.0);
    highp float e2 = clamp((b.x - brInfo.z - s) / brInfo.w, 0.0, 1.0);
    return b.y * sin(6.2831853 * s / b.z + b.w) * e1 * e2;
}

// one path piece: returns (|lat| beyond the half width, s); x > 0 = outside. Outside its length: huge.
highp vec2 piece(highp vec2 P, highp vec4 seg, highp vec4 bend, highp float s0, highp float s1)
{
    highp vec2 d = P - seg.xy;
    highp float s = dot(d, seg.zw);
    if (s1 < s0 || s < s0 - misc.w || s > s1 + misc.w) return vec2(1e5, s);
    highp float lat = dot(d, vec2(seg.w, -seg.z)) - bendf(s, bend);
    highp float out_s = max(s0 - s, s - s1);
    return vec2(max(abs(lat) - misc.z, out_s), s);
}

// smooth value noise and a few octaves of it; fp = metres per target pixel, octaves finer than that fade out (no shimmer)
highp float vnoise(highp vec2 p)
{
    highp vec2 i = floor(p);
    highp vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    highp float a = hash12(i), b = hash12(i + vec2(1.0, 0.0)), c = hash12(i + vec2(0.0, 1.0)), d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

highp float fbm(highp vec2 p, float fp)
{
    highp float s = 0.0, tot = 0.0, w = 0.5, f = 1.0;
    for (int i = 0; i < 4; i++) {
        float fade = clamp(1.0 - fp * f * 1.6, 0.0, 1.0);
        s += w * fade * vnoise(p * f);
        tot += w * fade;
        f *= 2.07; w *= 0.5; p += 17.3;
    }
    return tot > 0.0 ? s / tot : 0.5;
}

// a hard-edged stone / pebble disc (radius rad in cell units) at the jittered centre of the cell of pc: returns (coverage, lit),
// lit = 1 on the moon side (upper left of the screen), 0 on the far side: two flat tones, pixel-art style
vec2 stones(highp vec2 pc, float rmin, float rmax, float density, float aa, vec2 camx, vec2 camz)
{
    highp vec2 id = floor(pc);
    float h = hash12(id);
    if (h > density) return vec2(0.0);
    vec2 off = vec2(hash12(id + 3.1), hash12(id + 7.7)) * 0.5 + 0.25;
    vec2 dv = fract(pc) - off;
    float rad = rmin + (rmax - rmin) * hash12(id + 1.9);
    float d = length(dv);
    float cov = step(d, max(rad, aa));
    vec2 dc = vec2(dot(dv, camx), dot(dv, camz));
    float lit = step(0.0, dot(dc, vec2(-0.6, 0.8)));
    return vec2(cov, lit);
}

const vec3 MIST      = vec3(0.24, 0.33, 0.45);
const vec3 LEAF_A    = vec3(0.50, 0.32, 0.14);
const vec3 LEAF_B    = vec3(0.62, 0.47, 0.17);
const vec3 LEAF_C    = vec3(0.32, 0.46, 0.18);
const vec3 LUM       = vec3(0.299, 0.587, 0.114);
const vec3 WATER_D   = vec3(0.055, 0.115, 0.215);

// a local light on the ground: l = (world x, world y, radius m, intensity; > 0 = firefly green-yellow, < 0 = warm lantern)
vec3 ground_light(highp vec2 P, highp vec4 l, float th)
{
    if (l.z <= 0.0) return vec3(0.0);
    highp vec2 d = P - l.xy;
    float k = exp(-dot(d, d) / (l.z * l.z));
    k = floor(k * 4.0 + th) / 4.0;                           // stepped rings: a pixel-art light pool
    vec3 c = l.w > 0.0 ? vec3(0.62, 0.92, 0.28) : vec3(1.0, 0.62, 0.24);
    return c * k * abs(l.w);
}


// ---- water: a stream band across the path (and the ravine floor under the bridge), drawn into the ground
const vec3 W_DEEP  = vec3(0.030, 0.075, 0.175);    // dark navy in the middle ...
const vec3 W_SHAL  = vec3(0.090, 0.290, 0.390);    // ... teal-blue near the banks
const vec3 W_CREST = vec3(0.300, 0.540, 0.680);
const vec3 FOAM    = vec3(0.800, 0.900, 0.950);
const vec3 MUD_D   = vec3(0.070, 0.052, 0.042);
const vec3 MUD_L   = vec3(0.150, 0.110, 0.078);

// s = (centre x, y, path direction x, y); hw = half depth of the water along the path, bank = muddy bank beyond it,
// reach = lateral limit from the path axis (streams fade into the dark there, the pit stops hard at the rim)
vec3 water_layer(vec3 col, highp vec2 P, highp vec2 p, highp vec4 s, float hw, float bank, float reach, float fp, float th, bool pit)
{
    if (dot(s.zw, s.zw) < 0.5) return col;
    highp vec2 d = P - s.xy;
    highp float al = dot(d, s.zw);                    // m along the path from the middle of the water
    highp float ac = dot(d, vec2(s.w, -s.z));         // m across the path = along the stream
    if (abs(al) > hw + bank + 0.6) return col;
    float lat = abs(ac);
    float lf = pit ? (lat < reach ? 1.0 : 0.0) : 1.0 - smoothstep(reach - 3.2, reach, lat);
    if (lf <= th) return col;                          // the water thins out into the dark in dithered steps
    float t = misc.x;
    float detail = clamp(1.0 - fp * 9.0, 0.0, 1.0);
    float wob = (vnoise(vec2(ac * 1.4, 4.0)) - 0.5) * 0.16 + (vnoise(vec2(ac * 5.0, 9.0)) - 0.5) * 0.05;
    float u = abs(al + wob);
    if (u > hw + bank) return col;
    float aa = max(fp * 1.1, 0.012);
    vec2 camx = vec2(cam.w, -cam.z);
    vec2 camz = cam.zw;
    float dark = mix(0.40, 1.0, smoothstep(0.0, 0.8, lf));
    if (u > hw) {
        // muddy bank with a few wet pebbles, darker by the water
        vec3 mud = mix(MUD_D, MUD_L, floor(fbm(P * 7.0, fp) * 3.0 + th) / 3.0);
        mud *= mix(0.6, 1.0, smoothstep(0.0, bank, u - hw));
        vec2 pb = stones(P * 9.0, 0.12, 0.26, 0.30, aa * 9.0, camx, camz);
        mud = mix(mud, pb.y > 0.5 ? vec3(0.50, 0.46, 0.38) : vec3(0.30, 0.28, 0.24), pb.x * detail);
        return mix(col, mud * dark, 1.0);
    }
    float tt = clamp(u / hw, 0.0, 1.0);                // 0 middle, 1 at the bank
    vec3 w = mix(W_DEEP, W_SHAL, smoothstep(0.25, 1.0, tt) * (pit ? 0.35 : 1.0));
    // slow flow sideways across the path: scrolling ripples, posterised; crests catch the moon
    highp vec2 q = vec2(ac * 2.2 - t * 0.55, al * 7.0);
    float rp = fbm(q, fp * 2.0);
    float rpq = floor(rp * 4.0 + th) / 4.0;
    w *= 0.82 + 0.4 * rpq;
    float crest = step(0.64, fbm(q * 1.7 + 4.0, fp * 2.0));
    w = mix(w, W_CREST, crest * 0.55 * (1.0 - 0.4 * tt));
    // the moon's streak, shimmering with the ripples
    float shim = (vnoise(vec2(ac * 3.0 - t * 0.8, al * 9.0)) - 0.5) * 7.0;
    float dxm = abs(p.x + shim - fogp.z);
    float streak = step(dxm, 2.4 + 2.2 * step(0.5, fract(t * 0.45 + ac * 0.8))) * (1.0 - smoothstep(5.0, 9.0, dxm));
    w = mix(w, vec3(0.86, 0.92, 1.0), streak * (pit ? 0.4 : 0.85) * (0.55 + 0.45 * rpq));
    // foam lines along the banks, and a stone or two with foam around it
    float fn = vnoise(vec2((ac - t * 0.35) * 3.5, u * 8.0));
    float foam = step(hw - u, 0.07 + 0.05 * fn) * step(0.4, fn);
    if (!pit) {
        highp float cid = floor(ac / 2.1);
        if (hash12(vec2(cid, 5.0)) > 0.45) {
            highp vec2 c = vec2((cid + 0.25 + 0.5 * hash12(vec2(cid, 7.0))) * 2.1, (hash12(vec2(cid, 2.0)) - 0.5) * hw * 0.8);
            highp vec2 dc = vec2(ac - c.x, al - c.y);
            float dd = length(dc);
            float rad = max(0.10, aa);
            float ring = step(dd, rad + 0.11) * step(0.4, vnoise(dc * 22.0 + vec2(-t * 1.2, 0.0)));
            foam = max(foam, ring * (1.0 - step(dd, rad)));
            w = mix(w, dot(dc, vec2(-0.5, 0.8)) > 0.0 ? STONE * 1.3 : STONE * 0.7, step(dd, rad));
        }
    }
    w = mix(w, FOAM, foam * 0.85);
    highp float hd = length(P - heroP.xy);
    float hring = step(0.55, sin((hd - t * 1.7) * 11.0)) * (1.0 - smoothstep(0.35, 1.5, hd)) * step(hd, 1.5);
    w = mix(w, vec3(0.78, 0.88, 1.0), hring * 0.5);
    return w * dark;
}

// the forest floor, drawn pixel-sharp: hard edges, posterised noise, flat-shaded pebbles, leaves and grass blades
vec3 smooth_ground(highp vec2 P, highp vec2 best, float z, float fp, highp float xs, highp vec2 p)
{
    float th = bayer4(floor(var_pos * gfx.x));
    vec2 camx = vec2(cam.w, -cam.z);       // world direction of "right" on the screen
    vec2 camz = cam.zw;                    // ... and of "far"
    float aa = max(fp * 1.1, 0.012);
    float detail = clamp(1.0 - fp * 9.0, 0.0, 1.0);          // fine pebbles and blades fade with the distance
    float n1 = floor(fbm(P * 1.6, fp) * 5.0 + th) / 5.0;     // posterised blotches
    float n2 = floor(fbm(P * 6.5 + 5.0, fp) * 4.0 + th) / 4.0;
    // the border of the path is a little irregular - cosmetic only, the rules use the exact path
    float wob = (vnoise(P * 3.1 + 11.0) - 0.5) * 0.2 + (hash12(floor(P * 7.0)) - 0.5) * 0.08 * detail;
    highp float bx = best.x + wob + (th - 0.5) * fp * 1.2;
    highp float lat = max(bx + misc.z, 0.0);                // |distance from the centre line| inside the path
    highp vec2 pq = vec2(dot(P, camx), dot(P, camz));       // screen-aligned ground coordinates (grass blades stand "up")
    // ---- forest floor: darker than the path so the path always reads
    vec3 gr = mix(GRASS_B, GRASS_A, n1) * 0.88;
    gr *= 0.9 + 0.2 * n2;
    float away = max(bx - misc.w, 0.0);
    gr *= mix(0.55, 1.0, smoothstep(0.0, 1.6, away));        // shade under the trees along the path
    gr *= 1.0 - clamp(away / 8.0, 0.0, 0.4);
    // grass blades on the floor and along the edge: short light strokes standing on the ground
    if (detail > 0.05 && away < 3.2) {
        highp vec2 bc = pq * vec2(8.0, 4.0);
        highp vec2 bid = floor(bc);
        float bh = hash12(bid + 41.0);
        vec2 bf = fract(bc);
        float hgt = 0.35 + 0.6 * hash12(bid + 7.0);
        float inb = step(abs(bf.x - 0.5), 0.2 + 0.1 * (1.0 - bf.y)) * step(bf.y, hgt) * step(mix(0.58, 0.8, smoothstep(0.0, 1.5, away)), bh);
        vec3 bl = mix(GRASS_L, vec3(0.42, 0.68, 0.38), bf.y);
        gr = mix(gr, bl, inb * detail * 0.9);
    }
    // ---- stony edge
    vec3 ed = mix(EDGE_D, GRASS_A, 0.3 * n2);
    vec2 st = stones(P * 3.0, 0.22, 0.4, 0.85, aa * 3.0, camx, camz);
    ed = mix(ed, st.y > 0.5 ? STONE * 1.25 : STONE * 0.8, st.x * mix(0.5, 1.0, detail));
    // ---- dirt path: brighter than the grass, mottled, two wheel ruts, damp patches, water
    vec3 dirt = mix(DIRT_B, DIRT_A, n1) * 1.18;
    dirt *= 0.92 + 0.16 * n2;
    dirt *= 1.0 + 0.10 * clamp(1.0 - lat / misc.z, 0.0, 1.0);   // the crown of the path is moonlit
    float rutd = abs(lat - 1.0);
    float rut = step(rutd, 0.16) * step(0.35, vnoise(vec2(best.y * 0.7, lat * 2.0)));
    dirt *= 1.0 - 0.2 * rut;
    float damp = step(0.62, fbm(P * 0.55 + 3.1, fp));
    dirt = mix(dirt, dirt * vec3(0.72, 0.76, 0.86), damp * 0.7);
    vec2 pb = stones(P * 6.5, 0.12, 0.3, 0.30, aa * 6.5, camx, camz);
    dirt = mix(dirt, pb.y > 0.5 ? PEBBLE * 1.15 : PEBBLE * 0.7, pb.x * detail);
    // puddles: water with a dark-blue base, a sky glow towards the far side, a thin light rim, the moon's streak and ripples
    float pf = fbm(P * 0.42 + 9.0, fp * 0.5);
    float inside = 1.0 - smoothstep(misc.z - 0.9, misc.z - 0.3, lat);
    float pmask = step(0.7, pf) * step(0.5, inside);
    float prim = step(0.7, pf) * (1.0 - step(0.722, pf)) * step(0.5, inside);
    float shore = 1.0 - smoothstep(0.70, 0.80, pf);                  // shallow water at the rim is lighter
    vec3 water = mix(vec3(0.075, 0.15, 0.27), vec3(0.24, 0.38, 0.56), shore * 0.75 + smoothstep(2.0, 40.0, z) * 0.35);
    water = mix(water, vec3(0.34, 0.50, 0.70), step(0.8, sin(pq.y * 7.0 + pf * 20.0)) * 0.25);   // faint wave lines
    float dxm = abs(p.x - fogp.z);
    float streak = step(dxm, 3.0 + 2.0 * step(0.5, fract(misc.x * 0.5 + P.y * 0.3))) * smoothstep(0.0, 1.0, 1.0 - dxm / 8.0);
    water = mix(water, vec3(0.86, 0.92, 1.0), streak * 0.9);
    highp float hd = length(P - heroP.xy);
    float ring = step(0.55, sin((hd - misc.x * 1.7) * 11.0)) * (1.0 - smoothstep(0.35, 1.5, hd)) * step(hd, 1.5);
    water = mix(water, vec3(0.78, 0.88, 1.0), ring * 0.55);
    dirt = mix(dirt, water, pmask);
    dirt = mix(dirt, vec3(0.62, 0.74, 0.88), prim * 0.85);           // the light rim
    dirt *= mix(0.88, 1.0, step(0.25, misc.z - lat));               // darker rim of the path
    // ---- blend by the distance to the path edge: hard edges
    float inPath = step(bx, 0.0);
    float inEdge = step(bx, misc.w);
    vec3 col = mix(gr, ed, inEdge);
    col = mix(col, dirt, inPath);
    // ---- scattered leaves: small flat-coloured shapes (a few on the grass, more on the dirt)
    highp vec2 pc = P * 3.4;
    highp vec2 lid = floor(pc);
    float lh = hash12(lid + 17.0);
    float lthr = mix(0.90, 0.74, inPath);
    if (lh > lthr && detail > 0.02 && pmask < 0.5) {
        highp vec2 q = fract(pc) - (vec2(hash12(lid + 3.3), hash12(lid + 8.8)) * 0.5 + 0.25);
        float ang = floor(lh * 8.0) * 0.785;
        vec2 r = vec2(q.x * cos(ang) + q.y * sin(ang), -q.x * sin(ang) + q.y * cos(ang));
        float e = (r.x * r.x) / 0.06 + (r.y * r.y) / 0.014;
        float pick = hash12(lid + 5.5);
        vec3 lc = pick < 0.4 ? LEAF_A : (pick < 0.75 ? LEAF_B : LEAF_C);
        float vein = step(abs(r.y), 0.02);
        col = mix(col, lc * (1.0 - 0.3 * vein), step(e, 1.0) * detail);
    }
    // ---- water on top: the streams and the ravine floor
    col = water_layer(col, P, p, stm0, stmI.x, stmI.y, stmI.z, fp, th, false);
    col = water_layer(col, P, p, stm1, stmI.x, stmI.y, stmI.z, fp, th, false);
    col = water_layer(col, P, p, stm2, stmI.x, stmI.y, stmI.z, fp, th, false);
    col = water_layer(col, P, p, stmG, stmI.w, 0.12, misc.z + misc.w + 0.25, fp, th, true);
    // ---- local lights (fireflies, lanterns), then the moonlight from the left
    col += (col * 0.8 + 0.02) * 0.6 * (ground_light(P, lt0, th) + ground_light(P, lt1, th) + ground_light(P, lt2, th)
                                       + ground_light(P, lt3, th) + ground_light(P, lt4, th) + ground_light(P, lt5, th));
    col *= 1.0 + 0.10 * (0.5 - xs);
    // ---- depth: near = darker and more saturated, far = lighter, bluer, flatter; a mist layer drifts over the ground
    float l = dot(col, LUM);
    float near = 1.0 - smoothstep(0.0, 11.0, z);
    col = mix(vec3(l), col, 1.0 + 0.30 * near) * (1.0 - 0.10 * near);
    float far = smoothstep(14.0, 62.0, z);
    col = mix(col, mix(vec3(l), MIST, 0.4), far * 0.5);
    float mist = fbm(P * 0.11 + vec2(misc.x * 0.03, misc.x * 0.014), fp * 0.2);
    float mamt = smoothstep(0.46, 0.8, mist) * smoothstep(6.0, 26.0, z) * (1.0 - smoothstep(55.0, 78.0, z)) * 0.24;
    col = mix(col, MIST * 1.15, mamt);
    return col;
}

vec3 smooth_sky(highp vec2 p, float t)
{
    vec3 col = mix(SKY_HOR, SKY_TOP, pow(t, 0.6));
    float dm = length(p - fogp.zw);
    float g = clamp(1.0 - dm / 78.0, 0.0, 1.0);
    col = mix(col, GLOW, g * g * 0.38);
    col += GLOW * (0.12 * exp(-dm / 15.0) + 0.04 * exp(-dm / 60.0));
    // thin drifting cloud banks lit from the moon
    highp vec2 cq = p * vec2(0.012, 0.03) + vec2(misc.x * 0.006, 0.0);
    float cl = smoothstep(0.50, 0.86, fbm(cq * 3.0, 0.0)) * smoothstep(0.08, 0.35, t) * (1.0 - smoothstep(0.7, 1.0, t));
    col = mix(col, mix(SKY_TOP, GLOW, 0.32 + 0.5 * g), cl * (0.14 + 0.2 * g));
    // soft stars on a jittered grid, twinkling
    highp vec2 sc = p * 0.42;
    highp vec2 id = floor(sc);
    float h = hash12(id);
    if (h > 0.915 && t > 0.10 && dm > 18.0) {
        highp vec2 pos = id + vec2(hash12(id + 2.3), hash12(id + 8.1)) * 0.7 + 0.15;
        float d = length(sc - pos);
        float rr = 0.05 + 0.07 * hash12(id + 4.4);
        float s = 1.0 - smoothstep(0.0, rr * 2.2, d);
        float tw = 0.65 + 0.35 * sin(misc.x * (1.0 + h * 5.0) + h * 300.0);
        vec3 sc2 = h > 0.9985 ? LIME : STAR;
        col = mix(col, sc2, s * s * tw * clamp(t * 3.0, 0.0, 1.0) * (1.0 - cl * 0.6));
    }
    return col;
}

void main()
{
    float K = gfx.x;
    bool smooth_look = gfx.y > 0.5;
    highp vec2 p = K > 1.5 ? var_pos : floor(var_pos) + 0.5;     // the target's pixel centre, in design pixels
    float th = bayer4(floor(var_pos * K));
    highp float dyh = view.y - p.y;
    vec3 col;
    if (smooth_look) {
        if (dyh <= 0.0) {
            col = smooth_sky(p, clamp((p.y - view.y) / max(1.0, misc.y - view.y), 0.0, 1.0));
        } else {
            highp float z = view.w / dyh;
            highp float xr = (p.x - view.x) * z / view.z;
            highp vec2 P = cam.xy + cam.zw * z + vec2(cam.w, -cam.z) * xr;
            highp float H = misc.z;
            highp vec2 a = piece(P, segA, bendA, -H, bendA.x + H);
            highp vec2 b = piece(P, segB, bendB, -H, bendB.x + H);
            highp vec2 l = piece(P, brL, brBend, -H, brInfo.x);
            highp vec2 r = piece(P, brR, brBend, -H, brInfo.y);
            highp vec2 best = a;
            if (b.x < best.x) best = b;
            if (l.x < best.x) best = l;
            if (r.x < best.x) best = r;
            float fp = max(z / view.z, z * z / view.w) / K;       // metres per target pixel
            col = smooth_ground(P, best, z, fp, p.x / (view.x * 2.0), p);
            float f = smoothstep(0.0, 1.0, (z - fogp.x) / (fogp.y - fogp.x));
            col = mix(col, SKY_HOR, f);
        }
        col = floor(col * 20.0 + th) / 20.0;                  // pixel-art posterising with an ordered dither
        out_fragColor = vec4(col, 1.0);
        return;
    }
    if (dyh <= 0.0) {
        // sky: bands from the horizon colour up to the night
        float t = clamp((p.y - view.y) / max(1.0, misc.y - view.y), 0.0, 1.0);
        float tq = floor(sqrt(t) * 7.0 + th) / 7.0;
        col = mix(SKY_HOR, SKY_TOP, tq);
        float dm = length(p - fogp.zw);
        float g = clamp(1.0 - dm / 48.0, 0.0, 1.0);
        g = floor(g * g * 4.0 + th) / 4.0;
        col = mix(col, GLOW, g * 0.32);
        highp float h = hash12(floor(p * K));
        if (h > 0.986 && t > 0.12 && dm > 16.0) {
            float tw = 0.5 + 0.5 * sin(misc.x * (1.0 + h * 6.0) + h * 300.0);
            vec3 sc = h > 0.9993 ? LIME : STAR;
            col = mix(col, sc, (0.25 + 0.55 * step(0.5, tw)) * clamp(t * 3.0, 0.0, 1.0));
        }
    } else {
        highp float z = view.w / dyh;                       // m in front of the camera
        highp float xr = (p.x - view.x) * z / view.z;       // m to the right
        highp vec2 P = cam.xy + cam.zw * z + vec2(cam.w, -cam.z) * xr;
        float near = clamp(1.0 - (z - 12.0) / 22.0, 0.0, 1.0);   // texture contrast fades with the distance
        highp float H = misc.z;
        highp vec2 a = piece(P, segA, bendA, -H, bendA.x + H);
        highp vec2 b = piece(P, segB, bendB, -H, bendB.x + H);
        highp vec2 l = piece(P, brL, brBend, -H, brInfo.x);
        highp vec2 r = piece(P, brR, brBend, -H, brInfo.y);
        highp vec2 best = a;
        if (b.x < best.x) best = b;
        if (l.x < best.x) best = l;
        if (r.x < best.x) best = r;
        float pxm = z / view.z / K;
        if (best.x < 0.0) {
            highp float s = best.y;
            float band = step(0.5, fract(s / 4.0)) * clamp(1.0 - (z - 34.0) / 16.0, 0.0, 1.0);
            col = mix(DIRT_A, DIRT_B, band);
            col *= 1.0 + 0.10 * clamp(-best.x / H, 0.0, 1.0);     // moonlit crown of the path
            highp float hp = hash12(floor(P * 5.0 * K));
            if (hp > 0.92) col = mix(col, PEBBLE, 0.85 * near);
            else if (hp < 0.07) col *= 1.0 - 0.18 * near;
            if (best.x > -max(0.25, pxm)) col *= 0.88;               // darker rim of the path
        } else if (best.x < misc.w) {
            highp float hs = hash12(floor(P * 3.5 * K));
            col = hs > 0.55 ? STONE : (hs > 0.25 ? EDGE_D : GRASS_A);
            col = mix(EDGE_D, col, 0.35 + 0.65 * near);
        } else {
            highp float hg = hash12(floor(P * 4.0 * K));
            col = mix(GRASS_A, GRASS_B, step(0.5, hg));
            if (hg > 0.94) col = mix(col, GRASS_L, near);
            col *= 1.0 - clamp((best.x - misc.w) / 7.0, 0.0, 0.5);
        }
        float f = clamp((z - fogp.x) / (fogp.y - fogp.x), 0.0, 1.0);
        f = floor(f * 6.0 + th) / 6.0;
        col = mix(col, SKY_HOR, f);
    }
    out_fragColor = vec4(col, 1.0);
}
