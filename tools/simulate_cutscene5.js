const fs = require('fs');
const fengari = require('./node_modules/fengari');
const lua = fengari.lua;
const lauxlib = fengari.lauxlib;
const lualib = fengari.lualib;

const L = lauxlib.luaL_newstate();
lualib.luaL_openlibs(L);

function runLua(code, desc) {
    const res = lauxlib.luaL_dostring(L, fengari.to_luastring(code));
    if (res !== 0) {
        console.error("Error in " + desc + ":", lua.lua_tojsstring(L, -1));
        process.exit(1);
    }
}

const testHarness = `
vmath = {
    vector3 = function(x, y, z) return { x = x or 0, y = y or 0, z = z or 0 } end,
    vector4 = function(x, y, z, w) return { x = x or 0, y = y or 0, z = z or 0, w = w or 0 } end,
}

hash = function(s) return s end

sounds_played = {}
sound = {
    play = function(url, props)
        sounds_played[url] = (sounds_played[url] or 0) + 1
        print("[MOCK SOUND PLAY]", url, "gain:", props and props.gain, "count:", sounds_played[url])
    end,
    stop = function(url)
        print("[MOCK SOUND STOP]", url)
    end
}

local nodes = {}
local node_id_seq = 0
local function create_node(type, p, s)
    node_id_seq = node_id_seq + 1
    local n = {
        id = node_id_seq,
        type = type,
        pos = p,
        size = s,
        color = vmath.vector4(1, 1, 1, 1),
        text = "",
        scale = vmath.vector3(1, 1, 1),
        visible = true,
        enabled = true,
        flipbook = ""
    }
    nodes[n] = n
    return n
end

gui = {
    ADJUST_FIT = 1,
    PIVOT_W = 2,
    PIVOT_NW = 3,
    PIVOT_CENTER = 4,
    EASING_LINEAR = 0,
    EASING_OUTQUAD = 1,
    EASING_INQUAD = 2,
    EASING_INOUTQUAD = 3,
    EASING_INOUTSINE = 4,
    PLAYBACK_LOOP_PINGPONG = 5,
    new_box_node = function(p, s) return create_node("box", p, s) end,
    new_text_node = function(p, t) local n = create_node("text", p, vmath.vector3(0,0,0)); n.text = t or ""; return n end,
    set_color = function(n, c) n.color = c end,
    get_color = function(n) return n.color end,
    set_adjust_mode = function(n, m) end,
    set_visible = function(n, v) n.visible = v end,
    set_enabled = function(n, e) n.enabled = e end,
    set_parent = function(child, parent, keep) child.parent = parent end,
    set_texture = function(n, t) n.texture = t end,
    play_flipbook = function(n, fb) n.flipbook = fb end,
    set_scale = function(n, s) n.scale = s end,
    set_position = function(n, p) n.pos = p end,
    get_position = function(n) return n.pos end,
    set_pivot = function(n, p) n.pivot = p end,
    set_font = function(n, f) n.font = f end,
    set_size = function(n, s) n.size = s end,
    set_line_break = function(n, lb) n.line_break = lb end,
    set_leading = function(n, ld) n.leading = ld end,
    set_slice9 = function(n, s) n.slice9 = s end,
    set_outline = function(n, o) n.outline = o end,
    set_shadow = function(n, sh) n.shadow = sh end,
    set_inherit_alpha = function(n, a) end,
    set_text = function(n, t) n.text = t end,
    get_text = function(n) return n.text end,
    animate = function(n, prop, val, easing, dur, delay, cb)
        if cb then cb() end
    end,
    cancel_animation = function(n, prop) end,
    pick_node = function(n, x, y)
        if not n then return false end
        return true
    end
}

last_msg_post = nil
msg = {
    post = function(dest, msg_id, data)
        last_msg_post = { dest = dest, msg_id = msg_id }
        print("[MSG POST]", dest, msg_id)
    end,
    url = function(s) return s end
}

saved_data = nil
sys = {
    get_save_file = function(app, file) return "save_mock" end,
    load = function(f) return saved_data or {} end,
    save = function(f, t)
        saved_data = t
        print("[SYS SAVE PROGRESS] cutscene5_done =", t.progress and t.progress.cutscene5_done)
    end
}

package = { loaded = {} }
`;
runLua(testHarness, "Harness");

const cfgContent = fs.readFileSync('main/cutscenes/cutscene5/cutscene5_config.lua', 'utf8');
runLua(`package.loaded["main.cutscenes.cutscene5.cutscene5_config"] = (function()\n` + cfgContent + `\nend)()`, "Config");

