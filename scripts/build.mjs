import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const CHECK_ONLY = process.argv.includes('--check');

function hexToRgb(hex) {
  if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const value = hex.slice(1);
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
}

function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function withAlpha(hex, alphaHex) {
  hexToRgb(hex);
  return `${hex}${alphaHex}`;
}

function flattenPalette(obj, prefix = '', out = {}) {
  for (const [key, val] of Object.entries(obj)) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (typeof val === 'string') {
      out[nextKey] = val;
    } else if (val && typeof val === 'object') {
      flattenPalette(val, nextKey, out);
    }
  }
  return out;
}

function verifyVariantContrast(variantKey, v) {
  const allColors = {
    ...flattenPalette(v.bg, 'bg'),
    ...flattenPalette(v.border, 'border'),
    ...flattenPalette(v.fg, 'fg'),
    ...flattenPalette(v.accent, 'accent'),
    ...flattenPalette(v.status, 'status'),
    ...flattenPalette(v.ansi, 'ansi'),
  };
  for (const [token, hex] of Object.entries(allColors)) {
    hexToRgb(hex);
    if (!hex) throw new Error(`Missing color for ${variantKey}.${token}`);
  }

  const checks = [
    ['fg.primary', v.fg.primary, v.bg.base, 7.0],
    ['fg.secondary', v.fg.secondary, v.bg.base, 4.5],
    ['fg.muted', v.fg.muted, v.bg.base, 4.5],
    ['fg.onAccent', v.fg.onAccent, v.accent.primary, 4.5],
    ['accent.primary', v.accent.primary, v.bg.base, 4.5],
    ['accent.teal', v.accent.teal, v.bg.base, 4.5],
    ['accent.cyan', v.accent.cyan, v.bg.base, 4.5],
    ['accent.gold', v.accent.gold, v.bg.base, 4.5],
    ['accent.coral', v.accent.coral, v.bg.base, 4.5],
    ['accent.violet', v.accent.violet, v.bg.base, 4.5],
    ['accent.sage', v.accent.sage, v.bg.base, 4.5],
  ];

  const results = [];
  for (const [name, fg, bg, min] of checks) {
    const ratio = contrastRatio(fg, bg);
    if (ratio < min) {
      throw new Error(
        `Contrast check failed for ${variantKey} (${name} ${fg} on ${bg}): ${ratio.toFixed(2)}:1 < ${min}:1`,
      );
    }
    results.push({ name, ratio: Number(ratio.toFixed(2)) });
  }
  return results;
}

function buildCssVarsBlock(v) {
  const entries = [
    ['--kd-bg-void', v.bg.void],
    ['--kd-bg-base', v.bg.base],
    ['--kd-bg-surface', v.bg.surface],
    ['--kd-bg-elevated', v.bg.elevated],
    ['--kd-bg-highlight', v.bg.highlight],
    ['--kd-border-subtle', v.border.subtle],
    ['--kd-border-strong', v.border.strong],
    ['--kd-fg-primary', v.fg.primary],
    ['--kd-fg-secondary', v.fg.secondary],
    ['--kd-fg-muted', v.fg.muted],
    ['--kd-fg-subtle', v.fg.subtle],
    ['--kd-fg-on-accent', v.fg.onAccent],
    ['--kd-accent-primary', v.accent.primary],
    ['--kd-accent-deep', v.accent.deep],
    ['--kd-accent-teal', v.accent.teal],
    ['--kd-accent-cyan', v.accent.cyan],
    ['--kd-accent-gold', v.accent.gold],
    ['--kd-accent-coral', v.accent.coral],
    ['--kd-accent-violet', v.accent.violet],
    ['--kd-accent-sage', v.accent.sage],
    ['--kd-status-success', v.status.success],
    ['--kd-status-info', v.status.info],
    ['--kd-status-warning', v.status.warning],
    ['--kd-status-error', v.status.error],
  ];
  return entries.map(([k, val]) => `  ${k}: ${val};`).join('\n');
}

function generateCss(palette) {
  const { pakisjaya, sanggabuana } = palette.variants;
  return `/* Generated from palette/karawang.json — do not edit manually */
:root,
[data-theme="pakisjaya"],
[data-karawang-theme="pakisjaya"] {
  color-scheme: light;
${buildCssVarsBlock(pakisjaya)}
}

.dark,
[data-theme="sanggabuana"],
[data-karawang-theme="sanggabuana"] {
  color-scheme: dark;
${buildCssVarsBlock(sanggabuana)}
}

@media (prefers-color-scheme: dark) {
  .karawang-auto:not([data-theme="pakisjaya"]) {
    color-scheme: dark;
${buildCssVarsBlock(sanggabuana).replace(/^  /gm, '    ')}
  }
}
`;
}

