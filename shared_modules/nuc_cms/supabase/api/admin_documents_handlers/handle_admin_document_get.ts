import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, useApiStatus } from 'nuc_api'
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
    return useApiStatus({
      kind: 'error',
      status: 404,
      error: 'Unknown collection',
    })
  }
  if (!id || id === 'publish' || id === 'unpublish') return null

  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const { data, error } = await ctx.supabase
    .from('cms_documents')
    .select(DOC_SELECT)
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .maybeSingle()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  if (!data)
    return useApiStatus({
      kind: 'error',
      status: 404,
      error: 'Document not found',
    })
  return useApiStatus({ kind: 'body', body: { data: toAdminRow(data) } })
}
