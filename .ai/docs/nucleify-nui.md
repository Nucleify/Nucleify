# NUI wiring (`nuc_ui`)

Tokens, fonts, Lit `nui-*` registration, and dark mode live in `shared_modules/nuc_ui/`.

- Hosts import `setupNui` / `resolveThemeMode` from `@shared_modules`.
- `setupNui({ preset, mode })` applies preset colors: `prism` in `web/`, `eclipse` in `admin/`. Preset radii and transitions are dropped; `tokens.css` and the host styles own them.
- `prism` takes its hue from `--nui-rainbow-color`, which `tokens.scss` binds to `--rainbow-hue`. The optional `nui-rainbow` package is not installed.
- `optimizeDeps.exclude: ['nucleify-ui/theme']` in both `vite.ts` files stays: pre-bundling turns the optional `nui-rainbow` import into a hard one and breaks `make web`.
- `tokens.css` resets `:not(:defined)` to visible, because nucleify-ui `global.css` hides `nui-*` tags before upgrade.
- `<nui-toast multiple>` keeps toasts stacked. Without `multiple` a new toast replaces the previous one.
- `nucleify-ui` ships `@web/dev-server` in `dependencies`, which pulls in `koa` 2. The `koa` override in `pnpm-workspace.yaml` forces 3.x (GHSA-hmmp-q352-cg4j). Remove it once `nucleify-ui` drops that dependency.
- Sass: `web/src/assets/_index.scss` imports `shared_modules/nuc_ui/tokens`.
- Admin render-blocking CSS includes `shared_modules/nuc_ui/tokens.css`.
- Alias `nuc_ui` → `shared_modules/nuc_ui` in Nuxt structure.
- Fonts load via `<link>` (`fonts/`), not CSS `@import` in a bundled sheet.
- Dark mode lives in `dark_mode/`. Cookie and localStorage keys stay `nuc-dark-mode`.

Verify: `make web` / `make admin` and confirm `--nui-*` tokens plus registered `nui-*` tags.