function generateTailwindPreset(palette) {
  return `// Generated from palette/karawang.json — do not edit manually
/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        karawang: {
          bg: {
            void: 'var(--kd-bg-void)',
            base: 'var(--kd-bg-base)',
            surface: 'var(--kd-bg-surface)',
            elevated: 'var(--kd-bg-elevated)',
            highlight: 'var(--kd-bg-highlight)',
          },
          border: {
            subtle: 'var(--kd-border-subtle)',
            strong: 'var(--kd-border-strong)',
          },
          fg: {
            primary: 'var(--kd-fg-primary)',
            secondary: 'var(--kd-fg-secondary)',
            muted: 'var(--kd-fg-muted)',
            subtle: 'var(--kd-fg-subtle)',
            onAccent: 'var(--kd-fg-on-accent)',
          },
          accent: {
            primary: 'var(--kd-accent-primary)',
            deep: 'var(--kd-accent-deep)',
            teal: 'var(--kd-accent-teal)',
            cyan: 'var(--kd-accent-cyan)',
            gold: 'var(--kd-accent-gold)',
            coral: 'var(--kd-accent-coral)',
            violet: 'var(--kd-accent-violet)',
            sage: 'var(--kd-accent-sage)',
          },
          sanggabuana: ${JSON.stringify(palette.variants.sanggabuana, null, 10).replace(/\n/g, '\n          ')},
          pakisjaya: ${JSON.stringify(palette.variants.pakisjaya, null, 10).replace(/\n/g, '\n          ')},
        },
      },
    },
  },
};
`;
}

function buildTokenColors(v) {
  return [
    {
      name: 'Comments & Docstrings',
      scope: ['comment', 'punctuation.definition.comment', 'string.comment'],
      settings: { foreground: v.fg.muted, fontStyle: 'italic' },
    },
    {
      name: 'Keywords & Control Flow',
      scope: ['keyword', 'keyword.control', 'storage.type', 'storage.modifier'],
      settings: { foreground: v.accent.coral },
    },
    {
      name: 'Operators & Punctuation',
      scope: ['keyword.operator', 'punctuation.accessor', 'punctuation.separator'],
      settings: { foreground: v.accent.violet },
    },
    {
      name: 'Strings & Template Literals',
      scope: ['string', 'string.quoted', 'string.template', 'punctuation.definition.string'],
      settings: { foreground: v.accent.sage },
    },
    {
      name: 'Regex & Escape Sequences',
      scope: ['string.regexp', 'constant.character.escape'],
      settings: { foreground: v.accent.teal },
    },
    {
      name: 'Numbers, Booleans & Constants',
      scope: [
        'constant.numeric',
        'constant.language',
        'constant.other',
        'support.constant',
        'variable.other.enummember',
      ],
      settings: { foreground: v.accent.gold },
    },
    {
      name: 'Functions & Methods',
      scope: [
        'entity.name.function',
        'meta.function-call',
        'support.function',
        'variable.function',
      ],
      settings: { foreground: v.accent.teal },
    },
    {
      name: 'Types, Classes & Interfaces',
      scope: [
        'entity.name.type',
        'entity.name.class',
        'entity.other.inherited-class',
        'support.type',
        'support.class',
      ],
      settings: { foreground: v.accent.cyan },
    },
    {
      name: 'Variables & Parameters',
      scope: ['variable', 'variable.other.readwrite', 'entity.name.variable'],
      settings: { foreground: v.fg.primary },
    },
    {
      name: 'Parameters & Properties',
      scope: ['variable.parameter', 'variable.other.property', 'meta.object-literal.key'],
      settings: { foreground: v.fg.secondary },
    },
    {
      name: 'HTML / JSX Tags',
      scope: ['entity.name.tag', 'punctuation.definition.tag'],
      settings: { foreground: v.accent.coral },
    },
    {
      name: 'HTML / JSX Attributes & CSS Classes',
      scope: ['entity.other.attribute-name', 'entity.other.attribute-name.class.css'],
      settings: { foreground: v.accent.gold },
    },
    {
      name: 'Markdown Headings',
      scope: ['markup.heading', 'entity.name.section'],
      settings: { foreground: v.accent.primary, fontStyle: 'bold' },
    },
    {
      name: 'Markdown Links & URLs',
      scope: ['markup.underline.link', 'string.other.link'],
      settings: { foreground: v.accent.cyan },
    },
    {
      name: 'Markdown Bold / Italic',
      scope: ['markup.bold'],
      settings: { foreground: v.accent.gold, fontStyle: 'bold' },
    },
    {
      scope: ['markup.italic'],
      settings: { foreground: v.accent.coral, fontStyle: 'italic' },
    },
    {
      name: 'Invalid / Deprecated',
      scope: ['invalid', 'invalid.illegal'],
      settings: { foreground: v.status.error },
    },
  ];
}

