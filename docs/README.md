# @nucleify/docs

Astro documentation site for the Nucleify monorepo.

## Run

```bash
make docs
pnpm --filter @nucleify/docs dev
```

## Deploy

Production host is Vercel (`https://docs.nucleify.io`).

**CI (preferred):** `.github/workflows/docs-deploy.yml` builds Astro and uploads `docs/dist` on pushes to `prod` (and preview on docs PRs). Set repository secret `VERCEL_TOKEN` (Vercel → Account Settings → Tokens). The Vercel project is not connected to Git on purpose — a root monorepo deploy with an empty build used to 404 the custom domain. Do not reconnect it (`vercel git connect`); it only adds a duplicate check.

**Local:**

```bash
cd docs && pnpm dlx vercel link   # writes .vercel/ at repo root (gitignored)
make deploy docs                  # Astro build → stage docs/dist → Vercel prod
```

## Content layout

| Path | Purpose |
|------|---------|
| `content/{en,pl}/{category}/{slug}.md` | Markdown source |
| `src/lib/constants/docs.ts` | Sidebar categories and page registry |
| `src/pages/[lang]/docs/[category]/[slug].astro` | Prerendered doc pages |

## Monorepo packages documented

- `web/` - Nuxt landing (canonical)
- `admin/` - Nuxt admin
- `docs/` - this Astro app
- `compiler/` - product convert + optional portable UI
- `shared_modules/` - `nuc_*` feature modules
- `web_next/` / `web_solid/` / `web_svelte/` / `web_astro/` / `admin_next/` / `admin_solid/` / `admin_svelte/` / `admin_astro/` - generated product hosts

## URLs

Production: [https://docs.nucleify.io](https://docs.nucleify.io)

- `/` → `/en/docs/getting-started/introduction`
- `/{lang}/docs/{category}/{slug}`
- Sitemap: `public/sitemap.xml` · robots: `public/robots.txt`
