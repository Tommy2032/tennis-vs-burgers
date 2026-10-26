-- mascot.lua: the huge angry burger chewing a tennis racket on the main menu (used from menu.gui_script).
-- Art: main/menu/mascot.atlas (texture "mascot" in menu.gui), placeholders from gen_story_placeholders.py.
--
-- Two ways to drive it:
--   * FLIPBOOK = nil: layered placeholder (bun, jaw, eyes, brows, racket, bits) animated with gui.animate loops.
--   * FLIPBOOK = "mascot_chew": add a looping animation with that id to mascot.atlas (your drawn frames),
--     the layers are not built and one node plays the flipbook (with the same squash & stretch on top).
-- Everything is a looping tween started once: nothing runs per frame.
local M = {}

local FLIPBOOK   = nil              -- e.g. "mascot_chew" once the frames exist
local TEXTURE    = "mascot"
local FLIP_SIZE  = vmath.vector3(420, 420, 0)

local CHEW_T     = 0.42             -- one jaw close/open (s); everything else is timed off it
local JAW_DROP   = 26               -- px the jaw opens
local SQUASH     = vmath.vector3(1.05, 0.95, 1)   -- body squash at the bite
local BROW_ANGLE = 22               -- deg, inward slant (angry)
local BROW_TWITCH = 7               -- deg extra while biting
local PUPIL_SHAKE = 3               -- px of rage tremble
local RACKET_TILT = 7               -- deg wobble of the racket in the teeth

local ROT = gui.PROP_EULER and "euler.z" or "rotation.z"
local LOOP = gui.PLAYBACK_LOOP_PINGPONG

local function set_rot(node, deg)
    if gui.set_euler then gui.set_euler(node, vmath.vector3(0, 0, deg)) else gui.set_rotation(node, vmath.vector3(0, 0, deg)) end
end

local function img(parent, anim, pos, rot)
    local n = gui.new_box_node(pos, vmath.vector3(1, 1, 0))
    gui.set_texture(n, TEXTURE)
    gui.play_flipbook(n, anim)
    gui.set_size_mode(n, gui.SIZE_MODE_AUTO)
    gui.set_parent(n, parent, false)
    gui.set_inherit_alpha(n, false)   -- the pivots above are invisible (alpha 0)
    if rot then set_rot(n, rot) end
    return n
end

-- Relative pingpong: from the node's current value to value + delta and back
local function wobble_y(node, dy, t, delay, easing)
    local p = gui.get_position(node)
    gui.animate(node, "position.y", p.y + dy, easing or gui.EASING_INOUTSINE, t, delay or 0, nil, LOOP)
end
local function wobble_x(node, dx, t, delay)
    local p = gui.get_position(node)
    gui.animate(node, "position.x", p.x + dx, gui.EASING_INOUTSINE, t, delay or 0, nil, LOOP)
end
local function wobble_rot(node, from, to, t, delay)
    set_rot(node, from)
    gui.animate(node, ROT, to, gui.EASING_INOUTSINE, t, delay or 0, nil, LOOP)
end

