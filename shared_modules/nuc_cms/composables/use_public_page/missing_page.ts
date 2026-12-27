import type { PublicPagePayload } from './types'

export function missingPage(slug: string, locale: string): PublicPagePayload {
  return {
    slug,
    locale,
    title: slug,
    version: 0,
    sections: [],
    seo: null,
    source: 'missing',
  }
}
