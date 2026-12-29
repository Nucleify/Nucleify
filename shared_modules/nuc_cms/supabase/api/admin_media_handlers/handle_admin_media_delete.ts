import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, useApiStatus } from 'nuc_api'

export async function handleAdminMediaDelete(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'DELETE' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'media'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'media.write')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const id = decodeSeg(ctx.segments[2] || '')
  if (!id)
    return useApiStatus({ kind: 'error', status: 400, error: 'id required' })

  // Soft-delete by default; ?hard=1 removes storage object.
  const hard = String(getQuery(ctx.event).hard ?? '') === '1'
  if (!hard) {
    const { error } = await ctx.supabase
      .from('cms_media')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
    return useApiStatus({ kind: 'deleted' })
  }

  const { data: existing } = await ctx.supabase
    .from('cms_media')
    .select('storage_path')
    .eq('id', id)
    .maybeSingle()

  const { error } = await ctx.supabase.from('cms_media').delete().eq('id', id)
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })

  if (existing?.storage_path) {
    await ctx.supabase.storage.from('cms-media').remove([existing.storage_path])
  }
  return useApiStatus({ kind: 'deleted' })
}
