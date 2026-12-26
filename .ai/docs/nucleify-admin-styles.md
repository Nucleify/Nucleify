# Admin styles

## Layout

- Tokens / reset: `admin/src/assets/admin.scss` (Nuxt `css[]`), with NUI tokens from `shared_modules/nuc_ui/tokens.css`.
- Shared primitives (chips, table, toolbar, drawer, media cards, control buttons): `admin/src/components/ui/primitives.scss`, pulled in via `@use` from `admin.scss`.
- Each admin component lives in its own folder: `index.vue`, `_index.scss` for component styles, and `utils/<function>.ts` for each script function. The SFC loads styles with `@use './index'`. Shared state reaches extracted functions through a `ctx` object built in `index.vue`.

## Product convert shells (`admin_next` / `admin_solid` / …)

Convert rewrites `src/assets/_index.scss` to import `admin.scss` **and** Sass load-path token/media vars (`nuc_globals/media/variables`, …). CMS frame partials in `migrated-product.scss` need `$md`; Vite/Next `additionalData` injects `_index.scss` before every partial, so the prelude must live there — not only in the bundle file. Bundle file also leads with the same prelude when the monorepo has `shared_modules/nuc_globals`.

## Why `@use` (not a second Nuxt `css` entry)

Nuxt’s `css[]` entry for `~/components/ui/primitives.scss` did not land in the virtual CSS bundle during admin refactor. Keep primitives on the `admin.scss` graph so every admin route gets chips / tables / drawers without visiting `collection_list` first.

## Verify

1. `make admin` → open `/en/login` and a page creator with sections collapsed.
2. Component folders keep the same Nuxt names (`LayoutEditor`, `FieldCheckbox`, `AdminRail`). `utils/` is ignored by the component scanner.
3. Section toggles use dark `--admin-surface-2` chips (not browser-default light buttons).
4. Pages / media list filter chips and bulk bar still look charcoal.
