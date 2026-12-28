import type { EqGetRoute } from './types'
import { apiOk, fromSupabaseError } from '../response'

import type { ApiContext, ApiHandlerResult } from '../../../types/context'

export async function tryGetEqRoutes(
  ctx: ApiContext,
  routes: EqGetRoute[]
): Promise<ApiHandlerResult | null> {
  if (ctx.method !== 'GET') return null
  for (const route of routes) {
    if (!route.match(ctx.segments)) continue
    let q = ctx.supabase.from(route.table).select('*')
    for (const [col, val] of Object.entries(route.eq(ctx.segments)))
      q = q.eq(col, val)
    if (route.order)
      q = q.order(route.order.column, { ascending: route.order.ascending })
    const { data, error } = await q
    if (error) return fromSupabaseError(error)
    return apiOk(ctx, data || [])
  }
  return null
}
