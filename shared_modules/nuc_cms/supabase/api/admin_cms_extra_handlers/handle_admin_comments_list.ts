import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { useApiStatus } from 'nuc_api'

export async function handleAdminCommentsList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'comments'
  ) {
    return null
  }
  const gate = await requirePermission(
    ctx.supabase,
    userId,
    'cms.comments.moderate'
  )
  if (!gate.ok) {
    const read = await requirePermission(ctx.supabase, userId, 'cms.read')
    if (!read.ok)
      return useApiStatus({
        kind: 'error',
        status: gate.status,
        error: gate.error,
      })
  }
  const status = String(getQuery(ctx.event).status ?? '').trim()
  let q = ctx.supabase
    .from('cms_comments')
    .select(
      'id, document_id, author_name, author_email, body, status, created_at'
    )
    .order('created_at', { ascending: false })
    .limit(100)
  if (status) q = q.eq('status', status)
  const { data, error } = await q
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'body', body: { data: data ?? [] } })
}
