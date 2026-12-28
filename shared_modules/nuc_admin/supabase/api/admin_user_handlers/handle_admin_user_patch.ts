import { clearUserPermissionsCache, requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import {
  apiBody,
  apiError,
  fromSupabaseError,
  normalizeUuid,
  readJsonBody,
} from 'nuc_api'

import { loadUserRoleSlugs } from './load_user_role_slugs'

export async function handleAdminUserPatch(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    !['PATCH', 'PUT'].includes(ctx.method) ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'users'
  ) {
    return null
  }

  const gate = await requirePermission(ctx.supabase, userId, 'users.write')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const id = normalizeUuid(ctx.segments[2])
  if (!id) return apiError(400, 'Invalid user id')

  const body = await readJsonBody(ctx)
  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }
  if (body.display_name !== undefined) {
    patch.display_name = String(body.display_name ?? '').trim()
  }
  if (body.email !== undefined) {
    patch.email = String(body.email ?? '')
      .trim()
      .toLowerCase()
  }
  if (body.locale !== undefined) {
    patch.locale = String(body.locale ?? 'en').trim() || 'en'
  }
  if (body.status !== undefined) {
    const status = String(body.status)
    if (status !== 'active' && status !== 'disabled') {
      return apiError(400, 'status must be active or disabled')
    }
    patch.status = status
  }

  const { data, error } = await ctx.supabase
    .from('user_profiles')
    .update(patch)
    .eq('id', id)
    .select('id, email, display_name, locale, status, created_at, updated_at')
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'User not found')

  if (Array.isArray(body.role_slugs)) {
    const slugs = body.role_slugs.map((s) => String(s).trim()).filter(Boolean)
    const { data: roles, error: rolesError } = await ctx.supabase
      .from('roles')
      .select('id, slug')
      .in('slug', slugs.length ? slugs : ['__none__'])
    if (rolesError) return fromSupabaseError(rolesError)

    const { error: delError } = await ctx.supabase
      .from('user_roles')
      .delete()
      .eq('user_id', id)
    if (delError) return fromSupabaseError(delError)

    if ((roles ?? []).length > 0) {
      const rows = (roles ?? []).map((r) => ({
        user_id: id,
        role_id: r.id,
      }))
      const { error: insError } = await ctx.supabase
        .from('user_roles')
        .insert(rows)
      if (insError) return fromSupabaseError(insError)
    }
    clearUserPermissionsCache()
  }

  const rolesByUser = await loadUserRoleSlugs(ctx, [id])
  return apiBody({
    data: { ...data, role_slugs: rolesByUser.get(id) ?? [] },
  })
}
