import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, decodeSeg, fromSupabaseError } from 'nuc_api'
import { getCollectionConfig } from 'nuc_cms'

export async function handleAdminDocumentsList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'collections'
  ) {
    return null
  }

  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  if (!getCollectionConfig(collectionSlug)) {
    return apiError(404, 'Unknown collection')
  }

  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const query = getQuery(ctx.event)
  const locale = String(query.locale ?? '').trim()

  const statusFilter = String(query.status ?? '').trim()
  const includeTrash = String(query.trash ?? '') === '1'

  let q = ctx.supabase
    .from('cms_documents')
    .select(
      'id, collection_slug, locale, title, slug, status, published_at, updated_at, created_at, template, deleted_at'
    )
    .eq('collection_slug', collectionSlug)
    .order('updated_at', { ascending: false })
    .limit(200)

  if (locale) q = q.eq('locale', locale)
  if (statusFilter) q = q.eq('status', statusFilter)
  else if (!includeTrash) q = q.neq('status', 'trash')

  const { data, error } = await q
  if (error) return fromSupabaseError(error)
  return apiBody({ data: data ?? [] })
}
