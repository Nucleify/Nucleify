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
