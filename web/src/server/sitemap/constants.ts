export const SUPPORTED_LOCALES = ['en', 'pl', 'vn'] as const

export const SITEMAP_HEADERS = {
  'content-type': 'application/xml; charset=utf-8',
  'cache-control':
    'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
  'x-content-type-options': 'nosniff',
} as const

export const DEFAULT_ORIGIN = 'https://nucleify.io'
