-- l2_hud.lua: the HUD of Level 2, drawn inside the low-res frame on its pixel grid (same 5x7 pixel font as the menu
-- title, from tools/render_level2.js): distance "123 / 600 m" in white with a lime progress bar (top left), the ball
-- counter in yellow-orange and the pause pill (top right), the pause overlay (resume / menu) and the "caught" panel
-- (retry / menu).
local cfg = require "main.level2.level2_config"
local ART = require "main.level2.l2_art"
local pool_m = require "main.level2.l2_pool"
local L = require "main.localization"

local H = cfg.HUD
local M = {}

local Z = 0.95
local WHITE = { 1, 1, 1 }
local YEL = { 1.0, 0.690, 0.180 }        -- #FFB02E

function M.create(pool)
    local h = { dist = {}, balls = {}, cb = {}, cl = {}, pool = pool, pop_t = 99, lost_t = 99, close_t = 99, mult = 1, prog = 0 }
    for i = 1, 12 do h.dist[i] = pool_m.get(pool) end
    for i = 1, 4 do h.balls[i] = pool_m.get(pool) end
    for i = 1, 3 do h.cb[i] = pool_m.get(pool); pool_m.hide(h.cb[i]) end
    for i = 1, 9 do h.cl[i] = pool_m.get(pool); pool_m.hide(h.cl[i]) end
    h.cbar_back, h.cbar_fill = pool_m.get(pool), pool_m.get(pool)
    pool_m.hide(h.cbar_back); pool_m.hide(h.cbar_fill)
    for _, k in ipairs({ "bar_frame", "bar_back", "bar_fill", "ball_icon", "pause", "dim", "resume", "home", "retry" }) do
        h[k] = pool_m.get(pool)
        pool_m.tint(h[k], 1, 1, 1, 0)
    end
    pool_m.hide(h.dim); pool_m.hide(h.resume); pool_m.hide(h.home); pool_m.hide(h.retry)
    h.paused, h.over = false, false
    return h
end

-- text from tokens (image names; false = a 3 px space), top-left at (x, top). Unused glyphs are hidden.
local function text(list, x, top, tokens, col, z)
    local n = 0
    for _, t in ipairs(tokens) do
        if t then
            n = n + 1
            local bb = list[n]
            if not bb then break end
            pool_m.show(bb)
            pool_m.pixel(bb, t, x, top - ART.img[t].h, z)
            pool_m.tint(bb, col[1], col[2], col[3], 0)
            x = x + ART.img[t].w
        else
            x = x + 3
        end
    end
    for i = n + 1, #list do pool_m.hide(list[i]) end
    return x
end

