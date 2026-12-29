import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, readJsonBody, useApiStatus } from 'nuc_api'

export async function handleAdminCommentPatch(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'PATCH' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'comments'
  ) {
    return null
  }
  const gate = await requirePermission(
    ctx.supabase,
    userId,
    'cms.comments.moderate'
  )
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })
  const id = decodeSeg(ctx.segments[2] || '')
  const body = await readJsonBody(ctx)
  const status = String(body.status ?? '').trim()
  if (!['pending', 'approved', 'spam', 'trash'].includes(status)) {
    return useApiStatus({ kind: 'error', status: 400, error: 'invalid status' })
  }
  const { data, error } = await ctx.supabase
    .from('cms_comments')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id, status, updated_at')
    .maybeSingle()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  if (!data)
    return useApiStatus({
      kind: 'error',
      status: 404,
      error: 'Comment not found',
    })
  return useApiStatus({ kind: 'body', body: { data } })
}
