#version 140

// pixel_blit.fp: the render target of a pixel-art level (Level 2) stretched over the window, plus the cheap post look.
// The target's own filter (nearest or linear, set where tvb.render_script creates it) decides how it is scaled.
// params.xy = window size in px
// look: x = vignette, y = moonlight shafts, z = colour grade, w = film grain   (all 0 = off)
// moon: x, y = the moon in 0..1 screen coordinates, z = time (s), w = height / width of the window
out vec4 out_fragColor;

uniform mediump sampler2D texture_sampler;   // the render target
uniform fs_uniforms
{
    highp vec4 params;
    highp vec4 look;
    highp vec4 moon;
};

float h11(float x) { return fract(sin(x * 127.1) * 43758.5453); }
float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h11(i), h11(i + 1.0), f); }

void main()
{
    highp vec2 uv = gl_FragCoord.xy / params.xy;
    vec3 c = texture(texture_sampler, uv).rgb;
    c = c * (1.0 + 0.3 * params.z) + 0.025 * params.z;             // params.z = the eat / caught scene: brighter
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    // moonlight shafts: soft beams fanning out of the moon, drifting slowly, strongest near it, fading with the distance
    if (look.y > 0.0) {
        vec2 d = (uv - moon.xy) * vec2(1.0, moon.w);
        float r = length(d);
        float a = atan(d.y, d.x);
        float beams = n1(a * 5.0 + moon.z * 0.07) * 0.65 + n1(a * 13.0 - moon.z * 0.11 + 7.0) * 0.35;
        beams = smoothstep(0.45, 0.85, beams);
        float fall = exp(-r * 1.9) * smoothstep(0.02, 0.25, r);
        c += vec3(0.55, 0.72, 0.95) * beams * fall * look.y * (1.0 - 0.6 * l);
    }
    // grade: teal-blue lifted shadows, slightly warm highlights, a touch of contrast
    if (look.z > 0.0) {
        float sh = 1.0 - smoothstep(0.0, 0.45, l);
        c += vec3(-0.004, 0.012, 0.024) * sh * look.z;
        float hi = smoothstep(0.45, 0.95, l);
        c *= mix(vec3(1.0), vec3(1.035, 1.01, 0.965), hi * look.z);
        c = mix(c, c * c * (3.0 - 2.0 * c), 0.18 * look.z);
    }
    if (look.x > 0.0) {
        vec2 q = uv - 0.5;
        float v = smoothstep(0.30, 0.92, length(q * vec2(1.0, 0.78)) * 1.35);
        c *= 1.0 - look.x * v;
    }
    // film grain, and 1/255 noise so the slow fog / vignette gradients do not band in 8 bit
    float g = fract(sin(dot(gl_FragCoord.xy + moon.z * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    c += g * (look.w * 0.28 + 1.0 / 255.0);
    out_fragColor = vec4(c, 1.0);
}
