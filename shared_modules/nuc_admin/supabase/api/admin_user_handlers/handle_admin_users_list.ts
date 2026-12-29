import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { escapeIlike, useApiStatus } from 'nuc_api'

import { loadUserRoleSlugs } from './load_user_role_slugs'

export async function handleAdminUsersList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'users'
  ) {
    return null
  }

  const gate = await requirePermission(ctx.supabase, userId, 'users.read')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const query = getQuery(ctx.event)
  const search = String(query.search ?? '').trim()

  let q = ctx.supabase
    .from('user_profiles')
    .select('id, email, display_name, locale, status, created_at, updated_at')
    .order('created_at', { ascending: false })
    .limit(100)

  if (search) {
    const term = `%${escapeIlike(search)}%`
    q = q.or(`email.ilike.${term},display_name.ilike.${term}`)
  }

  const { data, error } = await q
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })

  const ids = (data ?? []).map((row) => String(row.id))
  const rolesByUser = await loadUserRoleSlugs(ctx, ids)
  const payload = (data ?? []).map((row) => ({
    ...row,
    role_slugs: rolesByUser.get(String(row.id)) ?? [],
  }))

  return useApiStatus({ kind: 'body', body: { data: payload } })
}
