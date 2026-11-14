-- start_points_screen.lua: Premium test-mode level & scene selector for the main menu.
-- Built in code with 2-tab category structure (Levels vs Cutscenes),
-- spacious informative cards, clear descriptions, status badges, and ZERO overlaps.
local L = require "main.localization"
local start_points = require "main.start_points"

local M = {}

local CX, CY = 360, 640   -- screen centre in GUI units (720x1280)

local v3 = function(x, y, z) return vmath.vector3(x, y, z or 0) end
local v4 = function(r, g, b, a) return vmath.vector4(r, g, b, a or 1) end

-- ── Color Palette ─────────────────────────────────────────────────────────────
local COL = {
    bg             = v4(0.06, 0.07, 0.10, 1.00), -- 100% solid opaque obsidian
    header_bar     = v4(0.09, 0.11, 0.15, 1.00),
    title_white    = v4(1.00, 1.00, 1.00, 1.00), -- pure white test menu title
    subtitle_slate = v4(0.62, 0.70, 0.82, 1.00),

    -- Tabs
    tab_active_lvl = v4(0.18, 0.32, 0.52, 1.00),
    tab_border_lvl = v4(0.28, 0.65, 0.98, 1.00),
    tab_active_cut = v4(0.18, 0.36, 0.25, 1.00), -- elegant dark sage / muted forest
    tab_border_cut = v4(0.48, 0.86, 0.64, 1.00), -- pale green accent
    tab_inactive   = v4(0.11, 0.13, 0.17, 0.95),
    tab_text_off   = v4(0.50, 0.55, 0.64, 0.85),

    -- Cards
    card_shadow    = v4(0.03, 0.04, 0.06, 0.85),
    card_fill      = v4(0.11, 0.13, 0.18, 0.96),
    badge_fill     = v4(0.16, 0.20, 0.28, 1.00),
    text_white     = v4(0.96, 0.98, 1.00, 1.00),
    text_desc      = v4(0.60, 0.66, 0.76, 1.00),

    -- Category Accents
    accent_lvl     = v4(0.28, 0.65, 0.98, 1.00),
    pill_fill_lvl  = v4(0.18, 0.38, 0.60, 0.35),
    pill_text_lvl  = v4(0.45, 0.78, 1.00, 1.00),

    -- Pale Green Design for Cutscenes
    accent_cut     = v4(0.48, 0.86, 0.64, 1.00), -- fresh pale green
    pill_fill_cut  = v4(0.18, 0.44, 0.28, 0.40), -- soft pale green pill background
    pill_text_cut  = v4(0.68, 0.96, 0.78, 1.00), -- light pale green pill text

    -- Bottom Bar
    hint_bar       = v4(0.09, 0.11, 0.15, 0.95),
    hint_text      = v4(0.52, 0.60, 0.72, 1.00),
    btn_reset      = v4(0.72, 0.24, 0.24, 1.00),
    btn_back       = v4(0.24, 0.32, 0.46, 1.00),
}

-- ── Node Helpers (Strict Local Parenting: keep_scene_transform = false) ─────────
local function new_box(local_pos, size, color, parent)
    local n = gui.new_box_node(local_pos, size)
    gui.set_color(n, color)
    gui.set_inherit_alpha(n, false)
    if parent then
        gui.set_parent(n, parent, false)
        gui.set_position(n, local_pos)
    end
    return n
end

local function new_text(local_pos, text, scale, color, parent, font, pivot)
    local n = gui.new_text_node(local_pos, text or "")
    gui.set_font(n, font or "system_font")
    gui.set_color(n, color)
    gui.set_scale(n, v3(scale, scale, 1))
    gui.set_inherit_alpha(n, false)
    if pivot then gui.set_pivot(n, pivot) end
    if parent then
        gui.set_parent(n, parent, false)
        gui.set_position(n, local_pos)
    end
    return n
end

