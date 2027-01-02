# Standardy kodowania

Konwencje czytelnego, spójnego kodu w monorepo Nucleify. W razie wątpliwości dopasuj się do sąsiednich plików w pakiecie, który edytujesz.

---

## Struktura monorepo

```txt
nucleify/
├── web/               # @nucleify/web - landing Nuxt
├── admin/             # @nucleify/admin - admin Nuxt
├── docs/              # @nucleify/docs - docs Astro
├── compiler/          # @nucleify/compiler - convert produktu + opcjonalny emit przenośny
├── shared_modules/    # moduły nuc_*, w tym nuc_ui
├── overrides/         # nadpisania plików per pakiet
├── supabase/          # scalona konfiguracja DB
└── .config/           # wspólne narzędzia
```

Kanoniczne ścieżki produktu: `web/src/` (nie root `modules/` ani `nuxt/` jako srcDir). Prymitywy UI to `nui-*`, nie drzewo `ad-*`. Auth żyje w `nuc_api`.

---

## Komendy pakietów

| Pakiet | Komenda dev |
|--------|-------------|
| `web/` | `make web` lub `pnpm dev` |
| `admin/` | `make admin` lub `pnpm admin` |
| `docs/` | `make docs` lub `pnpm docs` |
| `compiler/` | `make compiler` |

Uruchomienie: `make run`. Powłoka produktu: `make web`. Demo emit portable: `make vue` / `react` / `nuxt` / `next` / `solid` / `svelte` / `astro` (to nie aplikacja produktu).

---

## Struktura modułu współdzielonego

```txt
shared_modules/nuc_example/
├── config.json
├── nuc_example.ts           # registerNucExample (plugin Vue)
├── index.ts                 # barrel Vue
├── _index.scss
├── supabase/api/handle.ts          # albo handle/
├── constants/
├── types/
├── utils/
├── components/              # opcjonalnie
└── vitests/
```

**Reguły importu:**

- Wewnątrz modułu: importy względne dla własnych plików; inne moduły z `@shared_modules` (kod serwerowy używa aliasów modułów)
- Nigdy nie importuj z `web/`, `admin/` ani `docs/` wewnątrz modułów
- Nigdy `import from 'nucleify'` wewnątrz modułów (cykl)
- Aplikacje importują helpery klienta przez `@shared_modules` (handlery serwera importują `nuc_api`)

---

## Struktura aplikacji web

```txt
web/src/
├── pages/[lang]/            # cienkie wrappery i18n ([slug], preview)
├── components/pages/        # FramePage, preview
├── plugins/modules.ts       # registerNuc*
├── composables/             # tylko app-specific
├── layouts/
├── assets/                  # wejście SCSS
└── server/api/[...slug].ts  # bramka
```

- Vue SFC: zawsze `<template>` jako pierwszy, potem `<script setup lang="ts">`, na końcu `<style>`
- UI: `nui-*` z `nucleify-ui`
- Logika domenowa (w tym monorepo): preferuj `shared_modules/`, nie `web/src/` - **nie** warunek przed konwersją zewnętrznej aplikacji ([FAQ migracji](/pl/docs/getting-started/migrate-faq))

---

## Nazewnictwo plików i folderów

| Rodzaj | Konwencja | Przykład |
|--------|-----------|----------|
| Komponent Vue | folder `snake_case`, `index.vue` | `frame_page/index.vue` |
| Composable | `use_` + snake_case | `use_web_app_head.ts` |
| Komponent przenośny | PascalCase + `.nuc.tsx` | `Counter.nuc.tsx` |
| Utils | snake_case | `api_request.ts` |
| Typy | pliki snake_case | `interfaces.ts`, `variables.ts` |
| Testy | `*.test.ts` w `vitests/` | `api_request.test.ts` |
| Partiale SCSS | `_name.scss` | `_mixins.scss` |

---

## TypeScript

- Strict typing - unikaj `any`, chyba że config Nuxt wymusza (dokumentuj biome-ignore)
- Eksportuj typy z `types/` - nie duplikuj interfejsów między plikami

---

