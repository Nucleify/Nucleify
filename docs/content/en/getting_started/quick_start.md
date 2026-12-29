# Quick Start

Run Nucleify, explore the repo, and make your first change in under ten minutes.

---

## 1. Bootstrap

```bash
git clone --recurse-submodules https://github.com/Nucleify/Nucleify.git
cd Nucleify
export PATH="$PWD/.config/bin:$PATH"   # make web --target= / -t=
make run
```

Fill in `SUPABASE_*` values in the root `.env` if you plan to hit module API routes.

---

## 2. Start the landing app

```bash
make web
```

Visit [http://localhost:7777/en/home](http://localhost:7777/en/home).

Marketing pages share `web/src/pages/[lang]/[slug].vue`, which renders the published CMS layout (`<FramePage />`). Section SFCs live under `shared_modules/nuc_cms/sections/`.

```vue
<!-- web/src/pages/[lang]/[slug].vue -->
<template>
  <FramePage />
</template>

<script setup lang="ts">
import FramePage from '~/components/pages/frame_page/index.vue'
</script>
```

---

## 3. Understand the request flow

```txt
Browser  →  Nuxt page (web/src/pages/)
         →  shared_modules/nuc_*/utils/   (composables, API client)
         →  /api/*                         (Nitro gateway)
         →  nuc_*/supabase/api/handle.ts or handle/   (module handlers)
         →  Supabase (PostgreSQL, Auth, Edge Functions)
```

Smoke-test the gateway:

```bash
curl http://localhost:8888/api
curl http://localhost:8888/api/test
```

---

## 4. Import a shared module

Modules resolve via the `modules` alias (`web/.config/nuxt/structure.ts` → `shared_modules/`):

```typescript
import { useDarkMode, apiRequest } from '@shared_modules'
```

These modules register automatically at app startup in `web/src/plugins/modules.ts`:

- `nuc_globals`
- `nuc_ui/dark_mode`
- `nuc_languages`
- `nuc_cms`

`nuc_api`, `nuc_stores`, `nuc_admin`, and `nuc_crm` are imported where needed - no global plugin registration.

---

## 5. Try convert and the compiler

**Your product (as-is):**

```bash
nuc emit convert web --target=next --path=/path/to/your-app --out=my-next --force
```

**This monorepo’s Nuxt `web/` → shells** (not a substitute for your `--path`):

```bash
make web --target=next    # → web_next/
make web -t=solid         # → web_solid/
make web --target=svelte  # → web_svelte/
make web --target=astro   # → web_astro/
nuc emit convert web --target=next   # same, Nucleify web/ only
```

Optional portable emit (`*.nuc.tsx` - not a migrate gate):

```bash
nuc emit build
nuc emit check
```

Full FAQ: [Migrate FAQ](/en/docs/getting-started/migrate-faq).

---

## 6. Run other apps

```bash
make admin    # Nuxt admin at admin/src/pages/
make docs     # Astro docs at http://localhost:4321 (default Astro port)
```

Docs content is Markdown under `docs/content/{en,pl}/{category}/{slug}.md`.

---

## 7. Run checks

Before committing, the Husky pre-commit hook runs the same suite as CI (pre-push is a no-op):

```bash
pnpm btest          # bash suite
pnpm check          # Biome
pnpm typeslint      # TypeScript (web)
pnpm slint          # Stylelint (SCSS)
pnpm build          # Nuxt production build
pnpm tests          # Vitest (web + shared)
```

Compiler tests and emit fingerprints run separately:

```bash
pnpm --dir compiler test
pnpm --dir compiler check
```

---

## Common tasks

### Add an API route to an existing module

1. Add handler functions in `shared_modules/nuc_example/supabase/api/example_handlers.ts`
2. Export `handleExampleApi` from `handle.ts`
3. Register the handler in `shared_modules/nuc_api/supabase/api/gateway_dispatch/`
4. Call `/api/example/...` from the client via `@shared_modules` request helpers

### Override a file without editing upstream

Mirror the path under `overrides/`:

```txt
web/src/composables/use_web_app_head.ts
  → overrides/web/src/composables/use_web_app_head.ts
```

See [Overriding](/en/docs/core-concepts/overriding).

### Author a portable component

Create `Foo.nuc.tsx` next to where it will be consumed. Run `nuc emit build`. Commit the `.nuc.tsx` and generated siblings (`.vue`, React/Solid `.tsx`, Svelte `.svelte`, `.astro`, `.css`). Do not hand-edit emit as source of truth - use `nuc emit import --from=vue|react|solid|svelte|astro` if you edited emit.

---

## Where to go next

| Topic | Doc |
|-------|-----|
| Migrate any existing app | [Migrate FAQ](/en/docs/getting-started/migrate-faq) |
| Directory map | [Monorepo Layout](/en/docs/core-concepts/monorepo) |
| Module anatomy | [Modules](/en/docs/core-concepts/modules) |
| Compiler cycles | [Compiler](/en/docs/core-concepts/compiler) |
| Nuxt config | [Web & Admin](/en/docs/configuration/web) |
| Supabase workflow | [Supabase](/en/docs/configuration/supabase) |
| Testing | [Vitest](/en/docs/tests/vitest) |
