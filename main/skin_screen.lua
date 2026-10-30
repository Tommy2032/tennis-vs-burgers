-- skin_screen.lua: "Skins" shop of the main menu (used from menu.gui_script), in the pixel style of the menu
-- (palette and node builders: main/ui_style.lua, sprites: main/menu/menu_pixel.atlas, drawn by tools/render_menu_pixel.js).
-- Builds its nodes once in the menu GUI (hidden), so nothing lives outside the menu collection:
-- leaving the menu unloads the GUI together with the preview and its animations.
--
-- One big card per page (the preview needs the room at 203x360): swipe, the pixel arrows or the keys switch the page,
-- the dots show the position. Any number of skins works: the dots are built from skins.get_list().
-- Only the look lives here: unlocking and selecting are skins.lua / progression.lua, the save key `skins_seen` only
-- drives the "NEW" badge (skins.is_new / skins.mark_seen).
local skins = require "main.skins"
local L = require "main.localization"
local progression = require "main.progression"
local style = require "main.ui_style"
local art = require "main.shop_art"
local gui_compat = require "main.gui_compat"

local M = {}

local V3 = vmath.vector3
local function v3(x, y) return V3(x, y, 0) end

-- layout, GUI units (720x1280, origin = screen centre)
local HEADER_Y = 505
local TITLE_PX = 8                      -- screen px per art pixel of the header
local CARD_W, CARD_H, CARD_Y = 580, 700, 40
local NAV_Y = -420                      -- arrows and dots
local DOT = 20
local DOT_STEP = 46
local BAR_W, BAR_H = 440, 40
local COND_SCALE = 0.95                -- condition text: wraps to two lines in long languages
local SWIPE_UNITS = 70                  -- drag distance that turns the page
local DRAG_START = 14
local SPARK_SECONDS = 3.5               -- how long the "new skin" sparkles run

-- positions inside the card (origin = card centre)
local PREVIEW_Y, PREVIEW_SIZE = 219, 400
local STAGE_Y = 45
local NAME_Y = -45
local MODE_TAG_Y = -92
local BTN_Y = -200
local COND_Y, BAR_Y, PROG_Y = -142, -218, -280

local LOCKED_STAGE = style.rgb("#5F686F")
local SILHOUETTE = style.rgb("#07080A")
local GLOW = style.with_alpha(style.LIME, 0.35)
local GLOW_NEW = style.with_alpha(style.YEL, 0.3)

local function art_size(image, px)
    return v3(art[image][1] * px, art[image][2] * px)
end

local function set_enabled(node, enabled)
    gui.set_enabled(node, enabled)
end

-- ---------------------------------------------------------------- build
local function new_button(s, id, parent, pos, size, outline, image)
    local b = style.button(parent, pos, size, style.DARK2, { outline = outline })
    gui.set_enabled(b.text, false)
    local icon = style.sprite(b.fill, v3(0, 0), art_size(image, 5), image, style.WHITE)
    s.btn[id] = { b = b, enabled = true, icon = icon, outline = outline }
end

local function set_btn_enabled(btn, enabled)
    btn.enabled = enabled
    gui.set_color(btn.b.face, enabled and btn.outline or style.DARK3)
    gui.set_color(btn.icon, enabled and style.WHITE or style.with_alpha(style.GREY, 0.45))
end

