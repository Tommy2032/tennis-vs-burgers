#version 140

// Full-screen desaturation: params.x = saturation (0 = grey, 1 = colour), params.yz = window size in pixels.
out vec4 out_fragColor;

uniform mediump sampler2D texture_sampler;   // bound to the scene render target by tvb.render_script
uniform fs_uniforms
{
    mediump vec4 params;
};

void main()
{
    vec2 uv = gl_FragCoord.xy / params.yz;
    vec3 c = texture(texture_sampler, uv).rgb;
    // Rec. 709 luminance
    float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(lum), c, params.x);
    out_fragColor = vec4(c, 1.0);
}

