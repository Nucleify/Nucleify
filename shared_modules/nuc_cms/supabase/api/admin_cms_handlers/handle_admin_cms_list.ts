import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { useApiStatus } from 'nuc_api'

export async function handleAdminCmsList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'cms'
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

  const query = getQuery(ctx.event)
  const locale = String(query.locale ?? '').trim()

  let q = ctx.supabase
    .from('cms_entries')
    .select('id, slug, locale, title, status, updated_at, created_at')
    .order('updated_at', { ascending: false })
    .limit(200)

  if (locale) q = q.eq('locale', locale)

  const { data, error } = await q
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'body', body: { data: data ?? [] } })
}
