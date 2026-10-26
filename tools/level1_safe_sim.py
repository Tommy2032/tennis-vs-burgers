#!/usr/bin/env python3
"""tools/level1_safe_sim.py: the same headless proof as level1_safe_sim.js `run`, on native LuaJIT (lupa) in parallel
processes - about 30x faster than fengari, so 5000 seeds take minutes.
    python tools/level1_safe_sim.py [seeds=5000] [first=1]      (pip install lupa)
It runs tools/level1_run_sim.lua unchanged and prints through tools/level1_run_report.js."""
import sys, os, json, subprocess, time
from multiprocessing import Pool

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..")).replace("\\", "/")

PRE = f'''package.path = "{ROOT}/?.lua;{ROOT}/tools/?.lua;{ROOT}/tools/legacy/?.lua;" .. package.path
vmath = {{
  vector3 = function(x, y, z) return {{ x = x or 0, y = y or 0, z = z or 0 }} end,
  vector4 = function(x, y, z, w) return {{ x = x or 0, y = y or 0, z = z or 0, w = w or 0 }} end,
}}
cfg = require "main.level1.level1_config"
rules = require "main.level1.l1_rules"
lib = require "l1_sim_lib"
function tojson(v)
  local t = type(v)
  if t == "table" then
    if #v > 0 or next(v) == nil then
      local out = {{}}
      for i, x in ipairs(v) do out[i] = tojson(x) end
      return "[" .. table.concat(out, ",") .. "]"
    end
    local out = {{}}
    for k, x in pairs(v) do out[#out + 1] = string.format("%q:%s", tostring(k), tojson(x)) end
    return "{{" .. table.concat(out, ",") .. "}}"
  elseif t == "string" then return string.format("%q", v)
  elseif t == "number" then if v ~= v or v == math.huge or v == -math.huge then return "null" end return tostring(v)
  else return tostring(v) end
end
'''

def work(args):
    first, count = args
    try:
        from lupa.luajit21 import LuaRuntime
    except Exception:
        from lupa import LuaRuntime
    lua = LuaRuntime()
    body = open(os.path.join(ROOT, "tools", "level1_run_sim.lua"), encoding="utf-8-sig").read().replace("__LEGACY__", "false")
    lua.execute(PRE + f"FIRST, COUNT = {first}, {count}\n" + body)
    return json.loads(lua.eval("RESULT"))

MIN_KEYS = {"mn", "margin_min", "warn_min", "reaction_min", "visible_min", "gap_min", "hop_gap_min",
            "trail_m_min", "trail_clear_min", "trail_changes_min", "lesson_gap_min", "lesson_gap_active", "combos_min", "vtype_min"}
MAX_KEYS = {"time_corridor_max", "time_lazy_max", "trail_m_max", "trail_changes_max", "attempts_max", "max_run"}

def merge(a, b, key=""):
    if isinstance(a, list):
        return a + b
    if isinstance(a, dict):
        o = dict(a)
        for k, x in b.items():
            o[k] = merge(o[k], x, key if (key in MIN_KEYS or key in MAX_KEYS) else k) if k in o else x
        return o
    if isinstance(a, bool):
        return a
    if isinstance(a, (int, float)):
        if key in MIN_KEYS: return min(a, b)
        if key in MAX_KEYS: return max(a, b)
        return a + b
    return a

if __name__ == "__main__":
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 5000
    first = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    k = max(1, min((os.cpu_count() or 4) - 1, 16))
    per = -(-n // k)
    jobs = [(first + i * per, min(per, first + n - (first + i * per))) for i in range(k) if first + i * per < first + n]
    t0 = time.time()
    with Pool(len(jobs)) as p:
        parts = p.map(work, jobs)
    R = parts[0]
    for x in parts[1:]:
        R = merge(R, x)
    out = os.path.join(ROOT, "tools", "_sim_result.json")
    json.dump({"R": R, "N": n, "FIRST": first, "secs": time.time() - t0}, open(out, "w"))
    subprocess.run(["node", "-e", f"const d=require({json.dumps(out)});require('./level1_run_report.js')(d.R,'run',d.N,d.FIRST,d.secs)"],
                   cwd=os.path.join(ROOT, "tools"), check=True)
    os.remove(out)
