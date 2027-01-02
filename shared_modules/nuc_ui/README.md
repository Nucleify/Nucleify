# nuc_ui

Shared **nucleify-ui** wiring for product shells and compiler demos.

- **No** Nucleify-authored components here - only fonts and `nui-*` registration.
- Compiler authoring / goldens live in `compiler/tests/fixtures/`, not under this module.

## Contents

| Path | Role |
|------|------|
| `fonts/` | Font contract - load via `<link>` (`NUC_GOOGLE_FONTS_HREF`), never CSS `@import` in a bundle |
| `register/` | Client-only `ensureNuiRegistered()` for Lit elements |
| `theme/` | `setupNui({ preset })` - always-dark colors; also loads nucleify-ui `variables.css` and `global.css` |
| `index.ts` | Public entry |

## Usage

**JS/TS** (Nuxt plugin / Next provider / Vite entry):

```ts
import { setupNui } from '@shared_modules'

import { prism } from 'nucleify-ui/themes/prism'

setupNui({ preset: prism })
```

`web/` uses `prism` and installs `nui-rainbow` so `setupNui` can cycle `--rainbow-hue`. `admin/` uses `eclipse`. Nuxt hosts pass `loadFonts: false` because they already load Google Fonts.

Consumers: `web/`, `admin/`, `compiler/templates/*`, convert → `web_next/` / `web_solid/` / `web_svelte/` / `web_astro/` (and `admin_*`).
