# Nucleify convert

Convert **this monorepo’s** Nuxt `web/` / `admin/` into gitignored hosts. External apps: [your-product-migrate.md](./your-product-migrate.md).

| Command | Output |
|---------|--------|
| `make web` | `web/` (canonical Nuxt) |
| `make web --target=next\|solid\|svelte\|astro` | `web_next/` / `web_solid/` / `web_svelte/` / `web_astro/` |
| `make admin --target=…` | `admin_next/` … `admin_astro/` |

```bash
export PATH="$PWD/.config/bin:$PATH"
pnpm --dir compiler compiler -- convert web --target=astro --force
make web --target=astro
pnpm --dir compiler test && pnpm --dir compiler check
```

CI covers `web|admin` × `next|solid|svelte|astro`. Smoke-build is the bar. Portable emit (`*.nuc.tsx` → `{framework}/demo`) is a separate optional path. Tracked `docs/` is the Astro docs site, not `web_astro/`.

Shared modules keep only their canonical Vue implementations. The compiler converts them.

## Hosts

- Landing `/[lang]/[slug]` loads published CMS pages. Unknown slugs go to `/{lang}/home`.
- Local ports: `web*` `:7777` (`WEB_PORT`), `admin*` `:8888` (`ADMIN_PORT`). Landing `/api/*` → `NUC_API_ORIGIN` (default admin `:8888`).
- Converted hosts import via `@web` and `@shared_modules`. Convert maps `@web` to the source `src/index.ts`. Nuxt client maps `@web` to `src/index.ts`; Nitro maps `@web` to `src/index.server.ts`.
- Fonts on convert hosts: Instrument Sans + JetBrains Mono via `<link>` from `shared_modules/nuc_ui/fonts/`.
- Marketing sections have one register: `shared_modules/nuc_cms/cms/default_section_widgets.ts`. Emit catalog: `cms/section_emit_catalog/`. Solid sync-loads `section.hero`, `section.intro`, `section.thank_you`.

```bash
make admin                 # :8888 API
make web --target=next     # :7777 UI
```
