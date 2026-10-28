#version 140

// l2_sprite.fp: pixel-art billboards of Level 2. tint.rgb = light (multiplies the art), tint.w = fog 0..1 (the director
// quantises it to VIEW.FOG_STEPS, so sprites at a similar depth share it and batch). The texture is premultiplied.
// tint.w in 1..2 is a fade instead of fog (no fog then): alpha = 2 - tint.w (the tunnel's near rings leave the screen smoothly).
in mediump vec2 var_texcoord0;

out vec4 out_fragColor;

uniform mediump sampler2D texture_sampler;
uniform fs_uniforms
{
    mediump vec4 tint;
    mediump vec4 fog;
};

void main()
{
    vec4 t = texture(texture_sampler, var_texcoord0.xy);
    float fadeOn = step(1.0001, tint.w);
    float alpha = mix(1.0, clamp(2.0 - tint.w, 0.0, 1.0), fadeOn);
    float fogk = tint.w * (1.0 - fadeOn);
    vec3 lit = t.rgb * tint.rgb;
    // atmospheric perspective: with the fog a sprite also loses saturation and turns bluer, then fades into the mist
    float l = dot(lit, vec3(0.299, 0.587, 0.114));
    lit = mix(lit, vec3(l) * vec3(0.9, 1.0, 1.12), fogk * 0.5);
    vec3 c = mix(lit, fog.rgb * t.a, fogk);
    out_fragColor = vec4(c * alpha, t.a * alpha);
}
