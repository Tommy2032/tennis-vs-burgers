#version 140

// l2_ground.fp: the sky and the forest floor of Level 2, per pixel at the window's native resolution
// (main/level2/l2_view.lua has the same projection for the billboards). Smooth vector-cartoon look (docs/art_style.md):
// soft gradients, anti-aliased shapes, no dithering. Above the horizon: night sky, moon glow, soft stars. Below: every
// pixel is cast onto the ground plane in WORLD metres (the camera can turn), then tested against the path pieces:
//   A = the current segment, B = the one behind it, L / R = the branches of A's junction (each: origin, unit direction;
//   s = metres along it, lat = metres across it, minus the gentle bend of its segment).
// Path = moonlit dirt (mottled, ruts, pebbles, leaves, puddles), a stony grass-fringed edge, then the forest floor.
// Streams / the ravine water, local lights (fireflies, lanterns), smooth fog toward the horizon.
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
    highp vec4 gfx;    // x = window px per design px (K)
    highp vec4 stm0;    // streams (a log drawn as water): world x, y, path direction x, y; (0, 0, 0, 0) = off
    highp vec4 stm1;
    highp vec4 stm2;
    highp vec4 stmG;    // the bridge pit (the ravine floor is water): same layout
    highp vec4 stmI;    // stream half depth (m), bank width (m), lateral reach (m from the path axis), pit half depth (m)
};

// night palette: moonlit, readable (compare Level 1's road brightness), cool shadows
const vec3 SKY_TOP  = vec3(0.060, 0.085, 0.160);
const vec3 SKY_HOR  = vec3(0.215, 0.300, 0.430);   // = fog
const vec3 GLOW     = vec3(0.70, 0.78, 0.90);
const vec3 STAR     = vec3(0.92, 0.95, 1.00);
const vec3 DIRT_A   = vec3(0.500, 0.400, 0.300);
const vec3 DIRT_B   = vec3(0.420, 0.330, 0.250);
const vec3 DIRT_HI  = vec3(0.640, 0.540, 0.420);
const vec3 PEBBLE   = vec3(0.640, 0.600, 0.540);
const vec3 STONE    = vec3(0.470, 0.520, 0.580);
const vec3 EDGE_D   = vec3(0.190, 0.270, 0.230);
const vec3 GRASS_A  = vec3(0.150, 0.300, 0.220);
const vec3 GRASS_B  = vec3(0.110, 0.230, 0.180);
const vec3 GRASS_L  = vec3(0.330, 0.560, 0.360);
const vec3 INK      = vec3(0.110, 0.122, 0.180);
const vec3 MIST     = vec3(0.30, 0.40, 0.54);
const vec3 LEAF_A   = vec3(0.78, 0.47, 0.23);
const vec3 LEAF_B   = vec3(0.88, 0.64, 0.29);
const vec3 LEAF_C   = vec3(0.55, 0.60, 0.25);
const vec3 LUM      = vec3(0.299, 0.587, 0.114);

