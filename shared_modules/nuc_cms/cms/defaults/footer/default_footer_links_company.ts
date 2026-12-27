import type { FooterLink } from './types'

import { NUC_COMPANY_COPY } from '../content/company'
import { homeDocsHref, homeHref } from '../content/home'

export function defaultFooterLinksCompany(lang = 'en'): FooterLink[] {
  return [
    { label: NUC_COMPANY_COPY.navHome, href: homeHref(lang) },
    { label: NUC_COMPANY_COPY.navDocs, href: homeDocsHref(lang, 'intro') },
    { label: NUC_COMPANY_COPY.navPlay, href: NUC_COMPANY_COPY.playgroundHref },
    { label: NUC_COMPANY_COPY.navCli, href: NUC_COMPANY_COPY.cliHref },
    { label: NUC_COMPANY_COPY.navGitHub, href: NUC_COMPANY_COPY.githubHref },
  ]
}
