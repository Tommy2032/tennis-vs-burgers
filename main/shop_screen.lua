-- shop_screen.lua: "Shop" screen of the main menu (used from menu.gui_script), same style as skin_screen.lua.
-- For now a single "Skins" button that opens the skin selector; more shop sections go next to it.
local L = require "main.localization"

local M = {}

local CX, CY = 360, 640
local TEXT_DARK = vmath.vector4(0.20, 0.25, 0.42, 1)
local BTN_COLOR = vmath.vector4(0.68, 0.78, 0.94, 1)
local BTN_SKINS = vmath.vector4(0.68, 0.88, 0.80, 1)

local function new_box(pos, size, color, parent)
    local n = gui.new_box_node(pos, size)
    gui.set_color(n, color)
    gui.set_inherit_alpha(n, true)
    if parent then gui.set_parent(n, parent, true) end
    return n
end

local function new_text(pos, text, scale, color, parent)
    local n = gui.new_text_node(pos, text)
    gui.set_font(n, "system_font")
    gui.set_color(n, color)
    gui.set_scale(n, vmath.vector3(scale, scale, 1))
    gui.set_inherit_alpha(n, true)
    if parent then gui.set_parent(n, parent, true) end
    return n
end

function M.create()
    local s = { visible = false, active = nil, buttons = {} }
    s.root = new_box(vmath.vector3(CX, CY, 0), vmath.vector3(720 * 3, 1280 * 3, 0), vmath.vector4(0.97, 0.96, 0.94, 1))
    s.title = new_text(vmath.vector3(CX, 1110, 0), "", 2.2, TEXT_DARK, s.root)

    local function button(id, pos, size, color, scale)
        local b = new_box(pos, size, color, s.root)
        local t = new_text(pos, "", scale, TEXT_DARK, b)
        s.buttons[id] = { node = b, text = t, scale = scale }
    end
    button("skins", vmath.vector3(CX, 720, 0), vmath.vector3(440, 160, 0), BTN_SKINS, 1.8)
    button("back", vmath.vector3(CX, 180, 0), vmath.vector3(340, 100, 0), BTN_COLOR, 1.3)

    gui.set_enabled(s.root, false)
    return s
end

local function refresh(s)
    gui.set_text(s.title, L.t("menu_shop"))
    gui.set_text(s.buttons.skins.text, L.t("shop_skins"))
    gui.set_text(s.buttons.back.text, L.t("common_back"))
    L.fit(s.buttons.skins.text, 1.8, 400)
    L.fit(s.buttons.back.text, 1.3, 300)
end

function M.show(s)
    s.visible = true
    s.active = nil
    gui.set_enabled(s.root, true)
    refresh(s)
end

function M.refresh(s)
    if s.visible then refresh(s) end
end

function M.hide(s)
    s.visible = false
    s.active = nil
    gui.set_enabled(s.root, false)
end

function M.is_visible(s) return s.visible end

-- Returns "skins" (open the skin selector; the shop hides) or "back" (closed). Call only while visible.
function M.on_input(s, action_id, action)
    if action.pressed then   -- keyboard
        if action_id == hash("skin_ok") then M.hide(s) return "skins"
        elseif action_id == hash("skin_back") then M.hide(s) return "back" end
    end
    if action_id ~= hash("touch") then return end

    if action.pressed then
        for id, b in pairs(s.buttons) do
            if gui.pick_node(b.node, action.x, action.y) then
                s.active = id
                gui.animate(b.node, gui.PROP_SCALE, vmath.vector3(0.9, 0.9, 1), gui.EASING_OUTQUAD, 0.08)
                break
            end
        end
    end
    -- not elseif: a quick tap delivers pressed and released in the same frame
    if action.released and s.active then
        local b = s.buttons[s.active]
        local id = s.active
        s.active = nil
        gui.animate(b.node, gui.PROP_SCALE, vmath.vector3(1, 1, 1), gui.EASING_OUTBACK, 0.35)
        if gui.pick_node(b.node, action.x, action.y) then
            M.hide(s)
            return id
        end
    end
end

return M