## Komponenty Vue

```vue
<template>
  <nui-button @click="open = !open">{{ props.id }}</nui-button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { SomeType } from '@shared_modules/nuc_example/types/interfaces'

const props = defineProps<{ id: string }>()
const open = ref(false)
</script>
```

- Preferuj Composition API z `<script setup>`
- Prymitywy: `nui-*`; UI domenowe: komponenty modułów

---

## Komponenty przenośne (opcjonalne)

`*.nuc.tsx` to **opcjonalne współdzielone UI prezentacyjne** - nie warunek migracji. Konwersja produktu migruje istniejącą aplikację frameworkową **takim, jaki jest** (`--path` / `--git` + `--out` dla Twojego produktu; `make web --target=…` dla shelli tego monorepo). Zob. [FAQ migracji](/pl/docs/getting-started/migrate-faq).

Gdy używasz autorstwa przenośnego, trzymaj się `compiler/PORTABLE.md`:

- Bez store, routerów ani Supabase w plikach przenośnych
- Na zewnątrz tylko props + events
- Po zmianach: `nuc emit build` (lub `pnpm --dir compiler build`); commituj autorstwo + emit
- Import edycji: `nuc emit import --from=vue|react|solid|svelte|astro`
- Nie re-eksportuj `*.nuc.tsx` z publicznych barreli (`index.ts`, `modules.ts`, …)
- Łamiące zmiany IR podnoszą `IR_VERSION` i migrują fixture’y w tym samym PR

---

## Handlery API

- Wejście: `handle.ts` albo `handle/` eksportuje `handle*Api`
- Rejestracja w `shared_modules/nuc_api/supabase/api/gateway_dispatch/`
- Zwracaj `useApiStatus()` dla niedopasowanych prefiksów
- Używaj `withGatewayUser` dla tras uwierzytelnionych
- Włącz RLS na eksponowanych tabelach

---

## SCSS

- Style modułów: `shared_modules/nuc_*/styles/`
- Wejście aplikacji importuje pliki `_index.scss` modułów
- Lint: `pnpm slint`

---

## Testy

- Testy modułów: `shared_modules/nuc_*/vitests/`
- Testy Nuxt: `web/vitests/`
- Przed commitem: `pnpm tests`
- Testuj zachowanie - unikaj asercji szczegółów implementacji

---

## Lint i format

```bash
pnpm check       # Biome (lint + format check)
pnpm write       # Biome auto-fix
pnpm typeslint   # tsc --noEmit -p web/tsconfig.json
pnpm slint       # Stylelint na SCSS
pnpm tests       # Vitest
```

Husky uruchamia to na pre-commit przez `.config/bash/hook-checks.sh` (pre-push jest no-op).

---

## Git i commity

- Skupione commity - jedna sprawa na zmianę, gdy to możliwe
- Nie commituj `.env`, demo emit (`vue/demo` itd.) ani `*.ir.json`
- Trzymaj się istniejącego stylu wiadomości commitów w repo

---

## Reguły Cursor i skille

- Źródło prawdy: `{pkg}/.config/rules/` oraz root `.config/rules/` → sync do `.cursor/rules/` przez `pnpm sync-rules` (też przy `prepare`). Reguły kompilatora zostają w `compiler/.cursor/rules/` (i `compiler/.agent/rules/`).
- Po klonie agent bierze zachowanie (commity, PR, design, odpowiedzi) z reguł projektu — **nie** wklejaj tego samego do Cursor User Rules (podwaja tokeny)
- Workflow feature: `/pipeline` (skille w `.cursor/skills/`; reguły kompilatora w `compiler/.cursor/rules/`)

---

## Powiązana dokumentacja

- [Moduły](/pl/docs/core-concepts/modules)
- [Feature-Sliced Design](/pl/docs/core-concepts/feature-sliced-design)
- [Vitest](/pl/docs/tests/vitest)
- [Kodeks postępowania](/pl/docs/about/code-of-conduct)

Referencja root: `CODE_STANDARDS.md` w repozytorium (utrzymuj w sync z tą stroną).
