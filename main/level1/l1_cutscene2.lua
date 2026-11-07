-- l1_cutscene2.lua: cutscene 2 of Level 1, the bottom half - the world under the cut-in.
-- Part of main/level1/level1_director.script (functions take the director's `self`). The cut-in itself (inside the cabin,
-- the key, two failed starts, the third catches) is main/level1/l1_inset2.gui_script; it reports "cs2_event"
-- { id = "crank" | "fail" | "caught" } and "inset2_done", which drive what happens here. Numbers: CUTSCENE2 in level1_config.
--
-- The hero sits in the locked red sedan. The 4 burgers run up and try to get in: the wrench burger beats the roof by the
-- driver's window (sparks, the body rocks), one yanks the front-right door handle, one knocks on the rear-left glass, one
-- climbs onto the hood and stomps. Z: the side burgers stand outside the body and draw just over it; the hood burger is
-- over the roof. When the engine has caught and the cut-in has slid away, the car lurches forward (dust from under the
-- rear wheels), the burgers are thrown aside and fall, the hood burger slides off.
local visual = require "main.visual_config"
local cfg = require "main.level1.level1_config"
local art = require "main.level1.l1_finale_art"
local finish = require "main.level1.l1_finish"
local sfx = require "main.sfx"

local M = {}
local C2 = cfg.CUTSCENE2
local SA = art.sedan
local INSET2_FACTORY, FFX_FACTORY = "#inset2_factory", "#ffx_factory"
M.FACTORIES = { INSET2_FACTORY }

local function v3(x, y, z) return vmath.vector3(x, y, z or 0) end
local function lerp(a, b, k) return a + (b - a) * k end
local function clamp01(k) return math.max(0, math.min(1, k)) end
local function ease_out(k) k = clamp01(k) return 1 - (1 - k) * (1 - k) end
local function ease_inout(k) k = clamp01(k) return -(math.cos(math.pi * k) - 1) * 0.5 end

-- spots around the car in sedan-local art px; act = what the burger does there; z = over the sedan's z
local SPOTS = {
    [1] = { x = -SA.half_w - 26, y = SA.roof[2] + 10,  act = "hit",    z = 0.034 },   -- driver's window, bangs on the roof/window
    [2] = { x = SA.half_w + 26,  y = 30,               act = "pull",   z = 0.034 },   -- front-right door handle
    [3] = { x = 0,               y = SA.front + 36,    act = "hood",   z = 0.034 },   -- in front, then onto the hood
    [4] = { x = -SA.half_w - 28, y = -84,              act = "knock",  z = 0.034 },   -- rear-left glass
}

-- a short-lived particle (dust puff / spark): own little tween, deleted at the end
local function particle(self, anim, x, y, z, vx, vy, life, s0, s1)
    local id = factory.create(FFX_FACTORY, v3(x, y, z))
    local url = msg.url(nil, id, "sprite")
    pcall(sprite.play_flipbook, url, hash(anim))
    go.set_scale(v3(s0, s0, 1), id)
    go.animate(id, "position", go.PLAYBACK_ONCE_FORWARD, v3(x + vx * life, y + vy * life, z), go.EASING_OUTQUAD, life)
    go.animate(id, "scale", go.PLAYBACK_ONCE_FORWARD, v3(s1, s1, 1), go.EASING_OUTQUAD, life)
    go.animate(url, "tint.w", go.PLAYBACK_ONCE_FORWARD, 0, go.EASING_INQUAD, life, 0, function() go.delete(id) end)
end
M.particle = particle

local function sparks(self, x, y)
    for i = 1, 5 do
        local a = math.random() * math.pi * 2
        particle(self, "l1f_spark", x, y, 0.4, math.cos(a) * 160, math.sin(a) * 160, 0.25 + math.random() * 0.15, 0.9, 0.3)
    end
end

