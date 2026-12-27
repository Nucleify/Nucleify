import type { FooterLink } from './types'

import { homeDocsHref, NUC_HOME_COPY } from '../content/home'

export function defaultFooterLinksHome(lang = 'en'): FooterLink[] {
  return [
    { label: NUC_HOME_COPY.navDocs, href: homeDocsHref(lang, 'intro') },
    { label: NUC_HOME_COPY.navPlay, href: NUC_HOME_COPY.playgroundHref },
    { label: NUC_HOME_COPY.navCli, href: NUC_HOME_COPY.cliHref },
    { label: NUC_HOME_COPY.navGitHub, href: NUC_HOME_COPY.githubHref },
  ]
}
