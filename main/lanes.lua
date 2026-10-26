-- lanes.lua
-- Single source of truth for the 6 vertical zones of the playfield, left to right (world x).
-- Player, burgers, crates, traffic, parking and the background all read from here.

local M = {}

M.SCREEN_WIDTH = 720

-- Zone ids
M.SEA      = 1  -- decorative, not walkable
M.BEACH    = 2
M.SIDEWALK = 3
M.ONCOMING = 4  -- cars drive down the screen
M.SAME_DIR = 5  -- right-hand road lane (name from the old two-way road; Free Play cars here drive down the screen as well)
M.PARKING  = 6  -- parked cars block their slot, an empty slot is safe from traffic

-- Zone widths in percent of SCREEN_WIDTH, must add up to 100.
-- The painted borders of coastal_bg.png are stretched onto these widths by ground.fp
-- (see visual_config.lua), so the art follows this table.
local PERCENT = { 7, 15, 16, 21, 21, 20 }
local WIDTHS = {}
for i, p in ipairs(PERCENT) do WIDTHS[i] = M.SCREEN_WIDTH * p / 100 end

local DEFS = {
    { id = M.SEA,      name = "sea",      walkable = false, dangerous = false, car_dir = 0 },
    { id = M.BEACH,    name = "beach",    walkable = true,  dangerous = false, car_dir = 0 },
    { id = M.SIDEWALK, name = "sidewalk", walkable = true,  dangerous = false, car_dir = 0 },
    { id = M.ONCOMING, name = "oncoming", walkable = true,  dangerous = true,  car_dir = -1 },
    { id = M.SAME_DIR, name = "same_dir", walkable = true,  dangerous = true,  car_dir = -1 },   -- Free Play: oncoming too (main/free_traffic.lua)
    { id = M.PARKING,  name = "parking",  walkable = true,  dangerous = false, car_dir = 0 },
}

-- ── Level 1 layout (night road) ──────────────────────────────────────────────
-- Same 6 slots, other meaning, so every script keeps reading zones / BURGER_ZONES unchanged:
--   forest | shoulder | lane 1 | lane 2 | shoulder | forest
--   SEA      BEACH      SIDEWALK  ONCOMING  SAME_DIR   PARKING
-- The 4 running lanes (BEACH .. SAME_DIR) are equal; the two forests are walls (not walkable),
-- so the player's clamp (WALK_MIN / WALK_MAX) ends exactly at the forest edge.
-- LANE_W equals the width of a Free Play road lane, so every object keeps its size
-- (visual_config.LANE_W is read from the ONCOMING zone width).
M.LEVEL1 = {
    LANE_W   = 151.2,   -- px, one running lane (shoulder or road lane)
    FOREST_W = 57.6,    -- px, the impassable tree wall on each side (SCREEN_WIDTH = 2 * FOREST_W + 4 * LANE_W)
}
assert(math.abs(2 * M.LEVEL1.FOREST_W + 4 * M.LEVEL1.LANE_W - M.SCREEN_WIDTH) < 0.01,
    "lanes.lua: LEVEL1 forest + lanes must add up to SCREEN_WIDTH")

local LEVEL1_DEFS = {
    { name = "forest_l",  walkable = false, width = M.LEVEL1.FOREST_W },
    { name = "shoulder_l", walkable = true, width = M.LEVEL1.LANE_W },
    { name = "lane_l",    walkable = true,  width = M.LEVEL1.LANE_W },
    { name = "lane_r",    walkable = true,  width = M.LEVEL1.LANE_W },
    { name = "shoulder_r", walkable = true, width = M.LEVEL1.LANE_W },
    { name = "forest_r",  walkable = false, width = M.LEVEL1.FOREST_W },
}

M.zones = {}
for i = 1, #DEFS do M.zones[i] = { id = i } end   -- tables stay the same objects across layouts

M.CRATE_ZONES, M.BURGER_ZONES, M.TRAFFIC_ZONES = {}, {}, {}
M.WALK_MIN, M.WALK_MAX = 0, 0
M.CAR_ZONE = M.SAME_DIR   -- where the Level 1 opening car drives
M.layout = "default"

-- "default" = Free Play / Story, "level1" = night road. game_mode.set() calls this before a
-- scene loads, so scripts that read the lanes at load time (player bounds, burger lanes) see the right one.
function M.set_layout(name)
    local level1 = name == "level1"
    local x = 0
    for i, base in ipairs(DEFS) do
        local z = M.zones[i]
        local def = level1 and LEVEL1_DEFS[i] or base
        z.id        = base.id
        z.name      = def.name
        z.walkable  = def.walkable
        z.dangerous = (not level1) and base.dangerous
        z.car_dir   = level1 and 0 or base.car_dir
        z.width  = level1 and def.width or WIDTHS[i]
        z.x_min  = x
        z.x_max  = x + z.width
        z.center = x + z.width * 0.5
        x = z.x_max
    end
    assert(math.abs(x - M.SCREEN_WIDTH) < 0.01, "lanes.lua: zone widths must add up to SCREEN_WIDTH")

    -- Outer bounds of the walkable zones (they are contiguous)
    M.WALK_MIN, M.WALK_MAX = math.huge, -math.huge
    for _, z in ipairs(M.zones) do
        if z.walkable then
            M.WALK_MIN = math.min(M.WALK_MIN, z.x_min)
            M.WALK_MAX = math.max(M.WALK_MAX, z.x_max)
        end
    end

    -- Which zones get what
    M.CRATE_ZONES   = { M.BEACH }                                     -- crates and donuts (the sidewalk stays free)
    M.BURGER_ZONES  = { M.BEACH, M.SIDEWALK, M.ONCOMING, M.SAME_DIR } -- one burger each (Level 1: the 4 lanes)
    M.TRAFFIC_ZONES = { M.ONCOMING, M.SAME_DIR }
    M.CAR_ZONE      = level1 and M.ONCOMING or M.SAME_DIR              -- Level 1: the right road lane
    M.layout        = level1 and "level1" or "default"
end
M.set_layout("default")

function M.center(id)
    return M.zones[id].center
end

function M.zone_at(px)
    for _, z in ipairs(M.zones) do
        if px >= z.x_min and px < z.x_max then return z.id end
    end
    return px < 0 and M.SEA or M.PARKING
end

-- ── Parking slots ────────────────────────────────────────────────────────────
-- Parked cars report their y every frame (shared Lua state), so the player can treat
-- an occupied slot as a wall. Half of the blocked y-range around a parked car:
-- half a car length plus half the player (visual_config.lua overwrites it from the real sizes).
M.PARKED_BLOCK_HALF = 132
M.parked = {}

function M.parking_blocked(py)
    for _, cy in pairs(M.parked) do
        if math.abs(cy - py) < M.PARKED_BLOCK_HALF then return true end
    end
    return false
end

return M
