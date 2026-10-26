-- l1_diag_inset.lua: the diagonal cut-in of Level 1, shared by stage 2 (main/level1/l1_inset.gui_script) and cutscene 2
-- (main/level1/l1_inset2.gui_script).
--
-- The top part of the screen is covered by a picture whose lower edge is a small diagonal; the world keeps running
-- underneath. The shape is a STENCIL box turned by c.ANGLE (children are clipped to it), its pivot is the middle of its lower
-- edge = the cut line. Sliding in / out moves the cut line from above the screen to its place while the picture itself
-- stays put on the screen (a wipe, not a moving picture): the content is offset back by the clip's own position.
--
-- The functions work on the gui script's `self`: build() adds self.stage, self.clip, self.content (draw the picture into
-- it), self.edge; layout() sets self.vw, self.vh, self.y_final, self.y_hidden; slide_to() + update() animate the cut.
-- c = { HEIGHT, ANGLE, EDGE_COLOR, EDGE_W } (level1_config INSET / CUTSCENE2).
local M = {}

local v3, v4 = vmath.vector3, vmath.vector4

local function set_alpha(node, a) local c = gui.get_color(node); c.w = a; gui.set_color(node, c) end

-- the visible area in stage units (ADJUST_FIT: always contains 720x1280)
function M.visible_size()
    local w, h = window.get_size()
    if not w or w <= 0 or h <= 0 then return 720, 1280 end
    local s = math.min(w / 720, h / 1280)
    return w / s, h / s
end

function M.build(self, c)
    self.diag = c
    self.stage = gui.new_box_node(v3(360, 640, 0), v3(1, 1, 0))
    gui.set_visible(self.stage, false)
    gui.set_adjust_mode(self.stage, gui.ADJUST_FIT)

    self.clip = gui.new_box_node(v3(), v3(1, 1, 0))
    gui.set_parent(self.clip, self.stage, false)
    gui.set_pivot(self.clip, gui.PIVOT_S)
    gui.set_clipping_mode(self.clip, gui.CLIPPING_MODE_STENCIL)
    gui.set_clipping_visible(self.clip, false)
    gui.set_clipping_inverted(self.clip, false)

    self.content = gui.new_box_node(v3(), v3(1, 1, 0))
    gui.set_visible(self.content, false)
    gui.set_parent(self.content, self.clip, false)
end

-- the bright line along the cut (not clipped): call after the picture is built so it draws on top
function M.build_edge(self)
    local c = self.diag
    self.edge = gui.new_box_node(v3(), v3(1, 1, 0))
    gui.set_color(self.edge, c.EDGE_COLOR)
    gui.set_parent(self.edge, self.stage, false)
end

local function trig(c)
    local a = math.rad(-c.ANGLE)
    return math.sin(a), math.cos(a), math.abs(math.tan(a))
end

function M.layout(self)
    local c = self.diag
    local vw, vh = M.visible_size()
    local _, _, tan = trig(c)
    self.vw, self.vh = vw, vh
    self.y_final = vh * 0.5 - c.HEIGHT * vh
    self.y_hidden = vh * 0.5 + vw * 0.5 * tan + c.EDGE_W + 40
    -- stencil: a box much larger than the screen whose lower edge is the diagonal
    gui.set_size(self.clip, v3(vw * 3, vh * 3, 0))
    gui.set_euler(self.clip, v3(0, 0, -c.ANGLE))
    gui.set_euler(self.content, v3(0, 0, c.ANGLE))      -- cancels the clip's turn: the contents are axis-aligned
    if self.edge then
        gui.set_size(self.edge, v3(vw * 3, c.EDGE_W, 0))
        gui.set_euler(self.edge, v3(0, 0, -c.ANGLE))
    end
    self.win_w, self.win_h = window.get_size()
    M.set_slide(self, self.k or 0)
end

-- true when the window size changed since the last layout()
function M.resized(self)
    local w, h = window.get_size()
    return w ~= self.win_w or h ~= self.win_h
end

-- k = 0: the cut line above the screen (nothing covered), 1: at its place
function M.set_slide(self, k)
    local c = self.diag
    local sin, cos = trig(c)
    local e = -(math.cos(math.pi * k) - 1) * 0.5
    local y = self.y_hidden + (self.y_final - self.y_hidden) * e
    gui.set_position(self.clip, v3(0, y, 0))
    gui.set_position(self.content, v3(-y * sin + (self.shake_x or 0), -y * cos + (self.shake_y or 0), 0))
    if self.edge then
        gui.set_position(self.edge, v3(0, y, 0))
        set_alpha(self.edge, c.EDGE_COLOR.w * math.min(1, k * 4))
    end
    self.k = k
end

function M.slide_to(self, from, to, d)
    self.slide = { from = from, to = to, t = 0, d = math.max(0.01, d) }
end

-- advances a running slide; returns true while it runs
function M.update(self, dt)
    local s = self.slide
    if not s then return false end
    s.t = s.t + dt
    local k = math.min(1, s.t / s.d)
    M.set_slide(self, s.from + (s.to - s.from) * k)
    if k >= 1 then self.slide = nil end
    return true
end

return M