function generateVscodeTheme(v) {
  const isDark = v.type === 'dark';
  return JSON.stringify(
    {
      name: v.displayName,
      type: v.type,
      semanticHighlighting: true,
      colors: {
        focusBorder: v.accent.primary,
        foreground: v.fg.primary,
        'descriptionForeground': v.fg.muted,
        'errorForeground': v.status.error,
        'selection.background': v.bg.highlight,
        'textLink.foreground': v.accent.cyan,
        'textLink.activeForeground': v.accent.primary,

        'editor.background': v.bg.base,
        'editor.foreground': v.fg.primary,
        'editor.lineHighlightBackground': withAlpha(v.bg.elevated, 'AA'),
        'editor.selectionBackground': withAlpha(v.accent.primary, isDark ? '33' : '2E'),
        'editor.inactiveSelectionBackground': withAlpha(v.accent.primary, '1A'),
        'editor.findMatchBackground': withAlpha(v.accent.gold, '44'),
        'editor.findMatchHighlightBackground': withAlpha(v.accent.gold, '22'),
        'editorCursor.foreground': v.accent.primary,
        'editorWhitespace.foreground': v.border.subtle,
        'editorIndentGuide.background1': v.border.subtle,
        'editorIndentGuide.activeBackground1': v.border.strong,
        'editorLineNumber.foreground': v.fg.subtle,
        'editorLineNumber.activeForeground': v.accent.primary,
        'editorBracketMatch.background': withAlpha(v.accent.teal, '26'),
        'editorBracketMatch.border': v.accent.teal,

        'editorGutter.addedBackground': v.status.success,
        'editorGutter.modifiedBackground': v.status.warning,
        'editorGutter.deletedBackground': v.status.error,

        'editorWidget.background': v.bg.surface,
        'editorWidget.border': v.border.strong,
        'editorSuggestWidget.background': v.bg.surface,
        'editorSuggestWidget.border': v.border.strong,
        'editorSuggestWidget.selectedBackground': v.bg.highlight,
        'editorSuggestWidget.highlightForeground': v.accent.primary,

        'activityBar.background': v.bg.void,
        'activityBar.foreground': v.fg.primary,
        'activityBar.inactiveForeground': v.fg.muted,
        'activityBar.border': v.border.subtle,
        'activityBarBadge.background': v.accent.deep,
        'activityBarBadge.foreground': v.fg.onAccent,

        'sideBar.background': v.bg.surface,
        'sideBar.foreground': v.fg.secondary,
        'sideBar.border': v.border.subtle,
        'sideBarTitle.foreground': v.fg.primary,
        'sideBarSectionHeader.background': v.bg.void,
        'sideBarSectionHeader.foreground': v.fg.primary,

        'list.activeSelectionBackground': v.bg.highlight,
        'list.activeSelectionForeground': v.fg.primary,
        'list.hoverBackground': withAlpha(v.bg.elevated, 'B0'),
        'list.focusOutline': v.accent.primary,
        'list.highlightForeground': v.accent.primary,

        'titleBar.activeBackground': v.bg.void,
        'titleBar.activeForeground': v.fg.primary,
        'titleBar.inactiveBackground': v.bg.void,
        'titleBar.inactiveForeground': v.fg.muted,
        'titleBar.border': v.border.subtle,

        'editorGroupHeader.tabsBackground': v.bg.void,
        'editorGroupHeader.tabsBorder': v.border.subtle,
        'tab.activeBackground': v.bg.base,
        'tab.activeForeground': v.fg.primary,
        'tab.activeBorderTop': v.accent.primary,
        'tab.inactiveBackground': v.bg.void,
        'tab.inactiveForeground': v.fg.muted,
        'tab.border': v.border.subtle,

        'statusBar.background': v.bg.void,
        'statusBar.foreground': v.fg.secondary,
        'statusBar.border': v.border.subtle,
        'statusBar.debuggingBackground': v.accent.gold,
        'statusBar.debuggingForeground': v.fg.onAccent,
        'statusBar.noFolderBackground': v.bg.surface,

        'panel.background': v.bg.surface,
        'panel.border': v.border.subtle,
        'panelTitle.activeBorder': v.accent.primary,
        'panelTitle.activeForeground': v.fg.primary,
        'panelTitle.inactiveForeground': v.fg.muted,

        'input.background': v.bg.base,
        'input.foreground': v.fg.primary,
        'input.border': v.border.strong,
        'input.placeholderForeground': v.fg.muted,
        'button.background': v.accent.deep,
        'button.foreground': v.fg.onAccent,
        'button.hoverBackground': v.accent.primary,
        'badge.background': v.accent.deep,
        'badge.foreground': v.fg.onAccent,

        'terminal.background': v.bg.base,
        'terminal.foreground': v.fg.primary,
        'terminalCursor.foreground': v.accent.primary,
        'terminal.ansiBlack': v.ansi.black,
        'terminal.ansiRed': v.ansi.red,
        'terminal.ansiGreen': v.ansi.green,
        'terminal.ansiYellow': v.ansi.yellow,
        'terminal.ansiBlue': v.ansi.blue,
        'terminal.ansiMagenta': v.ansi.magenta,
        'terminal.ansiCyan': v.ansi.cyan,
        'terminal.ansiWhite': v.ansi.white,
        'terminal.ansiBrightBlack': v.ansi.brightBlack,
        'terminal.ansiBrightRed': v.ansi.brightRed,
        'terminal.ansiBrightGreen': v.ansi.brightGreen,
        'terminal.ansiBrightYellow': v.ansi.brightYellow,
        'terminal.ansiBrightBlue': v.ansi.brightBlue,
        'terminal.ansiBrightMagenta': v.ansi.brightMagenta,
        'terminal.ansiBrightCyan': v.ansi.brightCyan,
        'terminal.ansiBrightWhite': v.ansi.brightWhite,

        'gitDecoration.addedResourceForeground': v.status.success,
        'gitDecoration.modifiedResourceForeground': v.status.warning,
        'gitDecoration.deletedResourceForeground': v.status.error,
        'gitDecoration.untrackedResourceForeground': v.accent.teal,
        'gitDecoration.ignoredResourceForeground': v.fg.subtle,
      },
      semanticTokenColors: {
        function: v.accent.teal,
        method: v.accent.teal,
        type: v.accent.cyan,
        interface: v.accent.cyan,
        class: v.accent.cyan,
        enumMember: v.accent.gold,
        parameter: v.fg.secondary,
        property: v.fg.secondary,
        variable: v.fg.primary,
        string: v.accent.sage,
        number: v.accent.gold,
        keyword: v.accent.coral,
        comment: v.fg.muted,
      },
      tokenColors: buildTokenColors(v),
    },
    null,
    2,
  ) + '\n';
}

