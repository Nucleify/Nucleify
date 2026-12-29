import { defaultSeoForSlug } from '../../cms/default_pages/default_seo_for_slug'
import { DEFAULT_OG_IMAGE } from '../../cms/defaults/marketing_props/constants/default_og_image'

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
