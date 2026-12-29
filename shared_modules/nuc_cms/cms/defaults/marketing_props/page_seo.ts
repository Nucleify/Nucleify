import type { PageSeoDefaults } from './types'

import { DEFAULT_OG_IMAGE } from './constants/default_og_image'

export function pageSeo(partial: {
  title: string
  description: string
  ogImage?: string
  shareTitle?: string
  canonical?: string
  robots?: string
}): PageSeoDefaults {
  return {
    title: partial.title,
    description: partial.description,
    shareTitle: partial.shareTitle ?? partial.title,
    ogImage: partial.ogImage || DEFAULT_OG_IMAGE,
    canonical: partial.canonical ?? '',
    robots: partial.robots ?? 'index,follow',
  }
}
