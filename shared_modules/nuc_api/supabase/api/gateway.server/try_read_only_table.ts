import { tryCountByCreatedLastWeek } from './try_count_by_created_last_week'
import type { ReadOnlyTableOptions } from './types'
import { apiError, apiOk, fromSupabaseError } from '../response'

import type { ApiContext, ApiHandlerResult } from '../../../types/context'

/** GET list + count-by-created-last-week; POST → 501. */
export async function tryReadOnlyTable(
  ctx: ApiContext,
  opts: ReadOnlyTableOptions
): Promise<ApiHandlerResult | null> {
  const count = await tryCountByCreatedLastWeek(ctx, {
    table: opts.table,
    pathStyle: 'suffix',
  })
  if (count) return count

  const { method, segments, supabase } = ctx
  const formatRows = opts.formatRows ?? ((rows: unknown[]) => rows)

  if (method === 'GET' && segments.length === 1) {
    const { data, error } = await supabase.from(opts.table).select('*')
    if (error) return fromSupabaseError(error)
    return apiOk(ctx, formatRows(data || []))
  }
  if (method === 'POST' && segments.length === 1)
    return apiError(501, opts.postNotImplemented ?? 'Use module write flow.')
  return null
}