function generateShikiTheme(v) {
  return JSON.stringify(
    {
      name: v.id,
      displayName: v.displayName,
      type: v.type,
      colors: {
        'editor.background': v.bg.base,
        'editor.foreground': v.fg.primary,
      },
      tokenColors: buildTokenColors(v),
    },
    null,
    2,
  ) + '\n';
}

function generateGhostty(v) {
  const paletteOrder = [
    v.ansi.black,
    v.ansi.red,
    v.ansi.green,
    v.ansi.yellow,
    v.ansi.blue,
    v.ansi.magenta,
    v.ansi.cyan,
    v.ansi.white,
    v.ansi.brightBlack,
    v.ansi.brightRed,
    v.ansi.brightGreen,
    v.ansi.brightYellow,
    v.ansi.brightBlue,
    v.ansi.brightMagenta,
    v.ansi.brightCyan,
    v.ansi.brightWhite,
  ];
  return `# ${v.displayName} (${v.elevation} · ${v.weather})
# Generated from palette/karawang.json

background = ${v.bg.base.slice(1)}
foreground = ${v.fg.primary.slice(1)}
cursor-color = ${v.accent.primary.slice(1)}
cursor-text = ${v.fg.onAccent.slice(1)}
selection-background = ${v.bg.highlight.slice(1)}
selection-foreground = ${v.fg.primary.slice(1)}

${paletteOrder.map((hex, idx) => `palette = ${idx}=${hex}`).join('\n')}
`;
}

function generateKitty(v) {
  return `# vim:ft=kitty
# ${v.displayName} (${v.elevation} · ${v.weather})
# Generated from palette/karawang.json

foreground ${v.fg.primary}
background ${v.bg.base}
selection_foreground ${v.fg.primary}
selection_background ${v.bg.highlight}
cursor ${v.accent.primary}
cursor_text_color ${v.fg.onAccent}
url_color ${v.accent.cyan}

active_border_color ${v.accent.primary}
inactive_border_color ${v.border.subtle}
active_tab_foreground ${v.fg.onAccent}
active_tab_background ${v.accent.primary}
inactive_tab_foreground ${v.fg.muted}
inactive_tab_background ${v.bg.surface}

color0 ${v.ansi.black}
color1 ${v.ansi.red}
color2 ${v.ansi.green}
color3 ${v.ansi.yellow}
color4 ${v.ansi.blue}
color5 ${v.ansi.magenta}
color6 ${v.ansi.cyan}
color7 ${v.ansi.white}
color8 ${v.ansi.brightBlack}
color9 ${v.ansi.brightRed}
color10 ${v.ansi.brightGreen}
color11 ${v.ansi.brightYellow}
color12 ${v.ansi.brightBlue}
color13 ${v.ansi.brightMagenta}
color14 ${v.ansi.brightCyan}
color15 ${v.ansi.brightWhite}
`;
}

function generateAlacritty(v) {
  return `# ${v.displayName} (${v.elevation} · ${v.weather})
# Generated from palette/karawang.json

[colors.primary]
background = "${v.bg.base}"
foreground = "${v.fg.primary}"

[colors.cursor]
text = "${v.fg.onAccent}"
cursor = "${v.accent.primary}"

[colors.selection]
text = "${v.fg.primary}"
background = "${v.bg.highlight}"

[colors.normal]
black = "${v.ansi.black}"
red = "${v.ansi.red}"
green = "${v.ansi.green}"
yellow = "${v.ansi.yellow}"
blue = "${v.ansi.blue}"
magenta = "${v.ansi.magenta}"
cyan = "${v.ansi.cyan}"
white = "${v.ansi.white}"

[colors.bright]
black = "${v.ansi.brightBlack}"
red = "${v.ansi.brightRed}"
green = "${v.ansi.brightGreen}"
yellow = "${v.ansi.brightYellow}"
blue = "${v.ansi.brightBlue}"
magenta = "${v.ansi.brightMagenta}"
cyan = "${v.ansi.brightCyan}"
white = "${v.ansi.brightWhite}"
`;
}

