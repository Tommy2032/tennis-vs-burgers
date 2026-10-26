-- Obstacle "heaviness" and anti-squeeze tuning in one place.
-- Crates and cars are KINEMATIC: the player never moves them (the player is pushed back
-- out of contact in player.script). Collider sizes live in .go files (they cannot read Lua),
-- so keep these numbers in sync with them when tuning.
local M = {}

M.COLLISION_MARGIN   = 4      -- art px added per side to crate/car colliders (obstacle.go, traffic_car.go)
M.PLAYER_COLLIDER_W  = 74     -- player collider width in px (player.go half-extent 37 * 2)
M.MIN_PASSAGE_W      = M.PLAYER_COLLIDER_W + 16  -- a gap narrower than this counts as closed
M.CRATE_PUSH_SHIFT   = 0      -- px a crate may visually give way under the player (0 = rigid)
M.MAX_CORRECTION     = 60     -- px, cap for one-frame position correction of the player (anti-tunneling)

return M
