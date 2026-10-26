-- intro_config.lua: every timing, colour, volume and count of the intro cutscene in one place.
-- Times are in seconds. The order of events lives in the director of intro.gui_script; the numbers live here.
local M = {}

-- ── Flow ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
M.ENABLED = true                     -- false: "Play" always starts level 1 directly
M.ALWAYS_ON_PLAY = true              -- TEMP: every "Play" shows the intro, ignoring `intro_seen` (set false before release)
M.REPLAY_RETURNS_TO_MENU = true      -- "Replay intro" from Settings goes back to the menu (first run goes to level 1)

-- ── Timeline ─────────────────────────────────────────────────────────────────────────────────────────────────────────
M.T = {
    menu_fade_out     = 1.2,         -- menu -> black (ease in-out), done by the menu before the intro loads
    fade_in           = 1.3,         -- black -> room
    panel_in          = 0.6,         -- dialog panel appears
    before_first_line = 0.25,
    after_last_line   = 1.0,         -- pause after line 3, then the lightning
    -- lightning: flash -> decay -> dim -> flash -> decay
    flash_on          = 0.05,
    flash_decay       = 0.3,
    flash_gap         = 0.22,        -- dim between the two flashes
    thunder_delay     = 0.3,         -- thunder sounds this long after the first flash
    dialog_out        = 0.35,
    -- Tom's reaction
    react_delay       = 0.12,        -- after the second flash
    head_turn_delay   = 0.32,        -- startle -> turn to the window
    push_in           = 1.1,         -- camera push-in duration
    stare             = 1.1,         -- burger stares through the glass before it jumps
    -- climax
    lunge             = 0.22,        -- burger jumps at the glass
    chaos             = 0.55,        -- glass, wind, papers flying before the cut
    -- final
    end_fade          = 0.8,         -- the burger is in the window: smooth fade to black, sound fades with it
    black_hold        = 0.3,         -- black before Level 1 starts
    reveal            = 0.45,        -- black -> level 1 once it is running
    audio_tail        = 1.6,         -- intro ambience keeps fading out while level 1 starts (crossfade)
    game_music_fade_in = 1.6,        -- level music ramps up meanwhile
    -- skip
    skip_hold         = 1.0,         -- hold to skip
    skip_fade         = 0.35,
    skip_hint_show    = 4.0,         -- the "Hold ... to skip" hint fades out after this
}

-- ── Dialog / typewriter ──────────────────────────────────────────────────────────────────────────────────────────────
M.LINES = { "intro_line_1", "intro_line_2", "intro_line_3" }   -- localization keys
M.SPEAKER = "speaker_tom"
M.TYPE_CPS = 35                      -- characters per second (30-40)
-- The next line comes only on a tap / Space / Enter / A (no auto-advance), and only after the player had time to read:
M.AUTO_ADVANCE = false               -- true: also go on by itself after READ time + AUTO_EXTRA
M.AUTO_EXTRA = 1.0
M.TYPE_SKIP_DELAY = 0.35             -- a tap completes a line being typed only after this long (no tap-tap through)
M.READ_BASE = 0.5                    -- the full line must be on screen this long before a tap goes on:
M.READ_PER_CHAR = 0.035              --   base + per letter, clamped, so longer lines (RU) get more time
M.READ_MIN, M.READ_MAX = 0.8, 2.0    -- the ▼ arrow appears when a tap is accepted; earlier taps are ignored
M.BLIP_MIN_INTERVAL = 0.028          -- at most one blip per this many seconds
M.BLIP_PITCH_JITTER = 0.05           -- ±5 %
M.BLIP_GAIN = 0.35
M.MOUTH_FLAP = 0.09                  -- talking mouth toggles this often while typing
M.FLICKER_LINE = 3                   -- the lamp starts flickering on this line

-- ── Layout (stage units; the stage always contains the 720x1280 design area) ─────────────────────────────────────────
M.SAFE_MARGIN = 0.05                 -- 5 % of the visible width/height from the edges
M.ESSENTIAL_H = 1150                 -- art never gets cropped below this many canvas units vertically (wide screens letterbox)
M.PANEL_MAX_W = 680
M.PANEL_H = 176
M.PANEL_PAD_X, M.PANEL_PAD_TOP = 30, 34
M.TEXT_SCALE = 0.64                  -- bold_hp (52 px): ~33 units per glyph, ~50 px on a 1080-wide phone
M.TEXT_MIN_SCALE = 0.5
M.TEXT_MAX_LINES = 2
M.TEXT_LEADING = 1.12
M.NAME_SCALE = 0.5
M.HINT_SCALE = 0.62                  -- ui_text (28 px)
M.SKIP_RADIUS = 34

