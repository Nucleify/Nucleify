# Moduły

Nucleify dostarcza **osiem eksportowanych** modułów funkcjonalnych z `@nucleify/shared-modules`. Każdy to samodzielny pakiet domenowy z narzędziami frontendowymi, opcjonalnymi handlerami API Supabase, migracjami, typami i testami - konsumowany przez `web/`, `admin/`, `docs/` i generowane shelle (Next, Solid, Svelte, …).

**Warunek migracji: brak.** Dołączenie do `shared_modules` to korzyść jądra **po** konwersji istniejącej aplikacji - nie warunek wstępny. Zewnętrzne aplikacje migrują **takim, jakie są** przez konwersję produktu (`--path` / `--git`). Zob. [FAQ migracji](/pl/docs/getting-started/migrate-faq).

Nie ma katalogu `modules/` w root. Aplikacje importują z `@shared_modules` albo barrela `nuc_*`. Flow auth żyje w `nuc_api` (nie ma osobnego `nuc_users` / `nuc_auth`).

---

## Moduły

| Moduł | Domena | Kluczowe ścieżki |
|-------|--------|------------------|
| `nuc_admin` | Użytkownicy admina, role, API dashboardu | `supabase/api/handle/` |
| `nuc_api` | Klient API, dispatch gateway, requesty encji, toasty | `supabase/api/gateway_dispatch/`, `utils/api_request/` |
| `nuc_cms` | Dokumenty CMS, sekcje marketingowe, widgety | `sections/`, `cms/`, `supabase/api/handle/` |
| `nuc_crm` | Leady CRM, dokumenty, skrzynka kontaktu | `supabase/api/handle/` |
| `nuc_globals` | Media queries, helpery obrazów, globalne style, wspólne typy | `media/`, `styles/` |
| `nuc_languages` | i18n, komunikaty locale, API tłumaczeń | `plugins/nuc_translations.ts`, `supabase/api/handle.ts` |
| `nuc_stores` | Utils cookie/localStorage | `cookie/`, `localStorage/` |
| `nuc_ui` | Design tokeny, fonty, rejestracja Lit `nui-*`, tryb ciemny | `tokens.css`, `theme/`, `register/`, `dark_mode/` |

Te moduły są w `exports` w `package.json`. Root barrel to `shared_modules/index.ts`. Kod przeglądarkowy importuje z `@shared_modules`, a serwerowy z aliasów modułów (`nuc_api`, `nuc_crm`, …).

---

## Anatomia modułu

Każdy katalog `nuc_*` ma spójny układ:

```txt
shared_modules/nuc_example/
├── config.json              # name, version, category, enabled
├── nuc_example.ts           # plugin Vue (registerNucExample)
├── index.ts                 # barrel export
├── _index.scss              # opcjonalne globalne style modułu
├── README.md
├── constants/
├── types/
├── utils/                   # composables, hooki, funkcje czyste
├── components/              # opcjonalne UI wielokrotnego użytku
├── supabase/
│   ├── api/
│   │   ├── handle.ts        # wejście gateway (`handleExampleApi`); część modułów używa `handle/`
│   │   └── *_handlers/      # tabele tras
│   ├── migrations/
│   ├── factories/
│   └── seeders/
└── vitests/
```

---

## Rejestracja w Nuxt

`web/src/plugins/modules.ts` rejestruje moduły współdzielone przy starcie aplikacji:

```typescript
import { defineNuxtPlugin, useRuntimeConfig } from 'nuxt/app'

import { registerNucDarkMode, registerNucGlobals } from '@shared_modules'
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
    registerNucDarkMode(nuxtApp.vueApp)
    registerNucLanguages(nuxtApp)
    registerNucCms(nuxtApp.vueApp)
  },
})
```

`nuc_api`, `nuc_stores`, `nuc_admin` i `nuc_crm` importujesz na żądanie.

Tłumaczenia ładują się też przez ścieżkę pluginu Nuxt w konfiguracji:

