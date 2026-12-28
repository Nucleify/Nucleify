import { readBody } from 'h3'

import { tryCountByCreatedLastWeek } from './try_count_by_created_last_week'
import type { SimpleCrudOptions } from './types'
import { apiDeleted, apiError, apiOk, fromSupabaseError } from '../response'

import type { ApiContext, ApiHandlerResult, Json } from '../../../types/context'

export async function trySimpleCrud(
  ctx: ApiContext,
  opts: SimpleCrudOptions
): Promise<ApiHandlerResult | null> {
  const count = await tryCountByCreatedLastWeek(ctx, {
    table: opts.table,
    pathStyle: 'nested',
    countShape: opts.countShape ?? 'object',
  })
  if (count) return count

  const { method, segments, supabase } = ctx
  const formatRow = opts.formatRow ?? ((r: unknown) => r)
  const formatRows = opts.formatRows ?? ((rows: unknown[]) => rows)

  if (method === 'GET' && segments.length === 1) {
    let q = supabase.from(opts.table).select('*')
    if (opts.orderBy)
      q = q.order(opts.orderBy.column, { ascending: opts.orderBy.ascending })
    const { data, error } = await q
    if (error) return fromSupabaseError(error)
    return apiOk(ctx, formatRows(data || []))
  }

  if (method === 'POST' && segments.length === 1) {
    const body = (await readBody(ctx.event)) as Json
    let row: Record<string, unknown>
    if (opts.mapCreate) {
      const mapped = opts.mapCreate(body)
      if ('error' in mapped) return apiError(400, String(mapped.error))
      row = mapped
    } else {
      if (opts.validateCreate) {
        const err = opts.validateCreate(body)
        if (err) return apiError(400, err)
      }
      row = opts.buildCreateRow
        ? opts.buildCreateRow(body)
        : (body as Record<string, unknown>)
    }
    const { data, error } = await supabase
      .from(opts.table)
      .insert(row)
      .select('*')
      .single()
    if (error) return fromSupabaseError(error, opts.createErrorStatus ?? 400)
    return apiOk(ctx, formatRow(data))
  }

  if (method === 'GET' && segments.length === 2) {
    const { data, error } = await supabase
      .from(opts.table)
      .select('*')
      .eq('id', segments[1])
      .maybeSingle()
    if (error)
      return fromSupabaseError(error, opts.getByIdNotFoundStatus ?? 404)
    return apiOk(ctx, formatRow(data))
  }

  if (method === 'DELETE' && segments.length === 2) {
    const { error } = await supabase
      .from(opts.table)
      .delete()
      .eq('id', segments[1])
    if (error) return fromSupabaseError(error)
    return apiDeleted()
  }

  return null
}
