#version 140

// Muted sage-green rounded pill badge with soft outer glow and a faint pale shimmer sweep.
// Window-pixel uniforms updated by main/menu.gui_script:
//   shim1 = (pill center x, pill center y, pill half-width, pill half-height)
//   shim2 = (band position 0..1, band half-width, band slant, outer glow radius in px)
in highp vec2 var_pos;
in mediump vec4 var_color;

out vec4 out_fragColor;

uniform fs_uniforms
{
    highp vec4 shim1;
    highp vec4 shim2;
};

void main()
{
    highp vec2 d_pos = var_pos - shim1.xy;
    highp float hh = max(shim1.w, 1.0);
    highp float hw = max(shim1.z, hh);
    highp vec2 straight = vec2(hw - hh, 0.0);
    highp float sdf = length(max(abs(d_pos) - straight, 0.0)) - hh;

    float pill = 1.0 - smoothstep(-1.0, 0.7, sdf);
    float glow_r = max(shim2.w, 1.0);
    float glow_k = clamp(sdf / glow_r, 0.0, 1.0);
    float glow = (1.0 - pill) * pow(1.0 - glow_k, 2.3) * 0.44;

    // Desaturated sage-mint pill gradient matching the target badge tone (#6ea88b -> #568a70)
    float yn = clamp(0.5 - 0.5 * (d_pos.y / hh), 0.0, 1.0);
    float center = 1.0 - smoothstep(0.0, 1.0, length(vec2(d_pos.x / hw, d_pos.y / hh)) * 0.85);
    vec3 pill_rgb = mix(vec3(0.41, 0.65, 0.54), vec3(0.32, 0.53, 0.43), yn)
                  + vec3(0.05, 0.07, 0.05) * center;

    // Faint pale shimmer sweep across the background pill
    float u = clamp(0.5 + 0.5 * (d_pos.x / hw), 0.0, 1.0);
    float t = u + shim2.z * (d_pos.y / hh) * 0.35;
    float band = 1.0 - smoothstep(0.0, max(shim2.y, 0.01), abs(t - shim2.x));
    float shimmer = band * band * (3.0 - 2.0 * band);

    pill_rgb = mix(pill_rgb, vec3(0.76, 0.90, 0.82), shimmer * 0.34);
    vec3 glow_rgb = vec3(0.32, 0.56, 0.44) * (1.0 + 0.22 * shimmer);

    float pill_a = pill * 0.90;
    float alpha = (pill_a + glow) * var_color.a;
    vec3 rgb = (pill_rgb * pill_a + glow_rgb * glow) * var_color.rgb;
    out_fragColor = vec4(rgb * var_color.a, alpha);
}
