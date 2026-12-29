import { seoFallback } from './seo_fallback'
import type { PublicPagePayload } from '../use_public_page'

export function pageDescription(page: PublicPagePayload, slug: string): string {
  return page.seo?.description || seoFallback(slug).description
}