local function build_layers(s)
    local r = s.body
    local half = CHEW_T * 0.5
    -- back to front: jaw (bottom bun), patty, cheese, racket, top bun + teeth, eyes, brows, bits
    s.jaw = img(r, "mascot_jaw", vmath.vector3(0, -120, 0))
    s.patty = img(r, "mascot_patty", vmath.vector3(0, -62, 0))
    s.cheese = img(r, "mascot_cheese", vmath.vector3(0, -40, 0))
    s.racket = img(r, "mascot_racket", vmath.vector3(70, -48, 0), -12)
    s.top = img(r, "mascot_bun_top", vmath.vector3(0, 60, 0))
    s.teeth = img(s.top, "mascot_teeth", vmath.vector3(0, -96, 0))
    s.eye_l = img(s.top, "mascot_eye", vmath.vector3(-70, 30, 0))
    s.eye_r = img(s.top, "mascot_eye", vmath.vector3(70, 30, 0))
    s.pupil_l = img(s.eye_l, "mascot_pupil", vmath.vector3(10, -8, 0))
    s.pupil_r = img(s.eye_r, "mascot_pupil", vmath.vector3(-10, -8, 0))
    s.brow_l = img(s.top, "mascot_brow", vmath.vector3(-62, 82, 0))
    s.brow_r = img(s.top, "mascot_brow", vmath.vector3(62, 82, 0))
    s.bits = {
        img(r, "mascot_racket_bit", vmath.vector3(-150, -60, 0), 20),
        img(r, "mascot_racket_bit", vmath.vector3(175, -10, 0), -35),
        img(r, "mascot_racket_bit", vmath.vector3(-120, -150, 0), 60),
    }

    -- chew: the top bun bites down while the jaw comes up (anticipation = the jaw opening first)
    wobble_y(s.jaw, -JAW_DROP, half, 0, gui.EASING_INOUTQUAD)
    wobble_y(s.patty, -JAW_DROP * 0.5, half, 0.03, gui.EASING_INOUTQUAD)
    wobble_y(s.cheese, -JAW_DROP * 0.4, half, 0.05, gui.EASING_INOUTQUAD)
    wobble_y(s.top, -10, half, 0.02, gui.EASING_INOUTQUAD)
    wobble_rot(s.top, -2, 2, CHEW_T * 1.5)
    -- racket stuck in the teeth: follows the bite, wobbles with a lag
    wobble_y(s.racket, -JAW_DROP * 0.6, half, 0.06, gui.EASING_INOUTQUAD)
    wobble_rot(s.racket, -12 - RACKET_TILT, -12 + RACKET_TILT, half * 1.3, 0.1)
    -- angry face
    wobble_rot(s.brow_l, -BROW_ANGLE, -BROW_ANGLE - BROW_TWITCH, half)
    wobble_rot(s.brow_r, BROW_ANGLE, BROW_ANGLE + BROW_TWITCH, half)
    wobble_y(s.brow_l, -6, half)
    wobble_y(s.brow_r, -6, half)
    wobble_x(s.pupil_l, PUPIL_SHAKE, 0.07)
    wobble_x(s.pupil_r, -PUPIL_SHAKE, 0.08, 0.02)
    -- crumbs of racket jiggle around the mouth, each at its own pace
    for i, b in ipairs(s.bits) do
        wobble_y(b, 8 + i * 3, 0.18 + i * 0.05, i * 0.07)
        wobble_x(b, (i % 2 == 0) and 5 or -5, 0.23 + i * 0.04)
        local rz = 20 * i
        wobble_rot(b, rz - 15, rz + 15, 0.2 + i * 0.03)
    end
end

-- parent: GUI node to attach to; pos: local position. Returns the state table.
function M.create(parent, pos, scale)
    local s = {}
    s.root = gui.new_box_node(pos, vmath.vector3(1, 1, 0))
    gui.set_color(s.root, vmath.vector4(1, 1, 1, 0))   -- invisible pivot, children keep their own alpha
    gui.set_inherit_alpha(s.root, false)
    if parent then gui.set_parent(s.root, parent, false) end
    gui.set_scale(s.root, vmath.vector3(scale or 1, scale or 1, 1))

    -- body: squash & stretch around its centre, separate from root so the pop-in scale stays independent
    s.body = gui.new_box_node(vmath.vector3(), vmath.vector3(1, 1, 0))
    gui.set_color(s.body, vmath.vector4(1, 1, 1, 0))
    gui.set_inherit_alpha(s.body, false)
    gui.set_parent(s.body, s.root, false)

    if FLIPBOOK then
        s.flip = gui.new_box_node(vmath.vector3(), FLIP_SIZE)
        gui.set_texture(s.flip, TEXTURE)
        gui.play_flipbook(s.flip, FLIPBOOK)
        gui.set_parent(s.flip, s.body, false)
        gui.set_inherit_alpha(s.flip, false)
    else
        build_layers(s)
    end

    gui.animate(s.body, gui.PROP_SCALE, SQUASH, gui.EASING_INOUTSINE, CHEW_T * 0.5, 0, nil, LOOP)
    -- menu entry: drop in with overshoot
    local p = gui.get_position(s.root)
    gui.set_position(s.root, vmath.vector3(p.x, p.y + 260, p.z))
    gui.animate(s.root, gui.PROP_POSITION, p, gui.EASING_OUTBACK, 0.6, 0.15)
    return s
end

return M
