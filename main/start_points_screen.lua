-- start_points_screen.lua: test-mode "where to start" screen of the main menu (used from menu.gui_script).
-- Built in code like settings_screen.lua, one button per entry of main/start_points.lua.
-- The menu creates it only when common/test_config.lua TEST_MODE is on; otherwise it does not exist at all.
local L = require "main.localization"
local start_points = require "main.start_points"

local M = {}

local CX, CY = 360, 640   -- screen centre in GUI units (720x1280)
local TEXT_DARK = vmath.vector4(0.20, 0.25, 0.42, 1)
local TEXT_OFF = vmath.vector4(0.45, 0.48, 0.48, 0.7)
local BTN_COLOR = vmath.vector4(0.68, 0.78, 0.94, 1)
local BTN_OFF = vmath.vector4(0.80, 0.82, 0.82, 0.55)

local function new_box(pos, size, color, parent)
    local n = gui.new_box_node(pos, size)
    gui.set_color(n, color)
    gui.set_inherit_alpha(n, true)
    if parent then gui.set_parent(n, parent, true) end
    return n
end

-- local_pos: pos is relative to the parent (button labels); otherwise pos is in screen coordinates
local function new_text(pos, text, scale, color, parent, local_pos)
    local n = gui.new_text_node(pos, text)
    gui.set_font(n, "system_font")
    gui.set_color(n, color)
    gui.set_scale(n, vmath.vector3(scale, scale, 1))
    gui.set_inherit_alpha(n, true)
    if parent then gui.set_parent(n, parent, not local_pos) end
    return n
end

function M.create()
    local s = { visible = false, active = nil, buttons = {} }

    -- 3x the design size: the backdrop still covers the extra bands of tall or wide screens
    s.root = new_box(vmath.vector3(CX, CY, 0), vmath.vector3(720 * 3, 1280 * 3, 0), vmath.vector4(0.97, 0.96, 0.94, 1))
    s.title = new_text(vmath.vector3(CX, 1160, 0), "", 1.8, TEXT_DARK, s.root)

    local start_y = 1045
    local step_y = 96
    local btn_w, btn_h = 560, 78
    for i, p in ipairs(start_points.POINTS) do
        local pos = vmath.vector3(CX, start_y - (i - 1) * step_y, 0)
        local b = new_box(pos, vmath.vector3(btn_w, btn_h, 0), p.available and BTN_COLOR or BTN_OFF, s.root)
        -- children: scale with the button
        local t = new_text(vmath.vector3(0, p.available and 0 or 10, 0), "", 1.05, p.available and TEXT_DARK or TEXT_OFF, b, true)
        local soon = new_text(vmath.vector3(0, -22, 0), "", 0.75, TEXT_OFF, b, true)
        gui.set_enabled(soon, not p.available)
        s.buttons[p.id] = { node = b, text = t, soon = soon, point = p }
    end
    -- "Reset progress": back to a first launch (progression.reset), handled by the menu
    local reset = new_box(vmath.vector3(CX, 310, 0), vmath.vector3(440, 70, 0), vmath.vector4(0.94, 0.70, 0.66, 1), s.root)
    s.buttons.reset = { node = reset, action = "reset", text = new_text(vmath.vector3(0, 0, 0), "", 1.05, TEXT_DARK, reset, true) }
    local back = new_box(vmath.vector3(CX, 210, 0), vmath.vector3(340, 76, 0), BTN_COLOR, s.root)
    s.buttons.back = { node = back, text = new_text(vmath.vector3(0, 0, 0), "", 1.2, TEXT_DARK, back, true) }

    gui.set_enabled(s.root, false)
    return s
end

-- Texts for the current language (call after create() and on language change)
function M.refresh(s)
    gui.set_text(s.title, L.t("start_title"))
    L.fit(s.title, 1.8, 640)
    for _, b in pairs(s.buttons) do
        if b.point then
            gui.set_text(b.text, L.t(b.point.label))
            L.fit(b.text, 1.05, 520)
            gui.set_text(b.soon, L.t("menu_soon"))
        end
    end
    gui.set_text(s.buttons.back.text, L.t("common_back"))
    L.fit(s.buttons.back.text, 1.2, 300)
    gui.set_text(s.buttons.reset.text, L.t("test_reset_progress"))
    L.fit(s.buttons.reset.text, 1.05, 400)
end

function M.show(s)
    s.visible = true
    s.active = nil
    gui.set_enabled(s.root, true)
    M.refresh(s)
end

function M.hide(s)
    s.visible = false
    s.active = nil
    gui.set_enabled(s.root, false)
end

function M.is_visible(s) return s.visible end

-- Returns "back" when the screen was closed, or the chosen start_points entry. Call only while visible.
function M.on_input(s, action_id, action)
    if action.pressed and action_id == hash("skin_back") then   -- Esc
        M.hide(s)
        return "back"
    end
    if action_id ~= hash("touch") then return end

    if action.pressed then
        for id, b in pairs(s.buttons) do
            local closed = b.point and not b.point.available   -- no feedback at all
            if not closed and gui.pick_node(b.node, action.x, action.y) then
                s.active = id
                gui.animate(b.node, gui.PROP_SCALE, vmath.vector3(0.9, 0.9, 1), gui.EASING_OUTQUAD, 0.08)
                break
            end
        end
    end
    -- not elseif: a quick tap delivers pressed and released in the same frame
    if action.released and s.active then
        local b = s.buttons[s.active]
        s.active = nil
        gui.animate(b.node, gui.PROP_SCALE, vmath.vector3(1, 1, 1), gui.EASING_OUTBACK, 0.35)
        if gui.pick_node(b.node, action.x, action.y) then
            M.hide(s)
            return b.point or b.action or "back"
        end
    end
end

return M
