import type { FooterLink } from './types'

import { homeDocsHref, homeHref } from '../content/home'
import { NUC_INVESTOR_COPY } from '../content/investor'

export function defaultFooterLinksInvestor(lang = 'en'): FooterLink[] {
  return [
    { label: NUC_INVESTOR_COPY.navHome, href: homeHref(lang) },
    { label: NUC_INVESTOR_COPY.navDocs, href: homeDocsHref(lang, 'intro') },
    {
      label: NUC_INVESTOR_COPY.navPlay,
      href: NUC_INVESTOR_COPY.playgroundHref,
    },
    { label: NUC_INVESTOR_COPY.navCli, href: NUC_INVESTOR_COPY.cliHref },
    { label: NUC_INVESTOR_COPY.navGitHub, href: NUC_INVESTOR_COPY.githubHref },
  ]
}