-- ── Colours ──────────────────────────────────────────────────────────────────────────────────────────────────────────
local v4 = vmath.vector4
M.C = {
    black       = v4(0, 0, 0, 1),
    panel       = v4(0.04, 0.04, 0.07, 0.72),     -- ≈70 % dark panel
    panel_grad  = v4(0, 0, 0, 0.75),              -- gradient under the panel, full width
    accent      = v4(0.95, 0.66, 0.23, 1),        -- name plate (warm lamp amber)
    name_text   = v4(0.10, 0.06, 0.03, 1),
    text        = v4(1, 1, 1, 1),
    text_outline = v4(0, 0, 0, 1),
    text_shadow = v4(0, 0, 0, 0.75),
    hint        = v4(1, 1, 1, 0.75),
    skip_bg     = v4(0, 0, 0, 0.45),
    skip_ring   = v4(1, 1, 1, 0.95),
    lamp_glow   = v4(1.0, 0.78, 0.45, 0.55),      -- additive
    lamp_pool   = v4(1.0, 0.72, 0.40, 0.30),
    lamp_cone   = v4(1.0, 0.80, 0.50, 0.16),
    dust        = v4(1.0, 0.90, 0.70, 0.5),
    tom_tint    = v4(0.88, 0.84, 0.80, 1),        -- characters sit in a dim room
    room_tint   = v4(1, 1, 1, 1),
    dark        = v4(0.01, 0.01, 0.03, 0.62),     -- room with the lamp off (flicker)
    flash       = v4(0.92, 0.96, 1.0, 1),         -- lightning
    sky_flash   = v4(0.75, 0.85, 1.0, 0.95),      -- window lit by lightning (additive)
    burger_silhouette = v4(0.02, 0.02, 0.04, 1),
    burger_lit  = v4(0.92, 0.95, 1.05, 1),
    burger_eyes = v4(1.0, 0.35, 0.05, 0.9),       -- additive glow
    rain        = v4(0.70, 0.78, 0.92, 0.35),
    rain_inside = v4(0.75, 0.82, 0.95, 0.45),
    sweat       = v4(1, 1, 1, 1),
}

-- ── Animation ────────────────────────────────────────────────────────────────────────────────────────────────────────
M.ANIM = {
    breath_period = 3.2, breath_amount = 0.014,   -- torso scale y
    head_bob = 3.0,                               -- units
    arm_sway = 1.6,                               -- degrees
    blink_min = 2.2, blink_max = 4.5, blink_time = 0.11,
    lid_rest = 0.13, lid_closed = 0.46, lid_scared = 0.0,   -- upper lid scale y: tired / blink / wide open
    look_around = 2.6,                            -- seconds between small eye movements
    lamp_swing_deg = 3.2, lamp_swing_period = 4.2,
    flicker_min = 0.05, flicker_max = 0.22,       -- lamp off/on chunk lengths during line 3
    pupil_scared = 0.45,                          -- pupil scale when terrified
    push_in_scale = 1.07,
    shake_flash = 6, shake_impact = 26, shake_decay = 3.2,   -- units, decay per second (exponential)
}

-- ── Particles (all pooled, created once) ─────────────────────────────────────────────────────────────────────────────
M.P = {
    rain_window = 26, rain_speed = 1500, rain_angle = 12,     -- deg from vertical
    rain_inside = 34, rain_inside_speed = 1700, rain_inside_angle = 32,
    dust = 14,
    shards = 18, shard_speed = 900, shard_gravity = 1600,
    paper_wind = 900, paper_gravity = 380,
}

-- ── Audio (component gain; group gains come from audio_settings) ─────────────────────────────────────────────────────
M.AUDIO = {
    rain = 0.55, wind = 0.35, clock = 0.6, hum = 0.35,
    drone_start = 0.15, drone_peak = 0.9,          -- drone swells towards the lightning
    creak_every = { 3.0, 6.0 },
    fade = 1.5,                                    -- gain per second for loop fades
}

return M
