# Feature-Sliced Design

Feature-Sliced Design (FSD) organizuje kod **według domeny biznesowej**, a nie według warstw technicznych. W Nucleify każdy pakiet `shared_modules/nuc_*` to jeden slice - narzędzia frontendowe, handlery API, migracje bazy, typy i testy w jednym katalogu.

Ten układ opisuje **jądro** w monorepo. To **nie** jest warunek przed migracją zewnętrznej aplikacji Next/Nuxt/… takim, jaki jest ([FAQ migracji](/pl/docs/getting-started/migrate-faq)).

---

## Dlaczego feature slices?

Projekty warstwowe rozpraszają jedną funkcję po wielu folderach:

```txt
# ❌ Warstwy first                         # ✅ Feature-sliced (Nucleify)

src/                                    shared_modules/
├── api/                                ├── nuc_api/
│   ├── colors.ts                       │   ├── supabase/api/gateway_dispatch/
│   └── languages.ts                    │   ├── utils/api_request/
├── types/                              │   └── vitests/
│   ├── colors.ts                       ├── nuc_cms/
│   └── languages.ts                    │   ├── supabase/api/handle/
├── styles/                             │   ├── styles/
│   └── colors.scss                     │   └── vitests/
└── tests/                              └── nuc_languages/
    └── colors.test.ts                      └── …
```

Problemy warstw w skali monorepo:

- Dodanie funkcji dotyka 5+ katalogów
- Usunięcie funkcji to polowanie na pliki w całym drzewie
- Równoległa praca na różnych funkcjach powoduje konflikty merge
- Własność kodu jest niejasna

FSD naprawia to, czyniąc **moduł jednostką zmiany**.

---

## Jak Nucleify stosuje FSD

### Moduły współdzielone = slice domeny

Osiem eksportowanych modułów mapuje się na cross-cutting domeny produktu:

| Moduł | Slice |
|-------|-------|
| `nuc_admin` | Użytkownicy, role, API dashboardu |
| `nuc_api` | Klient HTTP, gateway, stan encji |
| `nuc_cms` | Dokumenty, sekcje marketingowe, widgety |
| `nuc_crm` | Leady, dokumenty, skrzynka kontaktu |
| `nuc_globals` | Breakpointy, wspólne typy, globalny SCSS |
| `nuc_languages` | Locale, fetch tłumaczeń, plugin i18n |
| `nuc_stores` | Abstrakcje persystencji klienta |
| `nuc_ui` | Fonty, rejestracja Lit, setup zawsze ciemnego presetu |

Każdy slice jest importowany przez `web/` i `admin/` bez duplikacji.

### Aplikacje = warstwy kompozycji

Aplikacje produktowe to cienkie powłoki kompozycyjne:

```txt
web/src/
├── pages/[lang]/           # routing + wrappery i18n ([slug], preview)
├── components/pages/       # FramePage i preview
├── composables/            # tylko specyficzne dla app
├── plugins/                # podpięcie modułów do Nuxt
└── server/api/             # jedno wejście gateway
```

**Zasada:** jeśli logika należy do domeny, żyje w `shared_modules/nuc_*`. Jeśli należy do jednej powłoki app (routing, layout, struktura copy marketingowego), zostaje w `web/` lub `admin/`.

---

## Warstwy wewnętrzne modułu

W module foldery mają lekki układ inspirowany FSD:

| Folder | Analog FSD | Zawartość |
|--------|------------|-----------|
| `supabase/api/` | Backend / API | Handlery gateway, tabele tras |
| `utils/` | Shared lib | Composables, hooki, funkcje czyste |
| `types/` | Shared types | Interfejsy, literały typów |
| `constants/` | Shared config | Wartości statyczne, definicje pól |
| `components/` | UI (opcjonalnie) | Widgety wielokrotnego użytku dla domeny |
| `styles/` | UI tokens | Partiale SCSS |
| `vitests/` | Testy | Testy jednostkowe obok domeny |

Nie ma sztywnego nazewnictwa `entities/features/widgets` - Nucleify preferuje **płaskie moduły domenowe** zamiast głębokiej ceremonii FSD. Liczy się zasada (co-lokacja po funkcji), nie etykiety folderów.

---

## Komunikacja między slice'ami

Moduły komunikują się przez **zdefiniowane publiczne eksporty**, nie przez głębokie importy wewnętrzności innego modułu:

```typescript
// ✅ Publiczny barrel
import { apiRequest } from '@shared_modules'

// ❌ Sięgnij w prywatny helper innego modułu
import { internalHelper } from '@shared_modules/nuc_cms/supabase/api/cms_helpers'
```

Dispatch gateway w `nuc_api` to punkt orkiestracji HTTP - moduły rejestrują handlery, ale routing między domenami dzieje się w gateway, nie przez cross-importy w `utils/`.

---

## Opcjonalne portable UI vs logika domeny

Konwersja produktu migruje istniejącą aplikację **bez** `*.nuc.tsx`. Autorstwo przenośne to **opcjonalna** druga oś tylko dla współdzielonego UI prezentacyjnego:

| Warstwa | Lokalizacja | Powiązanie z frameworkiem |
|---------|-------------|---------------------------|
| Źródło aplikacji (convert) | `web/` / zewnętrzne drzewo | Istniejący framework - convert do Next / Solid / Svelte / Astro |
| Logika domeny | `shared_modules/nuc_*/utils/` | Composables Vue |
| Opcjonalne portable UI | `*.nuc.tsx` | Brak - emit Vue + React + Solid + Svelte (+ Astro) |

Trzymaj store, routery, kontenery i18n i wywołania API **poza** opcjonalnymi `*.nuc.tsx`. Komponenty portable dostają dane przez props i emitują eventy - slice domeny łączy dane w utils aplikacji lub modułu.

---

## Porównanie z Atomic Design

**Atomic Design** (`atoms/`, `molecules/`, `organisms/`) porządkuje hierarchię wizualną. FSD i Atomic Design rozwiązują różne problemy:

- **FSD** - gdzie w repo żyje kod funkcji
- **Atomic Design** - jak komponenty UI się zagnieżdżają wizualnie

Współistnieją: komponent-organizm `nuc_cms` nadal jest częścią slice `nuc_cms`.

---

## Dodawanie funkcji po FSD

1. **Zidentyfikuj domenę** - nowy slice czy rozszerzenie istniejącego `nuc_*`?
2. **Co-lokuj** - handler API, typy, utils, migracje, testy w jednym folderze modułu
3. **Eksportuj publicznie** - `index.ts`
4. **Podłącz app** - rejestracja pluginu, handler gateway, kompozycja strony
5. **Unikaj kopii w app** - jeśli dwie app tego potrzebują, należy do `shared_modules/`

---

## Powiązane docs

- [Moduły](/pl/docs/core-concepts/modules) - referencja modułów
- [Układ monorepo](/pl/docs/core-concepts/monorepo) - granice app vs shared
- [Kompilator](/pl/docs/core-concepts/compiler) - konwersja produktu + opcjonalne portable UI
