const fs = require('fs');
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
        console.error(`Syntax Error in ${filepath}:`, lua.lua_tostring(L, -1));
        return false;
    }
    console.log(`OK: ${filepath}`);
    return true;
}

checkLua('main/cutscenes/cutscene4/cutscene4_config.lua');
checkLua('main/cutscenes/cutscene4/cutscene4.gui_script');
