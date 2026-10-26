// water.fp: seamless sea with layered ripples, depth gradient, highlights and surf on the beach line.
// water_noise.png (tools/gen_water_tex.js) repeats: r = swell height, gb = ripple normal.
// All offsets come pre-wrapped to 0..1 from background.script, so values stay small for mediump.

varying mediump vec2 var_p;
varying mediump float var_d;

uniform lowp sampler2D texture_sampler;
uniform mediump vec4 flow_a;   // xy: ripple layer 1 offset, zw: ripple layer 2 offset
uniform mediump vec4 flow_b;   // xy: swell layer offset, zw: foam noise offset
uniform mediump vec4 time;     // x: surf phase 0..2pi
uniform mediump vec4 shape;    // x: depth range px, y: surf run-up px, z: foam width px

const mediump vec3 SHALLOW  = vec3(0.30, 0.78, 0.76);
const mediump vec3 MID      = vec3(0.07, 0.50, 0.68);
const mediump vec3 DEEP     = vec3(0.02, 0.22, 0.42);
const mediump vec3 WET_SAND = vec3(0.60, 0.50, 0.36);
const mediump vec3 FOAM     = vec3(0.95, 0.98, 1.00);
const mediump vec3 SUN      = vec3(-0.36, 0.46, 0.81);   // light from the top-left
const mediump vec3 HALF     = vec3(-0.19, 0.25, 0.95);   // normalize(SUN + view)

void main()
{
    // Two ripple layers drifting in different directions, plus a slow swell bent by the ripples
    mediump vec2 n1 = texture2D(texture_sampler, var_p * 1.0 + flow_a.xy).gb * 2.0 - 1.0;
    mediump vec2 n2 = texture2D(texture_sampler, var_p * 2.3 + flow_a.zw).gb * 2.0 - 1.0;
    mediump vec2 rip = n1 * 0.6 + n2 * 0.4;
    mediump float swell = texture2D(texture_sampler, var_p * 0.37 + flow_b.xy + rip * 0.02).r;
    mediump float fnoise = texture2D(texture_sampler, var_p * 3.1 + flow_b.zw + rip * 0.03).r;

    // Depth: light near the shore, dark far out
    mediump float depth = clamp(var_d / shape.x, 0.0, 1.0);
    mediump vec3 col = mix(SHALLOW, MID, smoothstep(0.0, 0.3, depth));
    col = mix(col, DEEP, smoothstep(0.25, 1.0, depth));
    col *= 0.88 + 0.24 * swell;

    // Ripple lighting and sun glints
    mediump vec3 nrm = normalize(vec3(rip * 0.55, 1.0));
    col *= 0.82 + 0.3 * max(dot(nrm, SUN), 0.0);
    mediump float spec = pow(max(dot(nrm, HALF), 0.0), 60.0);
    col += vec3(1.0, 0.97, 0.88) * spec * (0.35 + 0.45 * depth) * smoothstep(0.35, 0.7, swell);

    // Surf: the waterline runs up the sand and back, bent along the shore by the swell
    mediump float run = 0.5 + 0.5 * sin(time.x + swell * 4.0);
    mediump float s = var_d + shape.y * (run - 0.3) + (swell - 0.5) * 16.0;   // px inside the water

    // Thin water over sand near the edge, wet sand behind the swash
    col = mix(mix(WET_SAND, col, 0.5), col, smoothstep(0.0, 40.0, s));
    col = mix(WET_SAND * (0.9 + 0.1 * swell), col, smoothstep(-4.0, 2.0, s));

    // Foam: bright broken edge of the swash and a fainter breaker line further out
    mediump float edge = (1.0 - smoothstep(0.0, shape.z, s)) * smoothstep(-5.0, 0.0, s);
    edge *= smoothstep(0.3, 0.6, fnoise + 0.4 * (1.0 - clamp(s / shape.z, 0.0, 1.0)));
    mediump float s2 = s - 34.0 - 10.0 * sin(time.x + 2.1);
    mediump float breaker = (1.0 - smoothstep(0.0, 8.0, abs(s2))) * smoothstep(0.45, 0.7, fnoise);
    col = mix(col, FOAM, clamp(edge * 0.95 + breaker * 0.55, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
}