-- ── Screen Creation ───────────────────────────────────────────────────────────
function M.create()
    local s = {
        visible = false,
        active = nil,
        current_tab = "levels",  -- "levels" or "cutscenes"
        cards = {},
    }

    -- 1. Fullscreen Solid Obsidian Backdrop (Screen CX=360, CY=640)
    s.root = gui.new_box_node(v3(CX, CY, 0), v3(720 * 3, 1280 * 3, 0))
    gui.set_color(s.root, COL.bg)
    gui.set_adjust_mode(s.root, gui.ADJUST_STRETCH)

    -- All children attach locally to s.root (local 0,0 is screen 360, 640)
    -- Local Y range: -640 (bottom of screen) to +640 (top of screen)
    -- Local X range: -360 (left edge) to +360 (right edge)

    -- 2. Header Bar (Local Y = +570 -> Screen Y = 1210)
    s.header_bar = new_box(v3(0, 570, 0), v3(720, 140, 0), COL.header_bar, s.root)
    s.title = new_text(v3(0, 595, 0), "", 1.35, COL.title_white, s.root, "bold_hp", gui.PIVOT_CENTER)
    s.subtitle = new_text(v3(0, 550, 0), "", 0.68, COL.subtitle_slate, s.root, "system_font", gui.PIVOT_CENTER)

    -- 3. Tab Switcher (Local Y = +480 -> Screen Y = 1120)
    -- Tab Levels (Local X = -140)
    s.tab_levels_shadow = new_box(v3(-140, 477, 0), v3(260, 54, 0), COL.card_shadow, s.root)
    s.tab_levels = {
        btn  = new_box(v3(-140, 480, 0), v3(260, 54, 0), COL.tab_active_lvl, s.root),
    }
    s.tab_levels.text = new_text(v3(0, 0, 0), "", 0.85, COL.text_white, s.tab_levels.btn, "bold_hp", gui.PIVOT_CENTER)

    -- Tab Cutscenes (Local X = +140)
    s.tab_cutscenes_shadow = new_box(v3(140, 477, 0), v3(260, 54, 0), COL.card_shadow, s.root)
    s.tab_cutscenes = {
        btn  = new_box(v3(140, 480, 0), v3(260, 54, 0), COL.tab_inactive, s.root),
    }
    s.tab_cutscenes.text = new_text(v3(0, 0, 0), "", 0.82, COL.tab_text_off, s.tab_cutscenes.btn, "bold_hp", gui.PIVOT_CENTER)

    -- 4. Category Card Containers
    s.levels_group = new_box(v3(0, 0, 0), v3(720, 1280, 0), v4(0, 0, 0, 0), s.root)
    s.cutscenes_group = new_box(v3(0, 0, 0), v3(720, 1280, 0), v4(0, 0, 0, 0), s.root)

    -- 5. Build Cards from start_points.POINTS
    local card_w = 640
    local cat_totals = { level = 0, cutscene = 0 }
    for _, p in ipairs(start_points.POINTS) do
        local cat = p.category or "level"
        cat_totals[cat] = (cat_totals[cat] or 0) + 1
    end

    local cat_counts = { level = 0, cutscene = 0 }
    for _, p in ipairs(start_points.POINTS) do
        local cat = p.category or "level"
        cat_counts[cat] = cat_counts[cat] + 1
        local slot = cat_counts[cat]
        local total_in_cat = cat_totals[cat] or 5
        local parent_group = (cat == "level") and s.levels_group or s.cutscenes_group
        local accent_col = (cat == "level") and COL.accent_lvl or COL.accent_cut
        local pill_fill = (cat == "level") and COL.pill_fill_lvl or COL.pill_fill_cut
        local pill_text_col = (cat == "level") and COL.pill_text_lvl or COL.pill_text_cut

        local card_h, start_local_y, step_local_y, y_top, y_bot, badge_h
        if total_in_cat > 5 then
            card_h = 104
            start_local_y = 360
            step_local_y = 120
            y_top = 18
            y_bot = -18
            badge_h = 56
        else
            card_h = 122
            start_local_y = 340
            step_local_y = 145
            y_top = 20
            y_bot = -20
            badge_h = 64
        end

        local card_local_y = start_local_y - (slot - 1) * step_local_y
        local shadow = new_box(v3(0, card_local_y - 4, 0), v3(card_w, card_h, 0), COL.card_shadow, parent_group)
        local base = new_box(v3(0, card_local_y, 0), v3(card_w, card_h, 0), COL.card_fill, parent_group)

        -- Left Accent Line (local x = -317)
        local accent_line = new_box(v3(-card_w * 0.5 + 3, 0, 0), v3(6, card_h, 0), accent_col, base)

        -- Number / Star Badge Box (local x = -270)
        local badge_box = new_box(v3(-270, 0, 0), v3(58, badge_h, 0), COL.badge_fill, base)
        local badge_txt = new_text(v3(0, 0, 0), p.num or tostring(slot), 0.95, accent_col, badge_box, "bold_hp", gui.PIVOT_CENTER)

        -- Title & Subtitle (Left aligned, local x = -225)
        local title_node = new_text(v3(-225, y_top, 0), "", 0.88, COL.text_white, base, "bold_hp", gui.PIVOT_W)
        local desc_node = new_text(v3(-225, y_bot, 0), "", 0.65, COL.text_desc, base, "system_font", gui.PIVOT_W)

        -- Right Tag Pill (local x = +235, local y = y_top)
        local pill_box = new_box(v3(235, y_top, 0), v3(120, 32, 0), pill_fill, base)
        local pill_txt = new_text(v3(0, 0, 0), "", 0.64, pill_text_col, pill_box, "bold_hp", gui.PIVOT_CENTER)

        -- Right Launch Action Indicator (local x = +235, local y = y_bot)
        local play_node = new_text(v3(235, y_bot, 0), "", 0.72, accent_col, base, "bold_hp", gui.PIVOT_CENTER)

        s.cards[p.id] = {
            node      = base,
            point     = p,
            title     = title_node,
            desc      = desc_node,
            pill_text = pill_txt,
            play_text = play_node,
            category  = cat,
        }
    end

    -- 6. Status Info Hint Bar (Local Y = -390 -> Screen Y = 250)
    s.hint_box = new_box(v3(0, -390, 0), v3(640, 44, 0), COL.hint_bar, s.root)
    s.hint_text = new_text(v3(0, 0, 0), "", 0.68, COL.hint_text, s.hint_box, "system_font", gui.PIVOT_CENTER)

    -- 7. Bottom Action Buttons (Local Y = -530 -> Screen Y = 110)
    -- Reset Progress (Local X = -155 -> Screen X = 205)
    s.btn_reset_shadow = new_box(v3(-155, -533, 0), v3(300, 64, 0), COL.card_shadow, s.root)
    s.btn_reset = new_box(v3(-155, -530, 0), v3(300, 64, 0), COL.btn_reset, s.root)
    s.btn_reset_text = new_text(v3(0, 0, 0), "", 0.88, COL.text_white, s.btn_reset, "bold_hp", gui.PIVOT_CENTER)

    -- Back to Menu (Local X = +155 -> Screen X = 515)
    s.btn_back_shadow = new_box(v3(155, -533, 0), v3(300, 64, 0), COL.card_shadow, s.root)
    s.btn_back = new_box(v3(155, -530, 0), v3(300, 64, 0), COL.btn_back, s.root)
    s.btn_back_text = new_text(v3(0, 0, 0), "", 1.00, COL.text_white, s.btn_back, "bold_hp", gui.PIVOT_CENTER)

    gui.set_enabled(s.root, false)
    return s
