import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, fromSupabaseError, normalizeUuid } from 'nuc_api'

import { loadUserRoleSlugs } from './load_user_role_slugs'

export async function handleAdminUserGet(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'users'
  ) {
    return null
  }

  const gate = await requirePermission(ctx.supabase, userId, 'users.read')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const id = normalizeUuid(ctx.segments[2])
  if (!id) return apiError(400, 'Invalid user id')

  const { data, error } = await ctx.supabase
    .from('user_profiles')
    .select('id, email, display_name, locale, status, created_at, updated_at')
    .eq('id', id)
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'User not found')

  const rolesByUser = await loadUserRoleSlugs(ctx, [id])
  const { data: roles } = await ctx.supabase
    .from('roles')
    .select('id, slug, name')
    .order('slug')

  return apiBody({
    data: {
      ...data,
      role_slugs: rolesByUser.get(id) ?? [],
      available_roles: roles ?? [],
    },
  })
}
