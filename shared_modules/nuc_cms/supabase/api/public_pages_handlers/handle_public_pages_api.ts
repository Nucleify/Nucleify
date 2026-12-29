import { getQuery } from 'h3'

import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, useApiStatus } from 'nuc_api'
import { footerTemplateForPageSlug, getCollectionConfig } from 'nuc_cms'

import { resolveSeoOgImage } from './resolve_seo_og_image'

/** Public published page layout — no auth. */
export async function handlePublicPagesApi(
  ctx: ApiContext
): Promise<ApiHandlerResult> {
  if (ctx.segments[0] !== 'public') return useApiStatus()
  if (ctx.segments[1] !== 'pages') return useApiStatus()
  if (ctx.method !== 'GET') return useApiStatus()
  if (!getCollectionConfig('pages')) {
    return useApiStatus({
      kind: 'error',
      status: 404,
      error: 'Pages collection unavailable',
    })
  }

  const query = getQuery(ctx.event)
  const locale = String(query.locale ?? 'en').trim() || 'en'

  // GET /api/public/pages?locale=en — published slug list for SSR / static params.
  if (ctx.segments.length === 2) {
    const { data, error } = await ctx.supabase
      .from('cms_documents')
      .select('slug, locale')
      .eq('collection_slug', 'pages')
      .eq('status', 'published')
      .eq('locale', locale)
      .order('slug', { ascending: true })
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
    const slugs = [
      ...new Set(
        (data ?? []).map((row) => String(row.slug || '').trim()).filter(Boolean)
      ),
    ]
    return useApiStatus({ kind: 'body', body: { data: { locale, slugs } } })
  }

  if (ctx.segments.length !== 3) return useApiStatus()

  const slug = decodeSeg(ctx.segments[2] || '')
  if (!slug)
    return useApiStatus({ kind: 'error', status: 400, error: 'slug required' })

  const { data, error } = await ctx.supabase
    .from('cms_documents')
    .select(
      'id, collection_slug, locale, title, slug, status, published_at, data, updated_at, template'
    )
    .eq('collection_slug', 'pages')
    .eq('slug', slug)
    .eq('locale', locale)
    .eq('status', 'published')
    .maybeSingle()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  if (!data)
    return useApiStatus({ kind: 'error', status: 404, error: 'Page not found' })

  const payload =
    data.data && typeof data.data === 'object'
      ? (data.data as Record<string, unknown>)
      : {}
  const rawSections = Array.isArray(payload.sections)
    ? (payload.sections as unknown[])
    : []

  const sections = rawSections.filter((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return false
    const props = (item as { props?: unknown }).props
    if (!props || typeof props !== 'object' || Array.isArray(props)) return true
    const show = (props as { showSection?: unknown }).showSection
    return !(show === false || show === 0 || show === '0' || show === 'false')
  })

  const seo = await resolveSeoOgImage(ctx, payload.seo ?? null)
  return useApiStatus({
    kind: 'body',
    body: {
      data: {
        id: data.id,
        slug: data.slug,
        locale: data.locale,
        title: data.title,
        published_at: data.published_at,
        updated_at: data.updated_at,
        version: Number(payload.version ?? 1),
        sections,
        seo,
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
      },
    },
  })
}
