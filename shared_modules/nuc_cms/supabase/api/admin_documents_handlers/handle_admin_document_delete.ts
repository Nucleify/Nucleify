import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, useApiStatus } from 'nuc_api'
import { getCollectionConfig, recordCmsActivity } from 'nuc_cms'

export async function handleAdminDocumentDelete(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'DELETE' ||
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
  if (!id)
    return useApiStatus({ kind: 'error', status: 400, error: 'id required' })

  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const soft = String(getQuery(ctx.event).hard ?? '') !== '1'
  if (soft) {
    const now = new Date().toISOString()
    const { error } = await ctx.supabase
      .from('cms_documents')
      .update({ status: 'trash', deleted_at: now, updated_at: now })
      .eq('collection_slug', collectionSlug)
      .eq('id', id)
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
    await recordCmsActivity(ctx.supabase, {
      actorId: userId,
      action: 'document.trash',
      entityId: id,
      meta: { collection: collectionSlug },
    })
    return useApiStatus({ kind: 'deleted' })
  }

  const { error } = await ctx.supabase
    .from('cms_documents')
    .delete()
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  await recordCmsActivity(ctx.supabase, {
    actorId: userId,
    action: 'document.delete',
    entityId: id,
    meta: { collection: collectionSlug },
  })
  return useApiStatus({ kind: 'deleted' })
}
