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

local sounds_playing = {}
sound = {
    play = function(url, props)
        sounds_playing[url] = true
        print("[MOCK SOUND PLAY]", url, "gain:", props and props.gain)
    end,
    stop = function(url)
        sounds_playing[url] = nil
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
    EASING_OUTQUAD = 1,
    EASING_INQUAD = 2,
    EASING_INOUTQUAD = 3,
    EASING_INOUTSINE = 4,
    PLAYBACK_LOOP_PINGPONG = 5,
    new_box_node = function(p, s) return create_node("box", p, s) end,
    new_text_node = function(p, t) local n = create_node("text", p, vmath.vector3(0,0,0)); n.text = t; return n end,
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
        if n.text == "Нажми, чтобы пропустить" or n.text == "story_skip_hint" then
            return y > 1100
        end
        return true
    end
}

msg = {
    post = function(dest, msg_id, data)
        print("[MSG POST]", dest, msg_id)
    end,
    url = function(s) return s end
}

sys = {
    get_save_file = function(app, file) return "save_mock" end,
    load = function(f) return {} end,
    save = function(f, t) print("[SYS SAVE PROGRESS] ok") end
}

package = { loaded = {} }
`;
runLua(testHarness, "Harness");

const cfgContent = fs.readFileSync('main/cutscenes/cutscene4/cutscene4_config.lua', 'utf8');
runLua(`package.loaded["main.cutscenes.cutscene4.cutscene4_config"] = (function()\n` + cfgContent + `\nend)()`, "Config");

const locMock = `
package.loaded["main.localization"] = {
    t = function(key)
        local strings = {
            l4_speaker_bob = "БОБ",
            l4_speaker_tom = "ТОМ",
            l4_line_1a = "13 ноября, как все, я собирался на работу...",
            l4_line_1b = "...и думал, что это будет самый обычный день.",
            l4_line_2 = "...как же я тогда ошибался.",
            l4_tbc_title = "ПРОДОЛЖЕНИЕ СЛЕДУЕТ",
            l4_tbc_sub = "Глава 3 скоро появится",
            l2cabin_btn_menu = "В МЕНЮ",
            story_skip_hint = "Нажми, чтобы пропустить"
        }
        return strings[key] or key
    end
}
`;
runLua(locMock, "Loc Mock");

const scriptContent = fs.readFileSync('main/cutscenes/cutscene4/cutscene4.gui_script', 'utf8');
runLua(scriptContent, "Script");

const testLogic = `
print("=== Starting Full Playthrough Test (Autoplay) ===")
local ctx = {}
init(ctx)

local dt = 0.05
local total_time = 0
local typed_samples = {}
while total_time < 35.0 do
    update(ctx, dt)
    total_time = total_time + dt
    if ctx.line and ctx.line.text ~= "" then
        local txt = ctx.line.text
        if not typed_samples[txt] then
            typed_samples[txt] = true
            local l = #txt
            if l == 2 or l == 15 or l == 35 or l == 55 or l > 75 then
                print(string.format("t=%.2fs Subtitle (%d bytes): [%s]", total_time, l, txt))
            end
        end
    end
    if ctx.in_tbc then
        print(string.format("t=%.2fs REACHED TO BE CONTINUED SCREEN!", total_time))
        break
    end
end

print("Testing tap on Menu button...")
local action = { pressed = true, x = 360, y = 570 }
local handled = on_input(ctx, "touch", action)
print("Menu button tap handled:", handled)

print("\\n=== Testing Tap-to-Advance & Fast-Forward ===")
local tap_ctx = {}
init(tap_ctx)
-- Wait until tea sip finishes and typewriter starts around t = 5.2s
local t = 0
while t < 5.2 do
    update(tap_ctx, dt)
    t = t + dt
end
print("Typing active at t = 5.2s? is_typing =", tap_ctx.is_typing)
if tap_ctx.is_typing then
    print("User taps screen during typewriter...")
    local tap_action = { pressed = true, x = 360, y = 300 }
    on_input(tap_ctx, "touch", tap_action)
    print("skip_typing set:", tap_ctx.skip_typing)
    update(tap_ctx, dt)
    print("Immediately completed line text: [", tap_ctx.line.text, "]")
    print("Waiting for advance? waiting_advance =", tap_ctx.waiting_advance)
    if tap_ctx.waiting_advance then
        print("User taps screen to advance to line 1b...")
        on_input(tap_ctx, "touch", tap_action)
        print("advanced set:", tap_ctx.advanced)
        update(tap_ctx, dt)
    end
end

print("\\n=== Testing Skip Feature ===")
local skip_ctx = {}
init(skip_ctx)
update(skip_ctx, 1.5)
print("Triggering skip at top of screen (y = 1150)...")
local skip_action = { pressed = true, x = 360, y = 1150 }
local skip_handled = on_input(skip_ctx, "touch", skip_action)
print("Skip handled:", skip_handled)
print("in_tbc after skip:", skip_ctx.in_tbc)
`;
runLua(testLogic, "Test Logic");

// Verification: Assert that all monologue lines fit within <= 2 lines across the 580px dialog box
console.log("\n=== Checking Dialogue Line Wrapping (Max 2 lines per screen) ===");
const linesToCheck = [
    { key: "l4_line_1a (RU)", text: "13 ноября, как все, я собирался на работу..." },
    { key: "l4_line_1a (EN)", text: "November 13th, like everyone else, I was getting ready for work..." },
    { key: "l4_line_1b (RU)", text: "...и думал, что это будет самый обычный день." },
    { key: "l4_line_1b (EN)", text: "...thinking it would be just an ordinary day." },
    { key: "l4_line_2  (RU)", text: "...как же я тогда ошибался." },
    { key: "l4_line_2  (EN)", text: "...how terribly wrong I was." }
];

function estimateLines(text, maxCharsPerLine = 40) {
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
    const count = estimateLines(item.text, 40);
    console.log(`Checking ${item.key}: "${item.text}" -> ${count} line(s)`);
    if (count > 2) {
        console.error(`FAILURE: ${item.key} exceeds 2 lines (${count} lines)!`);
        process.exit(1);
    }
}
console.log("SUCCESS: All dialogue lines fit cleanly within <= 2 lines!");

console.log("ALL TESTS COMPLETED SUCCESSFULLY!");