function M.enter(self)
    pcall(function()
        require("main.progression").advance_story_checkpoint("level1_drive")
    end)
    self.cs2_t, self.cs2_done, self.inset2_done, self.engine_on, self.getaway_t = 0, false, false, false, nil
    self.cs2_shown = false
    self.drive_bgm_switched = false

    if self.from_getaway then
        self.engine_on = true
        self.inset2_done = true
        self.cs2_shown = true
        self.getaway_t = 0
        self.cb = {}
        for i = 1, 4 do
            local sp = SPOTS[i]
            local tx, ty = finish.to_world(self, sp.x, sp.y)
            self.cb[i] = { from = v3(tx, ty, 0), to = v3(tx, ty, 0), sp = sp, next_act = 0, phase = 0, last_x = tx, last_y = ty }
            self.set_burger(self, i, tx, ty)
        end
        self.send_burgers(self)
        finish.lights(self, 1.0, 0.55, 0.85)
        sfx.play("l1_engine_start", { gain = 0.9 })
        return
    end

    self.inset2 = factory.create(INSET2_FACTORY, v3(0, 0, 0))
    self.inset2_url = msg.url(nil, self.inset2, "l1_inset2")
    self.cb = {}
    for i = 1, 4 do
        local b = self.blist[i]
        local sp = SPOTS[i]
        local tx, ty = finish.to_world(self, sp.x, sp.y)
        self.cb[i] = { from = v3(b.x, b.y, 0), to = v3(tx, ty, 0), sp = sp, next_act = 0, phase = math.random() }
    end
end

-- the car shakes: amplitude px, decays in place_sedan's caller
local function rock(self, px) self.sedan_shake = math.max(self.sedan_shake, px) end

-- one burger at its spot doing its thing (u = s since it arrived)
local function act(self, i, c, u, dt)
    local sp = c.sp
    local x, y = c.to.x, c.to.y
    local z = finish.sedan_z(self) + sp.z
    local sx, sy, rot = 1, 1, 0
    if sp.act == "hit" or sp.act == "wrench" then
        -- wind-up and strike on the roof/window with fists every WRENCH_EVERY
        local ph = (u % C2.WRENCH_EVERY) / C2.WRENCH_EVERY
        rot = ph < 0.7 and lerp(0, 28, ph / 0.7) or lerp(28, -22, (ph - 0.7) / 0.3)      -- leans back, then strikes
        local n = math.floor(u / C2.WRENCH_EVERY)
        if n ~= c.last_hit and ph > 0.95 then
            c.last_hit = n
            sfx.play("l1_knock", { gain = 0.85, jitter = 0.08 })
            rock(self, C2.CAR_SHAKE_PX)
        end
        x = x + rot * 0.25
    elseif sp.act == "pull" then
        -- yanks the handle: leans away from the car in jerks, the door does not give
        local ph = (u % C2.PULL_EVERY) / C2.PULL_EVERY
        local yank = ph < 0.25 and math.sin(ph / 0.25 * math.pi) or 0
        x = x + yank * 10
        rot, sx, sy = -yank * 14, 1 + yank * 0.08, 1 - yank * 0.08
        local n = math.floor(u / C2.PULL_EVERY)
        if n ~= c.last_hit and ph > 0.1 then c.last_hit = n; rock(self, C2.CAR_SHAKE_PX * 0.6) end
    elseif sp.act == "knock" then
        local ph = (u % C2.KNOCK_EVERY) / C2.KNOCK_EVERY
        local hit = ph < 0.3 and math.sin(ph / 0.3 * math.pi) or 0
        x = x + hit * 8
        sx, sy = 1 - hit * 0.08, 1 + hit * 0.06
        local n = math.floor(u / C2.KNOCK_EVERY)
        if n ~= c.last_hit and ph > 0.12 then
            c.last_hit = n
            if n % 2 == 0 then sfx.play("l1_knock", { gain = 0.55, jitter = 0.1 }) end
        end
    elseif sp.act == "hood" then
        -- climbs onto the hood (hop arc, bigger = higher), then stomps
        local hx, hy = finish.to_world(self, SA.hood[1], SA.hood[2])
        if u < C2.HOOD_CLIMB then
            local e = ease_inout(u / C2.HOOD_CLIMB)
            x, y = lerp(c.to.x, hx, e), lerp(c.to.y, hy, e) + math.sin(math.pi * e) * 30
            sx = 1 + 0.15 * e
            sy = sx
            z = finish.sedan_z(self) + (e > 0.3 and 0.05 or sp.z)
        else
            x, y = hx, hy
            z = finish.sedan_z(self) + 0.05                       -- over the roof
            local ph = ((u - C2.HOOD_CLIMB) % C2.HOOD_STOMP) / C2.HOOD_STOMP
            local stomp = ph < 0.3 and math.sin(ph / 0.3 * math.pi) or 0
            sx, sy = 1.15 + stomp * 0.12, 1.15 - stomp * 0.14
            local n = math.floor((u - C2.HOOD_CLIMB) / C2.HOOD_STOMP)
            if n ~= c.last_hit and ph > 0.15 then c.last_hit = n; rock(self, C2.CAR_SHAKE_PX * 0.8) end
        end
        c.hood_x, c.hood_y = x, y
    end
    return x, y, z, sx, sy, rot
end

