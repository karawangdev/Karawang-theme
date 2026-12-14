# Karawang Theme — Publishing & Distribution Tracker

Catatan status distribusi **Karawang Theme** (`Sanggabuana` & `Pakisjaya`) ke berbagai registry, gallery, dan package manager.

---

## Ringkasan Status

| Platform | Status | Keterangan / Link |
| :--- | :--- | :--- |
| **npm** | ✅ Live | [`@karawangdev/karawang-theme@1.0.0`](https://www.npmjs.com/package/@karawangdev/karawang-theme) |
| **VS Code Marketplace** | ✅ Uploaded | `karawang-theme-1.0.1.vsix` (dengan `icon.png` & `LICENSE`) |
| **Sonora** | 🟡 PR Open | [sonorahq/website#162](https://github.com/sonorahq/website/pull/162) (menunggu review/merge) |
| **Kitty** | 🟡 PR Open | [kovidgoyal/kitty-themes#218](https://github.com/kovidgoyal/kitty-themes/pull/218) (menunggu review/merge) |
| **Alacritty** | 🟡 PR Open | [alacritty/alacritty-theme#190](https://github.com/alacritty/alacritty-theme/pull/190) (menunggu review/merge) |
| **Zed** | 🟡 PR Open | [zed-industries/extensions#8670](https://github.com/zed-industries/extensions/pull/8670) (via [naenmad/karawang-zed](https://github.com/naenmad/karawang-zed); pastikan CLA check sudah hijau) |
| **Open VSX** | ⬜ Belum | Terkendala login akun **Eclipse Foundation** (perlu buat namespace `karawangdev` + accept Publisher Agreement, lalu upload `karawang-theme-1.0.1.vsix`) |
| **Neovim** | ⬜ Belum | Belum didaftarkan ke **Dotfyle** / **Awesome Neovim** |
| **Terminal Lain** | ⬜ Belum | Ghostty, WezTerm, Windows Terminal (opsional: submit ke `mbadolato/iTerm2-Color-Schemes` atau gallery masing-masing) |

---

## Catatan Teknis per Platform

### 1. npm (`@karawangdev/karawang-theme`)
- Package sudah terbit di org `@karawangdev`.
- Untuk update versi berikutnya:
  1. Naikkan `version` di `package.json`.
  2. Jalankan `npm run build` jika ada perubahan palette.
  3. Publish dengan Granular Access Token (yang mengizinkan bypass 2FA) atau `--otp=<code>`:
     ```bash
     npm publish --access public --//registry.npmjs.org/:_authToken=YOUR_TOKEN
     ```

### 2. VS Code Marketplace & Open VSX
- Source extension ada di `ports/vscode/` (sudah termasuk `icon.png` 256×256 dan `LICENSE`).
- Build `.vsix` baru:
  ```bash
  cd ports/vscode
  npx --yes @vscode/vsce package
  ```
- **VS Code Marketplace:** Upload file `.vsix` secara manual di [marketplace.visualstudio.com/manage](https://marketplace.visualstudio.com/manage) (tidak perlu Azure PAT jika upload manual).
- **Open VSX (TODO):**
  1. Login ke [open-vsx.org](https://open-vsx.org) menggunakan akun **Eclipse Foundation** yang terhubung ke GitHub.
  2. Accept **Eclipse Open VSX Publisher Agreement**.
  3. Buat namespace **`karawangdev`** di *Settings → Namespaces*.
  4. Upload `ports/vscode/karawang-theme-1.0.1.vsix`.

### 3. Zed Extensions
- Zed mewajibkan `extension.toml` dan `LICENSE` berada di **root** repo submodule.
- Karena `karawang-theme` adalah monorepo (`ports/zed/`), dibuat repo terpisah [naenmad/karawang-zed](https://github.com/naenmad/karawang-zed) dengan author tetap `KarawangDev`.
- Jika ada update tema Zed di `karawang-theme`:
  1. Copy `ports/zed/*` ke repo `karawang-zed`, commit & push.
  2. Update submodule di fork `karawangdev/extensions` dan buka PR baru ke `zed-industries/extensions`.

### 4. Sonora, Kitty, Alacritty
- **Sonora:** PR [sonorahq/website#162](https://github.com/sonorahq/website/pull/162) dari `karawangdev/website` (`src/lib/themes/karawang/{sanggabuana,pakisjaya}.json`).
- **Kitty:** PR [kovidgoyal/kitty-themes#218](https://github.com/kovidgoyal/kitty-themes/pull/218) dari `karawangdev/kitty-themes` (`themes/Karawang_{Sanggabuana,Pakisjaya}.conf`).
- **Alacritty:** PR [alacritty/alacritty-theme#190](https://github.com/alacritty/alacritty-theme/pull/190) dari `karawangdev/alacritty-theme` (`themes/karawang_{sanggabuana,pakisjaya}.toml`).
