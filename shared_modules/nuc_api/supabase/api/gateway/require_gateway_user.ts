import { gatewayUserFromJwt } from 'nuc_server'

import { fromGatewayError } from './from_gateway_error'

import type { ApiContext } from '../../../types/context'

export async function requireGatewayUser(ctx: ApiContext) {
  return fromGatewayError(await gatewayUserFromJwt(ctx.supabase, ctx.event))
}
