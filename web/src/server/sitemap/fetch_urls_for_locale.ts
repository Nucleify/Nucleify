import { getLocaleFallbackUrls } from './get_locale_fallback_urls'
import type { SitemapEntry } from './types'

/** Fetches URLs for a specific locale from /api/public/sitemap with graceful fallback. */
export async function fetchUrlsForLocale(
  locale: string
): Promise<SitemapEntry[]> {
  try {
    const body = await $fetch<{ data?: { urls?: SitemapEntry[] } }>(
      '/api/public/sitemap',
      { query: { locale } }
    )
    if (Array.isArray(body?.data?.urls) && body.data.urls.length > 0) {
      return body.data.urls
    }
  } catch {
    // Graceful fallback
  }
  return getLocaleFallbackUrls(locale)
}
