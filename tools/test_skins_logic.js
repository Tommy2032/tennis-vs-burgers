'use strict';
const path = require('path');
const { lua, lauxlib, lualib, to_luastring } = require(path.join(__dirname, 'node_modules', 'fengari'));

const ROOT = path.resolve(__dirname, '..').split(path.sep).join('/');

const L = lauxlib.luaL_newstate();
lualib.luaL_openlibs(L);

const testCode = `
package.path = "${ROOT}/?.lua;${ROOT}/tools/?.lua;" .. package.path

vmath = {
  vector3 = function(x, y, z) return { x = x or 0, y = y or 0, z = z or 0 } end,
  vector4 = function(x, y, z, w) return { x = x or 0, y = y or 0, z = z or 0, w = w or 0 } end,
}
hash = function(s) return s end

local saved_data = {}
sys = {
  get_save_file = function(app, name) return app .. "_" .. name end,
  load = function(path) return saved_data[path] or {} end,
  save = function(path, t) saved_data[path] = t; return true end,
  get_config_string = function(k, d) return d end,
  get_config_number = function(k, d) return d end,
  get_config_int = function(k, d) return d end,
  get_engine_info = function() return { is_debug = true } end,
}

local game_mode = require "main.game_mode"
local skins = require "main.skins"
local loc = require "main.localization"

-- 1. Check initial unlock status
assert(skins.is_unlocked("tom") == true, "Tom should be unlocked initially")
assert(skins.is_unlocked("bob7") == false, "Bob #7 should be locked initially")
assert(skins.is_unlocked("stacey") == false, "Stacey should be locked initially")

-- 2. Check Free Play selection
game_mode.set(game_mode.FREE)
assert(skins.get_selected_id() == "tom", "Initial selected id should be tom")
assert(skins.get_equipped_id() == "tom", "Initial equipped id should be tom")

-- Cannot select locked skin
local ok = skins.set_selected("bob7")
assert(ok == false, "Selecting locked Bob #7 must fail")
assert(skins.get_selected_id() == "tom", "Selected id should still be tom")

-- Unlock Bob #7 and select
assert(skins.unlock("bob7") == true, "Unlocking Bob #7 should succeed")
assert(skins.is_unlocked("bob7") == true, "Bob #7 should now be unlocked")
assert(skins.set_selected("bob7") == true, "Selecting Bob #7 should succeed")
assert(skins.get_equipped_id() == "bob7", "Equipped id should now be bob7")
assert(skins.get_selected_id() == "bob7", "In Free Play, selected id should be bob7")

-- 3. Check Story Mode enforcement (strictly Tom)
game_mode.set(game_mode.LEVEL1, 1)
assert(skins.get_selected_id() == "tom", "In Level 1, selected id MUST be tom even if bob7 is equipped")
assert(skins.get_equipped_id() == "bob7", "Equipped id for Free Play must still be bob7")

game_mode.set(game_mode.LEVEL2, 2)
assert(skins.get_selected_id() == "tom", "In Level 2, selected id MUST be tom even if bob7 is equipped")
assert(skins.get_equipped_id() == "bob7", "Equipped id for Free Play must still be bob7")

game_mode.set(game_mode.STORY, 1)
assert(skins.get_selected_id() == "tom", "In Story mode, selected id MUST be tom even if bob7 is equipped")

-- 4. Returning to Free Play restores player's skin
game_mode.set(game_mode.FREE)
assert(skins.get_selected_id() == "bob7", "Returning to Free Play must restore bob7")

-- 5. Test Localization
loc.set_language("ru")
assert(loc.t("skin_mode_all") == "СЮЖЕТ И СВОБОДНАЯ ИГРА", "RU skin_mode_all mismatch: " .. tostring(loc.t("skin_mode_all")))
assert(loc.t("skin_mode_free") == "ТОЛЬКО ДЛЯ СВОБОДНОЙ ИГРЫ", "RU skin_mode_free mismatch: " .. tostring(loc.t("skin_mode_free")))

loc.set_language("en")
assert(loc.t("skin_mode_all") == "STORY & FREE PLAY", "EN skin_mode_all mismatch: " .. tostring(loc.t("skin_mode_all")))
assert(loc.t("skin_mode_free") == "FREE PLAY ONLY", "EN skin_mode_free mismatch: " .. tostring(loc.t("skin_mode_free")))

print("ALL TESTS PASSED SUCCESSFULLY!")
`;

const res = lauxlib.luaL_dostring(L, to_luastring(testCode));
if (res !== lua.LUA_OK) {
    const err = lua.lua_tojsstring(L, -1);
    console.error("LUA ERROR:", err);
    process.exit(1);
}
