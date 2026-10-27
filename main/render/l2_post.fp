#version 140

// l2_post.fp: Level 2's only full-screen pass, a gentle vignette over the world (drawn at native resolution, alpha
// blended, premultiplied output). The corners darken toward a deep night blue, never to black.
// params: x = strength (level2_config GFX.VIGNETTE, lighter in the eat / caught scene), y = window height / width
in mediump vec2 var_texcoord0;

out vec4 out_fragColor;

uniform mediump sampler2D texture_sampler;
uniform fs_uniforms
{
    mediump vec4 params;
};

void main()
{
    vec2 uv = var_texcoord0.xy * 2.0 - 1.0;
    uv.y *= 0.75;                                       // a tall screen: the vignette hugs the sides more than the ends
    float r = length(uv);
    float a = params.x * smoothstep(0.55, 1.45, r);
    a += 0.0 * texture(texture_sampler, var_texcoord0.xy).a;
    out_fragColor = vec4(vec3(0.016, 0.024, 0.07) * a, a);
}
