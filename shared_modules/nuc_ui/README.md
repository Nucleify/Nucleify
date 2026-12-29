# nuc_ui

Shared **nucleify-ui** wiring for product shells and compiler demos.

- **No** Nucleify-authored components here - only tokens, fonts, and `nui-*` registration.
- Compiler authoring / goldens live in `compiler/tests/fixtures/`, not under this module.

## Contents

| Path | Role |
|------|------|
| `fonts.css` / `fonts/` | Font contract - load via `<link>` (`NUC_GOOGLE_FONTS_HREF`), never CSS `@import` in a bundle |
| `tokens.css` / `tokens.scss` | Global `--nui-*` tokens |
| `styles.ts` | Fonts + nucleify-ui CSS (SSR-safe) |
| `register/` | Client-only `ensureNuiRegistered()` for Lit elements |
| `theme/` | `setupNui({ palette, mode })` |
| `dark_mode/` | Dark mode preference (load, persist, apply) |
| `index.ts` | Public entry |

## Usage

**Sass** (add `shared_modules/nuc_ui/` to includePaths):

```scss
@import 'tokens';
```

**JS/TS** (Nuxt plugin / Next provider / Vite entry):

```ts
import { setupNui } from '@shared_modules'

setupNui({ palette: 'next', mode: 'dark' })
```

Consumers: `web/`, `admin/`, `compiler/templates/*`, convert → `web_next/` / `web_solid/` / `web_svelte/` / `web_astro/` (and `admin_*`).
