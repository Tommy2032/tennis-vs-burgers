-- ui_style.lua: the look of the pixel UI in ONE place - palette and the node builders shared by the main menu and the
-- Skin shop (brand 7om32: lime #A6E22E, white, yellow-orange #FFB02E, dark #1C1F24 / #2A2F36).
-- The art lives in main/menu/menu_pixel.atlas (tools/render_menu_pixel.js); every sprite uses the nearest-filter
-- material "pixel" declared in menu.gui. Nodes built here are for screens created in code inside menu.gui.
local gui_compat = require "main.gui_compat"

local M = {}

-- ---------------------------------------------------------------- palette
local function rgb(hex, a)
    return vmath.vector4(tonumber(hex:sub(2, 3), 16) / 255, tonumber(hex:sub(4, 5), 16) / 255, tonumber(hex:sub(6, 7), 16) / 255, a or 1)
end
M.rgb = rgb

M.LIME      = rgb("#A6E22E")   -- main accent
M.LIME_D    = rgb("#6E9A1A")
M.LIME_L    = rgb("#D6F58A")
M.WHITE     = rgb("#FFFFFF")   -- text
M.YEL       = rgb("#FFB02E")   -- secondary accent (Free Play, NEW)
M.YEL_D     = rgb("#C97E0C")
M.INK       = rgb("#0B0C0E")   -- outlines and hard shadows
M.DARK      = rgb("#1C1F24")
M.DARK2     = rgb("#2A2F36")   -- panels
M.DARK3     = rgb("#3A414A")
M.TEXT_DARK = rgb("#14171B")   -- text on lime / yellow / white fills
M.GREY      = rgb("#9EA6AD")   -- locked texts and icons
M.GREY_FILL = rgb("#3A4147")   -- locked button fill
M.BG        = rgb("#0F1216")   -- menu backdrop
M.SHADOW_A  = 0.85             -- alpha of the hard drop shadow

-- ---------------------------------------------------------------- metrics
M.FONT = "system_font"
M.SHADOW_PX = 5                -- face sits this far above its shadow
M.PRESS_PX = 4                 -- ... and drops this far on press (the shadow is hidden under the face)
M.PILL_IMAGE = "pill"          -- 40x40 pill with 4 px steps, 9-sliced by 16
M.PILL_SLICE = 16
M.MATERIAL = "pixel"
M.ATLAS = "mpix"

function M.with_alpha(color, a)
    return vmath.vector4(color.x, color.y, color.z, a)
end

-- ---------------------------------------------------------------- node builders (parent-relative)
local function attach(n, parent)
    gui.set_inherit_alpha(n, false)
    if parent then gui.set_parent(n, parent, false) end
    return n
end

function M.box(parent, pos, size, color)
    local n = gui.new_box_node(pos, vmath.vector3(size.x, size.y, 0))
    gui.set_color(n, color)
    return attach(n, parent)
end

-- Pixel sprite: atlas image id of menu_pixel.atlas, nearest filtering. `size` is the on-screen size.
function M.sprite(parent, pos, size, image, color)
    local n = gui.new_box_node(pos, vmath.vector3(size.x, size.y, 0))
    gui.set_texture(n, M.ATLAS)
    gui.play_flipbook(n, hash(image))
    gui.set_material(n, M.MATERIAL)
    gui.set_color(n, color or M.WHITE)
    return attach(n, parent)
end

function M.set_image(node, image, size)
    gui.play_flipbook(node, hash(image))
    if size then gui.set_size(node, vmath.vector3(size.x, size.y, 0)) end
end

-- 9-sliced pixel pill / panel (rounded stepped corners)
function M.panel(parent, pos, size, color)
    local n = gui.new_box_node(pos, vmath.vector3(size.x, size.y, 0))
    gui.set_texture(n, M.ATLAS)
    gui.play_flipbook(n, hash(M.PILL_IMAGE))
    gui.set_slice9(n, vmath.vector4(M.PILL_SLICE, M.PILL_SLICE, M.PILL_SLICE, M.PILL_SLICE))
    gui.set_material(n, M.MATERIAL)
    gui.set_color(n, color)
    return attach(n, parent)
end

function M.text(parent, pos, str, scale, color)
    local n = gui.new_text_node(pos, str or "")
    gui.set_font(n, M.FONT)
    gui.set_color(n, color or M.WHITE)
    gui.set_scale(n, vmath.vector3(scale, scale, 1))
    return attach(n, parent)
end

-- ---------------------------------------------------------------- pill button
-- Same build as the menu buttons: hard shadow > outline pill ("face", the node to pick) > fill pill > label.
-- opts: outline (default INK), shadow_px, label (text), label_scale, label_color
-- Returns { shadow, face, fill, text, lift }.
function M.button(parent, pos, size, fill_color, opts)
    opts = opts or {}
    local lift = opts.shadow_px or M.SHADOW_PX
    local b = { lift = lift }
    b.shadow = M.panel(parent, pos, size, M.with_alpha(M.INK, M.SHADOW_A))
    b.face = M.panel(b.shadow, vmath.vector3(0, lift, 0), size, opts.outline or M.INK)
    b.fill = M.panel(b.face, vmath.vector3(0, 0, 0), vmath.vector3(size.x - 8, size.y - 8, 0), fill_color)
    b.text = M.text(b.fill, vmath.vector3(0, 0, 0), opts.label or "", opts.label_scale or 1.3, opts.label_color or M.TEXT_DARK)
    return b
end

-- Press effect: the face drops onto the shadow and hides it
function M.press(b)
    gui_compat.cancel(b.face, "position")
    gui.animate(b.face, "position.y", b.lift - M.PRESS_PX, gui.EASING_OUTQUAD, 0.05)
    gui.set_color(b.shadow, M.with_alpha(M.INK, 0))
end

function M.release(b)
    gui_compat.cancel(b.face, "position")
    gui.animate(b.face, "position.y", b.lift, gui.EASING_OUTBACK, 0.25)
    gui.set_color(b.shadow, M.with_alpha(M.INK, M.SHADOW_A))
end

return M