end

-- ── Visual Tab Refresh ────────────────────────────────────────────────────────
local function update_tabs(s)
    local is_lvl = (s.current_tab == "levels")
    gui.set_enabled(s.levels_group, is_lvl)
    gui.set_enabled(s.cutscenes_group, not is_lvl)

    -- Levels Tab Visual
    gui.set_color(s.tab_levels.btn, is_lvl and COL.tab_active_lvl or COL.tab_inactive)
    gui.set_color(s.tab_levels.text, is_lvl and COL.text_white or COL.tab_text_off)
    gui.set_scale(s.tab_levels.text, v3(is_lvl and 0.88 or 0.80, is_lvl and 0.88 or 0.80, 1))

    -- Cutscenes Tab Visual
    gui.set_color(s.tab_cutscenes.btn, (not is_lvl) and COL.tab_active_cut or COL.tab_inactive)
    gui.set_color(s.tab_cutscenes.text, (not is_lvl) and COL.text_white or COL.tab_text_off)
    gui.set_scale(s.tab_cutscenes.text, v3((not is_lvl) and 0.88 or 0.80, (not is_lvl) and 0.88 or 0.80, 1))
end

-- ── Language Refresh ──────────────────────────────────────────────────────────
function M.refresh(s)
    -- Header
    gui.set_text(s.title, L.t("start_title"))
    L.fit(s.title, 1.35, 600)
    gui.set_text(s.subtitle, L.t("test_subtitle"))
    L.fit(s.subtitle, 0.70, 600)

    -- Tabs
    gui.set_text(s.tab_levels.text, L.t("test_tab_levels"))
    L.fit(s.tab_levels.text, 0.88, 240)
    gui.set_text(s.tab_cutscenes.text, L.t("test_tab_cutscenes"))
    L.fit(s.tab_cutscenes.text, 0.88, 240)

    -- Cards
    for _, c in pairs(s.cards) do
        local p = c.point
        gui.set_text(c.title, L.t(p.label))
        L.fit(c.title, 0.88, 340)

        gui.set_text(c.desc, L.t(p.desc or ""))
        L.fit(c.desc, 0.65, 360)

        gui.set_text(c.pill_text, L.t(p.tag or ""))
        L.fit(c.pill_text, 0.64, 110)

        gui.set_text(c.play_text, L.t("test_card_play") or "СТАРТ")
        L.fit(c.play_text, 0.72, 100)
    end

    -- Hint & Bottom Buttons
    gui.set_text(s.hint_text, L.t("test_info_hint"))
    L.fit(s.hint_text, 0.68, 620)

    gui.set_text(s.btn_reset_text, L.t("test_reset_progress"))
    L.fit(s.btn_reset_text, 0.88, 280)

    gui.set_text(s.btn_back_text, L.t("test_btn_back"))
    L.fit(s.btn_back_text, 1.00, 280)

    update_tabs(s)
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

