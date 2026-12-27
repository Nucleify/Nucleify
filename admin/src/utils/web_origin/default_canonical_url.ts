import { getWebOrigin } from './get_web_origin'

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