function generateWezterm(v) {
  return `# ${v.displayName} (${v.elevation} · ${v.weather})
# Generated from palette/karawang.json

[metadata]
name = "${v.displayName}"
author = "KarawangDev"
origin_url = "https://github.com/karawangdev/Karawang-theme"

[colors]
foreground = "${v.fg.primary}"
background = "${v.bg.base}"
cursor_bg = "${v.accent.primary}"
cursor_border = "${v.accent.primary}"
cursor_fg = "${v.fg.onAccent}"
selection_bg = "${v.bg.highlight}"
selection_fg = "${v.fg.primary}"
split = "${v.border.subtle}"

ansi = [
  "${v.ansi.black}",
  "${v.ansi.red}",
  "${v.ansi.green}",
  "${v.ansi.yellow}",
  "${v.ansi.blue}",
  "${v.ansi.magenta}",
  "${v.ansi.cyan}",
  "${v.ansi.white}",
]

brights = [
  "${v.ansi.brightBlack}",
  "${v.ansi.brightRed}",
  "${v.ansi.brightGreen}",
  "${v.ansi.brightYellow}",
  "${v.ansi.brightBlue}",
  "${v.ansi.brightMagenta}",
  "${v.ansi.brightCyan}",
  "${v.ansi.brightWhite}",
]
`;
}

function generateWindowsTerminal(palette) {
  const schemes = Object.values(palette.variants).map((v) => ({
    name: v.displayName,
    background: v.bg.base,
    foreground: v.fg.primary,
    cursorColor: v.accent.primary,
    selectionBackground: v.bg.highlight,
    black: v.ansi.black,
    red: v.ansi.red,
    green: v.ansi.green,
    yellow: v.ansi.yellow,
    blue: v.ansi.blue,
    purple: v.ansi.magenta,
    cyan: v.ansi.cyan,
    white: v.ansi.white,
    brightBlack: v.ansi.brightBlack,
    brightRed: v.ansi.brightRed,
    brightGreen: v.ansi.brightGreen,
    brightYellow: v.ansi.brightYellow,
    brightBlue: v.ansi.brightBlue,
    brightPurple: v.ansi.brightMagenta,
    brightCyan: v.ansi.brightCyan,
    brightWhite: v.ansi.brightWhite,
  }));
  return JSON.stringify(schemes, null, 2) + '\n';
}

function generateZedTheme(palette) {
  const themes = Object.values(palette.variants).map((v) => ({
    name: v.displayName,
    appearance: v.type,
    style: {
      border: v.border.strong,
      'border.variant': v.border.subtle,
      'border.focused': v.accent.primary,
      'border.selected': v.accent.teal,
      'border.transparent': '#00000000',
      'border.disabled': v.border.subtle,
      'elevated_surface.background': v.bg.elevated,
      'surface.background': v.bg.surface,
      background: v.bg.void,
      'element.background': v.bg.surface,
      'element.hover': v.bg.elevated,
      'element.active': v.bg.highlight,
      'element.selected': v.bg.highlight,
      'element.disabled': v.bg.void,
      'ghost_element.hover': v.bg.elevated,
      'ghost_element.selected': v.bg.highlight,
      text: v.fg.primary,
      'text.muted': v.fg.muted,
      'text.placeholder': v.fg.subtle,
      'text.disabled': v.fg.subtle,
      'text.accent': v.accent.primary,
      icon: v.fg.secondary,
      'icon.muted': v.fg.muted,
      'icon.accent': v.accent.primary,
      'status_bar.background': v.bg.void,
      'title_bar.background': v.bg.void,
      'toolbar.background': v.bg.base,
      'tab_bar.background': v.bg.void,
      'tab.inactive_background': v.bg.void,
      'tab.active_background': v.bg.base,
      'search.match_background': withAlpha(v.accent.gold, '38'),
      'panel.background': v.bg.surface,
      'pane.focused_border': v.accent.primary,
      'editor.foreground': v.fg.primary,
      'editor.background': v.bg.base,
      'editor.gutter.background': v.bg.base,
      'editor.subheader.background': v.bg.surface,
      'editor.active_line.background': withAlpha(v.bg.elevated, '99'),
      'editor.line_number': v.fg.subtle,
      'editor.active_line_number': v.accent.primary,
      'editor.wrap_guide': v.border.subtle,
      'editor.active_wrap_guide': v.border.strong,
      'terminal.background': v.bg.base,
      'terminal.foreground': v.fg.primary,
      'terminal.bright_foreground': v.fg.primary,
      'terminal.dim_foreground': v.fg.muted,
      'terminal.ansi.black': v.ansi.black,
      'terminal.ansi.bright_black': v.ansi.brightBlack,
      'terminal.ansi.red': v.ansi.red,
      'terminal.ansi.bright_red': v.ansi.brightRed,
      'terminal.ansi.green': v.ansi.green,
      'terminal.ansi.bright_green': v.ansi.brightGreen,
      'terminal.ansi.yellow': v.ansi.yellow,
      'terminal.ansi.bright_yellow': v.ansi.brightYellow,
      'terminal.ansi.blue': v.ansi.blue,
      'terminal.ansi.bright_blue': v.ansi.brightBlue,
      'terminal.ansi.magenta': v.ansi.magenta,
      'terminal.ansi.bright_magenta': v.ansi.brightMagenta,
      'terminal.ansi.cyan': v.ansi.cyan,
      'terminal.ansi.bright_cyan': v.ansi.brightCyan,
      'terminal.ansi.white': v.ansi.white,
      'terminal.ansi.bright_white': v.ansi.brightWhite,
      created: v.status.success,
      deleted: v.status.error,
      error: v.status.error,
      hidden: v.fg.subtle,
      hint: v.fg.muted,
      info: v.status.info,
      modified: v.status.warning,
      warning: v.status.warning,
      players: [
        {
          cursor: v.accent.primary,
          background: v.accent.primary,
          selection: withAlpha(v.accent.primary, '33'),
        },
      ],
      syntax: {
        attribute: { color: v.accent.gold },
        boolean: { color: v.accent.gold },
        comment: { color: v.fg.muted, font_style: 'italic' },
        constant: { color: v.accent.gold },
        constructor: { color: v.accent.cyan },
        embedded: { color: v.fg.primary },
        function: { color: v.accent.teal },
        keyword: { color: v.accent.coral },
        number: { color: v.accent.gold },
        operator: { color: v.accent.violet },
        property: { color: v.fg.secondary },
        punctuation: { color: v.fg.muted },
        'punctuation.bracket': { color: v.fg.secondary },
        'punctuation.delimiter': { color: v.fg.muted },
        string: { color: v.accent.sage },
        'string.regex': { color: v.accent.teal },
        tag: { color: v.accent.coral },
        title: { color: v.accent.primary, font_weight: 700 },
        type: { color: v.accent.cyan },
        variable: { color: v.fg.primary },
        'variable.special': { color: v.accent.violet },
      },
    },
  }));

  return JSON.stringify(
    {
      $schema: 'https://zed.dev/schema/themes/v0.2.0.json',
      name: 'Karawang',
      author: 'KarawangDev',
      themes,
    },
    null,
    2,
  ) + '\n';
}

