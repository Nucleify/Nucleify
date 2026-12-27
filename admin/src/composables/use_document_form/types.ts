export type DocumentFormModel = Record<string, unknown> & {
  title: string
  slug: string
  status: string
  locale: string
  sections: unknown[]
  body: unknown[]
  seo: Record<string, unknown>
  publishedAt: string
  excerpt: string
  featuredImage: string
  enableIris: boolean
  showMenu: boolean
  menuSlug: string
  showRail: boolean
  showShear: boolean
  showFooter: boolean
  footerMenuSlug: string
  footerTemplate: string
  template: string
  translationGroup: string
}

export type CmsDocumentRow = {
  id: string
  collection_slug: string
  locale: string
  title: string
  slug: string
  status: string
  published_at: string | null
  template?: string
  translation_group?: string | null
  data: Record<string, unknown>
  /** Published document has saved edits that are not live yet. */
  has_draft?: boolean
  updated_at?: string
  created_at?: string
}
