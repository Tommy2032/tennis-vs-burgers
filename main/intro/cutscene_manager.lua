-- cutscene_manager.lua: plays a cutscene written as a plain sequential function (a "director").
--
--   local Cutscene = require "main.intro.cutscene_manager"
--   local cs = Cutscene.new(function(cs)
--       fade_in();            cs:wait(1.3)
--       say("intro_line_1");  cs:wait_until(function() return dialog_done end)
--   end)
--   cs:on_skip(function(cs) fade_out(); cs:wait(0.35) end)   -- optional: runs instead of the rest when skipped
--   cs:on_complete(function(skipped) ... end)
--   cs:play()                 -- then call cs:update(dt) every frame
--   cs:skip()                 -- e.g. after "hold to skip"
--
-- The director runs as a coroutine. wait() keeps an absolute schedule: if a frame overshoots a wait, the next wait is
-- shorter, so the timings in the config stay true over the whole scene. wait_until() re-bases the schedule on "now".
-- A Lua error inside the director is printed and ends the cutscene as completed, so the player is never stuck.
local M = {}
M.__index = M

function M.new(director)
    return setmetatable({
        director = director,
        complete_cbs = {},
        skip_fn = nil,
        time = 0,        -- seconds since play()
        cursor = 0,      -- scheduled time of the current step
        state = "idle",  -- idle -> playing -> (skipping) -> done
        skipped = false,
    }, M)
end

function M:on_complete(cb) table.insert(self.complete_cbs, cb); return self end
function M:on_skip(fn) self.skip_fn = fn; return self end
function M:is_playing() return self.state == "playing" end
function M:is_done() return self.state == "done" end

local function run(self, fn)
    self.cursor = self.time
    self.co = coroutine.create(function() fn(self) end)
end

local function finish(self)
    if self.state == "done" then return end
    self.state = "done"
    self.co = nil
    for _, cb in ipairs(self.complete_cbs) do
        local ok, err = pcall(cb, self.skipped)
        if not ok then print("[Cutscene] on_complete error: " .. tostring(err)) end
    end
end

local function resume(self)
    if not self.co then return end
    local ok, err = coroutine.resume(self.co)
    if not ok then
        print("[Cutscene] director error: " .. tostring(err))
        finish(self)
        return
    end
    if self.co and coroutine.status(self.co) == "dead" then finish(self) end
end

function M:play()
    if self.state ~= "idle" then return end
    self.state = "playing"
    run(self, self.director)
    resume(self)
end

function M:update(dt)
    if self.state ~= "playing" and self.state ~= "skipping" then return end
    self.time = self.time + dt
    resume(self)
end

-- Blocks the director for t seconds (call only from inside the director / skip function)
function M:wait(t)
    self.cursor = self.cursor + (t or 0)
    while self.time < self.cursor do coroutine.yield() end
end

-- Blocks until fn() returns true (checked once per frame)
function M:wait_until(fn)
    while not fn() do coroutine.yield() end
    self.cursor = self.time
end

-- Stops the director where it is; runs the skip function (if any), then completes
function M:skip()
    if self.state ~= "playing" then return end
    self.skipped = true
    if self.skip_fn then
        self.state = "skipping"
        run(self, self.skip_fn)
        resume(self)
    else
        finish(self)
    end
end

-- Completes right away (no skip function)
function M:complete() finish(self) end

return M
