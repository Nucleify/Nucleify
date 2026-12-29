import { type GatewayListScope, resolveGatewayListScope } from 'nuc_server'

import { fromGatewayError } from './from_gateway_error'

import type { ApiContext, ApiHandlerResult } from '../../../types/context'

export async function requireGatewayScope(
  ctx: ApiContext
): Promise<GatewayListScope | ApiHandlerResult> {
  return fromGatewayError(
    await resolveGatewayListScope(ctx.supabase, ctx.event)
  )
}