function generateNeovimPaletteLua(palette) {
  const serializeVariant = (v) => `  ${v.name.toLowerCase()} = {
    type = "${v.type}",
    bg_void = "${v.bg.void}",
    bg_base = "${v.bg.base}",
    bg_surface = "${v.bg.surface}",
    bg_elevated = "${v.bg.elevated}",
    bg_highlight = "${v.bg.highlight}",
    border_subtle = "${v.border.subtle}",
    border_strong = "${v.border.strong}",
    fg_primary = "${v.fg.primary}",
    fg_secondary = "${v.fg.secondary}",
    fg_muted = "${v.fg.muted}",
    fg_subtle = "${v.fg.subtle}",
    fg_on_accent = "${v.fg.onAccent}",
    accent_primary = "${v.accent.primary}",
    accent_deep = "${v.accent.deep}",
    accent_teal = "${v.accent.teal}",
    accent_cyan = "${v.accent.cyan}",
    accent_gold = "${v.accent.gold}",
    accent_coral = "${v.accent.coral}",
    accent_violet = "${v.accent.violet}",
    accent_sage = "${v.accent.sage}",
    status_success = "${v.status.success}",
    status_info = "${v.status.info}",
    status_warning = "${v.status.warning}",
    status_error = "${v.status.error}",
  }`;

  return `-- Generated from palette/karawang.json — do not edit manually
return {
${serializeVariant(palette.variants.sanggabuana)},
${serializeVariant(palette.variants.pakisjaya)},
}
`;
}

