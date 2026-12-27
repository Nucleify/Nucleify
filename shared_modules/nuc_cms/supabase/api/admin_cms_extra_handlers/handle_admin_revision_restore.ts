import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, decodeSeg, fromSupabaseError } from 'nuc_api'
import { recordCmsActivity } from 'nuc_cms'

import { DOC_SELECT } from './constants'

export async function handleAdminRevisionRestore(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  // POST /api/admin/collections/:col/:id/revisions/:revisionId/restore
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 7 ||
    ctx.segments[1] !== 'collections' ||
    ctx.segments[4] !== 'revisions' ||
    ctx.segments[6] !== 'restore'
  ) {
    return null
  }

  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const id = decodeSeg(ctx.segments[3] || '')
  const revisionId = decodeSeg(ctx.segments[5] || '')
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const { data: revision, error: revError } = await ctx.supabase
    .from('cms_document_revisions')
    .select('*')
    .eq('id', revisionId)
    .eq('document_id', id)
    .maybeSingle()
  if (revError) return fromSupabaseError(revError)
  if (!revision) return apiError(404, 'Revision not found')

  const { data: current } = await ctx.supabase
    .from('cms_documents')
    .select('status')
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .maybeSingle()
  if (!current) return apiError(404, 'Document not found')

  const now = new Date().toISOString()
  const { data, error } = await ctx.supabase
    .from('cms_documents')
    .update({
      title: revision.title,
      slug: revision.slug,
      ...(current.status === 'published'
        ? { draft_data: revision.data }
        : { data: revision.data, draft_data: null }),
      updated_at: now,
    })
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .select(DOC_SELECT)
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Document not found')
  await recordCmsActivity(ctx.supabase, {
    actorId: userId,
    action: 'revision.restore',
    entityId: id,
    meta: { revisionId },
  })
  return apiBody({
    data: {
      ...data,
      data: revision.data,
      has_draft: current.status === 'published',
    },
  })
}