local function digits(out, v)
    for c in tostring(v):gmatch("%d") do out[#out + 1] = "g_" .. c end
    return out
end

local function width(tokens)
    local w = 0
    for _, t in ipairs(tokens) do w = w + (t and ART.img[t].w or 3) end
    return w
end

-- big text from glyph tokens at an integer scale, centred on (cx, cy); fog f fades it toward the sky colour
local function big_text(list, cx, cy, tokens, sc, col, z, f, right)
    local w = 0
    for _, t in ipairs(tokens) do w = w + (t and ART.img[t].w or 3) * sc end
    local x = right and (right - w) or math.floor(cx - w / 2)
    local n = 0
    for _, t in ipairs(tokens) do
        if not t then
            x = x + 3 * sc
        else
            n = n + 1
            local bb = list[n]
            if not bb then break end
            local a = ART.img[t]
            pool_m.show(bb)
            pool_m.image(bb, t)
            pool_m.place(bb, x + a.w * sc * 0.5, math.floor(cy) + a.h * sc * 0.5, z, sc, sc)
            pool_m.tint(bb, col[1], col[2], col[3], f or 0)
            x = x + a.w * sc
        end
    end
    for i = n + 1, #list do pool_m.hide(list[i]) end
end

local COMBO_COL = { [2] = { 0.651, 0.886, 0.18 }, [3] = YEL, [4] = { 1, 1, 1 } }

-- the combo multiplier: a pop (scale 4 -> 3 -> 2) on every step, a fade-out when it is lost; the CLOSE! text pops in the sky
local function juice_hud(h, view, dt, J)
    h.pop_t, h.lost_t, h.close_t = h.pop_t + dt, h.lost_t + dt, h.close_t + dt
    local top = view.h - H.MARGIN
    local cx, cy = view.w - H.MARGIN - 13, top - 36
    if h.mult > 1 and not h.over then
        local sc = h.pop_t < 0.06 and 4 or (h.pop_t < J.POP_S and 3 or 2)
        local col = COMBO_COL[h.mult] or WHITE
        if h.mult >= 4 and math.floor(h.pop_t * 8) % 2 == 0 then col = { 0.651, 0.886, 0.18 } end
        big_text(h.cb, cx, cy - (sc - 2) * 3, { "g_x", "g_" .. h.mult }, sc, col, Z, 0, view.w - H.MARGIN - 2)
        -- progress to the next step: a thin bar under it
        local bw = 22
        pool_m.show(h.cbar_back); pool_m.show(h.cbar_fill)
        pool_m.image(h.cbar_back, "px_ink"); pool_m.place(h.cbar_back, cx + 0.5, cy - 4, Z, bw + 2, 3)
        local fw = math.max(0, math.floor(bw * h.prog + 0.5))
        pool_m.image(h.cbar_fill, "px_lime"); pool_m.place(h.cbar_fill, cx - bw / 2 + fw / 2, cy - 4, Z + 0.001, math.max(0.001, fw), 1)
    elseif h.lost_t < J.LOST_S and h.lost_mult then
        local k = h.lost_t / J.LOST_S
        big_text(h.cb, cx, cy - k * 8, { "g_x", "g_" .. h.lost_mult }, 2, { 0.9, 0.25, 0.22 }, Z, math.min(1, k * 1.2), view.w - H.MARGIN - 2)
        pool_m.hide(h.cbar_back); pool_m.hide(h.cbar_fill)
    else
        for i = 1, #h.cb do pool_m.hide(h.cb[i]) end
        pool_m.hide(h.cbar_back); pool_m.hide(h.cbar_fill)
    end
    -- CLOSE!
    if h.close_t < J.CLOSE_S and not h.over then
        local t = h.close_t
        local sc = t < 0.06 and 4 or (t < 0.5 and 3 or 2)
        local k = math.max(0, (t - 0.5) / (J.CLOSE_S - 0.5))
        local col = (math.floor(t * 14) % 2 == 0) and WHITE or YEL
        local tk = { "g_C", "g_L", "g_O", "g_S", "g_E", "g_ex" }
        if h.close_bonus and h.close_bonus > 0 then tk[#tk + 1] = false; tk[#tk + 1] = "g_plus"; for c in tostring(h.close_bonus):gmatch("%d") do tk[#tk + 1] = "g_" .. c end end
        big_text(h.cl, view.w * 0.5, view.h * 0.5 + 18 + k * 10, tk, sc, col, Z, k)
    else
        for i = 1, #h.cl do pool_m.hide(h.cl[i]) end
    end
end

function M.pop_combo(h, mult) h.mult, h.pop_t = mult, 0 end
function M.lose_combo(h, mult) h.lost_mult, h.lost_t, h.mult = mult, 0, 1 end
function M.close_pop(h, bonus) h.close_t, h.close_bonus = 0, bonus end

-- every frame (cheap: nothing is re-sent when unchanged); combo = run.combo { n, mult }
function M.update(h, view, distance, goal, balls, dt, combo)
    local J = cfg.LEVEL2.JUICE
    if combo then
        local steps = cfg.LEVEL2.COMBO.STEPS
        local lo, hi = steps[combo.mult - 1] or 0, steps[combo.mult]
        h.prog = hi and math.min(1, (combo.n - lo) / (hi - lo)) or 1
        if combo.mult ~= h.mult and combo.mult > h.mult then h.mult, h.pop_t = combo.mult, 0 end
    end
    juice_hud(h, view, dt or 0, J)
    local top = view.h - H.MARGIN
    local x = H.MARGIN
    -- distance
    local unit = L.get_language() == "ru" and "g_mr" or "g_m"
    local tok = digits({}, math.floor(distance))
    tok[#tok + 1] = false; tok[#tok + 1] = "g_sl"; tok[#tok + 1] = false
    digits(tok, goal)
    tok[#tok + 1] = false; tok[#tok + 1] = unit
    text(h.dist, x, top, tok, WHITE, Z)
    -- progress bar under it: ink frame, dark track, lime fill
    local by = top - 8 - 3 - H.BAR_H
    pool_m.image(h.bar_frame, "px_ink"); pool_m.place(h.bar_frame, x + H.BAR_W * 0.5 + 0.5, by + H.BAR_H * 0.5 - 0.5, Z, H.BAR_W + 3, H.BAR_H + 3)
    pool_m.image(h.bar_back, "px_dark2"); pool_m.place(h.bar_back, x + H.BAR_W * 0.5, by + H.BAR_H * 0.5, Z + 0.001, H.BAR_W, H.BAR_H)
    local fw = math.floor(H.BAR_W * math.min(1, distance / goal) + 0.5)
    if fw > 0 then
        pool_m.show(h.bar_fill)
        pool_m.image(h.bar_fill, "px_lime"); pool_m.place(h.bar_fill, x + fw * 0.5, by + H.BAR_H * 0.5, Z + 0.002, fw, H.BAR_H)
    else
        pool_m.hide(h.bar_fill)
    end
    -- pause pill at the top right, the ball counter left of it
    local pw = ART.img.hud_pause.w
    local px = view.w - H.MARGIN - pw
    pool_m.pixel(h.pause, "hud_pause", px, top - ART.img.hud_pause.h, Z)
    h.pause_rect = { px - 4, top - ART.img.hud_pause.h - 4, px + pw + 4, top + 4 }
    local bt = digits({}, balls)
    local bx = px - 5 - width(bt)
    text(h.balls, bx, top - 3, bt, YEL, Z)
    pool_m.pixel(h.ball_icon, "hud_ball", bx - ART.img.hud_ball.w - 1, top - 3 - ART.img.hud_ball.h + 1, Z)
    -- "caught" panel: retry above, menu below
    if h.over then
        -- the caught panel: a light dim, the two buttons side by side at the bottom (the burger stays in the picture), 2x size
        pool_m.image(h.dim, "px_dim"); pool_m.place(h.dim, view.w * 0.5, view.h * 0.5, Z + 0.01, view.w, view.h)
        local sc = 2
        local rw, rh = ART.img.btn_retry.w * sc, ART.img.btn_retry.h * sc
        local mid, by = math.floor(view.w * 0.5), 14
        local rx, hx = mid - rw - 7, mid + 7
        pool_m.image(h.retry, "btn_retry"); pool_m.place(h.retry, rx + rw * 0.5, by + rh * 0.5, Z + 0.02, sc, sc)
        pool_m.image(h.home, "btn_home"); pool_m.place(h.home, hx + rw * 0.5, by + rh * 0.5, Z + 0.02, sc, sc)
        h.retry_rect = { rx - 3, by - 3, rx + rw + 3, by + rh + 3 }
        h.home_rect = { hx - 3, by - 3, hx + rw + 3, by + rh + 3 }
    end
    -- pause overlay
    if h.paused then
        pool_m.image(h.dim, "px_dim"); pool_m.place(h.dim, view.w * 0.5, view.h * 0.5, Z + 0.01, view.w, view.h)
        local rw, rh = ART.img.btn_resume.w, ART.img.btn_resume.h
        local cx, cy = math.floor(view.w * 0.5 - rw * 0.5), math.floor(view.h * 0.5)
        pool_m.pixel(h.resume, "btn_resume", cx, cy + 4, Z + 0.02)
        pool_m.pixel(h.home, "btn_home", cx, cy - 4 - rh, Z + 0.02)
        h.resume_rect = { cx - 3, cy + 1, cx + rw + 3, cy + 4 + rh + 3 }
        h.home_rect = { cx - 3, cy - 7 - rh, cx + rw + 3, cy - 1 }
    end
end

function M.set_over(h, on)
    h.over = on
    if on then pool_m.show(h.dim); pool_m.show(h.retry); pool_m.show(h.home); pool_m.hide(h.pause)
    else pool_m.hide(h.dim); pool_m.hide(h.retry); pool_m.hide(h.home); pool_m.show(h.pause) end
end

function M.set_paused(h, on)
    h.paused = on
    if on then pool_m.show(h.dim); pool_m.show(h.resume); pool_m.show(h.home)
    else pool_m.hide(h.dim); pool_m.hide(h.resume); pool_m.hide(h.home) end
end

function M.inside(rect, x, y)
    return rect ~= nil and x >= rect[1] and x <= rect[3] and y >= rect[2] and y <= rect[4]
end

return M
