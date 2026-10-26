#version 140

// bloom.fp: cheap bloom of the pixel-art frame of Level 2, drawn at the frame's own resolution (target -> target).
// Bright pixels (the moon, fireflies, balls, light pools) bleed a soft glow: a bright pass sampled on three rings
// around the pixel (24 taps). params = frame size in px, strength, threshold.
out vec4 out_fragColor;

uniform mediump sampler2D texture_sampler;
uniform fs_uniforms
{
    highp vec4 params;
};

vec3 bright(vec2 uv)
{
    vec3 s = texture(texture_sampler, uv).rgb;
    float l = dot(s, vec3(0.299, 0.587, 0.114));
    return s * smoothstep(params.w, 1.02, l);
}

void main()
{
    vec2 uv = gl_FragCoord.xy / params.xy;
    vec2 px = 1.0 / params.xy;
    vec3 base = texture(texture_sampler, uv).rgb;
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.785398;
        vec2 d = vec2(cos(a), sin(a));
        acc += bright(uv + d * px * 2.5) * 0.34;
        acc += bright(uv + d.yx * px * 6.0 * vec2(1.0, -1.0)) * 0.22;
        acc += bright(uv + d * px * 12.0) * 0.12;
    }
    out_fragColor = vec4(base + acc * params.z * 0.5, 1.0);
}
