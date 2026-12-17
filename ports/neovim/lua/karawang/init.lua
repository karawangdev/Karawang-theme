-- Generated from palette/karawang.json — do not edit manually
local M = {}

function M.load(variant)
  local palettes = require("karawang.palette")
  local p = palettes[variant] or palettes.sanggabuana

  if vim.g.colors_name then
    vim.cmd("hi clear")
  end
  vim.o.termguicolors = true
  vim.o.background = p.type
  vim.g.colors_name = "karawang-" .. variant

  local hi = function(group, opts)
    vim.api.nvim_set_hl(0, group, opts)
  end

  hi("Normal", { fg = p.fg_primary, bg = p.bg_base })
  hi("NormalFloat", { fg = p.fg_primary, bg = p.bg_surface })
  hi("FloatBorder", { fg = p.border_strong, bg = p.bg_surface })
  hi("CursorLine", { bg = p.bg_elevated })
  hi("CursorLineNr", { fg = p.accent_primary, bold = true })
  hi("LineNr", { fg = p.fg_subtle })
  hi("Visual", { bg = p.bg_highlight })
  hi("Search", { fg = p.fg_on_accent, bg = p.accent_gold })
  hi("IncSearch", { fg = p.fg_on_accent, bg = p.accent_primary })
  hi("StatusLine", { fg = p.fg_secondary, bg = p.bg_void })
  hi("StatusLineNC", { fg = p.fg_muted, bg = p.bg_void })
  hi("WinSeparator", { fg = p.border_subtle })
  hi("Pmenu", { fg = p.fg_secondary, bg = p.bg_surface })
  hi("PmenuSel", { fg = p.fg_primary, bg = p.bg_highlight, bold = true })

  hi("Comment", { fg = p.fg_muted, italic = true })
  hi("Keyword", { fg = p.accent_coral })
  hi("Conditional", { fg = p.accent_coral })
  hi("Repeat", { fg = p.accent_coral })
  hi("Operator", { fg = p.accent_violet })
  hi("String", { fg = p.accent_sage })
  hi("Number", { fg = p.accent_gold })
  hi("Boolean", { fg = p.accent_gold })
  hi("Constant", { fg = p.accent_gold })
  hi("Function", { fg = p.accent_teal })
  hi("Type", { fg = p.accent_cyan })
  hi("Identifier", { fg = p.fg_primary })
  hi("Statement", { fg = p.accent_coral })
  hi("PreProc", { fg = p.accent_violet })
  hi("Special", { fg = p.accent_teal })
  hi("Title", { fg = p.accent_primary, bold = true })

  hi("DiagnosticError", { fg = p.status_error })
  hi("DiagnosticWarn", { fg = p.status_warning })
  hi("DiagnosticInfo", { fg = p.status_info })
  hi("DiagnosticHint", { fg = p.accent_teal })

  hi("@comment", { link = "Comment" })
  hi("@keyword", { link = "Keyword" })
  hi("@function", { link = "Function" })
  hi("@function.call", { link = "Function" })
  hi("@type", { link = "Type" })
  hi("@string", { link = "String" })
  hi("@number", { link = "Number" })
  hi("@boolean", { link = "Boolean" })
  hi("@property", { fg = p.fg_secondary })
  hi("@variable.parameter", { fg = p.fg_secondary })

  hi("@lsp.type.class", { link = "Type" })
  hi("@lsp.type.comment", { link = "Comment" })
  hi("@lsp.type.decorator", { link = "PreProc" })
  hi("@lsp.type.enum", { link = "Type" })
  hi("@lsp.type.enumMember", { link = "Constant" })
  hi("@lsp.type.function", { link = "Function" })
  hi("@lsp.type.interface", { link = "Type" })
  hi("@lsp.type.keyword", { link = "Keyword" })
  hi("@lsp.type.macro", { link = "PreProc" })
  hi("@lsp.type.method", { link = "Function" })
  hi("@lsp.type.namespace", { link = "Type" })
  hi("@lsp.type.number", { link = "Number" })
  hi("@lsp.type.operator", { link = "Operator" })
  hi("@lsp.type.parameter", { fg = p.fg_secondary })
  hi("@lsp.type.property", { fg = p.fg_secondary })
  hi("@lsp.type.string", { link = "String" })
  hi("@lsp.type.struct", { link = "Type" })
  hi("@lsp.type.type", { link = "Type" })
  hi("@lsp.type.typeParameter", { link = "Type" })
  hi("@lsp.type.variable", { link = "Identifier" })
  hi("@lsp.mod.deprecated", { strikethrough = true })
  hi("@lsp.mod.readonly", { link = "Constant" })
end

return M
