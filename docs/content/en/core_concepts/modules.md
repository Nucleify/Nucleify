# Modules

Nucleify ships **eight exported** feature modules from `@nucleify/shared-modules`. Each is a self-contained domain package with frontend utilities, optional Supabase API handlers, migrations, types, and tests - consumed by `web/`, `admin/`, `docs/`, and generated hosts (Next, Solid, Svelte, …).

**Migrate gate: none.** Joining `shared_modules` is a nucleus benefit **after** you convert an existing app - not a prerequisite. External apps migrate **as-is** with product convert (`--path` / `--git`). See [Migrate FAQ](/en/docs/getting-started/migrate-faq).

There is no root-level `modules/` folder. Apps import from `@shared_modules` or a `nuc_*` barrel. Auth flows live inside `nuc_api` (there is no separate `nuc_users` / `nuc_auth` package).

---

## The modules

| Module | Domain | Key paths |
|--------|--------|-----------|
| `nuc_admin` | Admin users, roles, dashboard API | `supabase/api/handle/` |
| `nuc_api` | API client, gateway dispatch, entity requests, toasts | `supabase/api/gateway_dispatch/`, `utils/api_request/` |
| `nuc_cms` | CMS documents, marketing sections, widgets | `sections/`, `cms/`, `supabase/api/handle/` |
| `nuc_crm` | CRM leads, documents, contact inbox | `supabase/api/handle/` |
| `nuc_globals` | Media queries, image helpers, global styles, shared types | `media/`, `styles/` |
| `nuc_languages` | i18n, locale messages, translations API | `plugins/nuc_translations.ts`, `supabase/api/handle.ts` |
| `nuc_stores` | Cookie/localStorage utils | `cookie/`, `localStorage/` |
| `nuc_ui` | Design tokens, fonts, Lit `nui-*` registration, dark mode | `tokens.css`, `theme/`, `register/`, `dark_mode/` |

These modules are listed in `package.json` `exports`. The root barrel is `shared_modules/index.ts`. Browser code imports from `@shared_modules`; server code uses the module aliases (`nuc_api`, `nuc_crm`, …).

---

## Module anatomy

Every `nuc_*` directory follows a consistent layout:

```txt
shared_modules/nuc_example/
├── config.json              # name, version, category, enabled
├── nuc_example.ts           # Vue plugin (registerNucExample)
├── index.ts                 # barrel export
├── _index.scss              # optional global module styles
├── README.md
├── constants/
├── types/
├── utils/                   # composables, hooks, pure functions
├── components/              # optional reusable UI
├── supabase/
│   ├── api/
│   │   ├── handle.ts        # gateway entry (`handleExampleApi`); some modules use `handle/`
│   │   └── *_handlers/      # route tables
│   ├── migrations/
│   ├── factories/
│   └── seeders/
└── vitests/
```

---

## Registration in Nuxt

`web/src/plugins/modules.ts` registers shared modules at app startup:

```typescript
import { defineNuxtPlugin, useRuntimeConfig } from 'nuxt/app'

import { registerNucDarkMode, registerNucGlobals } from '@shared_modules'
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
    registerNucDarkMode(nuxtApp.vueApp)
    registerNucLanguages(nuxtApp)
    registerNucCms(nuxtApp.vueApp)
  },
})
```

`nuc_api`, `nuc_stores`, `nuc_admin`, and `nuc_crm` are imported on demand.

Translations also load via a Nuxt plugin path in config:

```typescript
// web/.config/nuxt/structure.ts
plugins: [
  resolve(root, 'shared_modules/nuc_languages/plugins/nuc_translations.ts'),
],
```

---

## Import rules

**Inside a module** - relative imports for its own files. Browser code imports another module from `@shared_modules`, inside functions rather than at module top level, because the root barrel imports the module back. Server code uses the module aliases. Never import from `web/`, `admin/`, or `docs/`.

**From an app** - package barrels:

```typescript
import { useDarkMode, apiRequest } from '@shared_modules'
```

**Public surface** - export through `index.ts` and the root barrel `shared_modules/index.ts`. Do not import `from 'nucleify'` inside modules (circular dependency).

---

## API gateway integration

Module handlers export an async `handle*Api(ctx)` function. Register it in the gateway registry:

```typescript
// shared_modules/nuc_api/supabase/api/gateway_dispatch/constants.ts
export const supabaseApiGatewayHandlers = [
  handlePublicCmsApi,
  handlePublicPagesApi,
  handleCrmApi,
  handleCmsAdminApi,
  handleAdminApi,
  handleLanguagesApi,
] as const
```

Nitro entry point:

```txt
web/src/server/api/[...slug].ts
  → parseApiSlug()
  → dispatchSupabaseApiGateway(ctx)
  → first handler where result.handled === true
```

### Handler pattern

```typescript
import { dispatchWith, useApiStatus, withGatewayUser } from 'nuc_api'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'

export async function handleExampleApi(ctx: ApiContext): Promise<ApiHandlerResult> {
  if (ctx.segments[0] !== 'example') return useApiStatus()
  return withGatewayUser(ctx, async (gatewayCtx, userId) => {
    const result = await dispatchWith(exampleRoutes, gatewayCtx, userId)
    return result ?? useApiStatus(405)
  })
}
```

Client code calls `/api/example/...` through `@shared_modules` request helpers - not Supabase service keys in the browser.

---

## Supabase per module

Each module can own SQL artifacts:

| Directory | Purpose |
|-----------|---------|
| `supabase/migrations/` | Schema changes |
| `supabase/factories/` | Test/dev factory SQL |
| `supabase/seeders/` | Seed data |

Apply locally:

```bash
pnpm supabase:migrations:apply:local
pnpm supabase:seeders:apply:local
# or combined:
pnpm supabase:setup:local
```

Scripts merge all module SQL via `.config/bash/merge-module-supabase-sql.sh`.

---

## Framework conversion

The compiler converts the canonical Vue modules when emitting product hosts for other frameworks.

---

## Creating a new module

1. Copy the structure from an existing `nuc_*` module
2. Add `config.json` metadata
3. Implement `nuc_example.ts` with `registerNucExample` if the module needs a Vue plugin
4. Export public API from `index.ts`
5. Add to `shared_modules/index.ts` and `package.json` `exports`
6. Register plugin in `web/src/plugins/modules.ts` if it needs app-wide setup
7. Add gateway handler to `gateway_dispatch/` if it exposes API routes
8. Add `vitests/` and run `pnpm test:shared`

See [Feature-Sliced Design](/en/docs/core-concepts/feature-sliced-design) for architectural rationale.

---

## Related docs

- [Feature-Sliced Design](/en/docs/core-concepts/feature-sliced-design)
- [Supabase](/en/docs/configuration/supabase)
- [Overriding](/en/docs/core-concepts/overriding) - patch module files without editing upstream
