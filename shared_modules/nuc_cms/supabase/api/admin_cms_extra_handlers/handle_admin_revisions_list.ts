import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, useApiStatus } from 'nuc_api'

export async function handleAdminRevisionsList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 5 ||
    ctx.segments[1] !== 'collections' ||
    ctx.segments[4] !== 'revisions'
  ) {
    return null
  }
  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const id = decodeSeg(ctx.segments[3] || '')
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const { data: doc } = await ctx.supabase
    .from('cms_documents')
    .select('id')
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .maybeSingle()
  if (!doc)
    return useApiStatus({
      kind: 'error',
      status: 404,
      error: 'Document not found',
    })

  const { data, error } = await ctx.supabase
    .from('cms_document_revisions')
    .select('id, title, slug, status, note, created_by, created_at')
    .eq('document_id', id)
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'body', body: { data: data ?? [] } })
}