highp float hash12(highp vec2 p)
{
    highp vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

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

// smooth value noise and a few octaves of it; fp = metres per screen pixel, octaves finer than that fade out (no shimmer)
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

// a round stone / pebble (radius in cell units) at the jittered centre of the cell of pc: returns (coverage, light, rim)
// - anti-aliased over aa cell units; light = 0..1 across it (moon side lit), rim = the thin ink edge
vec3 stones(highp vec2 pc, float rmin, float rmax, float density, float aa, vec2 camx, vec2 camz)
{
    highp vec2 id = floor(pc);
    float h = hash12(id);
    if (h > density) return vec3(0.0);
    vec2 off = vec2(hash12(id + 3.1), hash12(id + 7.7)) * 0.5 + 0.25;
    vec2 dv = fract(pc) - off;
    dv.y *= 1.25;                                       // a little flatter: they lie on the ground
    float rad = rmin + (rmax - rmin) * hash12(id + 1.9);
    float d = length(dv);
    float cov = 1.0 - smoothstep(rad - aa, rad + aa, d);
    vec2 dc = vec2(dot(dv, camx), dot(dv, camz));
    float lit = clamp(0.5 + dot(dc, vec2(-0.6, 0.8)) / max(rad, 1e-3) * 0.7, 0.0, 1.0);
    float rim = smoothstep(rad - aa * 2.5 - rad * 0.22, rad - aa, d) * cov;
    return vec3(cov, lit, rim);
}

// a local light on the ground: l = (world x, world y, radius m, intensity; > 0 = firefly green-yellow, < 0 = warm lantern)
vec3 ground_light(highp vec2 P, highp vec4 l)
{
    if (l.z <= 0.0) return vec3(0.0);
    highp vec2 d = P - l.xy;
    float k = exp(-dot(d, d) / (l.z * l.z));
    vec3 c = l.w > 0.0 ? vec3(0.62, 0.92, 0.32) : vec3(1.0, 0.66, 0.30);
    return c * k * abs(l.w);
}

// ---- water: a stream band across the path (and the ravine floor under the bridge), drawn into the ground
const vec3 W_DEEP  = vec3(0.090, 0.200, 0.380);
const vec3 W_SHAL  = vec3(0.200, 0.420, 0.580);
const vec3 W_CREST = vec3(0.520, 0.720, 0.860);
const vec3 FOAM    = vec3(0.880, 0.950, 1.000);
const vec3 MUD_D   = vec3(0.180, 0.150, 0.130);
const vec3 MUD_L   = vec3(0.300, 0.240, 0.190);

// s = (centre x, y, path direction x, y); hw = half depth of the water along the path, bank = muddy bank beyond it,
// reach = lateral limit from the path axis (streams fade into the dark there, the pit stops hard at the rim)
vec3 water_layer(vec3 col, highp vec2 P, highp vec2 p, highp vec4 s, float hw, float bank, float reach, float fp, bool pit)
{
    if (dot(s.zw, s.zw) < 0.5) return col;
    highp vec2 d = P - s.xy;
    highp float al = dot(d, s.zw);                    // m along the path from the middle of the water
    highp float ac = dot(d, vec2(s.w, -s.z));         // m across the path = along the stream
    if (abs(al) > hw + bank + 0.6) return col;
    float lat = abs(ac);
    float aa = max(fp * 1.2, 0.01);
    float lf = pit ? 1.0 - smoothstep(reach - aa, reach + aa, lat) : 1.0 - smoothstep(reach - 3.2, reach, lat);
    if (lf <= 0.001) return col;
    float t = misc.x;
    float wob = (vnoise(vec2(ac * 1.4, 4.0)) - 0.5) * 0.16 + (vnoise(vec2(ac * 5.0, 9.0)) - 0.5) * 0.05;
    float u = abs(al + wob);
    if (u > hw + bank + aa) return col;
    vec2 camx = vec2(cam.w, -cam.z);
    vec2 camz = cam.zw;
    // muddy bank with a few wet pebbles, darker by the water
    vec3 mud = mix(MUD_D, MUD_L, fbm(P * 7.0, fp));
    mud *= mix(0.65, 1.0, smoothstep(0.0, bank, u - hw));
    vec3 pb = stones(P * 9.0, 0.12, 0.26, 0.30, aa * 9.0, camx, camz);
    mud = mix(mud, mix(PEBBLE * 0.55, PEBBLE * 1.05, pb.y), pb.x);
    mud = mix(mud, INK, pb.z * 0.6);
    float bankA = 1.0 - smoothstep(hw + bank - aa, hw + bank + aa, u);
    float tt = clamp(u / hw, 0.0, 1.0);                // 0 middle, 1 at the bank
    vec3 w = mix(W_DEEP, W_SHAL, smoothstep(0.2, 1.0, tt) * (pit ? 0.35 : 1.0));
    // slow flow sideways across the path: scrolling soft ripples; crests catch the moon
    highp vec2 q = vec2(ac * 2.2 - t * 0.55, al * 7.0);
    float rp = fbm(q, fp * 2.0);
    w *= 0.86 + 0.32 * rp;
    float crest = smoothstep(0.60, 0.70, fbm(q * 1.7 + 4.0, fp * 2.0));
    w = mix(w, W_CREST, crest * 0.5 * (1.0 - 0.4 * tt));
    // the moon's streak, shimmering with the ripples
    float shim = (vnoise(vec2(ac * 3.0 - t * 0.8, al * 9.0)) - 0.5) * 7.0;
    float dxm = abs(p.x + shim - fogp.z);
    float streak = (1.0 - smoothstep(1.5, 5.0, dxm)) * (0.6 + 0.4 * sin(t * 2.0 + ac * 3.0));
    w = mix(w, vec3(0.92, 0.96, 1.0), streak * (pit ? 0.35 : 0.75) * (0.5 + 0.5 * rp));
    // foam lines along the banks, and a stone or two with foam around it
    float fn = vnoise(vec2((ac - t * 0.35) * 3.5, u * 8.0));
    float foam = (1.0 - smoothstep(0.05, 0.12 + 0.05 * fn, hw - u)) * smoothstep(0.35, 0.5, fn);
    if (!pit) {
        highp float cid = floor(ac / 2.1);
        if (hash12(vec2(cid, 5.0)) > 0.45) {
            highp vec2 c = vec2((cid + 0.25 + 0.5 * hash12(vec2(cid, 7.0))) * 2.1, (hash12(vec2(cid, 2.0)) - 0.5) * hw * 0.8);
            highp vec2 dc = vec2(ac - c.x, al - c.y);
            float dd = length(dc);
            float rad = max(0.11, aa);
            float ring = (1.0 - smoothstep(rad + 0.06, rad + 0.14, dd)) * smoothstep(0.35, 0.5, vnoise(dc * 22.0 + vec2(-t * 1.2, 0.0)));
            foam = max(foam, ring);
            float sc = 1.0 - smoothstep(rad - aa, rad + aa, dd);
            vec3 stc = mix(STONE * 0.7, STONE * 1.3, clamp(0.5 + dot(dc, vec2(-0.5, 0.8)) / rad, 0.0, 1.0));
            w = mix(w, stc, sc);
        }
    }
    w = mix(w, FOAM, foam * 0.8);
    highp float hd = length(P - heroP.xy);
    float hring = smoothstep(0.3, 0.9, sin((hd - t * 1.7) * 11.0)) * (1.0 - smoothstep(0.35, 1.5, hd));
    w = mix(w, vec3(0.82, 0.92, 1.0), hring * 0.45);
    float waterA = 1.0 - smoothstep(hw - aa, hw + aa, u);
    vec3 r = mix(mud, w, waterA);
    float dark = mix(0.45, 1.0, smoothstep(0.0, 0.8, lf));
    return mix(col, r * dark, bankA * (pit ? lf : smoothstep(0.0, 0.25, lf)));
}

// the forest floor
vec3 ground(highp vec2 P, highp vec2 best, float z, float fp, highp float xs, highp vec2 p)
{
    vec2 camx = vec2(cam.w, -cam.z);       // world direction of "right" on the screen
    vec2 camz = cam.zw;                    // ... and of "far"
    float aa = max(fp * 1.2, 0.01);
    float detail = clamp(1.0 - fp * 9.0, 0.0, 1.0);          // fine pebbles and blades fade with the distance
    float n1 = fbm(P * 1.3, fp);
    float n2 = fbm(P * 5.5 + 5.0, fp);
    // the border of the path is a little irregular - cosmetic only, the rules use the exact path
    float wob = (vnoise(P * 2.6 + 11.0) - 0.5) * 0.22 + (vnoise(P * 9.0) - 0.5) * 0.07 * detail;
    highp float bx = best.x + wob;
    highp float lat = max(bx + misc.z, 0.0);                // |distance from the centre line| inside the path
    highp vec2 pq = vec2(dot(P, camx), dot(P, camz));       // screen-aligned ground coordinates (grass blades stand "up")
    // ---- forest floor: darker and greener than the path so the path always reads
    vec3 gr = mix(GRASS_B, GRASS_A, n1);
    gr *= 0.9 + 0.2 * n2;
    float away = max(bx - misc.w, 0.0);
    gr *= mix(0.62, 1.0, smoothstep(0.0, 1.8, away));        // shade under the trees along the path
    gr *= 1.0 - clamp(away / 9.0, 0.0, 0.35);
    // grass blades: short strokes standing on the ground, thickest along the path edge
    if (detail > 0.05 && away < 3.5) {
        highp vec2 bc = pq * vec2(6.0, 4.5);
        highp vec2 bid = floor(bc);
        float bh = hash12(bid + 41.0);
        vec2 bf = fract(bc);
        float hgt = 0.35 + 0.45 * hash12(bid + 7.0);
        float wdt = 0.2 * (1.0 - bf.y / hgt);
        float lean = (hash12(bid + 3.0) - 0.5) * 0.4 * bf.y;
        float ax = aa * 7.0;
        float inb = (1.0 - smoothstep(wdt - ax, wdt + ax, abs(bf.x - 0.5 - lean))) * (1.0 - smoothstep(hgt - ax * 0.5, hgt, bf.y))
                    * step(mix(0.72, 0.9, smoothstep(0.0, 1.2, away)), bh);
        vec3 bl = mix(GRASS_L * 0.7, GRASS_L * 1.25, bf.y / hgt);
        gr = mix(gr, bl, inb * detail);
    }
    // ---- stony edge, half buried in grass
    vec3 ed = mix(EDGE_D, GRASS_A, 0.5 * n2);
    vec3 st = stones(P * 3.0, 0.2, 0.36, 0.8, aa * 3.0, camx, camz);
    vec3 stc = mix(STONE * 0.65, STONE * 1.25, st.y);
    stc = mix(stc, INK, st.z * 0.75);
    ed = mix(ed, stc, st.x * mix(0.55, 1.0, detail));
    // ---- dirt path: moonlit, mottled, two soft wheel ruts, damp patches, pebbles, puddles
    vec3 dirt = mix(DIRT_B, DIRT_A, n1);
    dirt *= 0.93 + 0.14 * n2;
    dirt = mix(dirt, DIRT_HI, 0.22 * clamp(1.0 - lat / misc.z, 0.0, 1.0) * (0.6 + 0.4 * n2));   // the crown of the path is moonlit
    float rut = (1.0 - smoothstep(0.08, 0.24, abs(lat - 1.0))) * smoothstep(0.3, 0.45, vnoise(vec2(best.y * 0.7, lat * 2.0)));
    dirt *= 1.0 - 0.16 * rut;
    float damp = smoothstep(0.58, 0.68, fbm(P * 0.55 + 3.1, fp));
    dirt = mix(dirt, dirt * vec3(0.78, 0.82, 0.92), damp * 0.6);
    vec3 pb = stones(P * 6.0, 0.10, 0.24, 0.28, aa * 6.0, camx, camz);
    vec3 pbc = mix(PEBBLE * 0.7, PEBBLE * 1.15, pb.y);
    pbc = mix(pbc, INK, pb.z * 0.6);
    dirt = mix(dirt, pbc, pb.x * detail);
    // puddles: soft moonlit reflections like Level 1's (light sky blue, soft edge, the moon's streak, ripples by the hero)
    float pf = fbm(P * 0.42 + 9.0, fp * 0.5);
    float inside = 1.0 - smoothstep(misc.z - 0.9, misc.z - 0.3, lat);
    float pmask = smoothstep(0.69, 0.75, pf) * inside;
    float deep = smoothstep(0.72, 0.84, pf);
    vec3 water = mix(vec3(0.30, 0.42, 0.60), vec3(0.42, 0.56, 0.76), deep * 0.6 + smoothstep(2.0, 40.0, z) * 0.3);
    water = mix(water, vec3(0.55, 0.68, 0.86), smoothstep(0.75, 0.98, sin(pq.y * 6.0 + pf * 18.0 + misc.x * 0.6)) * 0.18);
    float dxm = abs(p.x - fogp.z);
    float streak = (1.0 - smoothstep(1.0, 7.0, dxm)) * (0.75 + 0.25 * sin(misc.x * 1.6 + P.y * 0.8));
    water = mix(water, vec3(0.94, 0.97, 1.0), streak * 0.7 * deep);
    highp float hd = length(P - heroP.xy);
    float ring = smoothstep(0.3, 0.9, sin((hd - misc.x * 1.7) * 11.0)) * (1.0 - smoothstep(0.35, 1.5, hd));
    water = mix(water, vec3(0.85, 0.93, 1.0), ring * 0.4);
    dirt = mix(dirt, water, pmask * 0.92);
    dirt *= mix(0.86, 1.0, smoothstep(0.0, 0.35, misc.z - lat));     // darker rim of the path
    // ---- blend by the distance to the path edge (anti-aliased)
    float inPath = 1.0 - smoothstep(-aa, aa, bx);
    float inEdge = 1.0 - smoothstep(misc.w - aa, misc.w + aa, bx);
    vec3 col = mix(gr, ed, inEdge);
    col = mix(col, dirt, inPath);
    // ---- scattered fallen leaves (a few on the grass, more on the dirt), with a fine dark edge
    highp vec2 pc = P * 3.4;
    highp vec2 lid = floor(pc);
    float lh = hash12(lid + 17.0);
    float lthr = mix(0.93, 0.87, inPath);
    if (lh > lthr && detail > 0.02) {
        highp vec2 q = fract(pc) - (vec2(hash12(lid + 3.3), hash12(lid + 8.8)) * 0.5 + 0.25);
        float ang = lh * 31.0;
        vec2 r = vec2(q.x * cos(ang) + q.y * sin(ang), -q.x * sin(ang) + q.y * cos(ang));
        float e = sqrt((r.x * r.x) / 0.05 + (r.y * r.y) / 0.012);
        float ea = aa * 3.4 / 0.16;
        float pick = hash12(lid + 5.5);
        vec3 lc = pick < 0.4 ? LEAF_A : (pick < 0.75 ? LEAF_B : LEAF_C);
        lc *= 0.85 + 0.3 * clamp(0.5 - r.y * 6.0, 0.0, 1.0);
        float vein = 1.0 - smoothstep(0.0, 0.025, abs(r.y));
        lc = mix(lc, lc * 0.7, vein * step(abs(r.x), 0.17));
        float inside_l = 1.0 - smoothstep(1.0 - ea, 1.0 + ea, e);
        float edge = smoothstep(0.78 - ea, 0.9, e) * inside_l;
        lc = mix(lc, INK, edge * 0.55);
        col = mix(col, lc, inside_l * clamp(1.0 - fp * 14.0, 0.0, 1.0) * (1.0 - pmask));
    }
    // ---- water on top: the streams and the ravine floor
    col = water_layer(col, P, p, stm0, stmI.x, stmI.y, stmI.z, fp, false);
    col = water_layer(col, P, p, stm1, stmI.x, stmI.y, stmI.z, fp, false);
    col = water_layer(col, P, p, stm2, stmI.x, stmI.y, stmI.z, fp, false);
    col = water_layer(col, P, p, stmG, stmI.w, 0.12, misc.z + misc.w + 0.25, fp, true);
    // ---- local lights (fireflies, lanterns), then the moonlight from the left
    col += (col * 0.9 + 0.03) * 0.7 * (ground_light(P, lt0) + ground_light(P, lt1) + ground_light(P, lt2)
                                       + ground_light(P, lt3) + ground_light(P, lt4) + ground_light(P, lt5));
    col *= 1.0 + 0.10 * (0.5 - xs);
    // ---- depth: far = lighter, bluer, flatter; a soft mist drifts over the ground
    float l = dot(col, LUM);
    float far = smoothstep(14.0, 62.0, z);
    col = mix(col, mix(vec3(l), MIST, 0.4), far * 0.45);
    float mist = fbm(P * 0.11 + vec2(misc.x * 0.03, misc.x * 0.014), fp * 0.2);
    float mamt = smoothstep(0.46, 0.8, mist) * smoothstep(6.0, 26.0, z) * (1.0 - smoothstep(55.0, 78.0, z)) * 0.22;
    col = mix(col, MIST * 1.15, mamt);
    return col;
}

vec3 sky(highp vec2 p, float t)
{
    vec3 col = mix(SKY_HOR, SKY_TOP, pow(t, 0.55));
    float dm = length(p - fogp.zw);
    float g = clamp(1.0 - dm / 82.0, 0.0, 1.0);
    col = mix(col, GLOW, g * g * 0.34);
    col += GLOW * (0.10 * exp(-dm / 16.0) + 0.04 * exp(-dm / 60.0));
    // thin drifting cloud banks lit from the moon
    highp vec2 cq = p * vec2(0.012, 0.03) + vec2(misc.x * 0.006, 0.0);
    float cl = smoothstep(0.50, 0.86, fbm(cq * 3.0, 0.0)) * smoothstep(0.08, 0.35, t) * (1.0 - smoothstep(0.7, 1.0, t));
    col = mix(col, mix(SKY_TOP, GLOW, 0.32 + 0.5 * g), cl * (0.16 + 0.2 * g));
    // soft round stars on a jittered grid, twinkling; a few bigger ones with a cross glint
    highp vec2 sc = p * 0.42;
    highp vec2 id = floor(sc);
    float h = hash12(id);
    if (h > 0.90 && t > 0.08 && dm > 18.0) {
        highp vec2 pos = id + vec2(hash12(id + 2.3), hash12(id + 8.1)) * 0.7 + 0.15;
        vec2 dv = sc - pos;
        float d = length(dv);
        float big = step(0.985, h);
        float rr = 0.035 + 0.05 * hash12(id + 4.4) + 0.05 * big;
        float px = 0.42 / gfx.x;                                   // one screen pixel in star cells
        float s = 1.0 - smoothstep(rr - px, rr + px, d);
        s += (0.35 * exp(-d / (rr * 1.6))) ;
        s += big * 0.5 * (exp(-abs(dv.x) / px * 0.6) * exp(-abs(dv.y) / (rr * 3.0)) + exp(-abs(dv.y) / px * 0.6) * exp(-abs(dv.x) / (rr * 3.0)));
        float tw = 0.7 + 0.3 * sin(misc.x * (1.0 + h * 5.0) + h * 300.0);
        col = mix(col, STAR, clamp(s * tw, 0.0, 1.0) * clamp(t * 3.0, 0.0, 1.0) * (1.0 - cl * 0.6));
    }
    return col;
}

void main()
{
    highp vec2 p = var_pos;
    highp float dyh = view.y - p.y;
    vec3 col;
    if (dyh <= 0.0) {
        col = sky(p, clamp((p.y - view.y) / max(1.0, misc.y - view.y), 0.0, 1.0));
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
        float fp = max(z / view.z, z * z / view.w) / gfx.x;       // metres per screen pixel
        col = ground(P, best, z, fp, p.x / (view.x * 2.0), p);
        float f = smoothstep(0.0, 1.0, (z - fogp.x) / (fogp.y - fogp.x));
        col = mix(col, SKY_HOR, f);
        // the horizon line melts into the sky
        col = mix(col, SKY_HOR, 1.0 - smoothstep(0.0, 2.5, dyh));
    }
    out_fragColor = vec4(col, 1.0);
}