```typescript
// web/.config/nuxt/structure.ts
plugins: [
  resolve(root, 'shared_modules/nuc_languages/plugins/nuc_translations.ts'),
],
```

---

## Zasady importów

**Wewnątrz modułu** - importy względne dla własnych plików. Kod przeglądarkowy importuje inny moduł z `@shared_modules` i używa go wewnątrz funkcji, nie na najwyższym poziomie pliku, bo root barrel importuje ten moduł z powrotem. Kod serwerowy używa aliasów modułów. Nigdy z `web/`, `admin/` ani `docs/`.

**Z aplikacji** - barrel pakietu:

```typescript
import { useDarkMode, apiRequest } from '@shared_modules'
```

**Publiczne API** - eksport przez `index.ts` i root barrel `shared_modules/index.ts`. Nie importuj `from 'nucleify'` w modułach (zależność cykliczna).

---

## Integracja z bramką API

Handlery modułów eksportują async `handle*Api(ctx)`. Zarejestruj w rejestrze gateway:

```typescript
// shared_modules/nuc_api/supabase/api/gateway_dispatch/constants.ts
export const supabaseApiGatewayHandlers = [
  handlePublicCmsApi,
  handlePublicPagesApi,
  handleCrmApi,
  handleCmsAdminApi,
  handleAdminApi,
  handleLanguagesApi,
] as const
```

Punkt wejścia Nitro:

```txt
web/src/server/api/[...slug].ts
  → parseApiSlug()
  → dispatchSupabaseApiGateway(ctx)
  → pierwszy handler gdzie result.handled === true
```

### Wzorzec handlera

```typescript
import { dispatchWith, useApiStatus, withGatewayUser } from 'nuc_api'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'

export async function handleExampleApi(ctx: ApiContext): Promise<ApiHandlerResult> {
  if (ctx.segments[0] !== 'example') return useApiStatus()
  return withGatewayUser(ctx, async (gatewayCtx, userId) => {
    const result = await dispatchWith(exampleRoutes, gatewayCtx, userId)
    return result ?? useApiStatus(405)
  })
}
```

Kod klienta woła `/api/example/...` przez helpery requestów z `@shared_modules` - nie service keys Supabase w przeglądarce.

---

## Supabase per moduł

Każdy moduł może mieć własne artefakty SQL:

| Katalog | Cel |
|---------|-----|
| `supabase/migrations/` | Zmiany schematu |
| `supabase/factories/` | SQL factory test/dev |
| `supabase/seeders/` | Dane seed |

Lokalnie:

```bash
pnpm supabase:migrations:apply:local
pnpm supabase:seeders:apply:local
# lub razem:
pnpm supabase:setup:local
```

Skrypty scalają SQL modułów przez `.config/bash/merge-module-supabase-sql.sh`.

---

## Konwersja frameworków

Kompilator konwertuje kanoniczne moduły Vue podczas generowania aplikacji dla innych frameworków.

---

## Tworzenie nowego modułu

1. Skopiuj strukturę z istniejącego modułu `nuc_*`
2. Dodaj metadane `config.json`
3. Zaimplementuj `nuc_example.ts` z `registerNucExample`, jeśli moduł potrzebuje pluginu Vue
4. Eksportuj publiczne API z `index.ts`
5. Dodaj do `shared_modules/index.ts` i `exports` w `package.json`
6. Zarejestruj plugin w `web/src/plugins/modules.ts` jeśli wymaga setupu app-wide
7. Dodaj handler gateway w `gateway_dispatch/` jeśli eksponuje trasy API
8. Dodaj `vitests/` i uruchom `pnpm test:shared`

Zob. [Feature-Sliced Design](/pl/docs/core-concepts/feature-sliced-design) dla uzasadnienia architektonicznego.

---

## Powiązane docs

- [Feature-Sliced Design](/pl/docs/core-concepts/feature-sliced-design)
- [Supabase](/pl/docs/configuration/supabase)
- [Nadpisywanie](/pl/docs/core-concepts/overriding) - patch modułów bez edycji upstream
