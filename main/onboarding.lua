-- onboarding.lua: first-launch hints in the main menu (used from menu.gui_script, shown once: progress.onboarding_done).
-- Three steps in a row: the language button, the skin shop, the locked Free Play button. Each one dims the whole screen
-- except a cut-out around the real menu node (its position and size are read from the node, nothing is hard-coded),
-- draws a pulsing frame, an arrow and a caption; a tap anywhere goes on, "Skip" ends it.
-- Built in code like skin_screen.lua. Texts: onb_* in main/localization.lua.
local L = require "main.localization"
local gui_compat = require "main.gui_compat"

local M = {}

-- target = menu node id. lang: a tap on the highlighted node itself switches the language instead of going on
-- (the caption is redrawn in the new language); when_locked: the step only exists while Free Play is locked.
local STEPS = {
    { target = "lang_button", key = "onb_lang", lang = true },
    { target = "shop_button", key = "onb_skins" },
    { target = "free_button", key = "onb_free", when_locked = true },
}

local BIG = 3000                      -- half-size of the dimming rectangles (covers any screen shape)
local PAD = 14                        -- px between the node and the cut-out edge
local DIM = vmath.vector4(0, 0, 0, 0.74)
local GOLD = vmath.vector4(0.98, 0.80, 0.30, 1)
local PANEL = vmath.vector4(0.97, 0.96, 0.94, 1)
local TEXT_DARK = vmath.vector4(0.20, 0.25, 0.42, 1)
local TEXT_HINT = vmath.vector4(0.58, 0.62, 0.68, 1)
local PANEL_W, TEXT_SCALE = 620, 0.95
local FONT = "system_font"

local function box(pos, size, color, parent)
    local n = gui.new_box_node(pos, size)
    gui.set_color(n, color)
    if parent then gui.set_parent(n, parent, false) end
    gui.set_inherit_alpha(n, false)
    return n
end

local function text(pos, str, scale, color, parent)
    local n = gui.new_text_node(pos, str)
    gui.set_font(n, FONT)
    gui.set_color(n, color)
    gui.set_scale(n, vmath.vector3(scale, scale, 1))
    if parent then gui.set_parent(n, parent, false) end
    gui.set_inherit_alpha(n, false)
    return n
end

function M.create()
    local s = { active = false, step = 0, steps = {}, locked = true }
    -- local origin = screen centre: the menu's own layout fit (adjust mode of the new nodes is "fit") applies to it too
    -- containers: transparent with the full design size (a size-0 parent breaks the layout fit of its children); the
    -- children do not inherit the alpha (it was 0 with inherit_alpha on, which hid the whole overlay)
    s.root = gui.new_box_node(vmath.vector3(360, 640, 0), vmath.vector3(720, 1280, 0))
    gui.set_color(s.root, vmath.vector4(1, 1, 1, 0))
    s.dim = {}
    for i = 1, 4 do s.dim[i] = box(vmath.vector3(0, 0, 0), vmath.vector3(10, 10, 0), DIM, s.root) end

    -- pulsing frame (4 bars around the cut-out), scaled about its centre
    s.frame = gui.new_box_node(vmath.vector3(0, 0, 0), vmath.vector3(720, 1280, 0))
    gui.set_color(s.frame, vmath.vector4(1, 1, 1, 0))
    gui.set_parent(s.frame, s.root, false)
    s.bars = {}
    for i = 1, 4 do s.bars[i] = box(vmath.vector3(0, 0, 0), vmath.vector3(10, 6, 0), GOLD, s.frame) end

    -- arrow = stem + diamond head, bobbing towards the node
    s.arrow = gui.new_box_node(vmath.vector3(0, 0, 0), vmath.vector3(720, 1280, 0))
    gui.set_color(s.arrow, vmath.vector4(1, 1, 1, 0))
    gui.set_parent(s.arrow, s.root, false)
    s.stem = box(vmath.vector3(0, 0, 0), vmath.vector3(10, 44, 0), GOLD, s.arrow)
    s.head = box(vmath.vector3(0, 0, 0), vmath.vector3(30, 30, 0), GOLD, s.arrow)
    gui.set_rotation(s.head, vmath.vector3(0, 0, 45))

    -- caption panel
    s.panel = box(vmath.vector3(0, 0, 0), vmath.vector3(PANEL_W + 8, 100, 0), GOLD, s.root)
    s.panel_in = box(vmath.vector3(0, 0, 0), vmath.vector3(PANEL_W, 92, 0), PANEL, s.panel)
    s.caption = text(vmath.vector3(0, 0, 0), "", TEXT_SCALE, TEXT_DARK, s.panel_in)
    gui.set_line_break(s.caption, true)
    s.tap = text(vmath.vector3(0, 0, 0), "", 0.6, TEXT_HINT, s.panel_in)

    -- Skip (top-left corner, away from every highlighted button)
    s.skip = box(vmath.vector3(-240, 560, 0), vmath.vector3(210, 70, 0), vmath.vector4(0.83, 0.85, 0.94, 1), s.root)
    s.skip_text = text(vmath.vector3(0, 0, 0), "", 0.9, TEXT_DARK, s.skip)

    gui.set_enabled(s.root, false)
    return s
end

-- Centre and size of a menu node in the overlay's coordinates
local function node_rect(s, id)
    local node = gui.get_node(id)
    local sp = gui.get_screen_position(node)
    -- screen_to_local gives the position in the PARENT's space of the node passed: use a child of the root, so the result
    -- is relative to the root's centre (the root itself would give scene coordinates, 360/640 off)
    local c = gui.screen_to_local(s.frame, vmath.vector3(sp.x, sp.y, 0))
    local size, scale = gui.get_size(node), gui.get_scale(node)
    return c.x, c.y, size.x * scale.x * 0.5 + PAD, size.y * scale.y * 0.5 + PAD
