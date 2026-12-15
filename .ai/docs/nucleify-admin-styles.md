# Admin styles

## Layout

- Tokens / reset: `admin/src/assets/admin.scss` (Nuxt `css[]`).
- Shared primitives (chips, table, toolbar, drawer, media cards, control buttons): `admin/src/components/ui/primitives.scss`, pulled in via `@use` from `admin.scss`.
- Screen- or component-local rules live in the owning Vue SFC `<style lang="scss">` (unscoped when other routes reuse the same class names only if those classes are also listed in `primitives.scss`).

## Product convert shells (`admin_next` / `admin_solid` / …)

Convert rewrites `src/assets/_index.scss` to import `admin.scss` **and** Sass load-path token/media vars (`nuc_globals/media/variables`, …). CMS frame partials in `migrated-product.scss` need `$md`; Vite/Next `additionalData` injects `_index.scss` before every partial, so the prelude must live there — not only in the bundle file. Bundle file also leads with the same prelude when the monorepo has `shared_modules/nuc_globals`.

## Why `@use` (not a second Nuxt `css` entry)

Nuxt’s `css[]` entry for `~/components/ui/primitives.scss` did not land in the virtual CSS bundle during admin refactor. Keep primitives on the `admin.scss` graph so every admin route gets chips / tables / drawers without visiting `collection_list` first.

## Verify

1. `make admin` → open a page creator with sections collapsed.
2. Section toggles use dark `--admin-surface-2` chips (not browser-default light buttons).
3. Pages / media list filter chips and bulk bar still look charcoal.
