const fs = require('fs');
const path = require('path');
const fengari = require('./node_modules/fengari');
const lua = fengari.lua;
const lauxlib = fengari.lauxlib;
const lualib = fengari.lualib;

function checkLua(filepath) {
    const L = lauxlib.luaL_newstate();
    lualib.luaL_openlibs(L);
    const content = fs.readFileSync(filepath, 'utf8');
    const res = lauxlib.luaL_loadstring(L, fengari.to_luastring(content));
    if (res !== 0) {
        const err = lua.lua_tostring(L, -1);
        console.error(`SYNTAX ERROR in ${filepath}:`, err);
        return false;
    }
    console.log(`PASS: ${filepath}`);
    return true;
}

const files = [
    'main/level_bakery/level_bakery_config.lua',
    'main/level_bakery/level_bakery.gui_script',
    'main/game_mode.lua',
    'main/progression.lua',
    'main/progression_config.lua',
    'main/loader.script',
    'main/start_points.lua',
    'main/localization.lua',
    'main/menu.gui_script',
];

let allOk = true;
for (const file of files) {
    const fullPath = path.resolve(__dirname, '..', file);
    if (!fs.existsSync(fullPath)) {
        console.error(`FILE NOT FOUND: ${fullPath}`);
        allOk = false;
    } else {
        if (!checkLua(fullPath)) allOk = false;
    }
}

if (!allOk) {
    process.exit(1);
} else {
    console.log('\nAll Lua files compiled with ZERO errors!');
}
