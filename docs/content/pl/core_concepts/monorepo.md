# Układ monorepo

Nucleify to workspace pnpm zbudowany pod **migrację między frameworkami** jako pierwszorzędną zdolność produktu. Każdy pakiet ma wyraźną granicę, współdzielone narzędzia są w `.config/`, a aplikacje produktowe (`web/`, `admin/`, `docs/`) konsumują logikę funkcjonalną z `shared_modules/` - nigdy odwrotnie. Kompilator prowadzi emit, import i konwersję produktu; generowane shelle (Next, Solid, Svelte, Astro, …) to output, nie drugie źródło prawdy.

**Twój produkt vs to monorepo:** zewnętrzne aplikacje migrują **takim, jakie są** przez `--path` / `--git` + `--out` ([FAQ migracji](/pl/docs/getting-started/migrate-faq)). `make web --target=…` → `web_next/` / `web_astro/` konwertuje drzewa Nuxt **tego** repo - to nie zastępuje Twojego `--path`.

---

## Mapa najwyższego poziomu

```txt
nucleify/
├── web/                    # @nucleify/web - landing Nuxt 4 (kanoniczny)
├── admin/                  # @nucleify/admin - panel admin Nuxt 4
├── docs/                   # @nucleify/docs - dokumentacja Astro 7
├── compiler/               # @nucleify/compiler - convert produktu + opcjonalny emit przenośny
├── shared_modules/         # @nucleify/shared-modules - moduły nuc_*, w tym nuc_ui
├── overrides/              # overrides/{web,admin,docs,shared_modules}/
├── supabase/               # konfiguracja DB, migracje, edge functions
├── .config/                # Biome, Vitest, skrypty bash, helpery CI
├── .cursor/                # skille Cursor i zsynchronizowane reguły monorepo
├── Makefile                # make run, make web, make admin, …
└── package.json            # skrypty root workspace
```

---

## Aplikacje produktowe

### `web/` - `@nucleify/web`

Kanoniczna aplikacja landingowa Nuxt 4.

```txt
web/
├── nuxt.config.ts          # składa rozdzieloną konfigurację z .config/nuxt/
├── .config/
│   ├── .env.example        # szablon kopiowany do root .env przez make run
│   └── nuxt/               # app, dev, i18n, nitro, runtime, structure, vite, …
└── src/
    ├── pages/
    │   ├── index.vue
    │   ├── [lang]/index.vue
    │   ├── [lang]/[slug].vue   # CMS FramePage
    │   └── [lang]/preview/[slug].vue
    ├── components/pages/       # FramePage, preview
    ├── plugins/
    │   ├── modules.ts          # registerNuc* dla modułów współdzielonych
    │   └── nucleify_ui.client.ts
    ├── composables/
    ├── layouts/
    ├── assets/                 # wpis SCSS (importuje style shared_modules)
    └── server/
        └── api/
            └── [...slug].ts    # catch-all Nitro → gateway_dispatch
```

Trasy bloga rejestruje `hooks.ts`. Pluginy admina: `nucleify_ui.client.ts` i `supabase_config.ts`.

Kluczowe fakty:

- `srcDir` to `src` (nie `nuxt/`)
- Alias `modules` / `@shared_modules` → `shared_modules/`
- Alias `nucleify` → `shared_modules/index.ts`
- `#nuc-compiler/runtime` to ścieżka tsconfig kompilatora, nie alias Nuxt

### `admin/` - `@nucleify/admin`

Te same konwencje Nuxt co `web/`, skupione na stronach dashboardu pod `admin/src/pages/`.

---

## `docs/` - `@nucleify/docs`

Statyczna strona dokumentacji Astro 7.

```txt
docs/
├── content/
│   ├── en/{category}/{slug}.md
│   └── pl/{category}/{slug}.md
├── public/                 # favicon, logo
└── src/
    ├── pages/
    │   └── [lang]/docs/[category]/[slug].astro
    ├── layouts/DocsLayout.astro
    ├── components/         # DocsSidebar, DocsToc, LangSwitcher
    └── lib/                # ścieżki doc, renderer markdown, nawigacja
```

