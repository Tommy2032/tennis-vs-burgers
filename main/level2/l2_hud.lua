-- l2_hud.lua: the director's side of the Level 2 HUD. The HUD itself is the GUI scene main/level2/l2_hud.gui (Level 1
-- HUD style, see l2_hud.gui_script); this module keeps its state for the director (paused / over / combo) and posts
-- only what changed. Buttons are handled by the GUI, which posts "hud_button" { id } back to the director.
local cfg = require "main.level2.level2_config"

local M = {}

local URL = "#l2_hud"

function M.create()
    return { paused = false, over = false, mult = 1, prog = 0, pop_t = 99, lost_t = 99, close_t = 99 }
end

function M.pop_combo(h, mult) h.mult = mult; msg.post(URL, "combo_pop", { mult = mult }) end
function M.lose_combo(h, mult) h.mult = 1; msg.post(URL, "combo_lost", { mult = mult }) end
function M.close_pop(h, bonus) msg.post(URL, "close", { bonus = bonus }) end

-- every frame; combo = run.combo { n, mult }. Posts a state message only when something shown changed.
function M.update(h, distance, goal, balls, combo)
    if combo then
        local steps = cfg.LEVEL2.COMBO.STEPS
        local lo, hi = steps[combo.mult - 1] or 0, steps[combo.mult]
        h.prog = hi and math.min(1, (combo.n - lo) / (hi - lo)) or 1
        if combo.mult > h.mult then M.pop_combo(h, combo.mult) end
    end
    local d = math.floor(distance)
    local p = math.floor(h.prog * 40)
    if d ~= h.sent_d or balls ~= h.sent_b or h.mult ~= h.sent_m or p ~= h.sent_p then
        h.sent_d, h.sent_b, h.sent_m, h.sent_p = d, balls, h.mult, p
        msg.post(URL, "state", { d = distance, goal = goal, balls = balls, mult = h.mult, prog = h.prog })
    end
end

function M.set_over(h, on)
    h.over = on
    if not on then h.mult, h.sent_d = 1, nil end
    msg.post(URL, "over", { on = on })
end

function M.set_paused(h, on)
    h.paused = on
    msg.post(URL, "paused", { on = on })
end

return M