function M.tick(self, k, dt)
    self.cs2_t = self.cs2_t + dt
    local t = self.cs2_t
    if not self.cs2_shown and t >= C2.PRE then
        self.cs2_shown = true
        msg.post(self.inset2_url, "inset2_show")
    end

    -- the getaway: lurch forward, dust, burgers thrown off
    if self.getaway_t then
        if not self.drive_bgm_switched then
            self.drive_bgm_switched = true
            pcall(function() sound.stop("/game_manager#sound_music") end)
            pcall(function() sound.play("/game_manager#sound_music_drive") end)
        end
        self.getaway_t = self.getaway_t + dt
        local g = self.getaway_t
        self.sedan_off.y = C2.JERK_PX * ease_out(g / C2.JERK_TIME)
        self.sedan_rot = math.sin(math.min(1, g / C2.JERK_TIME) * math.pi) * -1.5
        if not self.dust_done then
            self.dust_done = true
            for _, wx in ipairs({ -SA.half_w + 4, SA.half_w - 4 }) do
                local x, y = finish.to_world(self, wx, -SA.rear + 40)
                for j = 1, C2.DUST / 2 do
                    particle(self, "l1f_dust", x + (math.random() - 0.5) * 20, y, finish.sedan_z(self) - 0.005,
                        (wx < 0 and -1 or 1) * (30 + math.random() * 60), -120 - math.random() * 80, 0.6 + math.random() * 0.3, 0.6, 1.6)
                end
            end
        end
        local f = ease_out(g / C2.FALL_TIME)
        for i = 1, 4 do
            local c = self.cb[i]
            local side = (c.sp.x < 0) and -1 or 1
            local bx, by = c.last_x, c.last_y
            if c.sp.act == "hood" then
                -- slides off the hood to the right as the car shoots away, tumbles
                self.set_burger(self, i, bx + 70 * f, by - 30 * f - math.sin(math.pi * f) * -20)
                self.burger_pose(i, 1.15 - 0.25 * f, 1.15 - 0.45 * f, -120 * f)
                self.blist[i].z = finish.sedan_z(self) + (f < 0.5 and 0.05 or 0.034)
            else
                self.set_burger(self, i, bx + side * C2.KNOCK_DX * f, by - 20 * f)
                self.burger_pose(i, 1 + 0.2 * f, 1 - 0.45 * f, side * -90 * f)     -- knocked flat on the asphalt
            end
        end
        self.send_burgers(self)
        self.sedan_shake = math.max(0, self.sedan_shake - 10 * dt)
        finish.place_sedan(self)
        if g >= math.max(C2.JERK_TIME, C2.FALL_TIME) then self.cs2_done = true end
        return
    end

    -- burgers: run in (staggered), then act
    for i = 1, 4 do
        local c = self.cb[i]
        local u = t - (C2.BURGER_DELAYS[i] or 0)
        local x, y, z, sx, sy, rot
        if u < 0 then
            x, y, z, sx, sy, rot = c.from.x, c.from.y, nil, 1, 1, 0
        elseif u < C2.BURGER_RUN then
            local e = ease_inout(u / C2.BURGER_RUN)
            x, y = lerp(c.from.x, c.to.x, e), lerp(c.from.y, c.to.y, e)
            z, sx, sy, rot = (e > 0.6) and (finish.sedan_z(self) + c.sp.z) or nil, 1, 1, 0
        else
            x, y, z, sx, sy, rot = act(self, i, c, u - C2.BURGER_RUN, dt)
        end
        c.last_x, c.last_y = x, y
        self.set_burger(self, i, x, y)
        self.blist[i].z = z
        self.burger_pose(i, sx, sy, rot)
    end
    self.send_burgers(self)

    -- the car: rocks with the blows; idles once the engine runs
    if self.engine_on then self.sedan_shake = math.max(self.sedan_shake, 0.8) end
    self.sedan_shake = math.max(0, self.sedan_shake - 8 * dt)
    finish.place_sedan(self)

    if self.inset2_done and not self.getaway_t then self.getaway_t = 0 end
end

-- messages from the cut-in
function M.on_event(self, id)
    if id == "crank" then
        self.sedan_shake = math.max(self.sedan_shake, 1.2)
    elseif id == "caught" then
        self.engine_on = true
        finish.lights(self, 1.0, 0.55, 0.85)                      -- headlights, tail lights, beams
        self.sedan_shake = 3
    end
end

function M.leave(self)
    if self.inset2 then
        pcall(go.delete, self.inset2)
        self.inset2, self.inset2_url = nil, nil
        pcall(factory.unload, INSET2_FACTORY)
    end
end

return M
