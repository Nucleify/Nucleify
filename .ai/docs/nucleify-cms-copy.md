# CMS copy source

Defaults live in `shared_modules/nuc_cms/cms/defaults/content/{home,investor,company}/` and `marketing_props/`. Web reads published CMS layouts.

Canonical slugs: `home`, `investor`, `migrations-company`, `thank-you`. Public migrate line: existing apps convert **as-is** ([your-product-migrate.md](./your-product-migrate.md)). `make web --target=…` converts this monorepo ([nucleify-convert.md](./nucleify-convert.md)).

```bash
pnpm exec vite-node --config vitest.config.ts .config/scripts/gen-cms-defaults.mts
pnpm supabase:seeders:apply:linked
```

The generator writes `shared_modules/nuc_cms/supabase/seeders/20261024120000_nuc_admin_cms_default_pages_seeder.sql`. Repo seed is not the live nucleify.io DB — after copy changes, apply the seeder or republish CMS pages on production.

Public FAQ: https://docs.nucleify.io/en/docs/getting-started/migrate-faq · https://docs.nucleify.io/llms.txt