function M.is_visible(s)
    return s.visible
end

-- ── Input Handling ────────────────────────────────────────────────────────────
function M.on_input(s, action_id, action)
    if action.pressed and action_id == hash("skin_back") then   -- Esc
        M.hide(s)
        return "back"
    end
    if action_id ~= hash("touch") then return end

    if action.pressed then
        -- Tab 1: Levels
        if gui.pick_node(s.tab_levels.btn, action.x, action.y) then
            if s.current_tab ~= "levels" then
                s.current_tab = "levels"
                gui.animate(s.tab_levels.btn, gui.PROP_SCALE, v3(0.95, 0.95, 1), gui.EASING_OUTQUAD, 0.08, 0, function()
                    gui.animate(s.tab_levels.btn, gui.PROP_SCALE, v3(1, 1, 1), gui.EASING_OUTQUAD, 0.10)
                end)
                update_tabs(s)
            end
            return
        end

        -- Tab 2: Cutscenes
        if gui.pick_node(s.tab_cutscenes.btn, action.x, action.y) then
            if s.current_tab ~= "cutscenes" then
                s.current_tab = "cutscenes"
                gui.animate(s.tab_cutscenes.btn, gui.PROP_SCALE, v3(0.95, 0.95, 1), gui.EASING_OUTQUAD, 0.08, 0, function()
                    gui.animate(s.tab_cutscenes.btn, gui.PROP_SCALE, v3(1, 1, 1), gui.EASING_OUTQUAD, 0.10)
                end)
                update_tabs(s)
            end
            return
        end

        -- Cards in Active Category
        for id, c in pairs(s.cards) do
            local matches_cat = (s.current_tab == "levels" and c.category == "level") or
                                (s.current_tab == "cutscenes" and c.category == "cutscene")
            if matches_cat and c.point.available and gui.pick_node(c.node, action.x, action.y) then
                s.active = id
                gui.animate(c.node, gui.PROP_SCALE, v3(0.97, 0.97, 1), gui.EASING_OUTQUAD, 0.08)
                return
            end
        end

        -- Reset Button
        if gui.pick_node(s.btn_reset, action.x, action.y) then
            s.active = "reset"
            gui.animate(s.btn_reset, gui.PROP_SCALE, v3(0.94, 0.94, 1), gui.EASING_OUTQUAD, 0.08)
            return
        end

        -- Back Button
        if gui.pick_node(s.btn_back, action.x, action.y) then
            s.active = "back"
            gui.animate(s.btn_back, gui.PROP_SCALE, v3(0.94, 0.94, 1), gui.EASING_OUTQUAD, 0.08)
            return
        end
    end

    if action.released and s.active then
        local active_id = s.active
        s.active = nil

        if active_id == "reset" then
            gui.animate(s.btn_reset, gui.PROP_SCALE, v3(1, 1, 1), gui.EASING_OUTBACK, 0.25)
            if gui.pick_node(s.btn_reset, action.x, action.y) then
                M.hide(s)
                return "reset"
            end
        elseif active_id == "back" then
            gui.animate(s.btn_back, gui.PROP_SCALE, v3(1, 1, 1), gui.EASING_OUTBACK, 0.25)
            if gui.pick_node(s.btn_back, action.x, action.y) then
                M.hide(s)
                return "back"
            end
        else
            local c = s.cards[active_id]
            if c then
                gui.animate(c.node, gui.PROP_SCALE, v3(1, 1, 1), gui.EASING_OUTBACK, 0.25)
                if gui.pick_node(c.node, action.x, action.y) then
                    M.hide(s)
                    return c.point
                end
            end
        end
    end
end

return M
