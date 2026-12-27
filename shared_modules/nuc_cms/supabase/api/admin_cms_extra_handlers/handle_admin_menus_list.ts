import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, fromSupabaseError } from 'nuc_api'

export async function handleAdminMenusList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'menus'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)
  const { data, error } = await ctx.supabase
    .from('cms_menus')
    .select('id, slug, locale, label, items, updated_at')
    .order('slug', { ascending: true })
  if (error) return fromSupabaseError(error)
  return apiBody({ data: data ?? [] })
}
