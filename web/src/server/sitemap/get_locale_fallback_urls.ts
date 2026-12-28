import type { SitemapEntry } from './types'

/** Standard fallback URLs when database or API is unreachable. */
export function getLocaleFallbackUrls(locale: string): SitemapEntry[] {
  return [
    { path: `/${locale}/home`, changefreq: 'daily', priority: 1.0 },
    { path: `/${locale}/investor`, changefreq: 'weekly', priority: 0.9 },
    { path: `/${locale}/blog`, changefreq: 'weekly', priority: 0.8 },
  ]
}
