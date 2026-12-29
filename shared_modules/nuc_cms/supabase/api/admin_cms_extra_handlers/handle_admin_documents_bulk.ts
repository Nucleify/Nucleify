import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, readJsonBody, useApiStatus } from 'nuc_api'
import { recordCmsActivity } from 'nuc_cms'

export async function handleAdminDocumentsBulk(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 4 ||
    ctx.segments[1] !== 'collections' ||
    ctx.segments[3] !== 'bulk'
  ) {
    return null
  }
  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })
  const body = await readJsonBody(ctx)
  const ids = Array.isArray(body.ids)
    ? body.ids.map((id) => String(id)).filter(Boolean)
    : []
  const action = String(body.action ?? '').trim()
  if (!ids.length)
    return useApiStatus({ kind: 'error', status: 400, error: 'ids required' })
  if (!['publish', 'trash', 'draft', 'delete'].includes(action)) {
    return useApiStatus({
      kind: 'error',
      status: 400,
      error: 'unsupported bulk action',
    })
  }

  const now = new Date().toISOString()
  if (action === 'delete') {
    const { error } = await ctx.supabase
      .from('cms_documents')
      .delete()
      .eq('collection_slug', collectionSlug)
      .in('id', ids)
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  } else {
    if (action === 'publish' || action === 'draft') {
      const { data: drafts, error: draftsError } = await ctx.supabase
        .from('cms_documents')
        .select('id, draft_data')
        .eq('collection_slug', collectionSlug)
        .in('id', ids)
        .not('draft_data', 'is', null)
      if (draftsError)
        return useApiStatus({ kind: 'supabase', supabase: draftsError })
      for (const row of drafts ?? []) {
        const { error } = await ctx.supabase
          .from('cms_documents')
          .update({ data: row.draft_data, draft_data: null })
          .eq('id', row.id)
        if (error) return useApiStatus({ kind: 'supabase', supabase: error })
      }
    }
    const patch =
      action === 'publish'
        ? {
            status: 'published',
            published_at: now,
            updated_at: now,
            deleted_at: null,
          }
        : action === 'trash'
          ? { status: 'trash', deleted_at: now, updated_at: now }
          : { status: 'draft', updated_at: now, deleted_at: null }
    const { error } = await ctx.supabase
      .from('cms_documents')
      .update(patch)
      .eq('collection_slug', collectionSlug)
      .in('id', ids)
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  }

  await recordCmsActivity(ctx.supabase, {
    actorId: userId,
    action: `bulk.${action}`,
    meta: { collection: collectionSlug, ids },
  })
  return useApiStatus({
    kind: 'body',
    body: { data: { ok: true, count: ids.length } },
  })
}