function generateNeovimInitLua() {
  return `-- Generated from palette/karawang.json — do not edit manually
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
`;
}

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function renderCardSvg(v, xOffset) {
  const isDark = v.type === 'dark';
  const swatches = [
    ['Canvas', v.bg.base],
    ['Surface', v.bg.surface],
    [isDark ? 'Rimba' : 'Padi', v.accent.primary],
    [isDark ? 'Curug' : 'Muara', v.accent.teal],
    [isDark ? 'Embun' : 'Laut', v.accent.cyan],
    [isDark ? 'Lentera' : 'Terik', v.accent.gold],
    [isDark ? 'Terakota' : 'Tambak', v.accent.coral],
    ['Senja', v.accent.violet],
  ];

  const swatchNodes = swatches
    .map(([label, hex], idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const sx = xOffset + 24 + col * 116;
      const sy = 258 + row * 48;
      return `
  <rect x="${sx}" y="${sy}" width="26" height="26" rx="6" fill="${hex}" stroke="${v.border.strong}" stroke-width="1"/>
  <text x="${sx + 34}" y="${sy + 12}" fill="${v.fg.primary}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="600">${escapeXml(label)}</text>
  <text x="${sx + 34}" y="${sy + 24}" fill="${v.fg.muted}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10">${escapeXml(hex)}</text>`;
    })
    .join('');

  return `
  <rect x="${xOffset}" y="20" width="500" height="356" rx="16" fill="${v.bg.base}" stroke="${v.border.strong}" stroke-width="1.5"/>
  <rect x="${xOffset + 16}" y="36" width="468" height="34" rx="10" fill="${v.bg.surface}" stroke="${v.border.subtle}"/>
  <circle cx="${xOffset + 34}" cy="53" r="5" fill="${v.accent.coral}"/>
  <circle cx="${xOffset + 50}" cy="53" r="5" fill="${v.accent.gold}"/>
  <circle cx="${xOffset + 66}" cy="53" r="5" fill="${v.accent.primary}"/>
  <text x="${xOffset + 86}" y="57" fill="${v.fg.primary}" font-family="ui-sans-serif, system-ui, sans-serif" font-size="12" font-weight="700">${escapeXml(v.displayName)}</text>
  <text x="${xOffset + 468}" y="57" text-anchor="end" fill="${v.accent.primary}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="600">${escapeXml(v.elevation)}</text>

  <text x="${xOffset + 24}" y="94" fill="${v.fg.muted}" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11">${escapeXml(`${v.region} · ${v.weather}`)}</text>

  <rect x="${xOffset + 16}" y="108" width="468" height="134" rx="10" fill="${v.bg.surface}" stroke="${v.border.subtle}"/>
  <text x="${xOffset + 30}" y="132" fill="${v.fg.muted}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" font-style="italic">// Karawang dual-climate dev token preview</text>
  <text x="${xOffset + 30}" y="154" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12">
    <tspan fill="${v.accent.coral}">export const </tspan><tspan fill="${v.accent.cyan}">climate</tspan><tspan fill="${v.accent.violet}"> = </tspan><tspan fill="${v.accent.sage}">&quot;${escapeXml(v.name.toLowerCase())}&quot;</tspan><tspan fill="${v.fg.muted}">;</tspan>
  </text>
  <text x="${xOffset + 30}" y="176" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12">
    <tspan fill="${v.accent.coral}">const </tspan><tspan fill="${v.fg.primary}">elevationM</tspan><tspan fill="${v.accent.violet}"> = </tspan><tspan fill="${v.accent.gold}">${v.name === 'Sanggabuana' ? '1291' : '0'}</tspan><tspan fill="${v.fg.muted}">;</tspan>
  </text>
  <text x="${xOffset + 30}" y="198" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12">
    <tspan fill="${v.accent.coral}">return </tspan><tspan fill="${v.accent.teal}">shipFeature</tspan><tspan fill="${v.fg.secondary}">({ region: </tspan><tspan fill="${v.accent.sage}">&quot;Karawang&quot;</tspan><tspan fill="${v.fg.secondary}"> });</tspan>
  </text>
  <rect x="${xOffset + 30}" y="212" width="108" height="18" rx="9" fill="${v.accent.deep}"/>
  <text x="${xOffset + 84}" y="224" text-anchor="middle" fill="${v.fg.onAccent}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" font-weight="700">${escapeXml(v.type.toUpperCase())} READY</text>
  ${swatchNodes}`;
}

function generatePreviewSvg(palette) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1564" height="396" viewBox="0 0 1564 396" fill="none">
  <rect width="1564" height="396" rx="20" fill="#121816"/>
  ${renderCardSvg(palette.variants.sanggabuana, 16)}
  ${renderCardSvg(palette.variants.pakisjaya, 532)}
  ${renderCardSvg(palette.variants.industrial, 1048)}
