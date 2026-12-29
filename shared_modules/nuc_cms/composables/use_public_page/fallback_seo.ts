import type { PublicPagePayload } from './types'

import { defaultSeoForSlug } from '../../cms/default_pages'

export function fallbackSeo(slug: string): PublicPagePayload['seo'] {
  return defaultSeoForSlug(slug)
}
