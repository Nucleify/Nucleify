import { defaultFooterLinksHome } from './default_footer_links_home'
import type { FooterLink } from './types'

/** @deprecated prefer defaultFooterLinksHome / template-specific helpers */
export function defaultFooterLinks(lang = 'en'): FooterLink[] {
  return defaultFooterLinksHome(lang)
}
