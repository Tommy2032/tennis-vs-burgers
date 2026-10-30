-- l1_ending.lua: the end of the drive (Level 1) - the forest edge along the right of the road and the final cutscene.
-- Part of main/level1/l1_drive.lua (functions take the director's `self`; self.drive is the drive state); numbers: ENDING in
-- level1_config.lua, art: tools/render_forest.js -> assets/level1/forest, main/level1/l1_forest.atlas.
--
-- Cutscene (top-down, the road keeps its camera): the sedan brakes and glides onto the right shoulder (x / y / yaw eased, the
-- road scroll dies out with it, brake lights, then hazard lights), the driver's door swings open, the hero climbs out (the
-- boarding of l1_finish.lua reversed, the door stays open), runs around the rear and right into the forest - shrinking and
-- darkening under the foreground firs - and the screen fades out (l1_drive.complete_level).
local visual = require "main.visual_config"
local cfg = require "main.level1.level1_config"
local art = require "main.level1.l1_finale_art"
local finish = require "main.level1.l1_finish"
local sfx = require "main.sfx"

local M = {}
local E, B, CC = cfg.ENDING, cfg.BOARD, cfg.CAR
local SA = art.sedan
local FOREST = "#forest_factory"
local HIDDEN_Y = -4000
local TILE_W, TILE_H = 192, 512
local GLIDE_Y = 50                -- px the sedan rolls on up the screen while braking
local PLAYER_SPRITE = "/player#sprite"

local function v3(x, y, z) return vmath.vector3(x, y, z or 0) end
local function lerp(a, b, k) return a + (b - a) * k end
local function clamp01(k) return math.max(0, math.min(1, k)) end
local function ease_inout(k) k = clamp01(k) return -(math.cos(math.pi * k) - 1) * 0.5 end
local function ease_out(k) k = clamp01(k) return 1 - (1 - k) * (1 - k) end
local function ease_in(k) k = clamp01(k) return k * k * k end
local function ease_back(k) k = clamp01(k) - 1 return 1 + 2.4 * k * k * k + 1.4 * k * k end

-- ── the forest edge: tiles of one strip along the road (road coordinate = rs) ───────────────────────────────────
-- Called every frame of the drive. The first tiles are narrower, so the forest thickens from its start line.
function M.forest_tick(self)
    local d = self.drive
    local p = d.p
    local f = d.forest
    if not f then f = { tiles = {} }; d.forest = f end
    local rs0 = E.FOREST_FROM_M * cfg.PX_PER_M
    local k_lo = math.max(0, math.floor((p.s - (d.y - visual.VIEW_BOTTOM) - rs0) / TILE_H) - 1)
    local k_hi = math.floor((p.s + (visual.VIEW_TOP - d.y) - rs0) / TILE_H) + 1
    for k, id in pairs(f.tiles) do
        if k < k_lo or k > k_hi then pcall(go.delete, id); f.tiles[k] = nil end
    end
    if k_hi < 0 then return end
    local right = E.FOREST_LEFT + TILE_W
    for k = k_lo, k_hi do
        local sx = (k == 0 and 0.4) or (k == 1 and 0.7) or 1
        local y = d.y + (rs0 + (k + 0.5) * TILE_H - p.s)
        local id = f.tiles[k]
        if not id then
            id = factory.create(FOREST, v3(right, y, E.FOREST_Z), nil, nil, v3(sx, 1, 1))
            pcall(sprite.play_flipbook, msg.url(nil, id, "sprite"), hash("l1_forest_edge"))
            f.tiles[k] = id
        end
        go.set_position(v3(right - TILE_W * sx * 0.5, y, E.FOREST_Z), id)
    end
end

-- ── the cutscene ────────────────────────────────────────────────────────────────────────────────────────────────
local function times()
    local t = {}
    t.stop = E.PULL_OVER
    t.door = t.stop + E.STOP_DELAY
    t.out = t.door + E.DOOR_OPEN
    t.run = t.out + E.GET_OUT
    t.fade = t.run + E.RUN
    return t
end
local ET = times()

