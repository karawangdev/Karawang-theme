import rawPalette from '../../palette/karawang.json';

export const SITE_ORIGIN = 'https://theme.karawangdev.com';
export const REPO_URL = 'https://github.com/karawangdev/Karawang-theme';
export const PALETTE = rawPalette;

export interface ThemeVariant {
  id: string;
  name: string;
  displayName: string;
  type: 'dark' | 'light';
  elevation: string;
  region: string;
  weather: string;
  artwork: string;
  summary: string;
  bg: {
    void: string;
    base: string;
    surface: string;
    elevated: string;
    highlight: string;
  };
  border: {
    subtle: string;
    strong: string;
  };
  fg: {
    primary: string;
    secondary: string;
    muted: string;
    subtle: string;
    onAccent: string;
  };
  accent: {
    primary: string;
    deep: string;
    teal: string;
    cyan: string;
    gold: string;
    coral: string;
    violet: string;
    sage: string;
  };
  status: {
    success: string;
    info: string;
    warning: string;
    error: string;
  };
  ansi: Record<string, string>;
}

export const VARIANTS: ThemeVariant[] = [
  {
    ...(rawPalette.variants.sanggabuana as Omit<ThemeVariant, 'artwork' | 'summary'>),
    artwork: '/assets/sanggabuana.jpg',
    summary:
      'Varian Dark bernuansa rimba pegunungan selatan Karawang (1,291 mdpl): canvas obsidian hijau tua, kontras nyaman jangka panjang, dan aksen emerald-teal sejuk.',
  },
  {
    ...(rawPalette.variants.pakisjaya as Omit<ThemeVariant, 'artwork' | 'summary'>),
    artwork: '/assets/pakisjaya.jpg',
    summary:
      'Varian Light terinspirasi pesisir utara Karawang (0 mdpl): latar kapur hangat anti-silau, aksen padi emerald tajam, dan biru Laut Jawa berstandar kontras WCAG AA+.',
  },
  {
    ...(rawPalette.variants.industrial as Omit<ThemeVariant, 'artwork' | 'summary'>),
    artwork: '/assets/industrial.jpg',
    summary:
      'Varian Dark zona industri Karawang Tengah (45 mdpl): baja slate hangat dengan pendar lampu natrium amber (#E5A952) berpadu emerald kawasan manufaktur.',
  },
];

export interface ThemePort {
  slug: string;
  name: string;
  category: 'Editor' | 'Terminal' | 'Web & UI';
  badge: string;
  description: string;
  installHint: string;
  files: { label: string; href: string }[];
  snippet: string;
}

