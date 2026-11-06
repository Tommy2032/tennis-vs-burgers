-- main/cutscenes/cutscene4/cutscene4_config.lua
-- Timing, framing, and styling constants for Cutscene 4 ("Tea & Bob's Story")
-- Redesigned to match the benchmark quality and UI of Cutscene 1.

local M = {}

M.CANVAS = { w = 720, h = 1280 }

local v4 = vmath.vector4
M.COLORS = {
    white            = v4(1, 1, 1, 1),
    black            = v4(0, 0, 0, 1),
    gold             = v4(1.0, 0.82, 0.35, 1),

    -- UI dialog colors: Distinct Blue Scheme for Bob, Amber Scheme for Tom
    panel_base       = v4(0.059, 0.059, 0.086, 0.90),    -- rgba(15, 15, 22, 0.90)
    panel_bob        = v4(0.045, 0.065, 0.105, 0.92),    -- subtle dark navy for Bob
    panel_bob_border = v4(0.22, 0.60, 0.93, 0.45),       -- light blue accent border #3898EC
    panel_grad       = v4(0, 0, 0, 0.80),                -- bottom gradient under panel

    badge_bob        = v4(0.22, 0.60, 0.93, 1.0),        -- vivid cyan/blue badge for Bob (#3898EC)
    badge_bob_text   = v4(1.0, 1.0, 1.0, 1.0),           -- crisp white text on blue badge
    text_bob         = v4(0.84, 0.93, 1.0, 1.0),         -- soft light-blue tinted dialogue text (#D6EEFF)

    badge_tom        = v4(0.95, 0.68, 0.24, 1.0),        -- warm amber/gold badge for Tom (#F2AD3D)
    badge_tom_text   = v4(0.08, 0.06, 0.04, 1.0),        -- dark crisp text on amber badge
    text_tom         = v4(1.0, 1.0, 1.0, 1.0),           -- clean white text for Tom

    text_outline     = v4(0.02, 0.03, 0.05, 0.95),
    text_shadow      = v4(0, 0, 0, 0.85),
    text_sub         = v4(0.72, 0.76, 0.84, 1),
    arrow            = v4(1, 1, 1, 0.95),                -- continuation arrow
    lamp_glow        = v4(1.0, 0.85, 0.45, 0.85),
    vignette         = v4(0, 0, 0, 0.55),
}

M.TIMINGS = {
    fade_in           = 1.20,     -- Fade in from black to warm cabin interior
    intro_pause       = 0.90,     -- Ambient fireplace pause with steam rising
    tom_sip           = 1.30,     -- Tom takes a relaxing sip of hot tea
    mug_down          = 0.50,     -- Ceramic cup softly placed on wood table
    bob_start_pause   = 0.70,     -- Bob prepares to speak

    -- Monologue Step 1: "13 ноября, как все, я собирался на работу..."
    line1a_type_speed = 0.040,    -- Smooth typewriter speed
    line1a_auto_wait  = 3.20,     -- Auto-advance wait time if player doesn't tap

    -- Monologue Step 2: "...и думал, что это будет самый обычный день."
    line1b_type_speed = 0.045,
    line1b_auto_wait  = 3.40,

    -- Dramatic Shift: Camera pushes in on Bob, expression turns serious
    shift_zoom        = 1.30,     -- Zoom duration
    shift_scale       = 1.16,     -- Camera scale on Bob
    shift_pan_x       = 120,      -- Camera pan right to frame shifted Bob
    shift_pan_y       = -20,      -- Framing Bob slightly lower
    shift_pause       = 0.85,     -- Dramatic pause before final words

    -- Monologue Step 3: "...как же я тогда ошибался."
    line2_type_speed  = 0.065,    -- Slower, heavier typing speed
    line2_auto_wait   = 3.80,     -- Dramatic pause to feel the weight of words

    -- Vintage Film Reel Rewind Transition to Cutscene 5
    rewind_engage     = 0.45,     -- Shutter engage, gate wobble & sepia wash
    rewind_roll       = 1.60,     -- High-speed vertical reel spooling & blur streaks
    rewind_burn       = 0.55,     -- Golden/white celluloid burn flash

    -- Outro & To Be Continued
    fade_out          = 1.50,
    fade_hold         = 0.50,
    tbc_fade_in       = 0.80,
    skip_fade         = 0.30,
}

return M