end

local function layout_caption(s, str, panel_y)
    gui.set_text(s.caption, str)
    -- wrapped height = lines * line height (resource.get_text_metrics measures one unwrapped line)
    local wrap = (PANEL_W - 50) / TEXT_SCALE
    gui.set_size(s.caption, vmath.vector3(wrap, 40, 0))
    local lm = gui_compat.text_metrics(FONT, "Mg")
    local m = gui_compat.text_metrics(FONT, str)
    local line_h = (lm and lm.height or 40) * TEXT_SCALE
    local lines = math.max(1, math.ceil((m and m.width or 0) / wrap) )
    local text_h = lines * line_h
    local h = text_h + 80
    gui.set_size(s.panel, vmath.vector3(PANEL_W + 8, h + 8, 0))
    gui.set_size(s.panel_in, vmath.vector3(PANEL_W, h, 0))
    gui.set_position(s.panel, vmath.vector3(0, panel_y(h), 0))
    gui.set_position(s.caption, vmath.vector3(0, 18, 0))
    gui.set_position(s.tap, vmath.vector3(0, -h * 0.5 + 24, 0))
    return h
end

local function place(s)
    local step = s.steps[s.step]
    local cx, cy, hw, hh = node_rect(s, step.target)

    -- dimming: four rectangles around the cut-out
    local lx, rx, by, ty = cx - hw, cx + hw, cy - hh, cy + hh
    local function put(i, x, y, w, h)
        gui.set_position(s.dim[i], vmath.vector3(x, y, 0))
        gui.set_size(s.dim[i], vmath.vector3(math.max(w, 1), math.max(h, 1), 0))
    end
    put(1, 0, (ty + BIG) / 2, 2 * BIG, BIG - ty)
    put(2, 0, (by - BIG) / 2, 2 * BIG, BIG + by)
    put(3, (lx - BIG) / 2, cy, BIG + lx, 2 * hh)
    put(4, (rx + BIG) / 2, cy, BIG - rx, 2 * hh)

    -- frame
    gui.set_position(s.frame, vmath.vector3(cx, cy, 0))
    local T = 6
    local function bar(i, x, y, w, h)
        gui.set_position(s.bars[i], vmath.vector3(x, y, 0))
        gui.set_size(s.bars[i], vmath.vector3(w, h, 0))
    end
    bar(1, 0, hh, 2 * hw + T, T)
    bar(2, 0, -hh, 2 * hw + T, T)
    bar(3, -hw, 0, T, 2 * hh + T)
    bar(4, hw, 0, T, 2 * hh + T)
    gui_compat.cancel(s.frame, gui.PROP_SCALE)
    gui.set_scale(s.frame, vmath.vector3(1, 1, 1))
    gui.animate(s.frame, gui.PROP_SCALE, vmath.vector3(1.06, 1.06, 1), gui.EASING_INOUTSINE, 0.55, 0, nil, gui.PLAYBACK_LOOP_PINGPONG)

    -- arrow + caption on the side with more room: below a node in the upper half of the screen, above otherwise
    local below = cy > 0
    local dir = below and -1 or 1                                   -- from the node towards the caption
    local ax = math.max(-300, math.min(300, cx))
    local head_y = cy + dir * (hh + 34)
    gui.set_position(s.arrow, vmath.vector3(ax, 0, 0))
    gui.set_position(s.head, vmath.vector3(0, head_y, 0))
    gui.set_position(s.stem, vmath.vector3(0, head_y + dir * 40, 0))
    gui_compat.cancel(s.arrow, gui.PROP_POSITION)
    gui.set_position(s.arrow, vmath.vector3(ax, 0, 0))
    gui.animate(s.arrow, gui.PROP_POSITION, vmath.vector3(ax, -dir * 12, 0), gui.EASING_INOUTSINE, 0.45, 0, nil, gui.PLAYBACK_LOOP_PINGPONG)
    local tail = head_y + dir * 62                                   -- far end of the stem
    layout_caption(s, L.t(step.key), function(h) return tail + dir * (h * 0.5 + 4) end)
end

local function refresh_texts(s)
    gui.set_text(s.skip_text, L.t("onb_skip"))
    L.fit(s.skip_text, 0.9, 190)
    gui.set_text(s.tap, L.t("onb_tap"))
end

-- locked: Free Play is still locked (the third step is only shown then)
function M.start(s, locked)
    s.steps = {}
    for _, st in ipairs(STEPS) do
        if locked or not st.when_locked then s.steps[#s.steps + 1] = st end
    end
    s.active, s.step = true, 1
    gui.set_enabled(s.root, true)
    refresh_texts(s)
    place(s)
end

function M.is_active(s) return s.active end

-- Texts (and the layout, the caption length changes) after a language change
function M.refresh(s)
    if not s.active then return end
    refresh_texts(s)
    place(s)
end

local function finish(s)
    s.active = false
    gui_compat.cancel(s.frame, gui.PROP_SCALE)
    gui_compat.cancel(s.arrow, gui.PROP_POSITION)
    gui.set_enabled(s.root, false)
    return "done"
end

-- Returns "done" when the last step was left or "Skip" was pressed, "lang" when the language node was tapped on its
-- step (the menu switches the language), nil otherwise. Call only while active.
function M.on_input(s, action_id, action)
    if action_id ~= hash("touch") or not action.pressed then return end
    if gui.pick_node(s.skip, action.x, action.y) then return finish(s) end
    local step = s.steps[s.step]
    if step.lang and gui.pick_node(gui.get_node(step.target), action.x, action.y) then return "lang" end
    s.step = s.step + 1
    if s.step > #s.steps then return finish(s) end
    place(s)
end

return M
