import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import {
  apiBody,
  apiError,
  decodeSeg,
  fromSupabaseError,
  readJsonBody,
} from 'nuc_api'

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
  if (!gate.ok) return apiError(gate.status, gate.error)
  const id = decodeSeg(ctx.segments[2] || '')
  const body = await readJsonBody(ctx)
  const status = String(body.status ?? '').trim()
  if (!['pending', 'approved', 'spam', 'trash'].includes(status)) {
    return apiError(400, 'invalid status')
  }
  const { data, error } = await ctx.supabase
    .from('cms_comments')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id, status, updated_at')
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Comment not found')
  return apiBody({ data })
}
