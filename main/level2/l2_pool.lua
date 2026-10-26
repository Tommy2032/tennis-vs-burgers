-- l2_pool.lua: the pooled billboard sprites of Level 2 (main/level2/l2_billboard.go, created once in init and reused;
-- the sprite count is capped by the pool size). A billboard remembers its image, tint and flip, so unchanged values
-- are not sent again every frame.
local ART = require "main.level2.l2_art"

local M = {}

local HASH = {}
for name in pairs(ART.img) do HASH[name] = hash(name) end

-- the art is drawn ART.SCALE px per design px (GFX): the sprite scale is in design px, so divide it out
local INV = 1 / (ART.SCALE or 1)
local POS, SCALE = vmath.vector3(), vmath.vector3(1, 1, 1)
local NO_ROT = vmath.quat()

function M.new(factory_url, n)
    local p = { free = {}, size = n, used = 0 }
    for i = 1, n do
        local id = factory.create(factory_url, vmath.vector3(-1000, -1000, 0))
        local bb = { id = id, url = msg.url(nil, id, "sprite"), on = true, rot = 0 }
        M.hide(bb)
        p.free[#p.free + 1] = bb
    end
    return p
end

-- a billboard from the pool (shown), or nil when the pool is empty (the caller skips the object)
function M.get(p)
    local bb = table.remove(p.free)
    if bb then p.used = p.used + 1; M.show(bb) end
    return bb
end

function M.put(p, bb)
    if not bb then return end
    M.hide(bb)
    p.used = p.used - 1
    p.free[#p.free + 1] = bb
end

function M.show(bb) if not bb.on then bb.on = true; msg.post(bb.url, "enable") end end
function M.hide(bb) if bb.on then bb.on = false; msg.post(bb.url, "disable") end end

function M.image(bb, name)
    if bb.img ~= name then
        bb.img = name
        sprite.play_flipbook(bb.url, HASH[name] or hash(name))
    end
end

function M.flip(bb, f)
    f = f and true or false
    if bb.flip ~= f then bb.flip = f; sprite.set_hflip(bb.url, f) end
end

-- tint: r, g, b = light, f = fog 0..1 (already quantised by the caller)
function M.tint(bb, r, g, b, f)
    if bb.tr ~= r or bb.tg ~= g or bb.tb ~= b or bb.tf ~= f then
        bb.tr, bb.tg, bb.tb, bb.tf = r, g, b, f
        go.set(bb.url, "tint", vmath.vector4(r, g, b, f))
    end
end

function M.rotate(bb, rad)
    if bb.rot ~= rad then
        bb.rot = rad
        go.set_rotation(rad == 0 and NO_ROT or vmath.quat_rotation_z(rad), bb.id)
    end
end

-- centre position, depth order and scale
function M.place(bb, x, y, z, sx, sy)
    POS.x, POS.y, POS.z = x, y, z
    go.set_position(POS, bb.id)
    if bb.sx ~= sx or bb.sy ~= sy then
        bb.sx, bb.sy = sx, sy
        SCALE.x, SCALE.y = sx * INV, sy * INV
        go.set_scale(SCALE, bb.id)
    end
end

-- an image with its bottom-left corner on frame pixel (left, bottom), unscaled (HUD, pixel-exact)
function M.pixel(bb, name, left, bottom, z)
    M.image(bb, name)
    local a = ART.img[name]
    M.place(bb, math.floor(left) + a.w * 0.5, math.floor(bottom) + a.h * 0.5, z, 1, 1)
end

return M
