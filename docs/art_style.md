# Art style (Level 1 reference, binding for Level 2)

Reference sheet: `tools/l2gfx/l1_contact_sheet.png` (`node tools/l2gfx/l1_contact_sheet.js`).
Sources of truth in code: `tools/render_sprites.js` (hero + burger models, toon shading, ink), `tools/render_level1.js`,
`tools/render_fries_window.js`. Level 2 art (`tools/l2gfx/`) reuses the same models and constants instead of copying them.

## Look in one line
Smooth vector cartoon: chunky rounded shapes, one dark-navy ink outline, three-tone toon shading lit from the upper left,
cool (blue-violet) shadows, few but clear details. No pixels, no dithering, no texture noise on characters.

## Outline
- Colour `#1c1f2e` (ink navy, never pure black). Drawn around every part, so overlapping parts are separated by ink too.
- Width ~1.3% of the character's height (hero: 2.2 px on a 174 px body). Props: 1.5-2.5% of their short side.
  Never thinner than 1.5 px in the final atlas pixels (it has to survive mipmapping) - the generator scales the stroke.
- Round joins and caps. Inner detail lines (folds, seams, wood grain) are thinner (40-60% of the outline) and often a
  darker shade of the fill instead of ink.

## Shading
- Light from the upper left and a bit in front (`LIGHT_DIR = [-0.55, 0.25, 0.8]` in render_sprites.js).
- Each part: base colour + a highlight zone (base mixed 38% to white) toward the light + a shadow zone (base mixed 36%
  toward `#2e2256`, cool violet) away from it. Characters use hard-ish bands (toon); scenery uses the same three tones as
  a soft gradient (wide transition) so large shapes do not look banded.
- One small specular highlight on glossy things only (bun top, fries box, tennis ball, wet stones, the moon on water).
- Contact shadows: soft ellipses, cool dark blue (`#0b1020` at 35-45% opacity), slightly offset away from the moon.

## Palette
Hero (Tom): skin `#f1c39d`, hair `#5b3a20` (curly clumps lighter by 6-14%), shirt `#f3f1ec` / folds `#c9c3b8`,
shorts `#1f5a36`, racket frame `#d8413a`, grip `#2a2a2e`, strings `#f4f0cf`, headband `#43c3b1`.
Skins: Bob #7 (`render_fat_player.js`: blue `#5bb8ee` headband and stripe, shorts `#2e5a9f`, white sneakers),
Stacey (`render_girl_player.js`).

Burger: bun `#e8952e` (bottom bun `#e19a42`), sesame `#fbf0d2` (small ovals with a thin ink rim, never blobs),
lettuce `#4fb33c`, cheese `#ffc632`, patty `#6e3b1f` (grill bumps `#4e2711`), limbs `#7a4a26`, shoes `#55301a`,
mouth `#5c1717`, tongue `#e46a78`.

Fries: box red `#d8302a` (inside `#7c1712`), band `#ffcf3a`, fries `#eeb23a` / light `#ffdc72` / tips `#b86f1c`.

Tennis ball: lime `#d8f03a` with a white seam. UI accent green `#2fbf3a`-ish (HUD text), progress fill green -> yellow.

Night: road / ground in desaturated blues (`#24304a` .. `#3a4a6a`), puddles lighter blue with a bright rim; the
characters stay fully saturated against it (they are never darkened as much as the ground).

## Level of detail
- Characters: big readable masses first (hair, shirt, shorts, shoes), then 2-4 details (folds, collar, shoe soles,
  headband). Faces only in close-ups.
- Props: silhouette + 1-2 material cues (wood grain lines and a cut end with rings; bark patches; plank gaps).
- Repetition varied by size, rotation and tint, not by noise.

## Glow and light
- Glows are separate soft radial sprites (white core -> coloured halo -> transparent), drawn additively or alpha,
  no outline: headlights warm white, hazards orange, fireflies yellow-green, tennis balls lime.
- No bloom over the whole frame, no grain, no heavy grade. A gentle vignette is fine.
- Darkness is a blue tint, not black: shadow areas keep hue (navy / teal / violet), and the scene must stay readable.

## Effects
Dust: soft greyish-beige puffs; sparks: short warm strokes; splashes: clean light-blue drops and rings with an ink-free
soft edge. All vector, all anti-aliased.

## Level 2 rules on top
- Every sprite is drawn as SVG and rasterised by resvg at the largest scale it is shown at (atlas px per design px in
  `tools/l2gfx/`), shown with linear filtering + mipmaps.
- The hero is the Level 1 3D model rendered from behind (camera tilt for the runner view), same ink and toon constants.
- Trees and plants: layered foliage clumps (dark back layer, mid, lit front clumps), ink outline on the silhouette and
  on the front clumps, trunks with 2-3 bark strokes.