</svg>
`;
}

async function emitFile(relPath, content) {
  const fullPath = join(ROOT, relPath);
  if (CHECK_ONLY) {
    let existing = null;
    try {
      existing = await readFile(fullPath, 'utf8');
    } catch {
      throw new Error(`Missing generated file: ${relPath}`);
    }
    if (existing !== content) {
      throw new Error(`Out-of-date generated file: ${relPath}. Run "npm run build" to regenerate.`);
    }
    return;
  }
  await mkdir(dirname(fullPath), { recursive: true });
  await writeFile(fullPath, content, 'utf8');
}

function generateSonoraTheme(v, meta) {
  const doc = {
    name: `Karawang ${v.name}`,
    author: meta.author,
    version: 1,
    theme: {
      background: v.bg.base,
      foreground: v.fg.primary,
      muted: v.bg.elevated,
      muted_foreground: v.fg.muted,
      border: v.border.subtle,

      secondary: v.bg.elevated,
      secondary_hover: v.bg.highlight,
      secondary_active: v.border.strong,
      primary: v.accent.primary,
      primary_foreground: v.fg.onAccent,
      primary_hover: v.accent.deep,
      danger: v.status.error,
      danger_foreground: v.fg.onAccent,
      danger_hover: v.accent.coral,

      sidebar: v.bg.void,
      sidebar_accent: v.bg.highlight,
      sidebar_border: v.border.subtle,
      title_bar_border: v.border.subtle,

      popover: v.bg.surface,
      popover_foreground: v.fg.primary,
      overlay: v.bg.elevated,
      overlay_foreground: v.fg.primary,

      table_head: v.bg.surface,
      table_head_foreground: v.fg.secondary,
      table_row_border: v.border.subtle,
      table_hover: v.bg.elevated,
      table_active: `${v.accent.primary}26`,
      table_active_border: v.accent.primary,

      progress_bar: v.accent.primary,
      selection: v.accent.deep,
      status_error: v.status.error,
      status_success: v.status.success,
      status_warning: v.status.warning,
      status_info: v.status.info,
    },
  };
  return JSON.stringify(doc, null, 2) + '\n';
}

async function main() {
  const raw = await readFile(join(ROOT, 'palette/karawang.json'), 'utf8');
  const palette = JSON.parse(raw);

  const contrastReport = {};
  for (const [key, variant] of Object.entries(palette.variants)) {
    contrastReport[key] = verifyVariantContrast(key, variant);
  }

  const outputs = new Map([
    ['ports/css/karawang.css', generateCss(palette)],
    ['ports/css/karawang-tokens.json', JSON.stringify(palette.variants, null, 2) + '\n'],
    ['ports/tailwind/preset.js', generateTailwindPreset(palette)],
    [
      'ports/vscode/themes/karawang-sanggabuana-color-theme.json',
      generateVscodeTheme(palette.variants.sanggabuana),
    ],
    [
      'ports/vscode/themes/karawang-pakisjaya-color-theme.json',
      generateVscodeTheme(palette.variants.pakisjaya),
    ],
    [
      'ports/vscode/themes/karawang-industrial-color-theme.json',
      generateVscodeTheme(palette.variants.industrial),
    ],
    ['ports/shiki/karawang-sanggabuana.json', generateShikiTheme(palette.variants.sanggabuana)],
    ['ports/shiki/karawang-pakisjaya.json', generateShikiTheme(palette.variants.pakisjaya)],
    ['ports/shiki/karawang-industrial.json', generateShikiTheme(palette.variants.industrial)],
    ['ports/ghostty/karawang-sanggabuana', generateGhostty(palette.variants.sanggabuana)],
    ['ports/ghostty/karawang-pakisjaya', generateGhostty(palette.variants.pakisjaya)],
    ['ports/ghostty/karawang-industrial', generateGhostty(palette.variants.industrial)],
    ['ports/kitty/karawang-sanggabuana.conf', generateKitty(palette.variants.sanggabuana)],
    ['ports/kitty/karawang-pakisjaya.conf', generateKitty(palette.variants.pakisjaya)],
    ['ports/kitty/karawang-industrial.conf', generateKitty(palette.variants.industrial)],
    ['ports/alacritty/karawang-sanggabuana.toml', generateAlacritty(palette.variants.sanggabuana)],
    ['ports/alacritty/karawang-pakisjaya.toml', generateAlacritty(palette.variants.pakisjaya)],
    ['ports/alacritty/karawang-industrial.toml', generateAlacritty(palette.variants.industrial)],
    ['ports/wezterm/karawang-sanggabuana.toml', generateWezterm(palette.variants.sanggabuana)],
    ['ports/wezterm/karawang-pakisjaya.toml', generateWezterm(palette.variants.pakisjaya)],
    ['ports/wezterm/karawang-industrial.toml', generateWezterm(palette.variants.industrial)],
    ['ports/windows-terminal/karawang-schemes.json', generateWindowsTerminal(palette)],
    ['ports/zed/themes/karawang.json', generateZedTheme(palette)],
    [
      'ports/sonora/karawang/sanggabuana.json',
      generateSonoraTheme(palette.variants.sanggabuana, palette.meta),
    ],
    [
      'ports/sonora/karawang/pakisjaya.json',
      generateSonoraTheme(palette.variants.pakisjaya, palette.meta),
    ],
    [
      'ports/sonora/karawang/industrial.json',
      generateSonoraTheme(palette.variants.industrial, palette.meta),
    ],
    ['ports/neovim/lua/karawang/palette.lua', generateNeovimPaletteLua(palette)],
    ['ports/neovim/lua/karawang/init.lua', generateNeovimInitLua()],
    [
      'ports/neovim/colors/karawang-sanggabuana.lua',
      'require("karawang").load("sanggabuana")\n',
    ],
    [
      'ports/neovim/colors/karawang-pakisjaya.lua',
      'require("karawang").load("pakisjaya")\n',
    ],
    [
      'ports/neovim/colors/karawang-industrial.lua',
      'require("karawang").load("industrial")\n',
    ],
    ['assets/palette-preview.svg', generatePreviewSvg(palette)],
  ]);

  for (const [relPath, content] of outputs) {
    await emitFile(relPath, content);
  }

  console.log(
    `${CHECK_ONLY ? 'Verified' : 'Generated'} ${outputs.size} files. WCAG contrast checks passed:`,
  );
  for (const [key, checks] of Object.entries(contrastReport)) {
    const summary = checks.map((c) => `${c.name}=${c.ratio}:1`).join(', ');
    console.log(`  [${key}] ${summary}`);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
