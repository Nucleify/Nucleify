import { clearUserPermissionsCache, requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, fromSupabaseError, readJsonBody } from 'nuc_api'

export async function handleAdminRolePermissionsPut(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'PUT' ||
    ctx.segments.length !== 4 ||
    ctx.segments[1] !== 'roles' ||
    ctx.segments[3] !== 'permissions'
  ) {
    return null
  }

  const gate = await requirePermission(ctx.supabase, userId, 'roles.write')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const roleId = String(ctx.segments[2] || '').trim()
  if (!roleId) return apiError(400, 'role id required')

  const body = await readJsonBody(ctx)
  const slugs = Array.isArray(body.permission_slugs)
    ? body.permission_slugs.map((s) => String(s).trim()).filter(Boolean)
    : null
  if (!slugs) return apiError(400, 'permission_slugs array required')

  const { data: role, error: roleError } = await ctx.supabase
    .from('roles')
    .select('id, slug')
    .eq('id', roleId)
    .maybeSingle()
  if (roleError) return fromSupabaseError(roleError)
  if (!role) return apiError(404, 'Role not found')
  if (String(role.slug) === 'owner') {
    return apiError(403, 'Owner permissions cannot be changed')
  }

  let { data: perms, error: permError } = await ctx.supabase
    .from('permissions')
    .select('id, slug')
    .in('slug', slugs.length ? slugs : ['__none__'])
  if (permError) return fromSupabaseError(permError)

  const found = new Set((perms ?? []).map((p) => String(p.slug)))
  const missing = slugs.filter((s) => !found.has(s))
  if (missing.length) {
    const created = missing.map((slug) => ({
      slug,
      name: slug
        .split('.')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' '),
    }))
    const { error: upsertError } = await ctx.supabase
      .from('permissions')
      .upsert(created, { onConflict: 'slug' })
    if (upsertError) return fromSupabaseError(upsertError)

    const refreshed = await ctx.supabase
      .from('permissions')
      .select('id, slug')
      .in('slug', slugs)
    if (refreshed.error) return fromSupabaseError(refreshed.error)
    perms = refreshed.data

    const { data: owner } = await ctx.supabase
      .from('roles')
      .select('id')
      .eq('slug', 'owner')
      .maybeSingle()
    if (owner?.id) {
      const newIds = (perms ?? [])
        .filter((p) => missing.includes(String(p.slug)))
        .map((p) => ({ role_id: owner.id, permission_id: p.id }))
      if (newIds.length) {
        await ctx.supabase.from('role_permissions').upsert(newIds)
      }
    }
  }

  const { error: delError } = await ctx.supabase
    .from('role_permissions')
    .delete()
    .eq('role_id', roleId)
  if (delError) return fromSupabaseError(delError)

  if ((perms ?? []).length > 0) {
    const rows = (perms ?? []).map((p) => ({
      role_id: roleId,
      permission_id: p.id,
    }))
    const { error: insError } = await ctx.supabase
      .from('role_permissions')
      .insert(rows)
    if (insError) return fromSupabaseError(insError)
  }

  await ctx.supabase
    .from('roles')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', roleId)

  clearUserPermissionsCache()

  return apiBody({
    data: {
      id: roleId,
      slug: role.slug,
      permission_slugs: slugs,
    },
  })
}
