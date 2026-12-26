# NUI wiring (`nuc_ui`)

Tokens, fonts, and Lit `nui-*` registration live in `shared_modules/nuc_ui/`.

- Hosts import `setupNui` / `resolveThemeMode` from `nuc_ui` (also re-exported by `@shared_modules`).
- Sass: `web/src/assets/_index.scss` imports `shared_modules/nuc_ui/tokens`.
- Admin render-blocking CSS includes `shared_modules/nuc_ui/tokens.css`.
- Alias `nuc_ui` → `shared_modules/nuc_ui` in Nuxt structure.
- Compiler demos import `../../../shared_modules/nuc_ui` from repo-root `{fw}/demo/src`.
- Convert keeps `@shared_modules`; `@portable` is gone.

Verify: `make web` / `make admin` and confirm `--nui-*` tokens plus registered `nui-*` tags.
