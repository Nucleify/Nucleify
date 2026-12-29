# NUI wiring (`nuc_ui`)

Tokens, fonts, Lit `nui-*` registration, and dark mode live in `shared_modules/nuc_ui/`.

- Hosts import `setupNui` / `resolveThemeMode` from `nuc_ui` (also `@shared_modules`).
- Sass: `web/src/assets/_index.scss` imports `shared_modules/nuc_ui/tokens`.
- Admin render-blocking CSS includes `shared_modules/nuc_ui/tokens.css`.
- Alias `nuc_ui` → `shared_modules/nuc_ui` in Nuxt structure.
- Fonts load via `<link>` (`fonts/`), not CSS `@import` in a bundled sheet.
- Dark mode lives in `dark_mode/`. Cookie and localStorage keys stay `nuc-dark-mode`.

Verify: `make web` / `make admin` and confirm `--nui-*` tokens plus registered `nui-*` tags.
