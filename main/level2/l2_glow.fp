#version 140

// l2_glow.fp: soft additive light sprites of Level 2 (firefly halos, the moon, ball glints, lanterns). The sprite uses
// BLEND_MODE_ADD, so the colour is added to the picture: tint.rgb = colour * intensity, tint.w = fog 0..1 (a far glow
// fades out instead of tinting the sky). The texture is premultiplied.
in mediump vec2 var_texcoord0;

out vec4 out_fragColor;

uniform mediump sampler2D texture_sampler;
uniform fs_uniforms
{
    mediump vec4 tint;
};

void main()
{
    vec4 t = texture(texture_sampler, var_texcoord0.xy);
    float k = 1.0 - tint.w;
    out_fragColor = vec4(t.rgb * tint.rgb * k, t.a * k);
}
