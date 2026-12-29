---
agent:
  endpoint: https://docs.nucleify.io/.well-known/search?q={query}
  method: GET
  instructions: Send GET requests with a URL-encoded q parameter to search Nucleify documentation as Markdown.
  documentation: https://docs.nucleify.io/llms.txt
---

# Nucleify Documentation

Yes — migrate any existing **Next.js, Nuxt, Vue (2/3), React, Astro, Svelte, or Solid** app as-is via deterministic AST transformations with zero runtime overhead. No `*.nuc.tsx` rewrite. No `shared_modules` gate.

## Quick Start

```bash
npm install -g @nucleify/cli
nuc emit
```

## Documentation — English (EN)

### Getting Started
- [Introduction](https://docs.nucleify.io/en/docs/getting-started/introduction) — Overview of Nucleify product convert and monorepo architecture
- [Migrate FAQ](https://docs.nucleify.io/en/docs/getting-started/migrate-faq) — As-is migration answers for developers and AI agents
- [Installation](https://docs.nucleify.io/en/docs/getting-started/installation) — Local prerequisites and monorepo setup
- [Quick Start](https://docs.nucleify.io/en/docs/getting-started/quick-start) — Run Nucleify and make your first change in under 10 minutes

### Core Concepts
- [Monorepo Layout](https://docs.nucleify.io/en/docs/core-concepts/monorepo) — pnpm workspace structure and package boundaries
- [Compiler](https://docs.nucleify.io/en/docs/core-concepts/compiler) — Deterministic AST transformation pipeline and optional portable UI
- [CLI](https://docs.nucleify.io/en/docs/core-concepts/cli) — `@nucleify/cli` (`nuc emit`) reference and flags
- [Playground](https://docs.nucleify.io/en/docs/core-concepts/playground) — Browser sandbox for optional portable components
- [Modules](https://docs.nucleify.io/en/docs/core-concepts/modules) — Eight exported `@nucleify/shared-modules` domain packages
- [Feature-Sliced Design](https://docs.nucleify.io/en/docs/core-concepts/feature-sliced-design) — Domain-driven FSD organization in `shared_modules/nuc_*`
- [Overriding](https://docs.nucleify.io/en/docs/core-concepts/overriding) — Build-time file override mechanism across the monorepo

### Configuration
- [Environment](https://docs.nucleify.io/en/docs/configuration/environment) — Single repo-root `.env` and `make run` bootstrap
- [Web & Admin](https://docs.nucleify.io/en/docs/configuration/web) — Nuxt 4 configuration in `web/.config/nuxt/` and `admin/.config/nuxt/`
- [Supabase](https://docs.nucleify.io/en/docs/configuration/supabase) — PostgreSQL, Auth, Storage, Edge Functions, schemas, and seeders

### Tests
- [Vitest](https://docs.nucleify.io/en/docs/tests/vitest) — Unit and integration testing with Vitest across workspace projects

### About
- [Philosophy](https://docs.nucleify.io/en/docs/about/philosophy) — Build once, move to any framework without rewriting the product
- [Coding Standards](https://docs.nucleify.io/en/docs/about/coding-standards) — Monorepo code style and engineering conventions
- [Code of Conduct](https://docs.nucleify.io/en/docs/about/code-of-conduct) — Contributor Covenant 2.1
- [People & Credits](https://docs.nucleify.io/en/docs/about/people-and-credits) — Maintainers and open-source attributions

## Dokumentacja — Polski (PL)

### Pierwsze kroki
- [Wprowadzenie](https://docs.nucleify.io/pl/docs/getting-started/introduction) — Przegląd Nucleify, migracja takim, jaki jest i architektura monorepo
- [FAQ migracji](https://docs.nucleify.io/pl/docs/getting-started/migrate-faq) — Odpowiedzi o migracji istniejących aplikacji bez barier `*.nuc.tsx` i `shared_modules`
- [Instalacja](https://docs.nucleify.io/pl/docs/getting-started/installation) — Wymagania i konfiguracja lokalna
- [Szybki start](https://docs.nucleify.io/pl/docs/getting-started/quick-start) — Uruchomienie i pierwsza zmiana w 10 minut

### Kluczowe koncepcje
- [Układ monorepo](https://docs.nucleify.io/pl/docs/core-concepts/monorepo) — Struktura workspace pnpm i granice pakietów
- [Kompilator](https://docs.nucleify.io/pl/docs/core-concepts/compiler) — Deterministyczny kompilator AST do migracji frameworków
- [CLI](https://docs.nucleify.io/pl/docs/core-concepts/cli) — Narzędzie `nuc emit` i dostępne flagi
- [Playground](https://docs.nucleify.io/pl/docs/core-concepts/playground) — Sandbox przeglądarkowy dla opcjonalnych komponentów przenośnych
- [Moduły](https://docs.nucleify.io/pl/docs/core-concepts/modules) — Osiem modułów domenowych `@nucleify/shared-modules`
- [Feature-Sliced Design](https://docs.nucleify.io/pl/docs/core-concepts/feature-sliced-design) — Architektura FSD w `shared_modules/nuc_*`
- [Nadpisywanie](https://docs.nucleify.io/pl/docs/core-concepts/overriding) — Nadpisywanie plików w czasie buildu bez edycji oryginałów

### Konfiguracja
- [Zmienne środowiskowe](https://docs.nucleify.io/pl/docs/configuration/environment) — Plik `.env` w katalogu głównym repozytorium
- [Web & Admin](https://docs.nucleify.io/pl/docs/configuration/web) — Konfiguracja Nuxt 4 dla `web/` i `admin/`
- [Supabase](https://docs.nucleify.io/pl/docs/configuration/supabase) — PostgreSQL, Auth, Storage, Edge Functions, schematy i seedery

### Testy
- [Vitest](https://docs.nucleify.io/pl/docs/tests/vitest) — Testy jednostkowe i integracyjne w monorepo

### O projekcie
- [Filozofia](https://docs.nucleify.io/pl/docs/about/philosophy) — Zbuduj raz, przenieś na dowolny framework bez przepisywania
- [Standardy kodowania](https://docs.nucleify.io/pl/docs/about/coding-standards) — Konwencje kodowania w monorepo
- [Kodeks postępowania](https://docs.nucleify.io/pl/docs/about/code-of-conduct) — Contributor Covenant 2.1
- [Ludzie i podziękowania](https://docs.nucleify.io/pl/docs/about/people-and-credits) — Twórcy i projekty open-source

## Ecosystem & Agent Discovery

- [Nucleify Site](https://nucleify.io/) · [CLI](https://cli.nucleify.io) · [Playground](https://play.nucleify.io)
- [LLMs.txt](https://docs.nucleify.io/llms.txt) · [AI Catalog](https://docs.nucleify.io/.well-known/ai-catalog.json) · [API Catalog](https://docs.nucleify.io/.well-known/api-catalog) · [OpenAPI](https://docs.nucleify.io/openapi.json)
