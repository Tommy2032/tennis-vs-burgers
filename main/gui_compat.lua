-- gui_compat.lua: GUI calls that changed in Defold 1.13 (checked against the 1.13.2 API docs in the editor jar).
--   gui.cancel_animation (removed)  -> gui.cancel_animations(node, property)
--   gui.get_text_metrics (removed)  -> resource.get_text_metrics(gui.get_font_resource(font), text)
local M = {}

-- Stops the animation of one property of a node (all of them when property is nil).
function M.cancel(node, property)
    if gui.cancel_animations then
        gui.cancel_animations(node, property)
    elseif gui.cancel_animation then   -- older engines
        gui.cancel_animation(node, property)
    end
end

-- Unscaled metrics { width, height, ... } of a text in a font of this gui scene (font = name as in the .gui), or nil.
function M.text_metrics(font, text)
    local ok, m = pcall(function()
        return resource.get_text_metrics(gui.get_font_resource(font), text)
    end)
    if ok then return m end
end

-- Same for the current text of a text node.
function M.node_metrics(node)
    return M.text_metrics(gui.get_font(node), gui.get_text(node))
end

return M
