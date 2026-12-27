import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiDeleted, apiError, decodeSeg, fromSupabaseError } from 'nuc_api'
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
    return apiError(404, 'Unknown collection')
  }
  if (!id) return apiError(400, 'id required')

  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const soft = String(getQuery(ctx.event).hard ?? '') !== '1'
  if (soft) {
    const now = new Date().toISOString()
    const { error } = await ctx.supabase
      .from('cms_documents')
      .update({ status: 'trash', deleted_at: now, updated_at: now })
      .eq('collection_slug', collectionSlug)
      .eq('id', id)
    if (error) return fromSupabaseError(error)
    await recordCmsActivity(ctx.supabase, {
      actorId: userId,
      action: 'document.trash',
      entityId: id,
      meta: { collection: collectionSlug },
    })
    return apiDeleted()
  }

  const { error } = await ctx.supabase
    .from('cms_documents')
    .delete()
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
  if (error) return fromSupabaseError(error)
  await recordCmsActivity(ctx.supabase, {
    actorId: userId,
    action: 'document.delete',
    entityId: id,
    meta: { collection: collectionSlug },
  })
  return apiDeleted()
}
