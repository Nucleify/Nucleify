import { type GatewayListScope, resolveGatewayListScope } from 'nuc_server'

import { fromScopeError } from '../response'

import type { ApiContext, ApiHandlerResult } from '../../../types/context'

export async function requireGatewayScope(
  ctx: ApiContext
): Promise<GatewayListScope | ApiHandlerResult> {
  const scope = await resolveGatewayListScope(ctx.supabase, ctx.event)
  if ('error' in scope) return fromScopeError(scope)
  return scope
}
