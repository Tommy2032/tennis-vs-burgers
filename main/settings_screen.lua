-- settings_screen.lua: "Settings" screen of the main menu (used from menu.gui_script).
-- Built in code like skin_screen.lua. Options: the language, and "Replay intro" (returned as "replay_intro").
--
-- Hidden from the UI (code and saved values are kept, defaults apply): none had a screen before.
-- The music button on the main menu is not part of this screen and stays where it was.
local L = require "main.localization"

local M = {}

local CX, CY = 360, 640   -- screen centre in GUI units (720x1280)
local TEXT_DARK = vmath.vector4(0.20, 0.25, 0.42, 1)
local BTN_COLOR = vmath.vector4(0.68, 0.78, 0.94, 1)
local BTN_ON = vmath.vector4(0.68, 0.88, 0.80, 1)
local BTN_OFF = vmath.vector4(0.83, 0.85, 0.88, 1)

-- Language names are always shown in their own language
local LANG_NAMES = { en = "English", ru = "Русский" }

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

    -- 3x the design size: the backdrop still covers the extra bands of tall or wide screens
    s.root = new_box(vmath.vector3(CX, CY, 0), vmath.vector3(720 * 3, 1280 * 3, 0), vmath.vector4(0.97, 0.96, 0.94, 1))
    s.title = new_text(vmath.vector3(CX, 1110, 0), "", 2.2, TEXT_DARK, s.root)
    s.lang_label = new_text(vmath.vector3(CX, 800, 0), "", 1.4, vmath.vector4(0.58, 0.62, 0.68, 1), s.root)

    local function button(id, pos, size, label, color)
        local b = new_box(pos, size, color, s.root)
        local t = new_text(pos, label, 1.3, TEXT_DARK, b)   -- child: scales with the button
        s.buttons[id] = { node = b, text = t }
    end
    for i, lang in ipairs(L.LANGUAGES) do
        button("lang_" .. lang, vmath.vector3(CX, 700 - (i - 1) * 130, 0), vmath.vector3(400, 100, 0), LANG_NAMES[lang], BTN_COLOR)
    end
    button("replay_intro", vmath.vector3(CX, 380, 0), vmath.vector3(460, 100, 0), "", BTN_OFF)   -- plays the story intro again
    button("back", vmath.vector3(CX, 180, 0), vmath.vector3(340, 100, 0), "", BTN_COLOR)

    gui.set_enabled(s.root, false)
    return s
end

-- Texts and highlighting for the current language (call after create() and on language change)
function M.refresh(s)
    gui.set_text(s.title, L.t("settings_title"))
    gui.set_text(s.lang_label, L.t("settings_lang"))
    gui.set_text(s.buttons.back.text, L.t("common_back"))
    gui.set_text(s.buttons.replay_intro.text, L.t("settings_replay_intro"))
    L.fit(s.buttons.replay_intro.text, 1.1, 420)
    local current = L.get_language()
    for _, lang in ipairs(L.LANGUAGES) do
        gui.set_color(s.buttons["lang_" .. lang].node, lang == current and BTN_ON or BTN_COLOR)
    end
    L.fit(s.title, 2.2, 640)
    L.fit(s.buttons.back.text, 1.3, 300)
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

local function press(id, s)
    if id == "back" then
        M.hide(s)
        return "back"
    end
    if id == "replay_intro" then
        M.hide(s)
        return "replay_intro"   -- the menu fades out and the loader plays the intro
    end
    local lang = id:match("^lang_(%a+)$")
    if lang then
        L.set_language(lang)   -- subscribers (the menu) get "language_changed" and refresh
        M.refresh(s)
    end
end

-- Returns "back" when the screen was closed, "replay_intro" for the intro button. Call only while visible.
function M.on_input(s, action_id, action)
    if action.pressed and action_id == hash("skin_back") then return press("back", s) end   -- Esc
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
        if gui.pick_node(b.node, action.x, action.y) then return press(id, s) end
    end
end

return M
