import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { useApiStatus } from 'nuc_api'

export async function handleAdminActivityList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'activity'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const filter = String(getQuery(ctx.event).filter ?? '')
    .trim()
    .toLowerCase()
  const allowed = new Set(['publish', 'save', 'trash'])
  let q = ctx.supabase
    .from('cms_activity')
    .select('id, action, entity_type, entity_id, meta, created_at')
    .order('created_at', { ascending: false })
    .limit(100)
  if (allowed.has(filter)) {
    q = q.ilike('action', `%${filter}%`)
  }
  const { data, error } = await q
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'body', body: { data: data ?? [] } })
}
