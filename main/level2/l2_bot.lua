-- l2_bot.lua: a human-like player for Level 2 (pure Lua; used by tools/level2_sim.js, not by the game).
-- It sees only what is on screen: things ahead within RULES.READ_Z of the camera, nothing while the camera swings.
-- It reacts HUMAN_REACTION_S after something becomes readable, swipes for a turn somewhere in the first part of the
-- window (or at once if the reaction ends later), jumps / slides around the ideal moment with a random timing error.
local cfg = require "main.level2.level2_config"
local run_m = require "main.level2.l2_run"
local rules = require "main.level2.l2_rules"

local L2, R, V = cfg.LEVEL2, cfg.RULES, cfg.VIEW
local H = V.PATH_HALF
local M = {}

local function rng(seed)
    local s = math.floor(seed) % 2147483646 + 1
    return function()
        s = (s * 48271) % 2147483647
        return (s - 1) / 2147483646
    end
end

-- opts: react (s), jitter (s, +- on jumps / slides), turn_spread (s after the window opens). The "sloppy" bot of the sim
-- reacts in 1.1 s, with a bigger timing error and a later turn swipe.
function M.new(seed, opts)
    opts = opts or {}
    return { r = rng(seed or 7), react = opts.react or R.HUMAN_REACTION_S, react_spread = opts.react_spread or 0, jitter = opts.jitter or 0.1,
             turn_spread = opts.turn_spread or 0.35, seen = {}, acted = {}, stats = { vis_min = 1e9, slack_min = 1e9, warn_min = 1e9 } }
end

local function on_screen(z) return z >= V.NEAR and z <= R.READ_Z end

function M.step(bot, run)
    if run.state ~= "run" then return end
    local seg, spec, v, t = run.seg, run.seg.spec, run.v, run.t
    local swinging = run.turn_since < L2.TURN_SWING_S
    if not swinging then
        if not seg.barrier then
            local key = "J" .. spec.k
            if not bot.seen[key] and on_screen(spec.len - H - run.s + V.CAM_D) then
                bot.seen[key] = t
                local wall = spec.len + H - L2.WALL_GAP_M
                local vis = (wall - run.s) / v                       -- readable -> end of the window
                bot.stats.vis_min = math.min(bot.stats.vis_min, vis)
            end
        end
        for _, o in ipairs(spec.obst) do
            -- readable: on screen within READ_Z; a thing that comes at him only once it starts to move (B m before it)
            local readable = o.B and (o.s - run.s <= o.B) or (not o.B and on_screen(o.s - run.s + V.CAM_D))
            if not bot.seen[o] and not o.done and readable then
                bot.seen[o] = t
                -- warning: from now to the last moment an input still works (a jump: ~0.13 s, a slide 0.04 s before the centre)
                local last = rules.last_valid_s(o.kind)
                local warn = rules.time_between(run.g, spec.d0, run.s, o.s) - last
                bot.stats.warn_min = math.min(bot.stats.warn_min, warn)
            end
        end
    end
    -- jumps and slides: the nearest obstacle not acted on yet
    for _, o in ipairs(spec.obst) do
        local ahead = o.s - run.s
        if not bot.acted[o] and ahead > -0.5 then
            local seen = bot.seen[o]
            bot.rr = bot.rr or {}
            if not bot.rr[o] then bot.rr[o] = bot.react + (bot.r() * 2 - 1) * bot.react_spread end
            if seen and t - seen >= bot.rr[o] then
                if not bot.err then bot.err = {} end
                if not bot.err[o] then bot.err[o] = (bot.r() * 2 - 1) * bot.jitter end
                local jump = cfg.OBST[o.kind].action == "jump"
                local lead = jump and (v * L2.JUMP_S * 0.5) or (v * L2.SLIDE_S * 0.5)
                if ahead <= lead + bot.err[o] * v then
                    bot.acted[o] = true
                    -- a pendulum that will be off to the side as he arrives needs nothing (the bot reads the swing from the screen)
                    local needs = true
                    if cfg.OBST[o.kind].swing then needs = math.abs(select(2, rules.swing(o, o.s))) < cfg.OBST.SWING.BLOCK_HALF_M end
                    if needs and not bot.no_actions then run_m.input(run, jump and "up" or "down") end   -- no_actions: TMPTEST ?fail (turns only)
                end
            end
            break
        end
    end
    -- the turn
    if not seg.barrier and not bot.acted["J" .. spec.k] then
        local seen = bot.seen["J" .. spec.k]
        local a, b = run_m.window(run)
        if seen and a and t - seen >= bot.react then
            bot.when = bot.when or {}
            local key = "J" .. spec.k
            if not bot.when[key] then bot.when[key] = a + bot.r() * bot.turn_spread * v end
            if run.s >= bot.when[key] then
                bot.acted[key] = true
                local J = spec.J
                local side
                if J.kind == "FORK" then side = (J.blocked == "left") and "right" or "left"
                elseif J.kind == "T" then side = bot.r() < 0.5 and "left" or "right"
                else side = J.left and "left" or "right" end
                bot.stats.slack_min = math.min(bot.stats.slack_min, (b - run.s) / v)
                run_m.input(run, side)
            end
        end
    end
end

return M
