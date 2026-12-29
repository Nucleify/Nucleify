# Docs origin (`docs.nucleify.io`)

Marketing app (`nucleify.io`) does not serve documentation. Astro docs live at **https://docs.nucleify.io**.

- `NUC_DOCS_ORIGIN` and `docsPageHref()` live in `shared_modules/nuc_cms/cms/defaults/content/home/`.
- Home / investor / company CTAs use those hrefs → absolute docs URLs.
- `redirectTargetForPath` in `shared_modules/nuc_cms` sends legacy docs paths to the docs host.
- Astro `site` in `docs/astro.config.mjs` is `https://docs.nucleify.io`.
- In-content Markdown links stay relative (`/en/docs/…`) so they work on the docs host and in local `make docs`.

Public scrapers: [Migrate FAQ](https://docs.nucleify.io/en/docs/getting-started/migrate-faq) · [llms.txt](https://docs.nucleify.io/llms.txt). Sources: `docs/content/{en,pl}/getting_started/migrate_faq.md` and `docs/public/llms.txt`.

```bash
pnpm --filter @nucleify/docs generate:markdown-bundle
```

`DocsRoutePreload` warms document cache from `<head>`. `DocsSoftNav` swaps `[data-spa-chrome]` and `[data-spa-page]` without a full unload. Astro prefetch strategy is `load`.