const locMock = `
package.loaded["main.localization"] = {
    get_language = function() return "en" end,
    t = function(key)
        local strings = {
            l5_speaker_bob   = "БОБ",
            l5_line_1a       = "13 ноября, 07:00. Самое обычное утро.",
            l5_line_1b       = "Звонок будильника, кофе, портфель...",
            l5_line_2a       = "И вдруг за окном — визг шин и крики ужаса!",
            l5_line_2b       = "Улицу заполонили они... гигантские бургеры!",
            l5_line_3a       = "Паника охватила город. Медлить было нельзя.",
            l5_line_3b       = "Аварийный сейф заклинило! Нажми 5 раз!",
            l5_safe_prompt   = "НАЖМИ НА СЕЙФ: %d/5",
            l5_line_3c       = "Старая добрая двустволка. Она не подведёт.",
            l5_line_4b       = "С этого дня началась война за выживание!",
            l5_tbc_title     = "ПРОДОЛЖЕНИЕ СЛЕДУЕТ",
            l5_tbc_sub       = "Глава 3 скоро появится",
            l5_btn_menu      = "В МЕНЮ",
            story_skip_hint  = "Нажми, чтобы пропустить"
        }
        return strings[key] or key
    end
}
`;
runLua(locMock, "Loc Mock");

const scriptContent = fs.readFileSync('main/cutscenes/cutscene5/cutscene5.gui_script', 'utf8');
runLua(scriptContent, "Script");

const testLogic = `
print("=== Starting Full Playthrough Test (Autoplay) ===")
local ctx = {}
init(ctx)
assert(ctx.calendar and ctx.calendar.flipbook == "c5_calendar_en", "Expected calendar to be c5_calendar_en in EN language")
print("[SUCCESS] Calendar localized correctly for English: c5_calendar_en")

local dt = 0.05
local total_time = 0
local typed_samples = {}
while total_time < 65.0 do
    update(ctx, dt)
    total_time = total_time + dt
    if ctx.safe_interactive and ctx.safe_taps < ctx.safe_required then
        print(string.format("t=%.2fs Interactive Safe Tap %d/5", total_time, ctx.safe_taps + 1))
        local tap_action = { pressed = true, x = 360, y = 500 }
        on_input(ctx, "touch", tap_action)
    end
    if ctx.line and ctx.line.text ~= "" then
        local txt = ctx.line.text
        if not typed_samples[txt] then
            typed_samples[txt] = true
            local l = #txt
            if l == 2 or l == 15 or l == 35 or l == 55 or l > 70 then
                print(string.format("t=%.2fs Subtitle (%d bytes): [%s]", total_time, l, txt))
            end
        end
    end
    if last_msg_post and last_msg_post.msg_id == "show_level4" then
        print(string.format("t=%.2fs REACHED LEVEL 4 TRANSITION!", total_time))
        break
    end
end

assert(last_msg_post and last_msg_post.msg_id == "show_level4", "Failed: Cutscene 5 did not reach level 4 transition!")

-- Check all 8 required sounds were played
local required_sounds = {
    "sfx#snd_alarm",
    "sfx#snd_gulp",
    "sfx#snd_scream",
    "sfx#snd_burger_roar",
    "sfx#snd_skid",
    "sfx#snd_keypad",
    "sfx#snd_shotgun_clack",
    "sfx#snd_door_kick"
}

print("\\nVerifying all 8 sound components:")
for _, s in ipairs(required_sounds) do
    local count = sounds_played[s] or 0
    print(string.format("  - %s: %d call(s)", s, count))
    assert(count > 0, "Missing sound call for: " .. s)
end

-- Check progress saving
assert(saved_data and saved_data.progress and saved_data.progress.cutscene5_done == true, "Failed: cutscene5_done was not saved!")
print("[SUCCESS] Progress saved: cutscene5_done == true")

-- Test Menu button tap if in TBC screen
if ctx.in_tbc then
    print("\\nTesting tap on Menu button...")
    local action = { pressed = true, x = 360, y = 570 }
    local handled = on_input(ctx, "touch", action)
    assert(handled == true, "Menu button tap was not handled!")
    assert(last_msg_post and last_msg_post.msg_id == "show_menu", "Failed: show_menu message was not sent!")
    print("[SUCCESS] Menu button returned to loader#show_menu")
else
    print("\\n[SUCCESS] Cutscene 5 transitions directly into story Level 4 as per canon flow.")
end

print("\\n=== Testing Tap-to-Advance & Fast-Forward ===")
local tap_ctx = {}
init(tap_ctx)
-- Wait until alarm finishes and first line typing starts around t = 3.3s
local t = 0
while t < 3.3 do
    update(tap_ctx, dt)
    t = t + dt
end
print("Typing active at t = 3.3s? is_typing =", tap_ctx.is_typing)
assert(tap_ctx.is_typing == true, "Expected typewriter to be active!")

print("User taps screen during typewriter...")
local tap_action = { pressed = true, x = 360, y = 300 }
on_input(tap_ctx, "touch", tap_action)
print("skip_typing set:", tap_ctx.skip_typing)
assert(tap_ctx.skip_typing == true, "skip_typing should be true!")
update(tap_ctx, dt)
print("Immediately completed line text: [", tap_ctx.line.text, "]")
assert(tap_ctx.is_typing == false, "Typing should finish after skip tap!")
assert(tap_ctx.waiting_advance == true, "Should be waiting for advance with arrow!")

print("User taps screen to advance to next line...")
on_input(tap_ctx, "touch", tap_action)
print("advanced set:", tap_ctx.advanced)
assert(tap_ctx.advanced == true, "advanced should be true!")
update(tap_ctx, dt)
print("[SUCCESS] Tap-to-advance and typewriter fast-forward verified!")

print("\\n=== Testing Skip Feature ===")
local skip_ctx = {}
init(skip_ctx)
update(skip_ctx, 1.0)
print("Triggering skip at top of screen (y = 1150)...")
local skip_action = { pressed = true, x = 360, y = 1150 }
local skip_handled = on_input(skip_ctx, "touch", skip_action)
assert(skip_handled == true, "Skip was not handled!")
print("Skip handled:", skip_handled)
assert(last_msg_post and last_msg_post.msg_id == "show_level4", "Expected show_level4 after skip!")
print("[SUCCESS] Skip feature verified!")
`;
runLua(testLogic, "Test Logic");

