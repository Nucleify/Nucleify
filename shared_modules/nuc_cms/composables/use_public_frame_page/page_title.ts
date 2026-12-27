import { seoFallback } from './seo_fallback'
import type { PublicPagePayload } from '../use_public_page'

export function pageTitle(page: PublicPagePayload, slug: string): string {
  return page.seo?.title || page.title || seoFallback(slug).title
}
