import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { useApiStatus } from 'nuc_api'

import { escapeIlikePattern } from './escape_ilike_pattern'

export async function handleAdminDocumentsSearch(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'search'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })
  const q = String(getQuery(ctx.event).q ?? '').trim()
  if (!q) return useApiStatus({ kind: 'body', body: { data: [] } })

  // Short queries match title/slug only. search_text is full document body and
  // matches nearly every single letter (HTML, "of", class names, …).
  const needle = escapeIlikePattern(q)
  const pattern = `"%${needle}%"`
  const docFilters = [`title.ilike.${pattern}`, `slug.ilike.${pattern}`]
  if (q.length >= 3) {
    docFilters.push(`search_text.ilike.${pattern}`)
  }

  const [docsRes, termsRes, mediaRes] = await Promise.all([
    ctx.supabase
      .from('cms_documents')
      .select('id, collection_slug, locale, title, slug, status, updated_at')
      .or(docFilters.join(','))
      .neq('status', 'trash')
      .order('updated_at', { ascending: false })
      .limit(24),
    ctx.supabase
      .from('cms_terms')
      .select('id, taxonomy, slug, name, locale')
      .or(`name.ilike.${pattern},slug.ilike.${pattern}`)
      .order('name', { ascending: true })
      .limit(12),
    ctx.supabase
      .from('cms_media')
      .select('id, filename, alt, folder, created_at')
      .or(
        `filename.ilike.${pattern},alt.ilike.${pattern},folder.ilike.${pattern}`
      )
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(12),
  ])

  if (docsRes.error)
    return useApiStatus({ kind: 'supabase', supabase: docsRes.error })
  // Terms / media are best-effort — do not fail the whole search if one table is empty.

  const lowered = q.toLowerCase()
  const docs = (docsRes.data ?? [])
    .filter((row) => {
      if (q.length >= 3) return true
      const title = String(row.title ?? '').toLowerCase()
      const slug = String(row.slug ?? '').toLowerCase()
      return title.includes(lowered) || slug.includes(lowered)
    })
    .map((row) => ({ ...row, kind: 'document' as const }))

  const terms = (termsRes.data ?? []).map((row) => ({
    id: row.id,
    kind: 'term' as const,
    title: row.name,
    name: row.name,
    slug: row.slug,
    taxonomy: row.taxonomy,
    locale: row.locale,
  }))

  const media = (mediaRes.data ?? []).map((row) => ({
    id: row.id,
    kind: 'media' as const,
    title: row.alt || row.filename,
    filename: row.filename,
    alt: row.alt,
    slug: row.folder || undefined,
    collection_slug: 'media',
  }))

  return useApiStatus({
    kind: 'body',
    body: { data: [...terms, ...docs, ...media] },
  })
}
