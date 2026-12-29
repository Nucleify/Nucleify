import { FOOTER_SEPARATOR_DOT } from './constants'
import { defaultFooterLinksCompany } from './default_footer_links_company'
import { defaultFooterLinksHome } from './default_footer_links_home'
import { defaultFooterLinksInvestor } from './default_footer_links_investor'
import type { FooterTemplatesMap } from './types'

import { NUC_HOME_COPY } from '../content/home'

export function defaultFooterTemplates(lang = 'en'): FooterTemplatesMap {
  return {
    home: {
      brand: NUC_HOME_COPY.brand,
      links: defaultFooterLinksHome(lang),
      separator: FOOTER_SEPARATOR_DOT,
    },
    investor: {
      brand: NUC_HOME_COPY.brand,
      links: defaultFooterLinksInvestor(lang),
      separator: FOOTER_SEPARATOR_DOT,
    },
    company: {
      brand: NUC_HOME_COPY.brand,
      links: defaultFooterLinksCompany(lang),
      separator: FOOTER_SEPARATOR_DOT,
    },
  }
}
