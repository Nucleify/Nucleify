import { readBody } from 'h3'

import { applyScopeEq } from './apply_scope_eq'
import { requireGatewayScope } from './require_gateway_scope'
import { tryCountByCreatedLastWeek } from './try_count_by_created_last_week'
import type { ScopedCrudOptions } from './types'
import { apiDeleted, apiOk, fromSupabaseError } from '../response'

import type { ApiContext, ApiHandlerResult, Json } from '../../../types/context'

export async function tryScopedCrud(
  ctx: ApiContext,
  opts: ScopedCrudOptions
): Promise<ApiHandlerResult | null> {
  const count = await tryCountByCreatedLastWeek(ctx, {
    table: opts.table,
    pathStyle: 'suffix',
    scoped: true,
    scopeColumn: opts.scopeColumn,
    countShape: opts.countShape,
  })
  if (count) return count

  const { method, segments, supabase } = ctx
  const scopeColumn = opts.scopeColumn ?? 'user_id'
  const formatRow = opts.formatRow ?? ((r: unknown) => r)
  const formatRows = opts.formatRows ?? ((rows: unknown[]) => rows)

  if (method === 'GET' && segments.length === 1) {
    const scope = await requireGatewayScope(ctx)
    if ('handled' in scope) return scope

    let q = supabase.from(opts.table).select('*')
    if (opts.orderBy)
      q = q.order(opts.orderBy.column, { ascending: opts.orderBy.ascending })
    q = applyScopeEq(q, scope, scopeColumn)
    const { data, error } = await q
    if (error) return fromSupabaseError(error)
    return apiOk(ctx, formatRows(data || []))
  }

  if (method === 'POST' && segments.length === 1) {
    const scope = await requireGatewayScope(ctx)
    if ('handled' in scope) return scope

    const raw = (await readBody(ctx.event)) as Json | null
    let body: Json = { ...(raw ?? {}) }
    if (opts.prepareCreateBody) body = opts.prepareCreateBody(body, scope)
    else if (scope.mode === 'own')
      body = { ...body, [scopeColumn]: scope.userId }

    const { data, error } = await supabase
      .from(opts.table)
      .insert(body)
      .select('*')
      .single()
    if (error) return fromSupabaseError(error, 400)
    return apiOk(ctx, data ? formatRow(data) : data, opts.createStatus ?? 201)
  }

  if ((method === 'PUT' || method === 'PATCH') && segments.length === 2) {
    const scope = await requireGatewayScope(ctx)
    if ('handled' in scope) return scope

    if (opts.beforeUpdate) {
      const denied = opts.beforeUpdate(ctx, scope, segments[1]!)
      if (denied) return denied
    }

    let body = (await readBody(ctx.event)) as Json
    if (opts.prepareUpdateBody) body = opts.prepareUpdateBody(body, scope)

    let q = supabase.from(opts.table).update(body).eq('id', segments[1])
    q = applyScopeEq(q, scope, scopeColumn)
    const { data, error } = await q.select('*').single()
    if (error) return fromSupabaseError(error, 400)
    return apiOk(ctx, data ? formatRow(data) : data)
  }

  if (method === 'DELETE' && segments.length === 2) {
    const scope = await requireGatewayScope(ctx)
    if ('handled' in scope) return scope

    let q = supabase.from(opts.table).delete().eq('id', segments[1])
    q = applyScopeEq(q, scope, scopeColumn)
    const { error } = await q
    if (error) return fromSupabaseError(error)
    return apiDeleted()
  }

  return null
}
