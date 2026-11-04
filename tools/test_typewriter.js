const fengari = require('./node_modules/fengari');
const lua = fengari.lua;
const lauxlib = fengari.lauxlib;
const lualib = fengari.lualib;
const L = lauxlib.luaL_newstate();
lualib.luaL_openlibs(L);

const code = `
local function utf8_take(s, n)
    if not s or n <= 0 then return "" end
    local len = #s
    local count = 0
    local b = 1
    while b <= len do
        count = count + 1
        local byte = string.byte(s, b)
        local step = 1
        if byte >= 240 then step = 4
        elseif byte >= 224 then step = 3
        elseif byte >= 192 then step = 2
        end
        b = b + step
        if count == n then
            return string.sub(s, 1, b - 1)
        end
    end
    return s
end

local function utf8_char_at(s, n)
    if not s or n <= 0 then return "" end
    local len = #s
    local count = 0
    local b = 1
    local char_start = nil
    while b <= len do
        count = count + 1
        if count == n then char_start = b end
        local byte = string.byte(s, b)
        local step = 1
        if byte >= 240 then step = 4
        elseif byte >= 224 then step = 3
        elseif byte >= 192 then step = 2
        end
        b = b + step
        if count == n then
            return string.sub(s, char_start, b - 1)
        end
    end
    return ""
end

local function utf8_len(s)
    if not s then return 0 end
    local len = #s
    local count = 0
    local b = 1
    while b <= len do
        count = count + 1
        local byte = string.byte(s, b)
        if byte >= 240 then b = b + 4
        elseif byte >= 224 then b = b + 3
        elseif byte >= 192 then b = b + 2
        else b = b + 1 end
    end
    return count
end

local text = "13 ноября, как все..."
print("Total chars:", utf8_len(text))
for i = 1, utf8_len(text) do
    local sub = utf8_take(text, i)
    local ch = utf8_char_at(text, i)
    print(i, "ch: [" .. ch .. "]", "sub: [" .. sub .. "]")
end
`;

const res = lauxlib.luaL_dostring(L, fengari.to_luastring(code));
if (res !== 0) {
    console.error("Lua Error:", lua.lua_tostring(L, -1));
}
