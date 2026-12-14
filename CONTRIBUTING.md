# Contributing to Karawang Theme

Contributions are welcome—whether it's adding a new app port, refining syntax/UI token mappings, or improving documentation.

## Source of Truth

All colors live in [`palette/karawang.json`](./palette/karawang.json). **Do not edit generated files under `ports/` directly** (except static metadata like `ports/vscode/README.md`), because `scripts/build.mjs` overwrites generated theme files.

## Development Workflow

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/karawangdev/Karawang-theme.git
   cd Karawang-theme
   ```
2. Edit [`palette/karawang.json`](./palette/karawang.json) or [`scripts/build.mjs`](./scripts/build.mjs).
3. Regenerate all ports and verify WCAG contrast checks:
   ```bash
   npm run build
   ```
4. Verify everything is in sync:
   ```bash
   npm run check
   ```
5. Open a Pull Request against `main` with a clear description of your changes.

## Adding a New Port

1. Add a generator function in [`scripts/build.mjs`](./scripts/build.mjs) that reads from `palette.variants`.
2. Register the output path(s) under `ports/<app>/` in `outputs`.
3. Run `npm run build` and test the generated theme in the target application.
4. Update [`README.md`](./README.md) and [`docs/PUBLISHING.md`](./docs/PUBLISHING.md) if applicable.
