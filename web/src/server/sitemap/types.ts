import type { SUPPORTED_LOCALES } from './constants'

export interface SitemapEntry {
  path: string
  updated_at?: string | number | Date | null
  changefreq?:
    | 'always'
    | 'hourly'
    | 'daily'
    | 'weekly'
    | 'monthly'
    | 'yearly'
    | 'never'
  priority?: number
}

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]
