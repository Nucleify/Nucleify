# Web & Admin

`web/` and `admin/` are Nuxt 4 applications (canonical source). Configuration is split across `web/.config/nuxt/` (and the equivalent in `admin/`) and composed by a thin `nuxt.config.ts` at each package root.

---

## Config composition

```txt
web/
├── nuxt.config.ts          # imports and spreads split config modules
└── .config/nuxt/
    ├── load-env.ts         # loads monorepo root .env before config eval
    ├── app.ts              # head, meta, base URL
    ├── structure.ts        # aliases, srcDir, plugins, imports
    ├── runtime.ts          # runtimeConfig (public + private keys)
    ├── modules.ts          # Nuxt modules (@nuxtjs/i18n, etc.)
    ├── locales.ts          # i18n locale list and config
    ├── nitro.ts            # server preset, handlers
    ├── vite.ts             # Vite plugins, SCSS, build options
    ├── route-rules.ts      # SWR, prerender, caching per route
    ├── performance.ts      # fonts, image optimization
    ├── fonts-icon.ts       # Google Fonts + icon config
    ├── schema-org.ts       # schema.org
    ├── site.ts             # site URL / identity
    ├── experimental.ts     # Nuxt experimental flags
    ├── features.ts         # Nuxt features
    ├── ignore-nuc-tsx.ts   # ignore portable sources
    ├── dev.ts              # dev-only settings
    └── hooks.ts            # Nuxt lifecycle hooks (`pages:extend` for blog)
```

`admin/.config/nuxt/` is a smaller split: `load-env.ts`, `structure.ts`, `runtime.ts`, `nitro.ts`, `vite.ts`, `route-rules.ts`, `dev.ts`, `hooks.ts`. Admin has no i18n modules/locales files and no `modules.ts` plugin.

---

## Source layout

Both apps use `srcDir: 'src'` (not a `nuxt/` folder):

```txt
web/src/
├── pages/
│   ├── index.vue
│   ├── [lang]/index.vue
│   ├── [lang]/[slug].vue          # CMS FramePage
│   └── [lang]/preview/[slug].vue
├── components/pages/              # FramePage, preview
├── plugins/
│   ├── modules.ts                 # registerNuc* for shared modules
│   └── nucleify_ui.client.ts
├── composables/
├── layouts/
├── assets/                        # SCSS entry (imports shared_modules styles)
└── server/
    └── api/
        └── [...slug].ts           # Nitro catch-all → gateway_dispatch
```

Blog routes (`/[lang]/blog`, `/[lang]/blog/[slug]`) are registered in `web/.config/nuxt/hooks.ts` from `shared_modules/nuc_cms/pages/blog`. Admin plugins are `admin/src/plugins/nucleify_ui.client.ts` and `admin/src/plugins/supabase_config.ts`. Admin also has `admin/src/server/api/contact-form.post.ts`.

UI primitives are Lit custom elements (`nui-*`) from `nucleify-ui` / `shared_modules/nuc_ui/`. Marketing pages render `<FramePage />` from the CMS layout - there is no `ad-*` component tree.

---

## Aliases

Defined in `web/.config/nuxt/structure.ts`:

| Alias | Resolves to |
|-------|-------------|
| `@web` | Nuxt client: `web/src/index.ts`. Nitro: `web/src/index.server.ts` |
| `@admin` | `admin/src` |
| `@shared_modules` | `shared_modules/` |
| `modules` | `shared_modules/` |
| `nucleify` | `shared_modules/index.ts` |
| `nuc_ui` | `shared_modules/nuc_ui` |
| `nuc_client` | `shared_modules/nuc_api/supabase/client/index.ts` |
| `nuc_server` | `web/src/server/nuc_server.ts` |
| `nuc_api` | Nitro only → `shared_modules/nuc_api/supabase/api/server.ts` |
| `nuc_admin` / `nuc_cms` / `nuc_crm` / `nuc_languages` | matching `shared_modules/nuc_*` |

Browser code imports client helpers from `@shared_modules` (or `nuc_client`). Server / Nitro imports `nuc_api` for gateway dispatch. Admin client structure also maps `nuc_api` to the server barrel, so admin browser code still imports `@shared_modules`. `#nuc-compiler/runtime` is a compiler tsconfig path, not a Nuxt alias.

---

## Module registration

Shared modules register as Vue plugins in `web/src/plugins/modules.ts`:

```typescript
import { defineNuxtPlugin, useRuntimeConfig } from 'nuxt/app'

import { registerNucGlobals } from '@shared_modules'
import { registerNucCms } from '@shared_modules/nuc_cms/nuc_cms'
import { registerNucLanguages } from '@shared_modules/nuc_languages/nuc_languages'

export default defineNuxtPlugin({
  name: 'modules-registration',
  enforce: 'pre',
  setup(nuxtApp) {
    const config = useRuntimeConfig()
    const assetPrefix =
      String(config.public.appEnv || '') === 'production'
        ? ''
        : String(config.public.appUrl || '')

    registerNucGlobals(nuxtApp.vueApp, { assetPrefix })
    registerNucLanguages(nuxtApp)
    registerNucCms(nuxtApp.vueApp)
  },
})
```

