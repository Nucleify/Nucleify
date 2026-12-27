import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, fromSupabaseError } from 'nuc_api'

import { REDIRECT_SELECT } from './constants'

export async function handleAdminRedirectsList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'redirects'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const { data, error } = await ctx.supabase
    .from('cms_redirects')
    .select(REDIRECT_SELECT)
    .order('from_path', { ascending: true })
    .limit(500)
  if (error) return fromSupabaseError(error)
  return apiBody({ data: data ?? [] })
}
