export function getWebOrigin(): string {
  const config = useRuntimeConfig()
  return (
    String((config.public as { webOrigin?: string }).webOrigin || '').replace(
      /\/$/,
      ''
    ) || 'https://dev.nucleify.io'
  )
}

/** Same URL the web app emits as `<link rel="canonical">` when CMS canonical is empty. */
export function defaultCanonicalUrl(
  collection: string,
  locale: string,
  slug: string
): string {
  if (!slug) return ''
  const lang = locale || 'en'
  const path = collection === 'posts' ? `/${lang}/blog/${slug}` : `/${lang}/${slug}`
  return `${getWebOrigin()}${path}`
}

export function openExternalUrl(url: string): void {
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer')
  }
}

