import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, useApiStatus } from 'nuc_api'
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
  if (!getGlobalConfig(slug))
    return useApiStatus({ kind: 'error', status: 404, error: 'Unknown global' })

  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const query = getQuery(ctx.event)
  const locale = String(query.locale ?? 'en').trim() || 'en'

  const { data, error } = await ctx.supabase
    .from('cms_global_documents')
    .select(GLOBAL_SELECT)
    .eq('global_slug', slug)
    .eq('locale', locale)
    .maybeSingle()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })

  if (!data) {
    return useApiStatus({
      kind: 'body',
      body: {
        data: {
          id: null,
          global_slug: slug,
          locale,
          status: 'draft',
          data: {},
        },
      },
    })
  }
  return useApiStatus({ kind: 'body', body: { data } })
}
