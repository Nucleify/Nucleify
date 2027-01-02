# Coding Standards

Conventions for readable, consistent code across the Nucleify monorepo. When in doubt, match surrounding files in the package you are editing.

---

## Monorepo structure

```txt
nucleify/
├── web/               # @nucleify/web - Nuxt landing
├── admin/             # @nucleify/admin - Nuxt admin
├── docs/              # @nucleify/docs - Astro docs
├── compiler/          # @nucleify/compiler - product convert + optional portable emit
├── shared_modules/    # nuc_* feature modules, including nuc_ui
├── overrides/         # per-package file overrides
├── supabase/          # merged DB config
└── .config/           # shared tooling
```

Canonical product paths: `web/src/` (not root `modules/` or `nuxt/` as srcDir). UI primitives are `nui-*`, not an `ad-*` tree. Auth lives in `nuc_api`.

---

## Package commands

| Package | Dev command |
|---------|-------------|
| `web/` | `make web` or `pnpm dev` |
| `admin/` | `make admin` or `pnpm admin` |
| `docs/` | `make docs` or `pnpm docs` |
| `compiler/` | `make compiler` |

Bootstrap: `make run`. Product shell: `make web`. Portable emit demos: `make vue` / `react` / `nuxt` / `next` / `solid` / `svelte` / `astro` (not the product app).

---

## Shared module structure

```txt
shared_modules/nuc_example/
├── config.json
├── nuc_example.ts           # registerNucExample (Vue plugin)
├── index.ts                 # Vue barrel
├── _index.scss
├── supabase/api/handle.ts          # or handle/
├── constants/
├── types/
├── utils/
├── components/              # optional
└── vitests/
```

**Import rules:**

- Inside a module: relative imports for its own files; other modules come from `@shared_modules` (server code uses the module aliases)
- Never import from `web/`, `admin/`, or `docs/` inside modules
- Never `import from 'nucleify'` inside modules (circular)
- Apps import client helpers via `@shared_modules` (server handlers import `nuc_api`)

---

## Web app structure

```txt
web/src/
├── pages/[lang]/            # thin i18n wrappers ([slug], preview)
├── components/pages/        # FramePage, preview
├── plugins/modules.ts       # registerNuc*
├── composables/             # app-specific only
├── layouts/
├── assets/                  # SCSS entry
└── server/api/[...slug].ts  # gateway
```

- Vue SFCs: `<template>` first, then `<script setup lang="ts">`, then `<style>` (template-first block order)
- UI: `nui-*` from `nucleify-ui`
- Domain logic (inside this monorepo): prefer `shared_modules/`, not `web/src/` - **not** a gate before converting an external app ([Migrate FAQ](/en/docs/getting-started/migrate-faq))

---

## File and folder naming

| Kind | Convention | Example |
|------|------------|---------|
| Vue component | `snake_case` folder, `index.vue` | `frame_page/index.vue` |
| Composable | `use_` + snake_case | `use_web_app_head.ts` |
| Portable component | PascalCase + `.nuc.tsx` | `Counter.nuc.tsx` |
| Utils | snake_case | `api_request.ts` |
| Types | snake_case files | `interfaces.ts`, `variables.ts` |
| Tests | `*.test.ts` in `vitests/` | `api_request.test.ts` |
| SCSS partials | `_name.scss` | `_mixins.scss` |

---

## TypeScript

- Strict typing - avoid `any` unless Nuxt config forces it (document with biome-ignore)
- Export types from `types/` - do not duplicate interfaces across files

---

## Vue components

```vue
<template>
  <nui-button @click="open = !open">{{ props.id }}</nui-button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { SomeType } from '@shared_modules/nuc_example/types/interfaces'

const props = defineProps<{ id: string }>()
const open = ref(false)
</script>
```

- Prefer composition API with `<script setup>`
- Use `nui-*` for primitives; module components for domain UI

---

## Portable components (optional)

`*.nuc.tsx` is **optional shared presentational UI** - not a migration gate. Product convert migrates an existing framework app **as-is** (`--path` / `--git` + `--out` for your product; `make web --target=…` for this monorepo’s shells). See [Migrate FAQ](/en/docs/getting-started/migrate-faq).

When you do use portable authoring, follow `compiler/PORTABLE.md`:

- No stores, routers, or Supabase inside portable files
- Props + events only for external coupling
- Run `nuc emit build` (or `pnpm --dir compiler build`) after changes; commit authoring + emit
- Import edits: `nuc emit import --from=vue|react|solid|svelte|astro`
- Do not re-export `*.nuc.tsx` from public barrels (`index.ts`, `modules.ts`, …)
- Breaking IR changes bump `IR_VERSION` and migrate fixtures in the same PR

---

## API handlers

- Entry: `handle.ts` or `handle/` exports `handle*Api`
- Register in `shared_modules/nuc_api/supabase/api/gateway_dispatch/`
- Return `useApiStatus()` for non-matching prefixes
- Use `withGatewayUser` for authenticated routes
- Enable RLS on exposed tables

---

## SCSS

- Module styles: `shared_modules/nuc_*/styles/`
- App entry imports module `_index.scss` files
- Lint: `pnpm slint`

---

## Testing

- Module tests: `shared_modules/nuc_*/vitests/`
- Nuxt tests: `web/vitests/`
- Run `pnpm tests` before commit
- Meaningful behavior tests - avoid asserting implementation details

---

## Lint & format

```bash
pnpm check       # Biome (lint + format check)
pnpm write       # Biome auto-fix
pnpm typeslint   # tsc --noEmit -p web/tsconfig.json
pnpm slint       # Stylelint on SCSS
pnpm tests       # Vitest
```

Husky runs these on pre-commit via `.config/bash/hook-checks.sh` (pre-push is a no-op).

---

## Git & commits

- Focused commits - one concern per change when possible
- Do not commit `.env`, emit demos (`vue/demo`, etc.), or `*.ir.json`
- Follow existing commit message style in the repo

---

## Cursor rules & skills

- Source of truth: `{pkg}/.config/rules/` and root `.config/rules/` → synced to `.cursor/rules/` via `pnpm sync-rules` (runs on `prepare`). Compiler rules stay in `compiler/.cursor/rules/` (and `compiler/.agent/rules/`).
- Clones pick up agent behaviour (commits, PRs, design, replies) from project rules — do **not** paste the same text into Cursor User Rules (duplicates tokens)
- Feature workflow: `/pipeline` (skills in `.cursor/skills/`; compiler rules in `compiler/.cursor/rules/`)

---

## Related docs

- [Modules](/en/docs/core-concepts/modules)
- [Feature-Sliced Design](/en/docs/core-concepts/feature-sliced-design)
- [Vitest](/en/docs/tests/vitest)
- [Code of Conduct](/en/docs/about/code-of-conduct)

Root reference: `CODE_STANDARDS.md` in the repository (keep in sync with this page).
