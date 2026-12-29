# Admin styles

- Tokens / reset: `admin/src/assets/admin.scss` (Nuxt `css[]`), with NUI tokens from `shared_modules/nuc_ui/tokens.css`.
- Shared primitives: `admin/src/components/ui/primitives.scss`, pulled in with `@use` from `admin.scss`.
- Each admin component lives in its own folder: `index.vue`, `_index.scss`, and `utils/<function>.ts`. The SFC loads styles with `@use './index'`. Shared state reaches extracted functions through a `ctx` object built in `index.vue`.

On convert shells, Sass load-path token/media vars must be available to CMS frame partials. Keep the prelude on the host stylesheet graph, not only in a bundle file.

Verify: `make admin` → `/en/login` and a page creator with sections collapsed. Filter chips and bulk bars stay charcoal.
