import { fallbackSeo } from './fallback_seo'
import type { PublicPagePayload } from './types'

import { defaultSectionsForSlug } from '../../cms/default_pages'
import { footerTemplateForPageSlug } from '../../cms/defaults/footer'

export function fallbackPage(slug: string, locale: string): PublicPagePayload {
  const seo = fallbackSeo(slug)
  return {
    slug,
    locale,
    title: seo?.title || slug,
    version: 1,
    sections: defaultSectionsForSlug(slug),
    seo,
    footerTemplate: footerTemplateForPageSlug(slug),
    source: 'fallback',
  }
}
