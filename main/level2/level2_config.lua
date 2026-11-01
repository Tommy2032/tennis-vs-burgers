-- level2_config.lua: every number of Level 2 (the night forest runner, main/level2/). Units: metres, seconds, and px of
-- the low-res frame (VIEW.RT_W wide; main/level2/l2_view.lua turns the world into it).
--
-- The path is a chain of straight segments joined by 90-degree junctions (Temple Run): the hero always runs along the
-- centre of the path; swipe up = jump, down = slide, left / right = turn at a junction (only inside its turn window).
local M = {}

M.LEVEL2 = {
    GOAL_M        = 200,     -- the cabin door; the HUD shows "d / GOAL_M m"
    FINALE = {
        TURN_AT_M = 150,          -- a guaranteed blind left turn; the cabin is drawn only on the segment after it
        ENTRY_AT_M = 180,         -- player input off: smooth approach towards the cabin clearing
        CUT_AT_M = 191,           -- transition to side-view cutscene a few meters short of the cabin (GOAL_M = 200)
        HOUSE_LAT = 6.2,          -- m right of the final trail's centre line (cabin center)
        APPROACH_LAT = 2.8,       -- m right: hero veers towards the cabin clearing
        DOOR_LAT = 6.86,          -- m right (cabin doorway center: +0.66m from cabin center)
        ENTRY_CAMERA_RAD = 0.16,  -- camera eases gently to frame Tom and the house
        SNAG_S = 2.5,             -- the burger catches on roots and the chase distance visibly opens on the straight
        SNAG_C = 0.85,
    },
    FADE_IN_S     = 0.8,     -- s: the black from Level 1 (the hero runs into the forest) fades out at the start (l2_fade.gui)
    -- speed grows slowly with the distance and stops at MAX
    SPEED_START   = 9.5,     -- m/s
    SPEED_MAX     = 14.0,    -- m/s (+47%), capped
    SPEED_RAMP_M  = 540,     -- m to go from START to MAX (linear)
    -- combo: consecutive clean actions (jump / slide / turn that were not late) raise the multiplier of tennis balls; a stumble
    -- resets it. STEPS = streak needed for x2, x3, x4. A near miss ("CLOSE!") pays NEAR_BONUS balls.
    COMBO = { STEPS = { 5, 12, 22 }, NEAR_BONUS = 3 },
    -- feel
    JUICE = {
        SLOWMO_S = 0.15, SLOWMO_K = 0.6, NEAR_COOLDOWN_S = 1.2, FLASH_S = 0.3,   -- "CLOSE!": slow-mo (real s, x speed), cooldown
        FOV_KICK = 0.06,         -- during a sprint the picture zooms out by this much (the hero keeps his size)
        SPEED_LINES = 14, LINE_EVERY_S = 0.035, LINE_MIN_C = 0.2,   -- streaks at the sides of the frame, sprint only
        LAND_SHAKE_S = 0.1, FASTFALL_SHAKE_S = 0.22, DUST = 3,
        TURN_LEAVES = 7, BALL_SPARKS = 3,
        POP_S = 0.2, CLOSE_S = 0.85, LOST_S = 0.6,                               -- HUD pops
        MUSIC_HI_RATE = 1.5,     -- how fast the drive layer follows the intensity (gain per s)
    },
    -- sprint bursts ("downhill"): inside a flagged flow section the speed rises by MULT over EASE_M, holds, eases back
    SPRINT = {
        MULT = 0.15, EASE_M = 8,
        TILT_PX = 9,         -- the horizon rises this many px while it lasts (the path tilts down), eased by the speed envelope
        FROM_M = 70, MIN_GAP_M = 150, CHANCE = 0.8, LEN_M = { 46, 56 },   -- 3-4 s
    },

    JUMP_S        = 0.72,    -- s in the air
    JUMP_H        = 1.3,     -- m, the top of the arc
    FAST_FALL     = 3.0,     -- swipe down in the air: the rest of the jump plays this much faster, then the slide
    SLIDE_S       = 0.75,    -- s low
    SLIDE_H       = 0.7,     -- m, the hero's height while sliding (running: RUN_H)
    RUN_H         = 1.6,     -- m

    BUFFER_S      = 0.35,    -- a jump / slide swipe that cannot run yet waits this long (one swipe is kept)
    SWIPE_MIN     = 0.06,    -- of the screen width: a drag this long is a swipe (fires while the finger moves)
    STRIDE_M      = 3.6,     -- m per run cycle (8 frames): the legs follow the speed

    -- turns
    TURN_WINDOW_M = 13.0,    -- the window opens this far before the junction centre (~1.0 s at max speed) and closes
                             -- when the hero reaches the wall of trees at its far edge. A swipe in it is kept (the last
                             -- one counts) and the turn happens at the centre; a swipe after the centre turns at once.
                             -- Swipes outside a window do nothing.
    TURN_SWING_S  = 0.25,    -- s: the camera swings 90 degrees (ease-out)
    WALL_GAP_M    = 0.4,     -- the hero hits the wall this far before the far edge of the junction
    BARRIER_S     = 3.0,     -- m into a blocked branch: the thicket he runs into
    LATE_EASE_S   = 0.3,     -- a late turn (after the centre) puts him off the new centre line: eased back in this long

    -- stumbling: a mistimed jump / slide (he did act, too early or late) = stumble, the burgers close in; a second
    -- stumble within STUMBLE_CAUGHT_S, a log / branch hit without any action, or running into trees = caught
    STUMBLE_S        = 0.5,
    -- chase pressure: c in 0..1 = how close the burger is (drawn as its peek at the bottom edge). It creeps up with time,
    -- clean actions push it back, late ones (little slack) let it gain. A stumble at c >= CAUGHT_C = caught. The first
    -- stumble puts it right behind him (c = 1) until RECOVER_ACTIONS clean actions; a second stumble before that = caught.
    PRESSURE = {
        DRIFT_S = 0.020, CAP = 0.7,
        CLEAN = -0.12, LATE = 0.16,
        LATE_S = 0.10,           -- an obstacle action with less slack than this (s, to the edge of the valid window) is "late"
        NEAR_S = 0.06,           -- ... less than this = a near miss ("CLOSE!")
        TURN_LATE_S = 0.25,      -- a turn swipe this close to the junction centre (or after it) is late
        TURN_NEAR_S = 0.08,
        CAUGHT_C = 0.85, STUMBLE_C = 1.0, RECOVER_ACTIONS = 4, RECOVER_C = 0.5,
        PEEK_FROM_C = 0.35,      -- from this c the burger shows its head continuously; px = lerp(RANDOM_PX, STUMBLE_PX, ..)
    },

    -- the chasing burger: one big burger behind him, in screen space at the bottom edge. Heights are px of the low-res
    -- frame from its bottom to the top of the bun (the hero's feet are at VIEW.HERO_Y = 44): it only ever peeks behind
    -- his legs, in the bottom ~16-18% of the screen, behind every billboard (never over the path or the obstacles)
    CHASER = {
        HIDDEN_PX     = -10,     -- resting: fully below the screen
        PRESS_PX      = { 10, 28 },   -- chase pressure: the bun top px from c = PEEK_FROM_C to 1 (always under his feet, HERO_Y = 44)
        RANDOM_PX     = 34,      -- a random peek: only the top of the bun (the peeks stay under ~12% of the screen height)
        RANDOM_S      = { 8, 15 },     -- s between random peeks
        RANDOM_SHOW_S = { 0.8, 1.5 },
        TURN_DELAY_S  = 0.45,    -- after a turn it swings round the corner this much later ...
        TURN_PX       = 36,
        TURN_SHOW_S   = 1.0,
        STUMBLE_PX    = 40,      -- after a stumble: closer, lunging (gloves reaching for his legs), longer
        STUMBLE_SHOW_S = 2.2,
        RISE_PX_S     = 150,     -- px/s up
        DROP_PX_S     = 80,      -- px/s back down
        FPS           = 14,      -- run cycle
        Z_RUN         = -0.5,    -- behind the billboards, in front of the ground
        Z_EAT         = 0.6,     -- the eat sequence: in front of the hero, under the HUD
        -- losing (any cause): the burger eats him; s per stage (~2.5 s), a tap skips to the "caught" panel
        EAT = { STAGGER = 0.2, APPROACH = 0.5, OPEN = 0.2, JUMP = 0.18, CHOMP = 0.28, GULP = 0.16, CHEW = 0.42, HAPPY = 0.45, HOLD = 0.1 },
        SWING_S        = 0.4,    -- s: the camera swings round to the front view (inside the approach)
        EAT_FEET_BEHIND = 8,     -- px: its soles are this far above his while it opens (it stands behind him)
        EAT_FEET_BELOW = 8,      -- px: its feet stand this far below his while it eats
        EAT_JUMP_PX    = 18,     -- px: the hop before the chomp
    },
}

-- A log can be drawn as a stream instead (same rules, hitbox and spawn slot: the water band is OBST.log.depth wide, drawn
-- by l2_ground.fp; the director picks by seed). BANK_M = muddy bank beside the water, REACH_M = how far past the path edge
-- the water runs into the grass before it fades into the dark, SPLASH_M = a landing this close to the water splashes.
M.STREAM = { CHANCE = 0.3, BANK_M = 0.35, REACH_M = 3.2, SPLASH_M = 1.0, SLOTS = 3 }


-- The hollow-tree tunnel set-piece (art: tools/l2gfx/tunnel.js, layout: main/level2/l2_tunnel.lua, drawing: level2_director.script).
-- Built in depth: a gate (tn_gate), arch rings every RING_STEP_M along the trunk, an exit ring; each is projected by its own depth.
-- The gameplay (the hanging roots: place, timing, hitbox) is OBST.roots / RULES.SETPIECES.tunnel and is not touched by any of this.
M.TUNNEL = {
    RING_STEP_M  = 1.75,
    RING_IMGS    = { "tn_ring_a", "tn_ring_b", "tn_ring_c" },
    RING_FADE_Z  = { 3.4, 4.3 },
    GATE_FADE_Z  = { 4.2, 6.0 },     -- the gate is huge: it is gone within ~1.8 m of the hero passing it     -- a ring nearer than this to the camera fades out (alpha 0 at [1], opaque at [2])
    RING_FAR_Z   = 68,               -- m: rings farther than this are not drawn (the fog has taken them by then)
    MAX_RINGS    = 30,               -- sprites at once (the nearest ones win)
    FOG_IN       = 0.5,              -- interior fog = this * the open forest's, up to FOG_RAMP_Z, then the full fog
    FOG_RAMP_Z   = { 26, 66 },
    BORN_S       = 0.35,             -- a ring that appears (new segment) fades in this long
    TREE_CLEAR_M = 6.6,              -- no trees / plants nearer than this to the path axis along the trunk
    -- camera: after the gate it lowers a little and the field of view narrows; out of the exit it eases back
    CAM = { ENTER_S = 0.4, EXIT_S = 0.5, TILT_PX = -12, ZOOM = 0.07, BOB_PX = 0.8, BOB_HZ = 2.2, VIGNETTE = 0.2 },
    FLASH = { S = 0.55, MAX = 0.45 },                       -- the bloom as he runs out
    BLOOM = { FROM_M = 26, MIN = 0.3, MAX = 0.8, LIFT = 1.6, SCALE = 2.2, BEHIND_M = 1.0 },   -- the exit's glow behind the last ring
    SHROOM_STEP_M = { 2.2, 3.4 }, SHROOM_LAT = { 2.3, 2.75 },
    SHAFT_STEP_M = 8, SHAFT_LAT = 1.7, SHAFT_Z = { 7.5, 46 },
    DUST = 10, DUST_S = { 8, 30 },
    SWIRL = { BURST = 14, TRAIL_S = 0.6 },                  -- leaves at the exit
}

-- Falls: the failing outcomes at a stream (the log variant) and at a bridge gap (visuals and sounds only; the rules and the
-- timings are untouched). A stumble in the water fits inside L2.STUMBLE_S (FALL + SINK + CLIMB + SHAKE = 0.5 s); afterwards he
-- runs on soaked for WET_S. A lose in the water: topple, sink, sit dazed, then the usual eat sequence with a splash on the chomp.
-- The gap is always a lose: "oh no", the tumbling drop (the camera tilts down), the splash far below, then the burger looks
-- down at the edge and shrugs (no eating). A tap skips to the panel.
M.FALL = {
    STUMBLE = { FALL = 0.14, SINK = 0.08, CLIMB = 0.1, SHAKE = 0.18, PIN_BACK_S = 0.25 },   -- PIN_BACK_S: the water slides back to its place
    WET_S = 2.0, WET_TINT = { 0.74, 0.82, 0.96 }, DRIP_EVERY_S = 0.09,
    LOSE = { FALL = 0.42, SINK = 0.24, DAZE = 0.7 },
    GAP = { OHNO = 0.45, DROP = 0.95, DEPTH_M = 3.2, END_SCALE = 0.28, TILT_PX = 22, WOBBLE_PX = 1.2, LOOK = 0.9, SHRUG = 0.9, SPLASH_FPS = 12 },
    SPLASH_SCALE = 1.35,
}

-- Path obstacles (across the whole path). depth = m along the path (the hero collides while the depths overlap);
-- a log is cleared when his feet are above h, a branch when he slides under it.
M.OBST = {
    log    = { img = { "log_a" },    h = 0.5,  depth = 0.6, action = "jump" },
    branch = { img = { "branch_a" }, depth = 0.5, action = "slide" },
    -- set-piece obstacles (phase 2). action = what clears it; h = height of the thing to jump (log-like) ...
    gap      = { img = { "px_pit" },  h = 0.12, depth = 3.0, action = "jump", pit = true },   -- a hole in the bridge: be in the air
    roots    = { img = { "roots_a" }, depth = 0.5, action = "slide" },                          -- tunnel roots (like a branch)
    roll     = { img = { "roll_0" },  h = 0.5, depth = 0.7, action = "jump", appr = true },    -- the rolling log comes AT him
    leap_low = { img = { "tumble_burger_0" }, h = 0.5, depth = 0.8, action = "jump", appr = true },   -- the burger tumbles at him: jump
    leap_high = { img = { "hover_burger_0" }, depth = 0.8, action = "slide", appr = true },        -- the burger flies on a hoverboard at head height: slide
    -- the two hanging obstacles obey one grammar by HEIGHT BAND: anything across the path at HEAD height = slide, anything at
    -- SHIN height = jump. Both always block (they sway / swing, but what they require never changes): the vine curtain's bar
    -- hangs at head height whatever its phase (jumping into it is a hit), the log swings low whatever its phase (see SWING).
    vine     = { img = { "pd_bar" },  depth = 0.5, action = "slide", swing = true },
    swinger  = { img = { "pd_log" },  depth = 0.6, action = "jump", swing = true },
    -- things that approach: the object stands still (hidden / in its bush) until he is B m from it, then it comes at him with
    -- a closing factor c (its visual position s_vis = s + c * (s - hero s)); it meets the hero exactly at its s
    APPROACH = {
        roll = { c = 0.6, burst_s = 1.7, lat = 0 },
        leap_low = { c = 0.5, burst_s = 1.5, lat = 3.4 },
        leap_high = { c = 0.5, burst_s = 1.5, lat = 3.4 },
        READ_AHEAD_M = 36,       -- (1 + c) * B never exceeds this: the thing is on screen when it starts to move
    },
    SWING = {
        T_S = 2.2,               -- s per swing at the speed there (the phase runs with his distance: Pm = v * T_S)
        -- VINE CURTAIN: a bough between two trees (BOUGH_M high), vines hang from it into a bar. The bar's body covers
        -- BAR_BOTTOM_M .. BAR_TOP_M (head height: he runs 1.6 m high, slides 0.7 m, so 0.28 m = 7 px to spare under it);
        -- the whole curtain sways across the path (+- SWAY_RAD about the bough: the bar stays level, like a swing on
        -- parallel ropes, so it is in the band at the centre line for the whole swing)
        VINE = { BOUGH_M = 4.7, BAR_BOTTOM_M = 0.98, BAR_TOP_M = 1.72, SWAY_RAD = 0.06, TREE_X_M = 3.5, HINT_AHEAD_M = 17, HINT_END_M = 9 },
        -- LOW PENDULUM LOG: a beam PIVOT_M high on two posts, two ropes ROPE_M long, the log (radius RADIUS_M, HALF_W_M long
        -- either side of the centre line) swings along the path by +- AMP_M. Its lowest point skims the ground (bottom 0.16 m),
        -- its top is 0.64 m at the bottom of the swing and never above 0.82 m (it rises as it swings): always a jump.
        LOG = { PIVOT_M = 5.0, ROPE_M = 4.6, AMP_M = 1.2, RADIUS_M = 0.24, HALF_W_M = 1.85, EYE_X_M = 1.5, POST_X_M = 3.5, HINT_AHEAD_M = 17, HINT_END_M = 9 },
        WARN_M = 20,             -- the sound starts this far (m) before it, a second or so, and grows as he comes closer
    },
    HERO_DEPTH = 0.5,
    CLIPPED_JUMP_Y = 0.05,   -- hit a log while higher than this (he did jump) = stumble, lower = caught
    SLIDE_GRACE_S  = 0.25,   -- hit a branch less than this after a slide ended (or while one starts) = stumble
}

-- Generation ("route first, hazards second"): segment lengths, junction types and obstacles by the distance at the
-- segment start. main/level2/l2_rules.lua enforces the fairness rules below on top of the stage numbers.
M.RULES = {
    HUMAN_REACTION_S = 0.9,
    READ_Z      = 42,        -- m from the camera: a junction (its cross strip ~3 px tall) or an obstacle is readable
    -- the straight between two junctions: from the turn exit to the next window at least
    -- HUMAN_REACTION_S + TURN_SWING_S + MIN_STRAIGHT_EXTRA_S at the speed there
    MIN_STRAIGHT_EXTRA_S = 1.0,
    FIRST_OBST_AFTER_TURN_S = 1.6,   -- first obstacle after a turn exit (>= the swing + reaction + the action's lead)
    CALM_AFTER_TURN_S = 0.8,         -- (checked by the sim: nothing to do this long after a turn exit)
    CLEAR_BEFORE_WINDOW_S = 0.5,     -- no obstacle this close before a turn window opens
    FIRST_M     = 40,                -- m before the first obstacle of the level
    FIRST_SEG_M = { 95, 110 },       -- the first straight
    -- stages: from = m at the segment start; len = straight length (m, centre to centre); J = junction weights;
    -- gap = s between obstacles; jump / slide = obstacle weights
    -- (only J is used now: the junction kinds by distance; lengths and obstacles come from the intensity curve below)
    STAGES = {
        { from = 0,   J = { L = 1 } },
        { from = 100, J = { L = 2, T = 1 } },
        { from = 210, J = { L = 2, T = 1, FORK = 1.4 } },
        { from = 340, J = { L = 1.3, T = 1, FORK = 2.0 } },
    },
    HEAD_S      = 1.45,             -- a pattern right after a turn: first item this long after the turn (s). Warning >= 1.0 s:
                                     -- swing 0.25 s + reaction 0.9 s fit before the last valid input (the item minus 0.13 s)
    TAIL_CLEAR_S = 0.3,              -- a pattern right before a junction: the last item this long before the window opens
    MIN_INPUT_GAP_S = 0.6,           -- fairness: required inputs (ideal moments) are at least this far apart (checked by the sim)
    MIN_WARN_S  = 1.0,               -- fairness: an item is readable this long before its last valid input moment
    MIN_ITEM_GAP_S = 1.0,            -- inside a pattern, centre to centre
    EXTRA_QUICK_S = 0.55,            -- a "double turn" straight: window opens HUMAN_REACTION + SWING + this after the turn (normal: 1.0)

    -- intensity curve: 0..1 over the distance (1 from FULL_M on = the last 100 m of the level and beyond)
    PACE = {
        FULL_M = 500, I_MIN = 0.05,
        LEN_CALM = { 70, 90 }, LEN_HARD = { 44, 54 },   -- straight length (m) at intensity 0 / 1
        QUICK_FROM_I = 0.25, QUICK_CHANCE = 0.5,          -- double turns: a short straight, no obstacles, the next turn the other way
        ZIGZAG = 0.8,                                    -- chance that the next L turn is the opposite side of the last one
        -- obstacle gaps in seconds (centre to centre), between independent things, at intensity 0 / 1
        GAP_FLOW  = { { 3.0, 4.0 }, { 1.7, 2.3 } },
        GAP_COMBO = { { 2.3, 3.0 }, { 1.3, 1.8 } },
        HEAD_CHANCE = 0.5, TAIL_CHANCE = 0.45,           -- times the intensity: a pattern right after / right before a turn
    },
    -- sections: the level is a chain of 20-60 m sections; a wave = flow, flow | combo, combo | set-piece, breather
    SECTIONS = {
        WARMUP_M = 110,
        FLOW   = { 26, 40 }, COMBO = { 28, 40 }, SETPIECE = { 44, 60 },
        BREATHER = { 26, 18 },           -- length at intensity 0 / 1 (m): shorter in the last stretch
        CALM_M = 22,                     -- the calm before a set-piece
        COMBO_FROM_I = 0.12,             -- step 2 of a wave is a combo once the intensity is above this (else flow)
        SETPIECE_EVERY_M = { 100, 150 }, SETPIECE_FROM_M = 140, PIECE_LEAD_M = 0,
        LOOKAHEAD_M = 400,
    },
    -- set-pieces: one per ~120-180 m (SECTIONS.SETPIECE_EVERY_M), never two in a row, with a calm section before. A piece type
    -- that was never used comes first (one new idea at a time). len = section length (m), n = items, gap = s between items
    SETPIECES = {
        roll     = { from = 140, len = { 46, 56 }, n = { 3, 3 }, gap = { 1.5, 1.9 }, mixed_branch = 0.25 },
        vine     = { from = 200, len = { 46, 56 }, n = { 3, 3 }, gap = { 1.4, 1.8 }, free_chance = 0, swinger_chance = 0.35 },
        bridge   = { from = 260, len = { 50, 60 }, n = { 2, 3 }, gap = { 1.6, 2.0 }, post_step_m = 3.0, pre_m = 14, post_m = 12 },
        tunnel   = { from = 380, len = { 52, 60 }, n = { 3, 3 }, gap = { 1.4, 1.8 }, fade_m = 9, flies = 14 },
        ambush   = { from = 320, len = { 46, 54 }, n = { 2, 3 }, gap = { 2.0, 2.5 }, high_chance = 0.5 },
        stampede = { from = 470, len = { 66, 72 }, every_m = 260, c = 0.9, end_c = 0.35 },
    },
    TAIL_ITEM_M = 8,                     -- the section ends this far after its last item (item-based pieces: len = last item + this)
    FIRST_ITEM_S = 1.2,                  -- a set-piece's first item this long after its section starts (s)

    -- pattern library. items ={ kind, dt } with dt = seconds after the previous item (centre to centre, at the speed there).
    -- anchor: free (inside a straight), head (first item HEAD_S after a turn), tail (last item TAIL_CLEAR_S before a window).
    -- from = m; a pattern that was never used yet is chosen first in a combo section (one new idea at a time, then mixed)
    PATTERNS = {
        { id = "log",        from = 0,   w = 1, anchor = "free", items = { { "log", 0 } } },
        { id = "branch",     from = 0,   w = 1, anchor = "free", items = { { "branch", 0 } } },
        { id = "log_log",    from = 50,  w = 1, anchor = "free", items = { { "log", 0 }, { "log", 1.25 } } },
        { id = "br_br",      from = 70,  w = 1, anchor = "free", items = { { "branch", 0 }, { "branch", 1.3 } } },
        { id = "head_log",   from = 90,  w = 1, anchor = "head", items = { { "log", 0 } } },
        { id = "log_br",     from = 105, w = 1, anchor = "free", items = { { "log", 0 }, { "branch", 1.05 } } },
        { id = "br_log",     from = 125, w = 1, anchor = "free", items = { { "branch", 0 }, { "log", 1.0 } } },
        { id = "tail_log",   from = 140, w = 1, anchor = "tail", items = { { "log", 0 } } },
        { id = "head_br",    from = 160, w = 1, anchor = "head", items = { { "branch", 0 } } },
        { id = "tail_br",    from = 180, w = 1, anchor = "tail", items = { { "branch", 0 } } },
        { id = "jsj",        from = 200, w = 1, anchor = "free", items = { { "log", 0 }, { "branch", 1.05 }, { "log", 1.05 } } },
        { id = "head_lb",    from = 220, w = 1, anchor = "head", items = { { "log", 0 }, { "branch", 1.05 } } },
        { id = "sjs",        from = 240, w = 1, anchor = "free", items = { { "branch", 0 }, { "log", 1.0 }, { "branch", 1.0 } } },
        { id = "tail_lb",    from = 260, w = 1, anchor = "tail", items = { { "log", 0 }, { "branch", 1.0 } } },
        { id = "log3",       from = 280, w = 1, anchor = "free", items = { { "log", 0 }, { "log", 1.2 }, { "log", 1.2 } } },
        { id = "head_bl",    from = 300, w = 1, anchor = "head", items = { { "branch", 0 }, { "log", 1.0 } } },
        { id = "tail_bl",    from = 320, w = 1, anchor = "tail", items = { { "branch", 0 }, { "log", 1.0 } } },
        { id = "llb",        from = 340, w = 1, anchor = "free", items = { { "log", 0 }, { "log", 1.2 }, { "branch", 1.05 } } },
        { id = "lbbl",       from = 380, w = 1, anchor = "free", items = { { "log", 0 }, { "branch", 1.0 }, { "branch", 1.2 }, { "log", 1.0 } } },
        { id = "zig4",       from = 420, w = 1, anchor = "free", items = { { "log", 0 }, { "branch", 1.1 }, { "log", 1.1 }, { "branch", 1.1 } } },
        { id = "chain5",     from = 470, w = 1, anchor = "free", items = { { "branch", 0 }, { "log", 1.0 }, { "log", 1.15 }, { "branch", 1.0 }, { "log", 1.0 } } },
    },
    MAX_SAME_J  = 2,                 -- at most this many junctions of one kind in a row
    -- gentle visual bends on the straights (no input): c(s) = AMP sin(2 pi s / LAMBDA + phase), zero near both ends
    BEND = { CHANCE = 0.7, AMP = { 0.6, 1.5 }, LAMBDA = { 40, 70 }, EDGE_M = 20, RAMP_M = 12 },
    -- tennis balls: a row in a free stretch, an arc over each log, low ones under each branch, and a lead row right after
    -- every junction on the way to go (drawn on the open branches before the turn: they hint the way)
    BALLS = { STEP_M = 2.0, ROW = { 4, 6 }, ROW_CHANCE = 0.7, LEAD = 5, H = 0.45, LOW_H = 0.35, PICK_M = 0.6 },
}

-- Scenery: trees and plants beside the path (billboards, pooled; only what is on screen gets a sprite)
M.SCENERY = {
    TREE_STEP  = { 2.2, 4.0 },           -- m between trees along each side
    TREE_OFF   = { 1.3, 6.5 },           -- m from the path edge
    ROW2_OFF   = { 6.5, 11 },            -- a sparser second row
    PLANT_STEP = { 1.4, 3.2 },
    PLANT_OFF  = { 0.15, 1.0 },
    WALL_ROWS  = { 1.0, 3.2, 5.6 },      -- m past the far edge of a junction: the dense wall of trees
    WALL_STEP  = 1.7,                    -- m between wall trees across
    WALL_HALF  = 13,                     -- m to each side of the centre line
    BRANCH_M   = 46,                     -- m of a branch dressed with trees before the turn
    BRANCH_NEAR_FROM = 9,                -- m along a branch where trees start on its side facing the camera
    OPEN_CLEAR_M = 24,                   -- m before a junction centre with no tall trees on an open side (low plants only)
    FIREFLIES  = 8,                      -- per open branch, at its mouth (drawn at least 0.8 of their size: lights)
}

-- GFX: how Level 2 is drawn. The world is drawn straight to the window at its native resolution with linear filtering and
-- mipmaps (no low-res target); every game number still counts in "design pixels" (VIEW.RT_W = 180 across the screen),
-- l2_view.K = window px per design px. The art is vector (tools/l2gfx/, docs/art_style.md): after changing it run
-- `node tools/l2gfx/build.js`. VIGNETTE = darkening of the corners (0 = off), drawn by main/render/l2_post.fp.
M.GFX = {
    DEBUG_HITBOX = false,   -- when true (?hitbox in the URL), the danger zone of the vine bar / the swinging log is drawn over the art
    DEBUG_GROUND = false,   -- when true, renders world grid lines, contact crosses and obstacle height lines
    VIGNETTE = 0.28,
    FOG_STEPS = 32,         -- fog on sprites is rounded to this many steps (sprites at similar depths batch)
    BOB = 0.7, SWAY = 1, AMBIENT_LEAVES = 8,   -- run bob (design px), tree sway / bush rustle (0 = off), drifting leaves
}
M.GFX.cur = M.GFX

-- The frame and the camera. Everything is drawn in design units VIEW.RT_W wide (the height follows the window's aspect),
-- projected straight onto the window (main/render/tvb.render_script, "l2_mode").
M.VIEW = {
    RT_W       = 180,
    HERO_Y     = 44,        -- px from the bottom: the hero's feet
    GROUND_PX  = 168,       -- px from the feet up to the horizon (less on short/wide screens: see l2_view)
    MAX_HORIZON_FRAC = 0.70,
    CAM_D      = 6.0,       -- m from the camera to the hero (the art is drawn for this depth: 25 px = 1 m)
    PX_PER_M   = 25,        -- lateral px per m at CAM_D
    NEAR       = 1.0,       -- m from the camera: nearer billboards are dropped
    FAR        = 80,        -- m: farthest billboard
    FOG_NEAR   = 18,        -- m: fog starts
    FOG_FAR    = 72,        -- m: fully fogged (= the horizon colour)
    PATH_HALF  = 2.6,       -- m: half width of the dirt path
    EDGE_W     = 0.45,      -- m: stony edge beyond it
    LOD_HALF   = 0.55,      -- sprite scale below which the 1/2 size art is used
    LOD_QUARTER = 0.28,     -- ... and the 1/4 size art
    MOON       = { x = 0.27, y_above = 0.62 },   -- moon: fraction of the width, fraction of the sky height above the horizon
    TREELINE_PX_PER_RAD = { 70, 140 },           -- far / near treeline shift per radian of camera turn
    SHAKE_PX   = 3, SHAKE_S = 0.35,              -- crash screen shake
}

-- HUD (drawn inside the low-res frame, on its pixel grid)
M.HUD = {
    MARGIN = 6,             -- px from the frame edges
    BAR_W  = 64, BAR_H = 3,
}

-- Sound: components #snd_<name> on l2_director.go, groups l2_sfx / l2_amb / l2_music (main/audio_settings.lua: they
-- follow the saved SFX / music volumes). The l2_* files come from `python tools/sfx/gen_level2_sfx.py`, all levelled to
-- the same loudness per kind, so these gains are the mix. crack / open / bite / gulp / burp / racket reuse older files.
M.SOUND = {
    GAIN = {
        step = 0.32, jump = 0.5, land = 0.42, slide = 0.5, turn = 0.4,
        stumble = 0.75, crash_trees = 0.9, crash_thicket = 0.9, crash_hit = 0.9, crack = 0.4,
        ball = 0.45, peek = 0.55, lunge = 0.7,
        swing = 0.5, open = 0.7, bite = 0.85, gulp = 0.75, chew = 0.6, burp = 0.65, racket = 0.5,
        start = 0.55, caught = 0.6, click = 0.6,
        rumble = 0.5, growl = 0.55, vine = 0.45, vine_rustle = 0.5, rope_creak = 0.5, log_whoosh = 0.6, plank = 0.5, stamp = 0.6, stinger_up = 0.45, stinger_calm = 0.4,
        close = 0.6, combo = 0.5, combo_lost = 0.4, sprint = 0.45,
        tstep = 0.42, tn_wind = 0.34,
        music = 0.38, music_hi = 0.34, forest = 0.55, stream = 0.5, splash = 0.45, splash_big = 0.7, splash_far = 0.6, fall_whoosh = 0.6, plank_creak = 0.5, drips = 0.35,
    },
    STREAM_HEAR_M = 30,       -- the brook's loop fades in as the nearest stream comes within this distance (m)
    STEPS        = 4,         -- step_1..step_N, never the same one twice in a row; one per footfall (2 per stride)
    STEP_PAN     = 0.08,      -- left / right foot
    STEP_JITTER  = 0.06,      -- +- speed (pitch) per step
    BALL_COMBO_S = 0.5,       -- a ball within this long after the last one steps the pitch up the scale below
    BALL_SCALE   = { 0, 2, 4, 7, 9, 12, 14, 16 },   -- semitones (major pentatonic); the last one repeats
    LUNGE_DELAY_S = 0.12,     -- the burger's lunge comes just after the stumble thud
    CLICK_BACK_SPEED = 0.8,   -- pause / menu clicks are pitched down, resume / retry are not
    MUSIC_FADE_S = 0.6,       -- the music fades out on a crash (restarts with the next run)
}

-- SHOWCASE: a fixed opening with every obstacle by ~145 m (for testing / showing the level); after it the normal
-- generator goes on. ON = false: the real level. Items alternate jump / slide 10.5 m (~1 s) apart; an item is at least
-- 15 m (~1.45 s) after a turn and 18 m before a junction centre (window 13 m + clear), which is why the turns sit where
-- they are. l2_rules.lua reads it (M.next: JUNCTIONS by segment, plan_more: SECTIONS in order).
M.SHOWCASE = {
    ON = true,
    -- junction centres, m from the start (segment 1, 2, 3)
    JUNCTIONS = { { at = 60, kind = "L" }, { at = 116, kind = "T" }, { at = 172, kind = "FORK" } },
    -- sections from 0 m in order: { kind, len } or { "setpiece", id, sec_len = m, kinds = { ... }, offs = { m from the
    -- section start } } (other fields override RULES.SETPIECES[id]). Set-pieces here have no calm before them.
    SECTIONS = {
        { "breather", 6 },
        { "setpiece", "roll",     sec_len = 12, kinds = { "roll" },              offs = { 8 } },             -- 14 m jump
        { "breather", 6 },                                                                                 -- a longer, empty approach to the vine (its first appearance + hint)
        { "setpiece", "vine",     sec_len = 18, kinds = { "vine", "swinger" },   offs = { 6.5, 17 }, free_chance = 0 },   -- 30.5 slide, 41 jump
        { "breather", 23 },                                                                                -- L at 60
        { "setpiece", "tunnel",   sec_len = 18, kinds = { "roots" },             offs = { 10 }, flies = 6 },  -- 75 slide
        { "setpiece", "bridge",   sec_len = 10, kinds = { "gap" },               offs = { 2.5 }, pre_m = 2, post_m = 6 },   -- 85.5 jump
        { "setpiece", "ambush",   sec_len = 5,  kinds = { "leap_high" },         offs = { 3 } },              -- 96 slide
        { "breather", 23 },                                                                                -- T at 116
        { "setpiece", "ambush",   sec_len = 12, kinds = { "leap_low" },          offs = { 11 } },             -- 132 jump
        { "setpiece", "stampede", sec_len = 21, kinds = { "branch", "log" },     offs = { 9.5, 20 } },        -- 142.5 slide, 153 jump
    },                                                                                                    -- FORK at 172
}

-- SHOWCASE_TUNNEL (dev, html5 ?l2&sc=tunnel): a 51 m run-up straight into a full-length hollow-tree tunnel (3 roots), to look at the
-- tunnel from far away and all the way through. Same format as SHOWCASE.
M.SHOWCASE_TUNNEL = {
    ON = true,
    JUNCTIONS = { { at = 150, kind = "L" }, { at = 210, kind = "T" }, { at = 270, kind = "FORK" } },
    SECTIONS = {
        { "breather", 48 },
        { "setpiece", "tunnel", sec_len = 56, kinds = { "roots", "roots", "roots" }, offs = { 14, 31, 46 }, flies = 14 },   -- gate at 51 m, roots at 62 / 79 / 94 m
        { "breather", 46 },
    },
}

return M
