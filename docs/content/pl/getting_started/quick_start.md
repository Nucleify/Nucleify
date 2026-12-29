# Szybki start

Uruchom Nucleify, poznaj repozytorium i wprowadź pierwszą zmianę w mniej niż dziesięć minut.

---

## 1. Bootstrap

```bash
git clone --recurse-submodules https://github.com/Nucleify/Nucleify.git
cd Nucleify
export PATH="$PWD/.config/bin:$PATH"   # make web --target= / -t=
make run
```

Uzupełnij wartości `SUPABASE_*` w root `.env`, jeśli planujesz wywoływać trasy API modułów.

---

## 2. Uruchom aplikację landingową

```bash
make web
```

Otwórz [http://localhost:7777/en/home](http://localhost:7777/en/home).

Strony marketingowe współdzielą `web/src/pages/[lang]/[slug].vue`, które renderuje opublikowany layout CMS (`<FramePage />`). Sekcje SFC są w `shared_modules/nuc_cms/sections/`.

```vue
<!-- web/src/pages/[lang]/[slug].vue -->
<template>
  <FramePage />
</template>

<script setup lang="ts">
import FramePage from '~/components/pages/frame_page/index.vue'
</script>
```

---

## 3. Zrozum przepływ żądania

```txt
Przeglądarka  →  strona Nuxt (web/src/pages/)
              →  shared_modules/nuc_*/utils/   (composables, klient API)
              →  /api/*                         (bramka Nitro)
              →  nuc_*/supabase/api/handle.ts albo handle/   (handlery modułów)
              →  Supabase (PostgreSQL, Auth, Edge Functions)
```

Szybki test bramki:

```bash
curl http://localhost:8888/api
curl http://localhost:8888/api/test
```

---

## 4. Zaimportuj moduł współdzielony

Moduły rozwiązują się przez alias `modules` (`web/.config/nuxt/structure.ts` → `shared_modules/`):

```typescript
import { useDarkMode, apiRequest } from '@shared_modules'
```

Te moduły rejestrują się automatycznie przy starcie aplikacji w `web/src/plugins/modules.ts`:

- `nuc_globals`
- `nuc_ui/dark_mode`
- `nuc_languages`
- `nuc_cms`

`nuc_api`, `nuc_stores`, `nuc_admin` i `nuc_crm` importujesz tam, gdzie są potrzebne - bez globalnej rejestracji pluginu.

---

## 5. Wypróbuj convert i kompilator

**Twój produkt (takim, jaki jest):**

```bash
nuc emit convert web --target=next --path=/path/to/your-app --out=my-next --force
```

**Nuxt `web/` tego monorepo → shelle** (nie zastępuje Twojego `--path`):

```bash
make web --target=next    # → web_next/
make web -t=solid         # → web_solid/
make web --target=svelte  # → web_svelte/
make web --target=astro   # → web_astro/
nuc emit convert web --target=next   # to samo, tylko web/ Nucleify
```

Opcjonalny emit przenośny (`*.nuc.tsx` - nie warunek migracji):

```bash
nuc emit build
nuc emit check
```

Pełne FAQ: [FAQ migracji](/pl/docs/getting-started/migrate-faq).

---

## 6. Uruchom inne aplikacje

```bash
make admin    # admin Nuxt w admin/src/pages/
make docs     # docs Astro na http://localhost:4321 (domyślny port Astro)
```

Treść docs to Markdown w `docs/content/{en,pl}/{category}/{slug}.md`.

---

## 7. Uruchom sprawdzenia

Przed commitem hook Husky pre-commit uruchamia ten sam zestaw co CI (pre-push jest no-op):

```bash
pnpm btest          # suite bash
pnpm check          # Biome
pnpm typeslint      # TypeScript (web)
pnpm slint          # Stylelint (SCSS)
pnpm build          # produkcyjny build Nuxt
pnpm tests          # Vitest (web + shared)
```

Testy kompilatora i odciski emit uruchamiasz osobno:

```bash
pnpm --dir compiler test
pnpm --dir compiler check
```

---

## Typowe zadania

### Dodaj trasę API do istniejącego modułu

1. Dodaj handlery w `shared_modules/nuc_example/supabase/api/example_handlers.ts`
2. Wyeksportuj `handleExampleApi` z `handle.ts`
3. Zarejestruj handler w `shared_modules/nuc_api/supabase/api/gateway_dispatch/`
4. Wywołuj `/api/example/...` z klienta przez helpery requestów z `@shared_modules`

### Nadpisz plik bez edycji upstream

Odwzoruj ścieżkę pod `overrides/`:

```txt
web/src/composables/use_web_app_head.ts
  → overrides/web/src/composables/use_web_app_head.ts
```

Zobacz [Nadpisywanie](/pl/docs/core-concepts/overriding).

### Autorsuj komponent przenośny

Utwórz `Foo.nuc.tsx` obok miejsca użycia. Uruchom `nuc emit build`. Commituj `.nuc.tsx` i wygenerowane sąsiednie pliki (`.vue`, React/Solid `.tsx`, Svelte `.svelte`, `.astro`, `.css`). Nie edytuj ręcznie emitu jako źródła prawdy - użyj `nuc emit import --from=vue|react|solid|svelte|astro`, jeśli edytowałeś emit.

---

## Co dalej

| Temat | Doc |
|-------|-----|
| Migracja istniejącej aplikacji | [FAQ migracji](/pl/docs/getting-started/migrate-faq) |
| Mapa katalogów | [Układ monorepo](/pl/docs/core-concepts/monorepo) |
| Anatomia modułu | [Moduły](/pl/docs/core-concepts/modules) |
| Cykle kompilatora | [Kompilator](/pl/docs/core-concepts/compiler) |
| Konfiguracja Nuxt | [Web & Admin](/pl/docs/configuration/web) |
| Workflow Supabase | [Supabase](/pl/docs/configuration/supabase) |
| Testy | [Vitest](/pl/docs/tests/vitest) |
