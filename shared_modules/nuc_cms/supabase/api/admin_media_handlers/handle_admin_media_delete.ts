import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiDeleted, apiError, decodeSeg, fromSupabaseError } from 'nuc_api'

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
  if (!gate.ok) return apiError(gate.status, gate.error)

  const id = decodeSeg(ctx.segments[2] || '')
  if (!id) return apiError(400, 'id required')

  // Soft-delete by default; ?hard=1 removes storage object.
  const hard = String(getQuery(ctx.event).hard ?? '') === '1'
  if (!hard) {
    const { error } = await ctx.supabase
      .from('cms_media')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
    if (error) return fromSupabaseError(error)
    return apiDeleted()
  }

  const { data: existing } = await ctx.supabase
    .from('cms_media')
    .select('storage_path')
    .eq('id', id)
    .maybeSingle()

  const { error } = await ctx.supabase.from('cms_media').delete().eq('id', id)
  if (error) return fromSupabaseError(error)

  if (existing?.storage_path) {
    await ctx.supabase.storage.from('cms-media').remove([existing.storage_path])
  }
  return apiDeleted()
}
