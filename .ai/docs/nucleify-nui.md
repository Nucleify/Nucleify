# NUI wiring (`nuc_ui`)

Fonts, Lit `nui-*` registration, and theme setup live in `shared_modules/nuc_ui/`.

- Hosts import `setupNui` from `@shared_modules`.
- `setupNui({ preset })` applies preset colors in dark mode: `prism` in `web/`, `eclipse` in `admin/`. Preset radii and transitions are dropped; host styles own them.
- `theme/index.ts` loads `nucleify-ui/styles/variables.css` and `global.css` so compiler demos and convert hosts get theme CSS from `setupNui`. `web/` and `admin/` also list those sheets in Nuxt `css[]` so SSR paints tokens before the client plugin runs.
- `prism` takes its hue from `--nui-rainbow-color`. `web/` installs `nui-rainbow` `0.2.0`, imports `nui-rainbow/styles.css`, and the web plugin calls `registerRainbowLoader(() => import('nui-rainbow'))` before `setupNui`. `applyPreset` then loads the package and calls `applyRainbow` on `body`. Class `nui-rainbow` stays on `html` and `body` so `:root` and descendants share `--rainbow-hue`. Both elements set `reduced-motion="ignore"` because the package CSS stops the cycle under `prefers-reduced-motion`. After `applyPreset`, dark `prism` restores `--nui-rainbow-saturation: 55%` and `--nui-rainbow-lightness: 52%` (nucleify-ui writes `85%` / `50%`). Theme classes stay on `body`; page content inherits from `body.nui-dark`.
- `admin/` does not install `nui-rainbow`. `admin/.config/nuxt/vite.ts` still excludes `nucleify-ui/theme` from `optimizeDeps`. Admin `setupNui` passes `loadFonts: false` because `useAdminHead` already links Google Fonts.
- Host styles reset `:not(:defined)` to visible, because nucleify-ui `global.css` hides `nui-*` tags before upgrade. That rule lives in `web/src/assets/_app.scss` and `admin/src/assets/admin.scss`.
- `<nui-toast multiple>` keeps toasts stacked. Without `multiple` a new toast replaces the previous one.
- `nucleify-ui` ships `@web/dev-server` in `dependencies`, which pulls in `koa` 2. The `koa` override in `pnpm-workspace.yaml` forces 3.x (GHSA-hmmp-q352-cg4j). Remove it once `nucleify-ui` drops that dependency.
- Alias `nuc_ui` → `shared_modules/nuc_ui` in Nuxt structure.
- Fonts load via `<link>` (`fonts/`), not CSS `@import` in a bundled sheet.
- Product shells stay dark. `applySetup` always adds `p-dark` on `html`/`body` and calls `applyPreset` with `mode: 'dark'`. Web first paint takes `p-dark` and `nui-rainbow` from `web/.config/nuxt/app.ts`. Admin head also stamps `p-dark`. Admin boot still applies `eclipse` from `admin/src/plugins/nucleify_ui.client.ts`. Admin Settings keeps density (`admin-density`); theme preference is gone. Web shell background is `#03050c` in `app.ts`, `use_web_app_head`, `_app.scss`, and the frame.
- `fonts/` and `loadFonts` stay for compiler demos that call `setupNui` without a host font module. `web/` uses `@nuxtjs/google-fonts`; `admin/` links the same Google Fonts URL from `useAdminHead` and passes `loadFonts: false`.

Verify: `make web` / `make admin` and confirm `--nui-*` tokens plus registered `nui-*` tags. On web, `--rainbow-hue` should cycle and prism primary should follow it.
