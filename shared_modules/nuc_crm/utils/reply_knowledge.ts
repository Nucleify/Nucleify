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

export interface NucCrmReplySnippetInterface {
  id: string
  label: string
  text: string
}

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

export function getReplySnippets(
  locale?: 'en' | 'pl'
): readonly NucCrmReplySnippetInterface[] {
  return locale === 'pl' ? REPLY_SNIPPETS_PL : REPLY_SNIPPETS
}

export function mailtoHref(to: string, subject: string, body: string): string {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export function buildManualDraftTemplate(lead: {
  name: string
  lane: string
  company: string | null
  quoteRef: string | null
  locale?: 'en' | 'pl'
}): { category: string; subject: string; body: string } {
  const isPl = lead.locale === 'pl'
  const rawFirst = lead.name.trim().split(/\s+/)[0] || ''
  const firstName = rawFirst || (isPl ? '' : 'there')

  if (isPl) {
    const greeting = firstName ? `Cześć ${firstName},` : 'Cześć,'

    if (lead.lane === 'partner') {
      return {
        category: 'partner_inquiry',
        subject: `Partnerstwo Nucleify${lead.company ? ` - ${lead.company}` : ''}`,
        body: `${greeting}\n\nDzięki za kontakt w sprawie partnerstwa z Nucleify.\n\nWspółpracujemy z agencjami w modelu licencji dla zespołu delivery albo white-label / revenue-share. Zazwyczaj zaczynamy od krótkiej rozmowy discovery, NDA, proof of concept i ustalenia warunków przed pierwszym płatnym projektem.\n\nCzy 20-minutowa rozmowa partnerska w tym tygodniu pasowałaby, aby omówić nadchodzące migracje u Waszych klientów?\n\nPozdrawiamy,\nZespół Nucleify`,
      }
    }

    if (lead.lane === 'quote') {
      const refPart = lead.quoteRef ? ` (${lead.quoteRef})` : ''
      return {
        category: 'migration_inquiry',
        subject: `Re: Twoja wstępna wycena Nucleify${refPart}`,
        body: `${greeting}\n\nDzięki za przesłanie zapytania o wycenę migracji${refPart}.\n\nWszystkie wstępne widełki potwierdzamy po krótkim opisie repozytorium (bez dostępu do kodu na tym etapie). Jeśli podasz wersje frameworków, przybliżoną liczbę widoków/tras oraz niestandardowe biblioteki lub kluczowe ścieżki, szybko potwierdzimy zakres i harmonogram.\n\nWolisz odpisać z krótkim opisem repozytorium czy umówić 20-minutową rozmowę?\n\nPozdrawiamy,\nZespół Nucleify`,
      }
    }

    return {
      category: 'general_question',
      subject: `Re: Twoja wiadomość do Nucleify${lead.company ? ` - ${lead.company}` : ''}`,
      body: `${greeting}\n\nDzięki za kontakt z Nucleify.\n\nKonwertujemy istniejące aplikacje webowe między Vue, React, Nuxt, Next, Astro, Svelte i Solid za pomocą naszego deterministycznego kompilatora AST, zachowując strukturę projektu i dostarczając idiomatyczny kod docelowy.\n\nJeśli prześlesz krótki opis obecnego stacku i docelowego frameworka, nakreślimy kolejny krok albo umówimy 20-minutową rozmowę.\n\nPozdrawiamy,\nZespół Nucleify`,
    }
  }

  if (lead.lane === 'partner') {
    return {
      category: 'partner_inquiry',
      subject: `Nucleify partnership${lead.company ? ` - ${lead.company}` : ''}`,
      body: `Hi ${firstName},\n\nThanks for reaching out about partnering with Nucleify.\n\nWe work with agencies through either a delivery team license or a white-label / revenue-share model. Our typical sequence is a short discovery call, NDA, proof of concept, and terms before the first paid project.\n\nWould a 20-minute partner call this week work to review your upcoming client migrations?\n\nBest regards,\nThe Nucleify team`,
    }
  }

  if (lead.lane === 'quote') {
    const refPart = lead.quoteRef ? ` (${lead.quoteRef})` : ''
    return {
      category: 'migration_inquiry',
      subject: `Re: Your Nucleify indicative estimate${refPart}`,
      body: `Hi ${firstName},\n\nThanks for sending through your migration quote request${refPart}.\n\nAll indicative ranges are confirmed after a short repo outline (no code access needed yet). If you share the framework versions, approximate route count, and any custom libraries or critical paths, we can confirm scope and timeline quickly.\n\nWould you prefer to reply with a brief repo outline or book a 20-minute call?\n\nBest regards,\nThe Nucleify team`,
    }
  }

  return {
    category: 'general_question',
    subject: `Re: Your message to Nucleify${lead.company ? ` - ${lead.company}` : ''}`,
    body: `Hi ${firstName},\n\nThanks for reaching out to Nucleify.\n\nWe convert existing web apps between Vue, React, Nuxt, Next, Astro, Svelte, and Solid using our deterministic AST compiler, keeping your project structure and handing over idiomatic target code.\n\nIf you share a short outline of your current stack and target framework, we can outline the next step or set up a 20-minute call.\n\nBest regards,\nThe Nucleify team`,
  }
}
