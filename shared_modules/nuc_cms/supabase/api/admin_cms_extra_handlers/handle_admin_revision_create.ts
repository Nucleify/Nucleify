import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, readJsonBody, useApiStatus } from 'nuc_api'
import { recordCmsActivity } from 'nuc_cms'

import { DOC_SELECT } from './constants'

export async function handleAdminRevisionCreate(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 5 ||
    ctx.segments[1] !== 'collections' ||
    ctx.segments[4] !== 'revisions'
  ) {
    return null
  }
  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const id = decodeSeg(ctx.segments[3] || '')
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })
  const body = await readJsonBody(ctx)
  const note = String(body.note ?? 'Manual revision').trim()

  const { data: doc, error: docError } = await ctx.supabase
    .from('cms_documents')
    .select(DOC_SELECT)
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .maybeSingle()
  if (docError) return useApiStatus({ kind: 'supabase', supabase: docError })
  if (!doc)
    return useApiStatus({
      kind: 'error',
      status: 404,
      error: 'Document not found',
    })

  const { data, error } = await ctx.supabase
    .from('cms_document_revisions')
    .insert({
      document_id: id,
      data: doc.data ?? {},
      title: doc.title,
      slug: doc.slug,
      status: doc.status,
      note,
      created_by: userId,
    })
    .select('id, created_at, note')
    .single()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  await recordCmsActivity(ctx.supabase, {
    actorId: userId,
    action: 'revision.create',
    entityId: id,
    meta: { revisionId: data.id },
  })
  return useApiStatus({ kind: 'body', body: { data }, status: 201 })
}
