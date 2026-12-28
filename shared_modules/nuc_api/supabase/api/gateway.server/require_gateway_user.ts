import { gatewayUserFromJwt } from 'nuc_server'

import { fromScopeError } from '../response'

import type { ApiContext } from '../../../types/context'

export async function requireGatewayUser(ctx: ApiContext) {
  const auth = await gatewayUserFromJwt(ctx.supabase, ctx.event)
  if ('error' in auth) return fromScopeError(auth)
  return auth
}
