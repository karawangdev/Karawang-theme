<p align="center">
  <img src="./assets/icon.png" width="96" alt="Karawang Theme Icon" />
</p>

# Karawang Theme

Official tri-climate developer color system by **[KarawangDev](https://karawangdev.com)**.

<table>
  <tr>
    <td width="33%" align="center">
      <img src="./assets/sanggabuana.jpg" alt="Karawang: Sanggabuana — 1,291 mdpl Dark Landscape" />
      <br />
      <strong>Karawang: Sanggabuana (Dark · 1,291 mdpl)</strong>
      <br />
      <sub>Southern rainforest peaks, cool mist &amp; obsidian shade</sub>
    </td>
    <td width="33%" align="center">
      <img src="./assets/pakisjaya.jpg" alt="Karawang: Pakisjaya — 0 mdpl Light Landscape" />
      <br />
      <strong>Karawang: Pakisjaya (Light · 0 mdpl)</strong>
      <br />
      <sub>Northern Java Sea coast, open paddies &amp; sunlit limestone</sub>
    </td>
    <td width="33%" align="center">
      <img src="./assets/industrial.jpg" alt="Karawang: Industrial — 45 mdpl Dimmed Landscape" />
      <br />
      <strong>Karawang: Industrial (Dimmed · 45 mdpl)</strong>
      <br />
      <sub>Central industrial belt, steel-slate dawn &amp; warm amber lights</sub>
    </td>
  </tr>
</table>

![Karawang Theme Preview](./assets/palette-preview.svg)

## Three Poles of Karawang

Instead of generic *Dark* and *Light* names, **Karawang Theme** pairs the three real climates of Karawang Regency, West Java:

| Variant | Type | Region | Elevation | Atmosphere |
| :--- | :--- | :--- | :--- | :--- |
| **`Karawang: Sanggabuana`** | Dark | Southern Mountains (Pangkalan – Tegalwaru) | `1,291 mdpl` | Cool tropical rainforest shade, mist, and lush canopy green |
| **`Karawang: Pakisjaya`** | Light | Northern Java Sea Coast (Pakisjaya) | `0 mdpl` | Sunlit warm coastal limestone, open plains, and paddy emerald |
| **`Karawang: Industrial`** | Dark (Dimmed) | Central Industrial Belt | `45 mdpl` | Mid-dark steel/slate dusk with warm industrial amber & cyan |

## Why Karawang Theme?

- **Verified WCAG Contrast:** Every build runs automated WCAG contrast checks in [`scripts/build.mjs`](./scripts/build.mjs). Primary text hits **16.16:1** (`Sanggabuana`), **15.99:1** (`Pakisjaya`), and **12.08:1** (`Industrial`)—well above **WCAG AAA (7:1)**—while muted text and syntax accents stay at **4.6:1+** (**WCAG AA+**).
- **Eye-Friendly Across Lighting Conditions:**
  - *Sanggabuana* (`#090E0C`) avoids pure `#000000` to reduce text halation during late-night coding.
  - *Pakisjaya* (`#F7F5EE`) uses warm limestone instead of harsh `#FFFFFF` to cut blue-light glare in bright rooms.
  - *Industrial* (`#1E242B`) sits in the mid-dark slate range for mixed/ambient lighting.
- **One Source of Truth:** Consistent colors across VS Code, Cursor, Zed, Neovim, Kitty, Alacritty, Ghostty, WezTerm, Windows Terminal, Tailwind, CSS, Shiki, and Sonora.

---

## Palette Tokens

Source of truth: [`palette/karawang.json`](./palette/karawang.json)

### Core Surfaces & Typography

| Token | `Sanggabuana` (Dark) | `Pakisjaya` (Light) | Role |
| :--- | :--- | :--- | :--- |
| `bg.void` | `#060908` | `#ECE9DF` | Titlebar, activity bar, status bar |
| `bg.base` | `#090E0C` | `#F7F5EE` | Main editor & terminal canvas |
| `bg.surface` | `#101714` | `#FFFFFF` | Cards, sidebars, panels |
| `bg.elevated` | `#16201C` | `#EFECE3` | Active line, inputs, hover |
| `bg.highlight` | `#1F2E27` | `#DCECE3` | Selection background |
| `fg.primary` | `#E4ECE7` | `#161B18` | Primary text & identifiers |
| `fg.secondary` | `#B3C5BB` | `#36413B` | Parameters, properties, labels |
| `fg.muted` | `#7B9487` | `#56665E` | Comments, muted metadata |

### Syntax & Brand Accents

| Token | `Sanggabuana` (Dark) | `Pakisjaya` (Light) | Usage |
| :--- | :--- | :--- | :--- |
| `accent.primary` | `#34D399` | `#047857` | Brand highlight, cursor, headings |
| `accent.teal` | `#2DD4BF` | `#0F766E` | Functions, methods, regex |
| `accent.cyan` | `#56CCF2` | `#0369A1` | Types, classes, interfaces, URLs |
| `accent.gold` | `#E5B567` | `#9A4809` | Numbers, constants, enums, warnings |
| `accent.coral` | `#E87A64` | `#B93829` | Keywords, tags, errors |
| `accent.violet` | `#B49BF5` | `#6D28D9` | Operators, punctuation accents |
| `accent.sage` | `#86EFAC` | `#15803D` | Strings, success accents |

---

## Included Ports & Quick Setup

### VS Code / Cursor
Copy or symlink [`ports/vscode`](./ports/vscode) to your extensions directory:
```bash
ln -s "$(pwd)/ports/vscode" ~/.vscode/extensions/karawangdev.karawang-theme-1.0.0
# For Cursor:
ln -s "$(pwd)/ports/vscode" ~/.cursor/extensions/karawangdev.karawang-theme-1.0.0
```
Then open Command Palette → **Preferences: Color Theme** → pick **Karawang: Sanggabuana** or **Karawang: Pakisjaya**.

### Ghostty
Copy theme files into Ghostty's themes folder and reference it in `~/.config/ghostty/config`:
```ini
theme = karawang-sanggabuana
# or: theme = karawang-pakisjaya
```

### Kitty
Include either preset in `~/.config/kitty/kitty.conf`:
```conf
include /path/to/Karawang-theme/ports/kitty/karawang-sanggabuana.conf
```

### Alacritty
Import the TOML preset in `~/.config/alacritty/alacritty.toml`:
```toml
[general]
import = ["/path/to/Karawang-theme/ports/alacritty/karawang-sanggabuana.toml"]
```

### WezTerm
Copy [`ports/wezterm/karawang-sanggabuana.toml`](./ports/wezterm/karawang-sanggabuana.toml) (or `pakisjaya`) into `~/.config/wezterm/colors/` and set:
```lua
config.color_scheme = "Karawang: Sanggabuana"
```

### Windows Terminal
Copy the schemes from [`ports/windows-terminal/karawang-schemes.json`](./ports/windows-terminal/karawang-schemes.json) into the `schemes` array of your Windows Terminal `settings.json`.

### Neovim
With [`lazy.nvim`](https://github.com/folke/lazy.nvim) pointing directly to the `ports/neovim` runtime path or local clone:
```lua
{
  "karawangdev/Karawang-theme",
  name = "karawang",
  lazy = false,
  priority = 1000,
  config = function(plugin)
    vim.opt.rtp:append(plugin.dir .. "/ports/neovim")
    vim.cmd.colorscheme("karawang-sanggabuana") -- or "karawang-pakisjaya"
  end,
}
```

### Zed
Copy [`ports/zed/themes/karawang.json`](./ports/zed/themes/karawang.json) to `~/.config/zed/themes/karawang.json` and select **Karawang: Sanggabuana** or **Karawang: Pakisjaya**.

### Web (`CSS` / `Tailwind CSS` / `Shiki`)
- **CSS Variables:** Import [`ports/css/karawang.css`](./ports/css/karawang.css) and toggle `.dark` or `data-theme="sanggabuana"` / `data-theme="pakisjaya"`.
- **Tailwind Preset:** Add [`ports/tailwind/preset.js`](./ports/tailwind/preset.js) under `presets` in `tailwind.config.mjs`.
- **Shiki:** Load [`ports/shiki/karawang-sanggabuana.json`](./ports/shiki/karawang-sanggabuana.json) and [`ports/shiki/karawang-pakisjaya.json`](./ports/shiki/karawang-pakisjaya.json).

---

## Development & Verification

All ports and SVG previews are deterministically generated from [`palette/karawang.json`](./palette/karawang.json) by [`scripts/build.mjs`](./scripts/build.mjs), including automated WCAG 2.1 contrast verification:

```bash
npm run build   # Regenerate all ports and SVG preview
npm run check   # Verify zero drift & WCAG contrast compliance
```

## License

MIT © [KarawangDev](https://karawangdev.com)