Kategorie są zdefiniowane w `docs/src/lib/constants/docs.ts`. Host produkcyjny: [docs.nucleify.io](https://docs.nucleify.io). Trasy mają postać `/pl/docs/{category}/{slug}`.

---

## `compiler/` - `@nucleify/compiler`

Convert produktu + opcjonalny emit przenośny (IR). Samodzielny - nie importuje z `web/`, `admin/` ani `docs/`.

```txt
compiler/
├── forge/
│   ├── kernel/             # IR, parse, emit, #nuc-compiler/runtime
│   ├── traits/
│   ├── frameworks/
│   └── engine/             # CLI, convert, sync, support
├── types/
├── templates/              # źródła scaffold dla gitignored demo
├── tests/
├── formal/
└── PORTABLE.md             # reguły autorskie dla *.nuc.tsx
```

Gitignored demo emisji: `{vue,react,nuxt,next,solid,svelte,astro}/demo/` (przez `make vue`, `make next`, `make solid`, `make svelte`, `make astro` itd.).

---

## `shared_modules/` - `@nucleify/shared-modules`

Osiem eksportowanych modułów funkcjonalnych (nie submoduły git):

| Moduł | Ścieżka |
|-------|---------|
| Użytkownicy i role admina | `shared_modules/nuc_admin/` |
| Klient API i bramka | `shared_modules/nuc_api/` |
| Dokumenty i sekcje CMS | `shared_modules/nuc_cms/` |
| Leady CRM i skrzynka | `shared_modules/nuc_crm/` |
| Globalne i media | `shared_modules/nuc_globals/` |
| i18n i tłumaczenia | `shared_modules/nuc_languages/` |
| Helpery storage | `shared_modules/nuc_stores/` |
| Fonty, motyw, rejestracja Lit | `shared_modules/nuc_ui/` |

Barrel export: `shared_modules/index.ts` + `exports` w package. Każdy moduł jest samodzielny z opcjonalnym `supabase/`, `utils/`, `types/` i `vitests/`. Auth żyje w `nuc_api`.

---

## `shared_modules/nuc_ui/`

Fonty, rejestracja custom elements Lit i `setupNui` dla `nucleify-ui` (tagi `nui-*`). Referencjonowany przez Nuxt przez alias `nuc_ui` w `web/.config/nuxt/structure.ts`. Hosty importują `setupNui` z `@shared_modules` i podają zawsze ciemny preset kolorów: `prism` w `web/`, `eclipse` w `admin/`.

---

## `overrides/`

Warstwy nadpisań per pakiet. Odwzoruj dowolną ścieżkę pliku:

```txt
overrides/
├── web/src/…
├── admin/src/…
├── docs/src/…
└── shared_modules/nuc_*/…
```

Nadpisania zastępują oryginalny plik w całości - bez merge. Tylko Nuxt; nie jest częścią importu kompilatora. Zobacz [Nadpisywanie](/pl/docs/core-concepts/overriding).

---

## `supabase/`

Konfiguracja projektu Supabase na poziomie monorepo. SQL modułów jest w każdym `shared_modules/nuc_*/supabase/` i scalany przez `.config/bash/merge-module-supabase-sql.sh`.

---

## `.config/`

Współdzielone narzędzia monorepo:

- Biome (`pnpm check`, `pnpm write`)
- Root config Vitest (`vitest.config.ts`) - projekty `web` i `shared`
- Vitest kompilatora (`compiler/vitest.config.ts`)
- Skrypty bash: merge/apply Supabase, hook checks, prepare submodule
- Hooki Husky delegują do `.config/bash/hook-checks.sh`

---

## Kierunek zależności

```txt
web / admin / docs
         ↓ importuje
    shared_modules / compiler/forge
         ↓
    supabase (przez handlery API)
```

**Reguły:**

- Aplikacje importują z `shared_modules/`; moduły nigdy nie importują z aplikacji
- Logika kompilatora pozostaje w `compiler/forge/`
- Nadpisania przesłaniają pliki app lub modułu w czasie buildu (tylko Nuxt)

---

## Referencja Makefile

| Komenda | Akcja |
|---------|-------|
| `make help` | komendy, `-t` / `--target`, zmienne |
| `make run` | `.env` + setup + kompilator |
| `make setup` | install, husky, prepare, sync-rules, kompilator |
| `export PATH="$PWD/.config/bin:$PATH"` | włącza shim Make `--target=` / `-t=` |
| `make web` | dev produktu Nuxt (`--target=nuxt` domyślnie) |
| `make web --target=next` | konwersja + aplikacja Next (`web_next/`) |
| `make web --target=solid` | konwersja + aplikacja Solid (`web_solid/`) |
| `make web --target=svelte` | konwersja + aplikacja Svelte (`web_svelte/`) |
| `make web --target=astro` | konwersja + host Astro + wyspy React (`web_astro/`) |
| `make admin` / `make admin --target=next|solid|svelte|astro` | odpowiedniki admin |
| `make docs` | witryna docs Astro (`docs/`) |
| `make compiler` | check + build |
| `make vue` / `make react` / `make nuxt` / `make next` / `make solid` / `make svelte` / `make astro` | gitignored demo portable (`{framework}/demo`) |

---

## Powiązana dokumentacja

- [Moduły](/pl/docs/core-concepts/modules) - wewnętrzna struktura modułu
- [Kompilator](/pl/docs/core-concepts/compiler) - kanoniczny Nuxt vs konwersja produktu
- [Web & Admin](/pl/docs/configuration/web) - szczegóły konfiguracji Nuxt
