import type { PageSection } from '../../cms/default_pages'

export type PublicPagePayload = {
  id?: string
  slug: string
  locale: string
  title: string
  version: number
  sections: PageSection[]
  seo?: {
    title?: string
    description?: string
    shareTitle?: string
    ogImage?: string
    canonical?: string
    robots?: string
  } | null
  /** When false, skip iris wipe on shell boot (admin layout field). */
  enableIris?: boolean
  showMenu?: boolean
  menuSlug?: string
  showRail?: boolean
  showShear?: boolean
  showFooter?: boolean
  footerMenuSlug?: string
  footerTemplate?: string
  /** Page frame template id (`rail` / `bare` / …). */
  template?: string
  /** cms = published doc; fallback = canonical hardcoded; missing = no page → home */
  source: 'cms' | 'fallback' | 'missing'
}

export type PublicPageApiBody = {
  data?: {
    id?: string
    slug?: string
    locale?: string
    title?: string
    version?: number
    sections?: PageSection[]
    seo?: PublicPagePayload['seo']
    enableIris?: boolean
    showMenu?: boolean
    menuSlug?: string
    showRail?: boolean
    showShear?: boolean
    showFooter?: boolean
    footerMenuSlug?: string
    footerTemplate?: string
    template?: string
  }
}
