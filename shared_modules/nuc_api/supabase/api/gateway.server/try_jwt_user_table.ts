import { readBody } from 'h3'

import { requireGatewayUser } from './require_gateway_user'
import type { JwtUserTableOptions } from './types'
import { apiBody, fromSupabaseError } from '../response'

import type { ApiContext, ApiHandlerResult, Json } from '../../../types/context'

/** GET rows for JWT user; PUT/PATCH via `onPut`. */
export async function tryJwtUserTable(
  ctx: ApiContext,
  opts: JwtUserTableOptions
): Promise<ApiHandlerResult | null> {
  const { method, supabase } = ctx
  if (method !== 'GET' && method !== 'PUT' && method !== 'PATCH') return null

  const auth = await requireGatewayUser(ctx)
  if ('handled' in auth) return auth

  if (method === 'GET') {
    const { data, error } = await supabase
      .from(opts.table)
      .select('*')
      .eq('user_id', auth.user.id)
    if (error) return fromSupabaseError(error)
    return apiBody({ data: data || [] })
  }

  const body = (await readBody(ctx.event)) as Json
  return opts.onPut(ctx, auth.user.id, body)
}
