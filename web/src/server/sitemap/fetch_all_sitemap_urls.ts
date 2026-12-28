import { SUPPORTED_LOCALES } from './constants'
import { fetchUrlsForLocale } from './fetch_urls_for_locale'
import type { SitemapEntry } from './types'

/** Fetches and combines URLs across root and all supported locales without duplicates. */
export async function fetchAllSitemapUrls(): Promise<SitemapEntry[]> {
  const groups = await Promise.all(
    SUPPORTED_LOCALES.map((loc) => fetchUrlsForLocale(loc))
  )

  const seen = new Set<string>(['/'])
  const entries: SitemapEntry[] = [
    { path: '/', changefreq: 'daily', priority: 1.0 },
  ]

  for (const group of groups) {
    for (const entry of group) {
      const normalized = entry.path.startsWith('/')
        ? entry.path
        : `/${entry.path}`
      if (!seen.has(normalized)) {
        seen.add(normalized)
        entries.push(entry)
      }
    }
  }

  return entries
}
