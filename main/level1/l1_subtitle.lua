-- l1_subtitle.lua: the subtitle panel of the Level 1 cut-ins (stage 2 l1_inset.gui_script, cutscene 2 l1_inset2.gui_script).
-- The panel of cutscene 1: same fonts, panel sprites, colours and typewriter numbers (main/intro/intro_config.lua).
-- Works on the gui script's `self` (fields sub, panel, plate, name, line, measure, chars, typing, text_w, line_key);
-- the gui needs the "intro" texture and the "bold" font.
local cfg = require "main.intro.intro_config"
local L = require "main.localization"

local M = {}
local C = cfg.C
local v3, v4 = vmath.vector3, vmath.vector4

local function set_alpha(node, a) local c = gui.get_color(node); c.w = a; gui.set_color(node, c) end

local function sprite(parent, texture, anim, color)
    local n = gui.new_box_node(v3(), v3(1, 1, 0))
    gui.set_texture(n, texture)
    gui.play_flipbook(n, anim)
    gui.set_size_mode(n, gui.SIZE_MODE_AUTO)
    if parent then gui.set_parent(n, parent, false) end
    if color then gui.set_color(n, color) end
    return n
end

local function text(parent, font, scale, color, pivot)
    local n = gui.new_text_node(v3(), "")
    gui.set_font(n, font)
    gui.set_scale(n, v3(scale, scale, 1))
    gui.set_color(n, color)
    if pivot then gui.set_pivot(n, pivot) end
    if parent then gui.set_parent(n, parent, false) end
    return n
end

function M.utf8_chars(s)
    local t = {}
    for ch in s:gmatch("[%z\1-\127\194-\244][\128-\191]*") do t[#t + 1] = ch end
    return t
end

-- The panel (no gradient, no arrow, no skip button), invisible until shown
function M.build(self, parent)
    self.sub = gui.new_box_node(v3(), v3(1, 1, 0))
    gui.set_visible(self.sub, false)
    gui.set_parent(self.sub, parent, false)
    local g = self.sub
    self.panel = sprite(g, "intro", "intro_panel", C.panel)
    gui.set_size_mode(self.panel, gui.SIZE_MODE_MANUAL)
    gui.set_slice9(self.panel, v4(16, 16, 16, 16))
    self.plate = sprite(g, "intro", "intro_panel", C.accent)
    gui.set_pivot(self.plate, gui.PIVOT_SW)
    gui.set_size_mode(self.plate, gui.SIZE_MODE_MANUAL)
    gui.set_slice9(self.plate, v4(14, 14, 14, 14))
    self.name = text(g, "bold", cfg.NAME_SCALE, C.name_text, gui.PIVOT_W)
    gui.set_outline(self.name, v4(0, 0, 0, 0))
    gui.set_shadow(self.name, v4(0, 0, 0, 0))
    self.line = text(g, "bold", cfg.TEXT_SCALE, C.text, gui.PIVOT_NW)
    gui.set_outline(self.line, C.text_outline)
    gui.set_shadow(self.line, C.text_shadow)
    gui.set_leading(self.line, cfg.TEXT_LEADING)
    for _, n in ipairs({ self.panel, self.plate, self.name, self.line }) do gui.set_inherit_alpha(n, true) end
    set_alpha(g, 0)
    self.measure = text(nil, "bold", 1, v4(0))
    gui.set_position(self.measure, v3(-9999, -9999, 0))
    gui.set_enabled(self.measure, false)
end

-- panel of width pw, height ph, centred at y = py (stage units)
function M.layout(self, pw, ph, py)
    gui.set_position(self.sub, v3(0, py, 0))
    gui.set_size(self.panel, v3(pw, ph, 0))
    local plate_x, plate_y = -pw * 0.5 + 22, ph * 0.5 - 16
    gui.set_position(self.plate, v3(plate_x, plate_y, 0))
    gui.set_position(self.name, v3(plate_x + 18, plate_y + 22, 0))
    gui.set_position(self.line, v3(-pw * 0.5 + cfg.PANEL_PAD_X, ph * 0.5 - cfg.PANEL_PAD_TOP, 0))
    self.text_w = pw - cfg.PANEL_PAD_X * 2
end

-- the panel width for a visible width vw
function M.panel_w(vw) return math.min(vw - 2 * vw * cfg.SAFE_MARGIN, cfg.PANEL_MAX_W) end

local function text_width(self, s, scale)
    gui.set_text(self.measure, s)
    local m = L.metrics(self.measure)
    return (m and m.width or #s * 30) * scale
end

-- Greedy word wrap into at most TEXT_MAX_LINES lines (lines joined with "\n" so the typewriter never reflows)
function M.wrap(self, s, max_w)
    local words = {}
    for w in s:gmatch("%S+") do words[#words + 1] = w end
    local scale = cfg.TEXT_SCALE
    while true do
        local lines, line = {}, ""
        for _, w in ipairs(words) do
            local test = line == "" and w or (line .. " " .. w)
            if line ~= "" and text_width(self, test, scale) > max_w then
                lines[#lines + 1] = line
                line = w
            else
                line = test
            end
        end
        if line ~= "" then lines[#lines + 1] = line end
        local widest = 0
        for _, l in ipairs(lines) do widest = math.max(widest, text_width(self, l, scale)) end
        if (#lines <= cfg.TEXT_MAX_LINES and widest <= max_w) or scale <= cfg.TEXT_MIN_SCALE then
            return table.concat(lines, "\n"), scale
        end
        scale = math.max(cfg.TEXT_MIN_SCALE, scale * 0.93)
    end
end

-- starts typing the line of localization key `key`
function M.say(self, key)
    self.line_key = key
    local wrapped, scale = M.wrap(self, L.t(key), self.text_w)
    gui.set_scale(self.line, v3(scale, scale, 1))
    self.chars = M.utf8_chars(wrapped)
    self.shown, self.typed, self.typing = 0, 0, true
    gui.set_text(self.line, "")
end

function M.update(self, dt)
    if not self.typing then return end
    self.shown = self.shown + cfg.TYPE_CPS * dt
    self.typed = math.min(#self.chars, math.floor(self.shown))
    gui.set_text(self.line, table.concat(self.chars, "", 1, self.typed))
    if self.typed >= #self.chars then self.typing = false end
end

-- speaker name (+ the line on screen in a new language, shown complete)
function M.refresh(self, speaker_key)
    gui.set_text(self.name, L.t(speaker_key))
    local m = L.metrics(self.name)
    gui.set_size(self.plate, v3((m and m.width or 120) * cfg.NAME_SCALE + 36, 44, 0))
    if self.chars and self.line_key then
        M.say(self, self.line_key)
        self.typed, self.typing = #self.chars, false
        gui.set_text(self.line, table.concat(self.chars))
    end
end

function M.clear(self)
    self.chars, self.typing, self.line_key = nil, false, nil
    gui.set_text(self.line, "")
    set_alpha(self.sub, 0)
end

function M.fade(self, a, t)
    gui.animate(self.sub, "color.w", a, a > 0 and gui.EASING_OUTQUAD or gui.EASING_INQUAD, t)
end

return M
