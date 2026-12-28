import { applyScopeEq } from './apply_scope_eq'
import { COUNT_SEGMENT } from './constants'
import { oneWeekAgoIso } from './one_week_ago_iso'
import { requireGatewayScope } from './require_gateway_scope'
import type { CountLastWeekOptions } from './types'
import { apiOk, fromSupabaseError } from '../response'

import type { ApiContext, ApiHandlerResult } from '../../../types/context'

export async function tryCountByCreatedLastWeek(
  ctx: ApiContext,
  opts: CountLastWeekOptions
): Promise<ApiHandlerResult | null> {
  const { method, segments, supabase } = ctx
  if (method !== 'GET') return null

  const pathStyle = opts.pathStyle ?? 'suffix'
  const matches =
    pathStyle === 'nested'
      ? segments[1] === COUNT_SEGMENT
      : segments.length === 2 && segments[1] === COUNT_SEGMENT
  if (!matches) return null

  const scopeColumn = opts.scopeColumn ?? 'user_id'
  let q = supabase
    .from(opts.table)
    .select('id', { count: 'exact', head: true })
    .gte('created_at', oneWeekAgoIso())

  if (opts.scoped) {
    const scope = await requireGatewayScope(ctx)
    if ('handled' in scope) return scope
    q = applyScopeEq(q, scope, scopeColumn)
  }

  const { count, error } = await q
  if (error) return fromSupabaseError(error)
  const value = count ?? 0
  const payload = opts.countShape === 'object' ? { count: value } : value
  return apiOk(ctx, payload)
}
