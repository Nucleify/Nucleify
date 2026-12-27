import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, decodeSeg, fromSupabaseError } from 'nuc_api'
import { getCollectionConfig } from 'nuc_cms'

import { DOC_SELECT } from './constants'
import { toAdminRow } from './to_admin_row'

export async function handleAdminDocumentGet(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 4 ||
    ctx.segments[1] !== 'collections'
  ) {
    return null
  }

  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const id = decodeSeg(ctx.segments[3] || '')
  if (!getCollectionConfig(collectionSlug)) {
    return apiError(404, 'Unknown collection')
  }
  if (!id || id === 'publish' || id === 'unpublish') return null

  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const { data, error } = await ctx.supabase
    .from('cms_documents')
    .select(DOC_SELECT)
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Document not found')
  return apiBody({ data: toAdminRow(data) })
}
