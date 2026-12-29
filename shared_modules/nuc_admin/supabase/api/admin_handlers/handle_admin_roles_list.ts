import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { useApiStatus } from 'nuc_api'

export async function handleAdminRolesList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'roles'
  ) {
    return null
  }

  const gate = await requirePermission(ctx.supabase, userId, 'roles.write')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const { data: roles, error } = await ctx.supabase
    .from('roles')
    .select('id, slug, name, description')
    .order('slug')
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })

  const { data: rp, error: rpError } = await ctx.supabase
    .from('role_permissions')
    .select('role_id, permissions(slug)')
  if (rpError) return useApiStatus({ kind: 'supabase', supabase: rpError })

  const byRole = new Map<string, string[]>()
  for (const row of rp ?? []) {
    const nested = row.permissions as
      | { slug?: string }
      | { slug?: string }[]
      | null
    const slug = Array.isArray(nested) ? nested[0]?.slug : nested?.slug
    if (!slug) continue
    const list = byRole.get(String(row.role_id)) ?? []
    list.push(slug)
    byRole.set(String(row.role_id), list)
  }

  const payload = (roles ?? []).map((role) => ({
    ...role,
    permission_slugs: byRole.get(String(role.id)) ?? [],
  }))

  return useApiStatus({ kind: 'body', body: { data: payload } })
}