`registerNucLanguages` receives the full `nuxtApp` because it hooks into Nuxt i18n events.

---

## Runtime config

`web/.config/nuxt/runtime.ts` exposes environment variables to the app:

**Private** (server-only):

- `supabaseServiceRoleKey`
- `authEmailResendKey`
- `authEmailFrom`
- `contactFormRecipient`
- `knowledgeApiToken`
- `allowedOrigins`

**Public** (client + server):

- `appUrl`, `adminOrigin`, `apiUrl`, `supabaseUrl`, `supabaseKey`, `supabaseEdgeBase`, `appEnv`

Admin `runtime.ts` uses `appUrl` for the admin origin and `webOrigin` instead of `adminOrigin`. It does not expose `supabaseEdgeBase`.

```typescript
const config = useRuntimeConfig()
const apiUrl = config.public.apiUrl  // '/api'
```

See [Environment](/en/docs/configuration/environment) for the full variable reference.

---

## API gateway

All server API traffic flows through one Nitro catch-all:

```
web/src/server/api/[...slug].ts
  → dispatchSupabaseApiGateway()
  → shared_modules/nuc_*/supabase/api/handle.ts or handle/
```

Client code calls `/api/...` - never Supabase directly from the browser for privileged operations.

---

## i18n

Locales are configured in `web/.config/nuxt/locales.ts`. Route wrappers under `src/pages/[lang]/` delegate to feature pages. Default locale redirect sends `/` → `/en/home`.

Prerender locale prefixes are controlled by `PRERENDER_LOCALES` in `.env`.

---

## UI system

- **Lit web components** from `nucleify-ui` (`nui-button`, `nui-icon`, …)
- Fonts, Lit registration, and `setupNui` in `shared_modules/nuc_ui/`
- Nuxt `css[]` loads `nucleify-ui/styles/variables.css` and `global.css` so SSR paints preset tokens before the client plugin
- `nucleify_ui.client.ts` applies an always-dark color preset with `setupNui({ preset })`: `prism` in `web/`, `eclipse` in `admin/`. Shells stay dark. Admin Settings keeps density only
- Product plugins pass `loadFonts: false`. `web/` loads Instrument Sans and JetBrains Mono via `@nuxtjs/google-fonts`; `admin/` links the same families from `useAdminHead`
- Presets come from `nucleify-ui/themes/*` and set colors only. Radii and transitions stay in the app styles
- `web/` installs `nui-rainbow` and loads `nui-rainbow/styles.css`. The web plugin calls `registerRainbowLoader(() => import('nui-rainbow'))` so `prism` can call `applyRainbow`. `html` and `body` keep class `nui-rainbow` and `reduced-motion="ignore"`. Primary colors come from the preset. `admin/` still excludes `nucleify-ui/theme` from `optimizeDeps` because that app does not install `nui-rainbow`
- Portable authoring (`*.nuc.tsx`) maps `nui-*` across emit targets

---

## Migrate product hosts

Generated apps live at `web_next/`, `admin_next/`, `web_solid/`, `admin_solid/`, `web_svelte/`, `admin_svelte/`, `web_astro/`, `admin_astro/` (or a custom `--out` name):

```bash
export PATH="$PWD/.config/bin:$PATH"

make web --target=next      # convert + start Next dev
make web -t=solid           # convert + start Solid dev
make web --target=svelte    # convert + start Svelte dev
make web --target=astro     # convert + start Astro + React islands
make admin --target=next    # admin → next|solid|svelte|astro likewise
make admin -t=solid
make admin --target=svelte

# Published CLI / external existing app as-is (from monorepo root):
nuc emit convert web --target=next --path=/path/to/app --out=my-next --force
nuc emit convert web --target=solid --path=/path/to/app --out=my-solid --force
nuc emit convert web --target=svelte --path=/path/to/app --out=my-svelte --force
```

Develop in Nuxt (`web/`, `admin/`), convert when you need another framework deployment. Astro `docs/` convert is not available yet. See [Compiler](/en/docs/core-concepts/compiler) · [CLI](/en/docs/core-concepts/cli).

---

## Overrides

Per-deployment customizations go in `overrides/web/` or `overrides/admin/`, mirroring the original file path. See [Overriding](/en/docs/core-concepts/overriding).

---

## Dev commands

| Command | Action |
|---------|--------|
| `make web` | Start Nuxt dev server (`web/`) |
| `make admin` | Start admin Nuxt dev |
| `pnpm --filter @nucleify/web dev` | Direct pnpm filter |
| `pnpm --filter @nucleify/admin dev` | Admin direct filter |

Default ports (every technology): landing `web*` → `7777` (`WEB_PORT`), `admin*` → `8888` (`ADMIN_PORT`). Environment loaded from monorepo root `.env` via `load-env.ts`.

---

## Related docs

- [Environment](/en/docs/configuration/environment) - `.env` variables
- [Supabase](/en/docs/configuration/supabase) - backend and API handlers
- [Modules](/en/docs/core-concepts/modules) - shared module structure