function M.start(self)
    local d = self.drive
    local p = d.p
    local s = self.sedan_s
    local e = { t = 0, x0 = p.x, y0 = d.y, v0 = p.v, s0 = p.s, rot0 = self.sedan_rot, once = {} }
    e.x1 = E.FOREST_LEFT - E.STOP_X_GAP - SA.half_w * s            -- the right side of the body at the forest edge
    e.y1 = e.y0 + GLIDE_Y
    e.s1 = e.s0 + e.v0 * E.PULL_OVER / 3                             -- v = v0 (1 - k)^2
    -- the hero's way, known in advance (the sedan ends at (x1, y1)): out of the door, down past the rear, right into the trees
    e.stand_x = e.x1 + (SA.door_mid[1]) * s - B.STAND_DX
    e.stand_y = e.y1 + SA.door_mid[2] * s
    e.seat_x, e.seat_y = e.x1 + SA.seat[1] * s, e.y1 + SA.seat[2] * s
    e.row_y = e.y1 - SA.rear * s - E.EXIT_Y_GAP
    e.end_x = E.FOREST_LEFT + 80
    -- tint of the hero to restore
    local ok, tint = pcall(go.get, PLAYER_SPRITE, "tint")
    e.tint = ok and tint or vmath.vector4(1, 1, 1, 1)
    -- foreground firs: standing on the road coordinate so they scroll in with the forest and rest at the hero's row
    e.firs = {}
    for i, fr in ipairs(E.FIRS) do
        local sc = fr[4]
        local id = factory.create(FOREST, v3(fr[1], HIDDEN_Y, E.FIR_Z), nil, nil, v3(sc, sc, 1))
        pcall(sprite.play_flipbook, msg.url(nil, id, "sprite"), hash(fr[3]))
        e.firs[i] = { id = id, x = fr[1], rs = e.s1 + (e.row_y + fr[2] - e.y1) }
    end
    -- Clean up any traffic cars around the sedan pull-over area or hero's exit to the forest
    local cars = d.w.cars
    local i = 1
    while i <= #cars do
        local c = cars[i]
        -- If the car is on the right shoulder, or within the finish arrival zone
        if (c.x > CC.LANE_EDGE_BC - 30) or (c.rs >= p.s - 200 and c.rs <= p.s + 800) then
            if d.w.on_remove then d.w.on_remove(c) end
            if c.go then pcall(go.delete, c.go) end
            if c.beam then pcall(go.delete, c.beam) end
            table.remove(cars, i)
        else
            i = i + 1
        end
    end

    -- no burgers in the cutscene
    for i = 1, 4 do self.set_burger(self, i, self.blist[i].x, HIDDEN_Y) end
    self.send_burgers(self)
    self.set_scroll(self, p.v)
    d.ending = e
end

local function once(e, key, fn)
    if not e.once[key] then e.once[key] = true; fn() end
end

local function set_hero_tint(e, b, a)
    pcall(go.set, PLAYER_SPRITE, "tint", vmath.vector4(b, b, b, a))
end

local function hazard(self, t)
    local on = (math.floor(t * 5) % 2 == 0) and 1 or 0
    finish.lights(self, 0.3 + on * 0.6, 0.3 + on * 0.7, 0.85 * (1 - ease_inout((t - ET.stop + 0.4) / 0.8)))
end

