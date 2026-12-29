import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { useApiStatus } from 'nuc_api'

import { MEDIA_SELECT } from './constants'

export async function handleAdminMediaList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'media'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'media.read')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const { data, error } = await ctx.supabase
    .from('cms_media')
    .select(MEDIA_SELECT)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'body', body: { data: data ?? [] } })
}