export const THEME_PORTS: ThemePort[] = [
  {
    slug: 'vscode',
    name: 'VS Code & Cursor',
    category: 'Editor',
    badge: 'Extension Ready',
    description:
      'Full workbench UI + semantic token highlighting untuk 3 varian (Sanggabuana, Pakisjaya, Industrial) di TypeScript, Astro, Python, Go, Rust, dan Markdown.',
    installHint: 'Symlink atau salin folder ports/vscode ke ~/.vscode/extensions/',
    files: [
      { label: 'Sanggabuana JSON', href: '/ports/vscode/themes/karawang-sanggabuana-color-theme.json' },
      { label: 'Pakisjaya JSON', href: '/ports/vscode/themes/karawang-pakisjaya-color-theme.json' },
      { label: 'Industrial JSON', href: '/ports/vscode/themes/karawang-industrial-color-theme.json' },
    ],
    snippet: `ln -s "$(pwd)/ports/vscode" ~/.vscode/extensions/karawangdev.karawang-theme-1.1.0`,
  },
  {
    slug: 'ghostty',
    name: 'Ghostty',
    category: 'Terminal',
    badge: '16 ANSI + Cursor',
    description:
      'Preset native Ghostty lengkap dengan background, cursor contrast, selection highlight, dan 16 warna ANSI.',
    installHint: 'Salin ke ~/.config/ghostty/themes/ lalu aktifkan lewat config.',
    files: [
      { label: 'karawang-sanggabuana', href: '/ports/ghostty/karawang-sanggabuana' },
      { label: 'karawang-pakisjaya', href: '/ports/ghostty/karawang-pakisjaya' },
      { label: 'karawang-industrial', href: '/ports/ghostty/karawang-industrial' },
    ],
    snippet: `theme = karawang-sanggabuana`,
  },
  {
    slug: 'neovim',
    name: 'Neovim (Lua)',
    category: 'Editor',
    badge: 'Zero-Dep Treesitter',
    description:
      'Colorscheme Lua murni tanpa dependensi plugin tambahan dengan highlight Treesitter & LSP Diagnostic.',
    installHint: 'Tambahkan ports/neovim ke runtimepath lazy.nvim.',
    files: [
      { label: 'init.lua', href: '/ports/neovim/lua/karawang/init.lua' },
      { label: 'palette.lua', href: '/ports/neovim/lua/karawang/palette.lua' },
    ],
    snippet: `vim.cmd.colorscheme("karawang-sanggabuana") -- pakisjaya | industrial`,
  },
  {
    slug: 'zed',
    name: 'Zed Editor',
    category: 'Editor',
    badge: 'Schema v0.2.0',
    description:
      'Paket 3 varian resmi Zed lengkap dengan player cursor, terminal ANSI, status git, dan syntax tree.',
    installHint: 'Salin karawang.json ke ~/.config/zed/themes/karawang.json.',
    files: [{ label: 'karawang.json', href: '/ports/zed/themes/karawang.json' }],
    snippet: `cp ports/zed/themes/karawang.json ~/.config/zed/themes/karawang.json`,
  },
  {
    slug: 'wezterm',
    name: 'WezTerm',
    category: 'Terminal',
    badge: 'TOML Color Scheme',
    description: 'Skema warna WezTerm terpisah untuk Sanggabuana Dark, Pakisjaya Light, & Industrial Dark.',
    installHint: 'Taruh file .toml ke ~/.config/wezterm/colors/.',
    files: [
      { label: 'Sanggabuana TOML', href: '/ports/wezterm/karawang-sanggabuana.toml' },
      { label: 'Pakisjaya TOML', href: '/ports/wezterm/karawang-pakisjaya.toml' },
      { label: 'Industrial TOML', href: '/ports/wezterm/karawang-industrial.toml' },
    ],
    snippet: `config.color_scheme = "Karawang: Sanggabuana"`,
  },
  {
    slug: 'kitty',
    name: 'Kitty Terminal',
    category: 'Terminal',
    badge: 'Tab + Border Aware',
    description:
      'Termasuk styling active/inactive tab bar, split border warna aksen, URL tint, dan 16 warna ANSI.',
    installHint: 'Include file .conf dari ~/.config/kitty/kitty.conf.',
    files: [
      { label: 'Sanggabuana CONF', href: '/ports/kitty/karawang-sanggabuana.conf' },
      { label: 'Pakisjaya CONF', href: '/ports/kitty/karawang-pakisjaya.conf' },
      { label: 'Industrial CONF', href: '/ports/kitty/karawang-industrial.conf' },
    ],
    snippet: `include ./karawang-sanggabuana.conf`,
  },
  {
    slug: 'alacritty',
    name: 'Alacritty',
    category: 'Terminal',
    badge: 'TOML Import',
    description: 'Konfigurasi TOML modern Alacritty >= 0.13 siap import.',
    installHint: 'Import di bagian [general] pada alacritty.toml.',
    files: [
      { label: 'Sanggabuana TOML', href: '/ports/alacritty/karawang-sanggabuana.toml' },
      { label: 'Pakisjaya TOML', href: '/ports/alacritty/karawang-pakisjaya.toml' },
      { label: 'Industrial TOML', href: '/ports/alacritty/karawang-industrial.toml' },
    ],
    snippet: `[general]\nimport = ["./karawang-sanggabuana.toml"]`,
  },
  {
    slug: 'windows-terminal',
    name: 'Windows Terminal',
    category: 'Terminal',
    badge: 'JSON Schemes',
    description: 'Satu array JSON siap tempel ke settings.json Windows Terminal.',
    installHint: 'Salin objek tema ke bagian "schemes" di settings.json.',
    files: [{ label: 'karawang-schemes.json', href: '/ports/windows-terminal/karawang-schemes.json' }],
    snippet: `"colorScheme": "Karawang: Sanggabuana"`,
  },
  {
    slug: 'sonora',
    name: 'Sonora Client',
    category: 'Web & UI',
    badge: 'JSON Theme Pack',
    description: 'Preset JSON khusus untuk antarmuka Sonora dengan ketiga varian resmi Karawang.',
    installHint: 'Import JSON dari folder ports/sonora/karawang/.',
    files: [
      { label: 'sanggabuana.json', href: '/ports/sonora/karawang/sanggabuana.json' },
      { label: 'pakisjaya.json', href: '/ports/sonora/karawang/pakisjaya.json' },
      { label: 'industrial.json', href: '/ports/sonora/karawang/industrial.json' },
    ],
    snippet: `ports/sonora/karawang/{sanggabuana,pakisjaya,industrial}.json`,
  },
  {
    slug: 'css-tailwind',
    name: 'CSS Variables & Tailwind Preset',
    category: 'Web & UI',
    badge: '--kd-* Tokens',
    description:
      'Variabel CSS siap toggle (.dark / data-theme) dan preset Tailwind CSS untuk menyamakan tampilan aplikasi web.',
    installHint: 'Import ports/css/karawang.css atau jadikan Tailwind preset.',
    files: [
      { label: 'karawang.css', href: '/ports/css/karawang.css' },
      { label: 'preset.js', href: '/ports/tailwind/preset.js' },
      { label: 'karawang-tokens.json', href: '/ports/css/karawang-tokens.json' },
    ],
    snippet: `@import "@karawangdev/karawang-theme/css";`,
  },
  {
    slug: 'shiki',
    name: 'Shiki Syntax Highlighter',
    category: 'Web & UI',
    badge: 'Astro / Docs',
    description: 'Tema TextMate/Shiki kompatibel penuh untuk blok kode Astro, VitePress, dan MDX.',
    installHint: 'Load JSON ke konfigurasi Shiki atau Markdown highlighter.',
    files: [
      { label: 'Sanggabuana JSON', href: '/ports/shiki/karawang-sanggabuana.json' },
      { label: 'Pakisjaya JSON', href: '/ports/shiki/karawang-pakisjaya.json' },
      { label: 'Industrial JSON', href: '/ports/shiki/karawang-industrial.json' },
    ],
    snippet: `themes: { dark: sanggabuana, light: pakisjaya }`,
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Apa filosofi di balik Sanggabuana, Pakisjaya, dan Industrial?',
    a: 'Tema ini mewakili tiga wajah geografis Kabupaten Karawang: Sanggabuana (Dark · 1,291 mdpl) untuk pegunungan rimba selatan yang sejuk, Pakisjaya (Light · 0 mdpl) untuk pesisir Laut Jawa utara yang terik, dan Industrial (Dark · 45 mdpl) untuk kawasan manufaktur Karawang Tengah dengan baja slate dan lampu natrium amber.',
  },
  {
    q: 'Apakah kontras warnanya aman untuk ngoding berjam-jam?',
    a: 'Ya. Setiap build menjalankan pengecekan kontras WCAG 2.1 otomatis di scripts/build.mjs. Teks utama melampaui rasio 12:1 hingga 16:1, sementara komentar (muted) dan seluruh warna syntax (fungsi, keyword, angka, tipe) lolos WCAG AA >= 4.6:1 di ketiga varian.',
  },
  {
    q: 'Editor dan terminal apa saja yang sudah didukung?',
    a: 'Tersedia 11 port yang di-generate dari satu sumber palette/karawang.json: VS Code / Cursor, Ghostty, Kitty, Alacritty, WezTerm, Windows Terminal, Neovim, Zed, Sonora, Shiki, CSS Custom Properties, dan Tailwind CSS preset.',
  },
  {
    q: 'Bagaimana cara mengusulkan port atau perbaikan token baru?',
    a: 'Edit palette/karawang.json atau tambah generator di scripts/build.mjs pada repo github.com/karawangdev/Karawang-theme, jalankan npm run build && npm run check, lalu kirim Pull Request.',
  },
];
