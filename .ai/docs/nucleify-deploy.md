# Nucleify deploy

```bash
make deploy web    # Cloudflare Workers (`web/wrangler.toml`)
make deploy admin  # Cloudflare Workers (`admin/wrangler.toml`)
make deploy docs   # Vercel (`@nucleify/docs`)
```

Docs production also deploys from GitHub Actions (`.github/workflows/docs-deploy.yml`) on `prod` when `docs/` changes. Needs `VERCEL_TOKEN`. The `nucleify-docs` Vercel project is not connected to Git.

Contact form on Workers needs Resend in Nuxt `runtimeConfig` at **build** time (`AUTH_EMAIL_RESEND_KEY`, `AUTH_EMAIL_FROM`, `CONTACT_FORM_EMAIL`). Bake env into the Worker build, not only root `.env`.
