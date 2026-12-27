import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, fromSupabaseError } from 'nuc_api'

export async function handleAdminTermsList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'terms'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)
  const taxonomy = String(getQuery(ctx.event).taxonomy ?? '').trim()
  let q = ctx.supabase
    .from('cms_terms')
    .select('id, taxonomy, slug, name, locale, created_at')
    .order('name', { ascending: true })
  if (taxonomy) q = q.eq('taxonomy', taxonomy)
  const { data, error } = await q
  if (error) return fromSupabaseError(error)
  return apiBody({ data: data ?? [] })
}