-- Called every frame instead of the rules once the goal is reached. Returns true when the cutscene is over.
function M.tick(self, raw)
    local d = self.drive
    local p = d.p
    local e = d.ending
    e.t = e.t + raw
    local t = e.t

    -- a) / b) the sedan pulls over, the road dies out with it
    local k = clamp01(t / ET.stop)
    local ex = ease_inout(k)
    p.s = e.s0 + e.v0 * E.PULL_OVER * (1 - (1 - k) ^ 3) / 3
    p.v = e.v0 * (1 - k) ^ 2
    p.x = lerp(e.x0, e.x1, ex)
    d.y = lerp(e.y0, e.y1, ease_out(k))
    self.set_scroll(self, p.v)
    self.sedan_x, self.sedan_y = p.x, d.y
    self.sedan_off.x, self.sedan_off.y = 0, 0
    self.sedan_rot = lerp(e.rot0, 0, ex) + E.YAW_DEG * math.sin(math.pi * k)
    self.sedan_shake = 0
    if t < ET.stop then
        sfx.loop("l1_engine_loop", "drive", 0.35 + 0.4 * p.v / CC.CRUISE)
        if t < E.HAZARD_FROM then finish.lights(self, 1.0, 1.0, 0.85) else hazard(self, t) end
    else
        once(e, "engine_off", function() sfx.release("l1_engine_loop", "drive") end)
        hazard(self, t)
    end

    -- c) the driver's door opens (it stays open)
    if t >= ET.door then
        once(e, "door_sfx", function() sfx.play("l1_door_open", { gain = 0.8 }) end)
        self.door_angle = B.OPEN_ANGLE * ease_back((t - ET.door) / E.DOOR_OPEN)
    end

    -- d) the hero climbs out: the boarding reversed (he shrinks back to full size and turns toward the door side)
    if t >= ET.out and t < ET.run then
        once(e, "run_anim", function() msg.post("/player#player", "play_key", { key = "run" }) end)
        local u = clamp01((t - ET.out) / E.GET_OUT)
        local m = ease_inout(u)
        local sc = lerp(B.ENTER_SCALE, 1, m)
        self.hero_pose(self, sc, sc * lerp(1, 0.92, math.sin(math.pi * m)), lerp(-90, 90, ease_out(u * 1.6)))
        local z = (m < 0.6) and (finish.sedan_z(self) + 0.02) or visual.z_of("player", e.stand_y)
        self.place_hero(self, lerp(e.seat_x, e.stand_x, m), lerp(e.seat_y, e.stand_y, m) - math.sin(math.pi * m) * 6, z)
    end

    -- e) he runs round the rear and into the forest, smaller and darker, under the firs
    if t >= ET.run then
        local u = clamp01((t - ET.run) / E.RUN)
        local m = u ^ 1.15
        local leg1 = math.abs(e.stand_y - e.row_y)
        local leg2 = math.abs(e.end_x - e.stand_x)
        local dist = m * (leg1 + leg2)
        local hx, hy, deg
        if dist < leg1 then
            hx, hy = e.stand_x, lerp(e.stand_y, e.row_y, dist / leg1)
            deg = lerp(90, 180, ease_out(dist / (leg1 * 0.35)))
        else
            local q = (dist - leg1) / leg2
            hx, hy = lerp(e.stand_x, e.end_x, q), e.row_y
            deg = lerp(180, 270, ease_out(q / 0.15))
        end
        local f = lerp(1, E.RUN_END[1], ease_in(u))
        self.hero_pose(self, f, lerp(1, E.RUN_END[2], ease_in(u)), deg)
        self.place_hero(self, hx, hy, visual.z_of("player", hy))
        set_hero_tint(e, lerp(1, E.RUN_TINT, u ^ 1.3), u > 0.85 and (1 - (u - 0.85) / 0.15) or 1)
    end

    -- the sedan itself and the firs
    finish.place_sedan(self)
    for _, fr in ipairs(e.firs) do
        local y = d.y + (fr.rs - p.s)
        if y > visual.VIEW_BOTTOM - 120 and y < visual.VIEW_TOP + 120 then go.set_position(v3(fr.x, y, E.FIR_Z), fr.id)
        else go.set_position(v3(fr.x, HIDDEN_Y, E.FIR_Z), fr.id) end
    end

    if t >= ET.fade and not e.over then
        e.over = true
        self.place_hero(self, e.end_x, HIDDEN_Y)
        return true
    end
    return false
end

function M.cleanup(self)
    local d = self.drive
    if not d then return end
    if d.forest then for _, id in pairs(d.forest.tiles) do pcall(go.delete, id) end; d.forest = nil end
    if d.ending then
        for _, fr in ipairs(d.ending.firs) do pcall(go.delete, fr.id) end
        pcall(go.set, PLAYER_SPRITE, "tint", d.ending.tint)
    end
end

M.TOTAL = ET.fade
return M
