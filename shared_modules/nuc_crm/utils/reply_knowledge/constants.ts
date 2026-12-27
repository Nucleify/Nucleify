import type { NucCrmReplySnippetInterface } from './types'

export const DEFAULT_REPLY_KNOWLEDGE = `PRODUCT FACTS (use only these):
- Nucleify converts an EXISTING web app, as-is, from one framework to another across 7: Vue, React, Nuxt, Next, Astro, Svelte, Solid (always in this order). Angular, AngularJS and jQuery are NOT supported.
- Engine: Cloud AST Compiler Shell - a deterministic compiler, not an AI agent. CLI access is available through an individual licensing agreement where Nucleify handles the installation. Compilation runs in Nucleify's cloud; on-premise deployment is available by individual arrangement.
- Input: a folder or Git repo, as-is - no rewrite into a special syntax, no prior refactor. Output: idiomatic code of the target framework with no runtime dependency on Nucleify; the client owns it.
- The compiler keeps the project structure and extracts functions repeated in several places.
- Formal proofs: "formal compilation proofs in Coq" - they cover the compilation path (the code transformation), NOT the client's business logic. Use only this wording.
- Playground (play.nucleify.io) shows portable UI components only - it is NOT a whole-app migration. Always say so next to the link.
- Operator: Atomic IT sp. z o.o. (Poland). Tagline: "Keep the product. Migrate the framework."
- After conversion, some finishing work is normal engineering; never imply zero work after handover.

SEGMENTS (two lanes of the funnel):
- Lane 1 - Product companies (CTO, VP Engineering, Head of Frontend, Founder). Offers: done-for-you pilot (main), multi-team continuous migration, CLI access under individual licensing agreement.
- Lane 2 - Agencies & software houses, ~15-200 people (CEO, Founder, Head of Delivery, Partner). Offers: license for their delivery team, or revenue share / white-label. Sequence: discovery -> NDA -> proof of concept -> terms -> first paid project.

PRICING (pilot, done-for-you; always "indicative, confirmed after a repo outline"):
- S: one app, simple routes, few custom UI/libraries - $5-8k - about 1 week
- M (default): typical SaaS / admin panel, standard libraries - typically $8-14k - about 1-2 weeks
- L: web + admin, dense integrations, design system, i18n - $14-20k - about 2 weeks
- XL: multi-app / monorepo, heavy compliance, payments / KYC - $20k+ - after a repo audit
- Below ~$5k: below typical pilot range; offer to discuss available options or narrow the initial scope.
- Agencies: license terms and revenue-share % are agreed individually - never show numbers; CTA = partner call.

COPY RULES:
- Principle: describe what we do and how, not guaranteed outcomes. Every number is labelled "indicative" or "typically" and tied to a project size.
- NEVER write: "guaranteed", "zero errors/bugs/risk", "no runtime errors", "mathematically proven app", "X times faster", "seamless", "effortless", "production-ready".
- USE: "deterministic: same input, same output - you can review and compare it", "formal compilation proofs in Coq (the compilation path, not your business logic)", "your developers are not assigned to the rewrite".`

export const REPLY_SNIPPETS: readonly NucCrmReplySnippetInterface[] = [
  {
    id: 'repo_outline',
    label: 'Repo outline',
    text: 'To confirm the final price, scope, and timeline, could you share a short repo outline (no code access needed yet): framework versions, approximate route count, and any custom UI libraries or integrations?',
  },
  {
    id: 'nda_access',
    label: 'NDA + read-only',
    text: 'If you are ready for the next step, we can sign an NDA first and then review minimal read-only access to confirm the exact scope and delivery window in writing.',
  },
  {
    id: 'follow_up',
    label: 'Follow-up',
    text: 'Just checking in on your migration estimate - happy to answer any questions on scope, security, or timeline whenever it is convenient.',
  },
  {
    id: 'self_service_cli',
    label: 'Self-service CLI',
    text: 'If the done-for-you pilot is outside your current budget, we can either narrow the initial scope to a single app or discuss CLI access under an individual licensing agreement.',
  },
] as const

export const REPLY_SNIPPETS_PL: readonly NucCrmReplySnippetInterface[] = [
  {
    id: 'repo_outline',
    label: 'Opis repo',
    text: 'Aby potwierdzić ostateczną cenę, zakres i harmonogram, czy możesz przesłać krótki opis repozytorium (bez dostępu do kodu na tym etapie): wersje frameworków, przybliżoną liczbę widoków/tras oraz niestandardowe biblioteki UI lub integracje?',
  },
  {
    id: 'nda_access',
    label: 'NDA + read-only',
    text: 'Jeśli jesteście gotowi na kolejny krok, możemy najpierw podpisać NDA, a następnie przejrzeć minimalny dostęp read-only, żeby potwierdzić dokładny zakres i termin realizacji na piśmie.',
  },
  {
    id: 'follow_up',
    label: 'Follow-up',
    text: 'Wracam krótko z pytaniem o wstępną wycenę migracji - chętnie odpowiem na pytania dotyczące zakresu, bezpieczeństwa lub harmonogramu w dogodnym momencie.',
  },
  {
    id: 'self_service_cli',
    label: 'Dostęp CLI',
    text: 'Jeśli pilotaż done-for-you wykracza poza obecny budżet, możemy zawęzić pierwszy etap do jednej aplikacji albo omówić dostęp do CLI na podstawie indywidualnej umowy licencyjnej.',
  },
] as const