function M.create()
    local s = { visible = false, index = 1, active = nil, btn = {}, dots = {}, sparks = {} }

    -- backdrop: the menu's dark sky with the calm pixel horizon (no drifting stars)
    s.bg = style.box(nil, v3(360, 640), v3(720, 1280), style.BG)
    gui.set_adjust_mode(s.bg, gui.ADJUST_STRETCH)
    local art_bg = style.sprite(s.bg, v3(0, 0), v3(720, 1280), "bg_art", style.WHITE)
    gui.set_adjust_mode(art_bg, gui.ADJUST_ZOOM)
    local stars = style.sprite(s.bg, v3(0, 0), v3(720, 1280), "bg_stars", style.with_alpha(style.WHITE, 0.8))
    gui.set_adjust_mode(stars, gui.ADJUST_ZOOM)

    -- everything else hangs on a transparent full-size container (a size-0 parent breaks the layout fit)
    s.root = style.box(nil, v3(360, 640), v3(720, 1280), style.with_alpha(style.WHITE, 0))
    s.probe = style.box(s.root, v3(100, 0), v3(1, 1), style.with_alpha(style.WHITE, 0))   -- gui -> screen px scale

    s.title = style.sprite(s.root, v3(0, HEADER_Y), art_size("shop_title_en", TITLE_PX), "shop_title_en", style.WHITE)
    new_button(s, "back", s.root, v3(-262, HEADER_Y - 4), v3(124, 84), style.LIME, "icon_arrow_l")

    -- the page: card + everything on it, slides and pops as one
    s.page = style.box(s.root, v3(0, CARD_Y), v3(720, 1280), style.with_alpha(style.WHITE, 0))
    local page = s.page
    s.glow = style.panel(page, v3(0, 0), v3(CARD_W + 36, CARD_H + 36), GLOW)
    style.panel(page, v3(0, 0), v3(CARD_W, CARD_H), style.INK)
    s.frame = style.panel(page, v3(0, 0), v3(CARD_W - 8, CARD_H - 8), style.DARK3)
    style.panel(page, v3(0, 0), v3(CARD_W - 24, CARD_H - 24), style.DARK2)

    s.stage = style.sprite(page, v3(0, STAGE_Y), art_size("shop_stage", 5), "shop_stage", style.WHITE)
    s.ground = style.sprite(page, v3(0, STAGE_Y + 6), art_size("shop_shadow", 5), "shop_shadow", style.with_alpha(style.LIME_D, 0.8))
    s.preview = gui.new_box_node(v3(0, PREVIEW_Y), v3(PREVIEW_SIZE, PREVIEW_SIZE))
    gui.set_parent(s.preview, page, false)
    gui.set_inherit_alpha(s.preview, false)
    s.lock = style.sprite(page, v3(0, PREVIEW_Y - 10), art_size("icon_lock", 7), "icon_lock", style.WHITE)

    s.name = style.text(page, v3(0, NAME_Y), "", 1.7, style.WHITE)
    s.mode_tag = style.text(page, v3(0, MODE_TAG_Y), "", 0.95, style.LIME)

    -- locked: condition (wraps to two lines), pixel progress bar, "143 / 250 m"
    s.cond = style.text(page, v3(0, COND_Y), "", COND_SCALE, style.WHITE)
    gui.set_line_break(s.cond, true)
    gui.set_size(s.cond, v3(500 / COND_SCALE, 80))
    s.bar = style.box(page, v3(0, BAR_Y), v3(BAR_W, BAR_H), style.WHITE)
    local inner = style.box(s.bar, v3(0, 0), v3(BAR_W - 8, BAR_H - 8), style.DARK)
    s.fill = style.box(inner, v3(-(BAR_W - 8) / 2, 0), v3(0, BAR_H - 8), style.LIME)
    gui.set_pivot(s.fill, gui.PIVOT_W)
    s.sheen = style.box(s.fill, v3(0, (BAR_H - 8) / 2 - 4), v3(0, 6), style.LIME_L)
    gui.set_pivot(s.sheen, gui.PIVOT_W)
    for i = 1, 3 do   -- quarter ticks
        style.box(inner, v3(-(BAR_W - 8) / 2 + (BAR_W - 8) * i / 4 - 2, 0), v3(4, BAR_H - 8), style.with_alpha(style.DARK, 0.9))
    end
    s.prog = style.text(page, v3(0, PROG_Y), "", 1.05, style.WHITE)

    -- unlocked, not selected: lime SELECT button
    local select_b = style.button(page, v3(0, BTN_Y), v3(400, 96), style.LIME, { label_scale = 1.3 })
    s.btn.select = { b = select_b, enabled = true, outline = style.INK }

    -- selected: flat yellow-orange badge "SELECTED v"
    s.sel_out = style.panel(page, v3(0, BTN_Y + 4), v3(400, 96), style.INK)
    s.sel_fill = style.panel(s.sel_out, v3(0, 0), v3(392 - 0, 88), style.YEL)
    s.sel_text = style.text(s.sel_fill, v3(0, 0), "", 1.2, style.TEXT_DARK)
    s.sel_check = style.sprite(s.sel_fill, v3(0, 0), art_size("icon_check", 5), "icon_check", style.TEXT_DARK)

    -- NEW badge over the top-right corner of the card
    s.new_out = style.panel(page, v3(190, CARD_H / 2 - 4), v3(160, 64), style.INK)
    local new_fill = style.panel(s.new_out, v3(0, 0), v3(152, 56), style.YEL)
    s.new_text = style.text(new_fill, v3(0, 0), "", 1.05, style.TEXT_DARK)

    -- sparkles of a newly unlocked skin
    local SPARKS = {
        { -125, 270, "icon_spark", 8, style.YEL }, { 140, 230, "icon_spark_s", 9, style.WHITE },
        { -160, 130, "icon_spark_s", 9, style.LIME }, { 155, 110, "icon_spark", 7, style.YEL },
        { 10, 310, "icon_spark_s", 8, style.WHITE },
    }
    for _, sp in ipairs(SPARKS) do
        local n = style.sprite(page, v3(sp[1], sp[2]), art_size(sp[3], sp[4]), sp[3], sp[5])
        gui.set_enabled(n, false)
        s.sparks[#s.sparks + 1] = n
    end

    -- navigation: arrows with the dots between them
    new_button(s, "left", s.root, v3(-200, NAV_Y), v3(124, 84), style.LIME, "icon_arrow_l")
    new_button(s, "right", s.root, v3(200, NAV_Y), v3(124, 84), style.LIME, "icon_arrow_r")
    local n = #skins.get_list()
    for i = 1, n do
        s.dots[i] = style.box(s.root, v3((i - (n + 1) / 2) * DOT_STEP, NAV_Y + 2), v3(DOT, DOT), style.DARK3)
    end

    gui.set_enabled(s.bg, false)
    gui.set_enabled(s.root, false)
    return s
end

-- ---------------------------------------------------------------- animation helpers
-- The card's glow: lime and steady-ish while selected, a short yellow-orange pulse while the NEW sparkles run
local function refresh_glow(s)
    gui_compat.cancel(s.glow, "color")
    local on = s.chosen or s.sparkling
    set_enabled(s.glow, on)
    if on then
        gui.set_color(s.glow, s.chosen and GLOW or GLOW_NEW)
        gui.animate(s.glow, "color.w", s.chosen and 0.7 or 0.8, gui.EASING_INOUTSINE, s.chosen and 0.8 or 0.35, 0, nil, gui.PLAYBACK_LOOP_PINGPONG)
    end
end

local function stop_sparks(s)
    s.sparkling = false
    refresh_glow(s)
    if s.spark_timer then timer.cancel(s.spark_timer); s.spark_timer = nil end
    for _, n in ipairs(s.sparks) do
        gui_compat.cancel(n, "color")
        gui_compat.cancel(n, "scale")
        gui.set_enabled(n, false)
    end
end

local function start_sparks(s, seconds)
    stop_sparks(s)
    s.sparkling = true
    refresh_glow(s)
    for i, n in ipairs(s.sparks) do
        local c = gui.get_color(n)
        gui.set_enabled(n, true)
        gui.set_color(n, vmath.vector4(c.x, c.y, c.z, 0))
        gui.set_scale(n, vmath.vector3(0.5, 0.5, 1))
        gui.animate(n, "color.w", 1, gui.EASING_INOUTSINE, 0.35 + 0.06 * i, 0.1 * i, nil, gui.PLAYBACK_LOOP_PINGPONG)
        gui.animate(n, "scale", vmath.vector3(1.25, 1.25, 1), gui.EASING_INOUTSINE, 0.5 + 0.06 * i, 0.1 * i, nil, gui.PLAYBACK_LOOP_PINGPONG)
    end
    s.spark_timer = timer.delay(seconds, false, function()
        s.spark_timer = nil
        stop_sparks(s)
    end)
end

local function pop(s)
    gui_compat.cancel(s.page, "scale")
    gui.set_scale(s.page, V3(0.94, 0.94, 1))
    gui.animate(s.page, gui.PROP_SCALE, V3(1, 1, 1), gui.EASING_OUTBACK, 0.3)
end

local function slide_in(s, dir)
    gui_compat.cancel(s.page, "position")
    gui.set_position(s.page, v3(dir * 360, CARD_Y))
    gui.animate(s.page, "position.x", 0, gui.EASING_OUTCUBIC, 0.22)
end

-- ---------------------------------------------------------------- page state
local function current_skin(s) return skins.get_list()[s.index] end

local function set_bar(s, ratio)
    local w = (BAR_W - 8) * math.max(0, math.min(1, ratio))
    gui.set_size(s.fill, v3(w, BAR_H - 8))
    gui.set_size(s.sheen, v3(w, 6))
    gui.set_position(s.sheen, v3(w / 2, (BAR_H - 8) / 2 - 4))
    gui.set_pivot(s.sheen, gui.PIVOT_CENTER)
end

local function apply(s)
    local list = skins.get_list()
    local skin = list[s.index]
    local unlocked = skins.is_unlocked(skin.id)
    local chosen = skins.get_equipped_id() == skin.id
    local is_new = skins.is_new(skin.id)

    -- header + names
    gui.play_flipbook(s.title, hash(L.get_language() == "ru" and "shop_title_ru" or "shop_title_en"))
    gui.set_size(s.title, art_size(L.get_language() == "ru" and "shop_title_ru" or "shop_title_en", TITLE_PX))
    gui.set_text(s.name, L.t(skin.name_key))
    L.fit(s.name, 1.7, 480)

    -- mode availability: Tom is playable in both Story and Free Play; others are Free Play only
    local is_tom = skin.id == "tom"
    gui.set_text(s.mode_tag, L.t(is_tom and "skin_mode_all" or "skin_mode_free"))
    gui.set_color(s.mode_tag, is_tom and style.LIME or (unlocked and style.YEL or style.with_alpha(style.YEL, 0.65)))
    L.fit(s.mode_tag, 0.95, 480)

    -- preview: the skin's idle animation; a dark silhouette while locked
    gui.set_texture(s.preview, skin.gui_texture)
    gui.play_flipbook(s.preview, hash(skins.PREVIEW_ANIM))
    gui.set_color(s.preview, unlocked and style.WHITE or SILHOUETTE)
    gui.set_color(s.stage, unlocked and style.WHITE or LOCKED_STAGE)
    gui.set_color(s.ground, unlocked and style.with_alpha(style.LIME_D, 0.8) or style.with_alpha(style.INK, 0.6))
    set_enabled(s.lock, not unlocked)

    -- frame: lime and glowing when selected
    gui.set_color(s.frame, chosen and style.LIME or style.DARK3)
    s.chosen = chosen
    refresh_glow(s)

    -- bottom of the card
    local can_select = unlocked and not chosen
    set_enabled(s.btn.select.b.shadow, can_select)
    s.btn.select.enabled = can_select
    gui.set_text(s.btn.select.b.text, L.t("skin_select"))
    L.fit(s.btn.select.b.text, 1.3, 330)

    set_enabled(s.sel_out, chosen)
    if chosen then
        gui.set_text(s.sel_text, L.t("skin_selected"))
        local sc = L.fit(s.sel_text, 1.2, 270)
        local m = L.metrics(s.sel_text)
        local tw = (m and m.width or 200) * sc
        local icon_w = art["icon_check"][1] * 5
        local total = tw + 16 + icon_w
        gui.set_position(s.sel_text, v3(-total / 2 + tw / 2, 0))
        gui.set_position(s.sel_check, v3(total / 2 - icon_w / 2, 2))
    end

    local need = progression.threshold(skin.id)
    local locked_info = not unlocked
    set_enabled(s.cond, locked_info)
    set_enabled(s.bar, locked_info and need ~= nil)
    set_enabled(s.prog, locked_info and need ~= nil)
    if locked_info then
        if need then
            local best = math.min(progression.best_distance(), need)
            gui.set_text(s.cond, L.t("skin_unlock_cond", { m = need }))
            gui.set_text(s.prog, L.t("shop_progress", { best = best, m = need }))
            L.fit(s.prog, 1.05, 440)
            set_bar(s, best / need)
        else
            gui.set_text(s.cond, L.t("skin_locked_hint"))
        end
    end

    -- NEW: pulsing badge + sparkles until the skin was looked at
    gui_compat.cancel(s.new_out, "scale")
    gui.set_scale(s.new_out, V3(1, 1, 1))
    set_enabled(s.new_out, is_new)
    if is_new then
        gui.set_text(s.new_text, L.t("shop_new"))
        L.fit(s.new_text, 1.05, 120)
        gui.animate(s.new_out, gui.PROP_SCALE, V3(1.12, 1.12, 1), gui.EASING_INOUTSINE, 0.4, 0, nil, gui.PLAYBACK_LOOP_PINGPONG)
    else
        stop_sparks(s)
    end

    -- arrows and dots
    local n = #list
    set_btn_enabled(s.btn.left, s.index > 1)
    set_btn_enabled(s.btn.right, s.index < n)
    for i, dot in ipairs(s.dots) do
        local active = i == s.index
        local color = active and style.LIME or (skins.is_new(list[i].id) and style.YEL or style.DARK3)
        gui.set_color(dot, color)
        gui.set_scale(dot, active and V3(1.3, 1.3, 1) or V3(1, 1, 1))
    end
    return is_new
end

-- The card being left counts as seen
local function leave_page(s)
    local skin = current_skin(s)
    if skin then skins.mark_seen(skin.id) end
end

local function show_page(s, index, dir)
    local n = #skins.get_list()
    index = math.max(1, math.min(n, index))
    if index ~= s.index then
        leave_page(s)
        s.index = index
    end
    local is_new = apply(s)
    if dir then slide_in(s, dir) end
    if is_new then start_sparks(s, SPARK_SECONDS) end
end

-- ---------------------------------------------------------------- public
function M.show(s)
    s.visible = true
    s.active, s.touch = nil, nil
    gui.set_enabled(s.bg, true)
    gui.set_enabled(s.root, true)
    gui_compat.cancel(s.page, "scale")
    gui.set_scale(s.page, V3(1, 1, 1))
    -- open on the first skin with a NEW badge, else on the current one
    local start
    for i, sk in ipairs(skins.get_list()) do
        if not start and skins.is_new(sk.id) then start = i end
    end
    if not start then
        start = 1
        for i, sk in ipairs(skins.get_list()) do
            if sk.id == skins.get_equipped_id() then start = i end
        end
    end
    s.index = start
    local is_new = apply(s)
    gui_compat.cancel(s.page, "position")
    gui.set_position(s.page, v3(0, CARD_Y))
    pop(s)
    if is_new then start_sparks(s, SPARK_SECONDS) end
end

-- Re-applies the texts after a language change (only while the screen is open)
function M.refresh(s)
    if s.visible then apply(s) end
end

function M.hide(s)
    leave_page(s)
    s.visible = false
    s.active, s.touch = nil, nil
    stop_sparks(s)
    gui_compat.cancel(s.glow, "color")
    gui_compat.cancel(s.new_out, "scale")
    gui.set_enabled(s.root, false)
    gui.set_enabled(s.bg, false)
end

function M.is_visible(s) return s.visible end

local function press(id, s)
    if id == "left" then show_page(s, s.index - 1, -1)
    elseif id == "right" then show_page(s, s.index + 1, 1)
    elseif id == "select" then
        -- locked skins can't be selected (unlocking: skins.unlock(id), no purchase flow yet)
        local skin = current_skin(s)
        if skins.set_selected(skin.id) then
            skins.mark_seen(skin.id)
            apply(s)
            pop(s)
            start_sparks(s, 0.9)
        end
    elseif id == "back" then
        M.hide(s)
        return "back"
    end
end

-- screen px per GUI unit (the layout fit scales the whole screen)
local function px_per_unit(s)
    local a, b = gui.get_screen_position(s.root), gui.get_screen_position(s.probe)
    local k = math.abs(b.x - a.x) / 100
    return k > 0 and k or 1
end

local function release_active(s)
    if s.active then
        style.release(s.btn[s.active].b)
        s.active = nil
    end
end

-- Returns "back" when the screen was closed. Call only while visible.
function M.on_input(s, action_id, action)
    if action.pressed then   -- keyboard
        if action_id == hash("skin_left") then return press("left", s)
        elseif action_id == hash("skin_right") then return press("right", s)
        elseif action_id == hash("skin_ok") then return press("select", s)
        elseif action_id == hash("skin_back") then return press("back", s) end
    end
    if action_id ~= hash("touch") then return end

    if action.pressed then
        s.touch = { x = action.x, y = action.y, dragging = false }
        s.active = nil
        for id, btn in pairs(s.btn) do
            if btn.enabled and gui.pick_node(btn.b.face, action.x, action.y) then
                s.active = id
                style.press(btn.b)
                break
            end
        end
    end

    local t = s.touch
    if t and not action.pressed then   -- drag: the page follows the finger
        local dx = (action.x - t.x) / px_per_unit(s)
        if not t.dragging and math.abs(dx) > DRAG_START then
            t.dragging = true
            release_active(s)
            gui_compat.cancel(s.page, "position")
        end
        if t.dragging and not action.released then
            gui.set_position(s.page, v3(math.max(-220, math.min(220, dx * 0.6)), CARD_Y))
        end
    end

    -- not elseif: a quick tap delivers pressed and released in the same frame
    if action.released and t then
        s.touch = nil
        local id = s.active
        if t.dragging then
            local dx = (action.x - t.x) / px_per_unit(s)
            if dx < -SWIPE_UNITS and s.index < #skins.get_list() then
                show_page(s, s.index + 1, 1)
            elseif dx > SWIPE_UNITS and s.index > 1 then
                show_page(s, s.index - 1, -1)
            else
                gui.animate(s.page, "position.x", 0, gui.EASING_OUTBACK, 0.25)
            end
        elseif id then
            s.active = nil
            style.release(s.btn[id].b)
            if gui.pick_node(s.btn[id].b.face, action.x, action.y) then return press(id, s) end
        end
    end
end

return M
