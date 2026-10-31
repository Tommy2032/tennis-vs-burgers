#version 140

// Turnaround pink text with a sweeping highlight. Window-pixel coordinates (same space as the vertex position):
//   shim1 = (text left x, text width, text centre y, text height)
//   shim2 = (band position along the text 0..1, band half width, band slant, 0)
// The script (menu.gui_script) updates both every frame. Only the face layer of the bitmap font is used.
in mediump vec2 var_texcoord0;
in mediump vec4 var_face_color;
in highp vec2 var_pos;

out vec4 out_fragColor;

uniform mediump sampler2D texture_sampler;
uniform fs_uniforms
{
    highp vec4 shim1;
    highp vec4 shim2;
};

void main()
{
    float cover = texture(texture_sampler, var_texcoord0.xy).x * var_face_color.w;

    float u = (var_pos.x - shim1.x) / shim1.y;                         // 0 at the left of the text, 1 at the right
    float g = clamp((shim1.z + 0.5 * shim1.w - var_pos.y) / shim1.w, 0.0, 1.0);   // 0 at the top, 1 at the bottom
    vec3 pink = mix(vec3(1.0, 0.447, 0.714), vec3(0.929, 0.231, 0.537), g);       // #ff72b6 -> #ed3b89, centered on #ff5da2
    pink *= 0.98 + 0.02 * sin(var_pos.x * 1.9);                      // faint brushed grain, static on screen

    float t = u + shim2.z * (var_pos.y - shim1.z) / shim1.w;           // slanted band coordinate
    float band = 1.0 - smoothstep(0.0, shim2.y, abs(t - shim2.x));
    vec3 rgb = mix(pink, vec3(1.0, 0.88, 0.95), band * band * (3.0 - 2.0 * band));

    out_fragColor = vec4(rgb * cover, cover);
}
