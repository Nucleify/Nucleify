import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, decodeSeg, fromSupabaseError } from 'nuc_api'

export async function handleAdminCmsGet(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'cms'
  ) {
    return null
  }

  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const slug = decodeSeg(ctx.segments[2] || '')
  if (!slug) return apiError(400, 'slug required')

  const query = getQuery(ctx.event)
  const locale = String(query.locale ?? 'en').trim() || 'en'

  const { data, error } = await ctx.supabase
    .from('cms_entries')
    .select('id, slug, locale, title, body, status, updated_at, created_at')
    .eq('slug', slug)
    .eq('locale', locale)
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Entry not found')
  return apiBody({ data })
}