// Verification: Assert that all monologue lines fit within <= 2 lines across the 580px dialog box
console.log("\n=== Checking Dialogue Line Wrapping (Max 2 lines per screen) ===");
const linesToCheck = [
    { key: "l5_line_1a (RU)", text: "13 ноября, 07:00. Самое обычное утро." },
    { key: "l5_line_1a (EN)", text: "November 13th, 07:00 AM. Just a regular morning." },
    { key: "l5_line_1b (RU)", text: "Звонок будильника, кофе, портфель..." },
    { key: "l5_line_1b (EN)", text: "Alarm ringing, hot coffee, briefcase packed..." },
    { key: "l5_line_2a (RU)", text: "И вдруг за окном — визг шин и крики ужаса!" },
    { key: "l5_line_2a (EN)", text: "Then suddenly — screeching tires and terrified screams!" },
    { key: "l5_line_2b (RU)", text: "Улицу заполонили они... гигантские бургеры!" },
    { key: "l5_line_2b (EN)", text: "The street swarmed with them... giant burgers!" },
    { key: "l5_line_3a (RU)", text: "Паника охватила город. Медлить было нельзя." },
    { key: "l5_line_3a (EN)", text: "Panic tore through the city. No time to lose." },
    { key: "l5_line_3b (RU)", text: "Аварийный сейф заклинило! Нажми 5 раз!" },
    { key: "l5_line_3b (EN)", text: "The emergency safe is jammed! Tap it 5 times!" },
    { key: "l5_line_3c (RU)", text: "Старая добрая двустволка. Она не подведёт." },
    { key: "l5_line_3c (EN)", text: "My trusty old double-barrel. Never lets me down." },
    { key: "l5_line_4b (RU)", text: "С этого дня началась война за выживание!" },
    { key: "l5_line_4b (EN)", text: "From that day on, the fight for survival began!" },
];

function estimateLines(text, maxCharsPerLine = 42) {
    const words = text.split(' ');
    let lines = 1;
    let currentLineLength = 0;
    for (const w of words) {
        const added = currentLineLength > 0 ? (1 + w.length) : w.length;
        if (currentLineLength + added <= maxCharsPerLine) {
            currentLineLength += added;
        } else {
            lines++;
            currentLineLength = w.length;
        }
    }
    return lines;
}

for (const item of linesToCheck) {
    const count = estimateLines(item.text, 42);
    console.log(`Checking ${item.key}: "${item.text}" -> ${count} line(s)`);
    if (count > 2) {
        console.error(`FAILURE: ${item.key} exceeds 2 lines (${count} lines)!`);
        process.exit(1);
    }
}
console.log("SUCCESS: All dialogue lines fit cleanly within <= 2 lines!");

console.log("\nALL CUTSCENE 5 TESTS COMPLETED SUCCESSFULLY!");
