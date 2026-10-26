-- l2_hero.lua: the hero's body in Level 2 (pure Lua, no engine calls: the game and the headless sim share it).
-- He always runs along the centre of the path; y = metres above the ground. Turning lives in l2_run.lua.
--   up    jump (cancels a slide); in the air it waits for the landing
--   down  slide (restarts a running slide); in the air: fast fall, then a slide on landing
-- A jump / slide swipe that cannot run yet is buffered (one, the newest) for BUFFER_S.
local cfg = require "main.level2.level2_config"

local L2 = cfg.LEVEL2
local M = {}

function M.speed_at(d)
    local k = math.min(1, math.max(0, d / L2.SPEED_RAMP_M))
    return L2.SPEED_START + (L2.SPEED_MAX - L2.SPEED_START) * k
end

function M.new()
    return { y = 0, jump_t = nil, fast = false, slide_after = false, slide_t = nil, slide_end_t = nil,
             stumble_t = nil, buffer = nil, t = 0 }
end

local function try(h, act)
    if act == "up" then
        if h.jump_t then return false end
        if h.slide_t then h.slide_t = nil; h.slide_end_t = h.t end
        h.jump_t, h.fast, h.slide_after = 0, false, false
        return true
    elseif act == "down" then
        if h.jump_t then
            h.fast, h.slide_after = true, true
            return true
        end
        h.slide_t = 0
        return true
    end
    return true
end

function M.input(h, act)
    if not try(h, act) then h.buffer = { act = act, t = 0 } end
end

-- returns true on the frame the hero lands
function M.update(h, dt)
    local landed = false
    h.t = h.t + dt
    if h.jump_t then
        h.jump_t = h.jump_t + dt * (h.fast and L2.FAST_FALL or 1)
        local u = h.jump_t / L2.JUMP_S
        if u >= 1 then
            h.jump_t, h.y, h.fast, landed = nil, 0, false, true
            if h.slide_after then h.slide_after = false; h.slide_t = 0 end
        else
            h.y = L2.JUMP_H * 4 * u * (1 - u)
        end
    end
    if h.slide_t then
        h.slide_t = h.slide_t + dt
        if h.slide_t >= L2.SLIDE_S then h.slide_t = nil; h.slide_end_t = h.t end
    end
    if h.stumble_t then
        h.stumble_t = h.stumble_t + dt
        if h.stumble_t >= L2.STUMBLE_S then h.stumble_t = nil end
    end
    local b = h.buffer
    if b then
        b.t = b.t + dt
        if b.t > L2.BUFFER_S then h.buffer = nil
        elseif try(h, b.act) then h.buffer = nil end
    end
    return landed
end

function M.jump_u(h) return h.jump_t and math.min(1, h.jump_t / L2.JUMP_S) end
function M.height(h) return h.slide_t and L2.SLIDE_H or L2.RUN_H end
function M.stumble(h) h.stumble_t = 0 end

return M
