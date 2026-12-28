import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, fromSupabaseError } from 'nuc_api'

export async function handleAdminPermissionsList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'permissions'
  ) {
    return null
  }

  const gate = await requirePermission(ctx.supabase, userId, 'roles.write')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const { data, error } = await ctx.supabase
    .from('permissions')
    .select('id, slug, name')
    .order('slug')
  if (error) return fromSupabaseError(error)
  return apiBody({ data: data ?? [] })
}
