import { footerTemplateForPageSlug } from 'nuc_cms'

import { filterVisibleSections } from './filter_visible_sections'

export function documentPayload(data: Record<string, unknown>) {
  const payload =
    data.data && typeof data.data === 'object'
      ? (data.data as Record<string, unknown>)
      : {}
  const rawSections = Array.isArray(payload.sections)
    ? (payload.sections as unknown[])
    : Array.isArray(payload.body)
      ? (payload.body as unknown[])
      : []
  return {
    id: data.id,
    slug: data.slug,
    locale: data.locale,
    title: data.title,
    collection_slug: data.collection_slug,
    published_at: data.published_at,
    updated_at: data.updated_at,
    version: Number(payload.version ?? 1),
    sections: filterVisibleSections(
      Array.isArray(payload.sections) ? (payload.sections as unknown[]) : []
    ),
    body: Array.isArray(payload.body) ? payload.body : [],
    excerpt: typeof payload.excerpt === 'string' ? payload.excerpt : '',
    featuredImage:
      typeof payload.featuredImage === 'string' ? payload.featuredImage : '',
    seo: payload.seo ?? null,
    enableIris: payload.enableIris !== false,
    showMenu: payload.showMenu === true,
    menuSlug:
      typeof payload.menuSlug === 'string' && payload.menuSlug.trim()
        ? payload.menuSlug.trim()
        : 'primary',
    showRail: payload.showRail !== false,
    showShear: payload.showShear !== false,
    showFooter: payload.showFooter !== false,
    footerMenuSlug:
      typeof payload.footerMenuSlug === 'string'
        ? payload.footerMenuSlug.trim()
        : '',
    footerTemplate:
      typeof payload.footerTemplate === 'string' &&
      payload.footerTemplate.trim()
        ? payload.footerTemplate.trim()
        : footerTemplateForPageSlug(String(data.slug ?? '')),
    template: String(data.template ?? 'rail').trim() || 'rail',
  }
}
