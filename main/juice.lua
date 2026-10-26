-- juice.lua
-- Shared game-feel helpers for the burger eat animation: camera shake, global time scale
-- (hit-stop / slow-mo, applied by loader.script on the game proxy), pitch-varied sounds
-- and a global cap on live FX objects.

local visual = require "main.visual_config"

local M = {}

M.FX_CAP = 90          -- max live chomp_fx objects across all burgers (mobile budget)
M.fx_alive = 0         -- decremented by chomp_fx.script final()
M.PITCH_JITTER = 0.05  -- +-5 % so repeated chomps don't sound identical

-- factory.create with the cap; returns the id or nil
function M.fx(factory_url, pos, props)
    if M.fx_alive >= M.FX_CAP then return nil end
    local ok, id = pcall(factory.create, factory_url, pos, nil, props)
    if ok and id then
        M.fx_alive = M.fx_alive + 1
        return id
    end
end

-- Kick the camera off its rest position and let it spring back (elastic = decaying wobble)
function M.shake(strength, duration)
    local cam, x0, y0 = visual.CAMERA, visual.CAM_X, visual.CAM_Y
    local a = math.random() * math.pi * 2
    pcall(function()
        go.cancel_animations(cam, "position.x")
        go.cancel_animations(cam, "position.y")
        go.set(cam, "position.x", x0 + math.cos(a) * strength)
        go.set(cam, "position.y", y0 + math.sin(a) * strength)
        go.animate(cam, "position.x", go.PLAYBACK_ONCE_FORWARD, x0, go.EASING_OUTELASTIC, duration)
        go.animate(cam, "position.y", go.PLAYBACK_ONCE_FORWARD, y0, go.EASING_OUTELASTIC, duration * 0.85)
    end)
end

-- steps = { {factor, real_seconds}, ... }; the game runs at 1 again after the last step.
-- A new request replaces the running one. Applied outside the game proxy so a factor of 0 can end.
function M.time_scale(steps)
    pcall(msg.post, "controller:/loader#loader", "time_scale", { steps = steps })
end

-- Sound component url, gain 0..1; group "master" like every other sound in the project
function M.sfx(url, gain)
    local speed = 1 + (math.random() * 2 - 1) * M.PITCH_JITTER
    pcall(sound.play, url, { gain = gain or 1, speed = speed })
end

return M
