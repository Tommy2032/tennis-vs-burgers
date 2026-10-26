-- sfx.lua
-- Sounds of the boat / fishing / manhole mechanics. All sound components live on the /sfx game object (game.collection).
--   sfx.play(name, { gain, pan, speed, jitter, delay })  one-shot; name may be a variant group (fries_giggle, pizza_growl)
--   sfx.loop(name, owner, gain, pan)                      keep a loop alive; call every frame while it should sound
--   sfx.release(name, owner)                              owner stops asking for the loop (it fades out)
-- A loop is audible at the loudest gain any owner asks for. Pools (boat_motor, boat_wake) give each owner its own
-- component, so at most POOL_SIZE boats sound at once. sfx.script calls update() every frame: it fades loops in/out and
-- silences them all when the run is over (balance.active == false).

local balance = require "main.balance"

local M = {}

local BASE = "/sfx#"
local VARIANTS = {
    fries_giggle = { "fries_giggle_a", "fries_giggle_b" },
    pizza_growl  = { "pizza_growl_a", "pizza_growl_b" },
}
local POOLS = {
    boat_motor = { "boat_motor_loop_a", "boat_motor_loop_b" },
    boat_wake  = { "boat_wake_loop_a", "boat_wake_loop_b" },
}
local FADE_IN, FADE_OUT = 5.0, 3.5      -- gain per second

local loops, pool_owner, last_variant = {}, {}, {}

function M.reset()
    loops, pool_owner, last_variant = {}, {}, {}
end

function M.play(name, o)
    o = o or {}
    local v = VARIANTS[name]
    if v then
        local i = math.random(#v)
        if i == last_variant[name] then i = i % #v + 1 end   -- never the same variant twice in a row
        last_variant[name] = i
        name = v[i]
    end
    local speed = o.speed or 1
    if o.jitter then speed = speed * (1 + (math.random() * 2 - 1) * o.jitter) end
    pcall(sound.play, BASE .. name, { gain = o.gain or 1, pan = o.pan or 0, speed = speed, delay = o.delay or 0 })
end

local function resolve(name, owner, create)
    local pool = POOLS[name]
    if not pool then return name end
    local po = pool_owner[name]
    if not po then po = {}; pool_owner[name] = po end
    if po[owner] then return po[owner] end
    if not create then return nil end
    local used = {}
    for _, c in pairs(po) do used[c] = true end
    for _, c in ipairs(pool) do
        if not used[c] then po[owner] = c; return c end
    end
end

function M.loop(name, owner, gain, pan)
    local id = resolve(name, owner, true)
    if not id then return end
    local l = loops[id]
    if not l then l = { owners = {}, cur = 0, playing = false, pan = 0 }; loops[id] = l end
    l.owners[owner] = gain
    l.pan = pan or 0
end

function M.release(name, owner)
    local id = resolve(name, owner, false)
    if not id then return end
    if POOLS[name] then pool_owner[name][owner] = nil end
    local l = loops[id]
    if l then l.owners[owner] = nil end
end

function M.update(dt)
    for id, l in pairs(loops) do
        local target = 0
        if balance.active then
            for _, g in pairs(l.owners) do if g > target then target = g end end
        end
        if l.cur < target then l.cur = math.min(target, l.cur + FADE_IN * dt)
        else l.cur = math.max(target, l.cur - FADE_OUT * dt) end
        if l.cur > 0.003 then
            if not l.playing then
                l.playing = true
                pcall(sound.play, BASE .. id, { gain = l.cur, pan = l.pan })
            else
                pcall(sound.set_gain, BASE .. id, l.cur)
                pcall(sound.set_pan, BASE .. id, l.pan)
            end
        elseif l.playing then
            l.playing = false
            pcall(sound.stop, BASE .. id)
        end
        if not l.playing and next(l.owners) == nil then loops[id] = nil end
    end
end

function M.stop_all()
    for id, l in pairs(loops) do
        if l.playing then pcall(sound.stop, BASE .. id) end
    end
    loops, pool_owner = {}, {}
end

return M
