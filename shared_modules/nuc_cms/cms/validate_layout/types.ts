export type PageSection = {
  id: string
  type: string
  order: number
  props?: Record<string, unknown>
}

export type PageSeo = {
  title?: string
  description?: string
  shareTitle?: string
  ogImage?: string
  canonical?: string
  robots?: string
}

export type PageLayout = {
  version: number
  title?: string
  slug?: string
  locale?: string
  sections: PageSection[]
  seo?: PageSeo
}

export type LayoutValidateResult =
  | { ok: true; layout: PageLayout }
  | { ok: false; error: string }
