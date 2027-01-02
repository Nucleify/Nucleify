# Web & Admin

`web/` i `admin/` to aplikacje Nuxt 4 (kanoniczne źródło). Konfiguracja jest rozdzielona między `web/.config/nuxt/` (i odpowiednik w `admin/`) i składana przez cienki `nuxt.config.ts` w root każdego pakietu.

---

## Kompozycja konfiguracji

```txt
web/
├── nuxt.config.ts          # importuje i rozprzestrzenia moduły konfiguracji
└── .config/nuxt/
    ├── load-env.ts         # ładuje root .env monorepo przed ewaluacją config
    ├── app.ts              # head, meta, base URL
    ├── structure.ts        # aliasy, srcDir, pluginy, importy
    ├── runtime.ts          # runtimeConfig (klucze publiczne + prywatne)
    ├── modules.ts          # moduły Nuxt (@nuxtjs/i18n itd.)
    ├── locales.ts          # lista locale i konfiguracja i18n
    ├── nitro.ts            # preset serwera, handlery
    ├── vite.ts             # pluginy Vite, SCSS, opcje build
    ├── route-rules.ts      # SWR, prerender, cache per trasa
    ├── performance.ts      # fonty, optymalizacja obrazów
    ├── fonts-icon.ts       # Google Fonts + ikony
    ├── schema-org.ts       # schema.org
    ├── site.ts             # URL / tożsamość witryny
    ├── experimental.ts     # flagi experimental Nuxt
    ├── features.ts         # features Nuxt
    ├── ignore-nuc-tsx.ts   # ignoruje źródła przenośne
    ├── dev.ts              # ustawienia tylko dla dev
    └── hooks.ts            # hooki cyklu życia Nuxt (`pages:extend` dla bloga)
```

`admin/.config/nuxt/` to mniejszy zestaw: `load-env.ts`, `structure.ts`, `runtime.ts`, `nitro.ts`, `vite.ts`, `route-rules.ts`, `dev.ts`, `hooks.ts`. Admin nie ma plików i18n modules/locales ani pluginu `modules.ts`.

---

## Układ źródeł

Obie aplikacje używają `srcDir: 'src'` (nie folderu `nuxt/`):

```txt
web/src/
├── pages/
│   ├── index.vue
│   ├── [lang]/index.vue
│   ├── [lang]/[slug].vue          # CMS FramePage
│   └── [lang]/preview/[slug].vue
├── components/pages/              # FramePage, preview
├── plugins/
│   ├── modules.ts                 # registerNuc* dla modułów współdzielonych
│   └── nucleify_ui.client.ts
├── composables/
├── layouts/
├── assets/                        # wpis SCSS (importuje style shared_modules)
└── server/
    └── api/
        └── [...slug].ts           # catch-all Nitro → gateway_dispatch
```

Trasy bloga (`/[lang]/blog`, `/[lang]/blog/[slug]`) rejestruje `web/.config/nuxt/hooks.ts` z `shared_modules/nuc_cms/pages/blog`. Pluginy admina: `admin/src/plugins/nucleify_ui.client.ts` i `admin/src/plugins/supabase_config.ts`. Admin ma też `admin/src/server/api/contact-form.post.ts`.

Prymitywy UI to custom elements Lit (`nui-*`) z `nucleify-ui` / `shared_modules/nuc_ui/`. Strony marketingowe renderują `<FramePage />` z layoutu CMS - nie ma drzewa komponentów `ad-*`.

---

## Aliasy

Zdefiniowane w `web/.config/nuxt/structure.ts`:

| Alias | Rozwiązuje się do |
|-------|-------------------|
| `@web` | klient Nuxt: `web/src/index.ts`. Nitro: `web/src/index.server.ts` |
| `@admin` | `admin/src` |
| `@shared_modules` | `shared_modules/` |
| `modules` | `shared_modules/` |
| `nucleify` | `shared_modules/index.ts` |
| `nuc_ui` | `shared_modules/nuc_ui` |
| `nuc_client` | `shared_modules/nuc_api/supabase/client/index.ts` |
| `nuc_server` | `web/src/server/nuc_server.ts` |
| `nuc_api` | tylko Nitro → `shared_modules/nuc_api/supabase/api/server.ts` |
| `nuc_admin` / `nuc_cms` / `nuc_crm` / `nuc_languages` | odpowiedni `shared_modules/nuc_*` |

Kod przeglądarki importuje helpery klienta z `@shared_modules` (albo `nuc_client`). Serwer / Nitro importuje `nuc_api` do dispatchu bramki. Struktura klienta admina też mapuje `nuc_api` na barrel serwera, więc kod przeglądarki admina nadal importuje `@shared_modules`. `#nuc-compiler/runtime` to ścieżka tsconfig kompilatora, nie alias Nuxt.

---

## Rejestracja modułów

Moduły współdzielone rejestrują się jako pluginy Vue w `web/src/plugins/modules.ts`:

```typescript
import { defineNuxtPlugin, useRuntimeConfig } from 'nuxt/app'

import { registerNucGlobals } from '@shared_modules'
import { registerNucCms } from '@shared_modules/nuc_cms/nuc_cms'
import { registerNucLanguages } from '@shared_modules/nuc_languages/nuc_languages'

export default defineNuxtPlugin({
  name: 'modules-registration',
  enforce: 'pre',
  setup(nuxtApp) {
    const config = useRuntimeConfig()
    const assetPrefix =
      String(config.public.appEnv || '') === 'production'
        ? ''
        : String(config.public.appUrl || '')

    registerNucGlobals(nuxtApp.vueApp, { assetPrefix })
    registerNucLanguages(nuxtApp)
    registerNucCms(nuxtApp.vueApp)
  },
})
```

`registerNucLanguages` otrzymuje pełny `nuxtApp`, ponieważ podłącza się do zdarzeń i18n Nuxt.

---

## Runtime config

`web/.config/nuxt/runtime.ts` udostępnia zmienne środowiskowe aplikacji:

**Prywatne** (tylko serwer):

- `supabaseServiceRoleKey`
- `authEmailResendKey`
- `authEmailFrom`
- `contactFormRecipient`
- `knowledgeApiToken`
- `allowedOrigins`

**Publiczne** (klient + serwer):

- `appUrl`, `adminOrigin`, `apiUrl`, `supabaseUrl`, `supabaseKey`, `supabaseEdgeBase`, `appEnv`

`admin/.config/nuxt/runtime.ts` ustawia `appUrl` na origin admina i `webOrigin` zamiast `adminOrigin`. Nie eksponuje `supabaseEdgeBase`.

```typescript
const config = useRuntimeConfig()
const apiUrl = config.public.apiUrl  // '/api'
```

Zobacz [Zmienne środowiskowe](/pl/docs/configuration/environment) po pełną referencję zmiennych.

---

## Bramka API

Cały ruch API serwera przechodzi przez jeden catch-all Nitro:

```
web/src/server/api/[...slug].ts
  → dispatchSupabaseApiGateway()
  → shared_modules/nuc_*/supabase/api/handle.ts albo handle/
```

Kod klienta wywołuje `/api/...` - nigdy Supabase bezpośrednio z przeglądarki dla operacji uprzywilejowanych.

---

## i18n

Locale są skonfigurowane w `web/.config/nuxt/locales.ts`. Wrappery tras pod `src/pages/[lang]/` delegują do stron funkcjonalnych. Domyślne przekierowanie locale kieruje `/` → `/en/home`.

Prefiksy locale do prerenderowania kontroluje `PRERENDER_LOCALES` w `.env`.

---

## System UI

