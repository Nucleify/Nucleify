import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, decodeSeg, fromSupabaseError } from 'nuc_api'
import { getGlobalConfig } from 'nuc_cms'

import { GLOBAL_SELECT } from './constants'

export async function handleAdminGlobalGet(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'globals'
  ) {
    return null
  }

  const slug = decodeSeg(ctx.segments[2] || '')
  if (!getGlobalConfig(slug)) return apiError(404, 'Unknown global')

  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const query = getQuery(ctx.event)
  const locale = String(query.locale ?? 'en').trim() || 'en'

  const { data, error } = await ctx.supabase
    .from('cms_global_documents')
    .select(GLOBAL_SELECT)
    .eq('global_slug', slug)
    .eq('locale', locale)
    .maybeSingle()
  if (error) return fromSupabaseError(error)

  if (!data) {
    return apiBody({
      data: {
        id: null,
        global_slug: slug,
        locale,
        status: 'draft',
        data: {},
      },
    })
  }
  return apiBody({ data })
}
