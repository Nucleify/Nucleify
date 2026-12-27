import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiDeleted, apiError, decodeSeg, fromSupabaseError } from 'nuc_api'

export async function handleAdminTermDelete(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'DELETE' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'terms'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)
  const id = decodeSeg(ctx.segments[2] || '')
  const { error } = await ctx.supabase.from('cms_terms').delete().eq('id', id)
  if (error) return fromSupabaseError(error)
  return apiDeleted()
}