- **Komponenty web Lit** z `nucleify-ui` (`nui-button`, `nui-icon`, …)
- Fonty, rejestracja Lit i `setupNui` w `shared_modules/nuc_ui/`
- Nuxt `css[]` ładuje `nucleify-ui/styles/variables.css` i `global.css`, żeby SSR malował tokeny presetu przed pluginem klienta
- Plugin `nucleify_ui.client.ts` ustawia zawsze ciemny preset kolorów przez `setupNui({ preset })`: `prism` w `web/`, `eclipse` w `admin/`. Shelle zostają ciemne. Settings w adminie trzyma tylko gęstość
- Pluginy produktu przekazują `loadFonts: false`. `web/` ładuje Instrument Sans i JetBrains Mono przez `@nuxtjs/google-fonts`; `admin/` linkuje te same rodziny z `useAdminHead`
- Presety pochodzą z `nucleify-ui/themes/*` i ustawiają tylko kolory. Promienie i przejścia zostają w stylach aplikacji
- `web/` instaluje `nui-rainbow` i ładuje `nui-rainbow/styles.css`. Plugin weba wywołuje `registerRainbowLoader(() => import('nui-rainbow'))`, żeby `prism` mógł wywołać `applyRainbow`. `html` i `body` zostają z klasą `nui-rainbow` i `reduced-motion="ignore"`. Kolory primary pochodzą z presetu. `admin/` nadal wyklucza `nucleify-ui/theme` z `optimizeDeps`, bo ta aplikacja nie instaluje `nui-rainbow`
- Autorstwo przenośne (`*.nuc.tsx`) mapuje `nui-*` na cele emisji

---

## Migracja hostów produktu

Wygenerowane aplikacje: `web_next/`, `admin_next/`, `web_solid/`, `admin_solid/`, `web_svelte/`, `admin_svelte/`, `web_astro/`, `admin_astro/` (lub własna nazwa `--out`):

```bash
export PATH="$PWD/.config/bin:$PATH"

make web --target=next      # konwersja + start dev Next
make web -t=solid           # konwersja + start dev Solid
make web --target=svelte    # konwersja + start dev Svelte
make web --target=astro     # konwersja + start Astro + wyspy React
make admin --target=next    # admin → next|solid|svelte|astro analogicznie
make admin -t=solid
make admin --target=svelte

# Opublikowane CLI / zewnętrzna istniejąca aplikacja takim, jaka jest (z roota monorepo):
nuc emit convert web --target=next --path=/path/to/app --out=my-next --force
nuc emit convert web --target=solid --path=/path/to/app --out=my-solid --force
nuc emit convert web --target=svelte --path=/path/to/app --out=my-svelte --force
```

Rozwijaj w Nuxt (`web/`, `admin/`), konwertuj gdy potrzebujesz innego frameworka. Konwersja Astro `docs/` nie jest jeszcze dostępna. Zobacz [Kompilator](/pl/docs/core-concepts/compiler) · [CLI](/pl/docs/core-concepts/cli).

---

## Nadpisania

Dostosowania per wdrożenie trafiają do `overrides/web/` lub `overrides/admin/`, odzwierciedlając oryginalną ścieżkę pliku. Zobacz [Nadpisywanie](/pl/docs/core-concepts/overriding).

---

## Komendy dev

| Komenda | Akcja |
|---------|-------|
| `make web` | Uruchom serwer dev Nuxt (`web/`) |
| `make admin` | Uruchom dev admin Nuxt |
| `pnpm --filter @nucleify/web dev` | Bezpośredni filtr pnpm |
| `pnpm --filter @nucleify/admin dev` | Bezpośredni filtr admin |

Domyślne porty (każda technologia): landing `web*` → `7777` (`WEB_PORT`), `admin*` → `8888` (`ADMIN_PORT`). Środowisko ładowane z root `.env` monorepo przez `load-env.ts`.

---

## Powiązana dokumentacja

- [Zmienne środowiskowe](/pl/docs/configuration/environment) - zmienne `.env`
- [Supabase](/pl/docs/configuration/supabase) - backend i handlery API
- [Moduły](/pl/docs/core-concepts/modules) - struktura modułów współdzielonych
