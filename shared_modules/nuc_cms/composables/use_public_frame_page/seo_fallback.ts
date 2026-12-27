import { defaultSeoForSlug } from '../../cms/default_pages'
import { DEFAULT_OG_IMAGE } from '../../cms/defaults/marketing_props'

export function seoFallback(slug: string): {
  title: string
  description: string
  ogImage: string
  robots: string
} {
  return (
    defaultSeoForSlug(slug) ?? {
      title: 'Page',
      description: '',
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index,follow',
    }
  )
}
