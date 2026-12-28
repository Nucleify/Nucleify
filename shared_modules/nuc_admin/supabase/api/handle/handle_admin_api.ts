import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import {
  apiMethodNotAllowed,
  apiNotHandled,
  dispatchAuthRoutes,
  withGatewayUser,
} from 'nuc_api'

import { adminRoutes } from './constants'

/** Authenticated admin routes for users / roles / settings. */
export async function handleAdminApi(
  ctx: ApiContext
): Promise<ApiHandlerResult> {
  if (ctx.segments[0] !== 'admin') return apiNotHandled()
  return withGatewayUser(ctx, async (gatewayCtx, userId) => {
    const result = await dispatchAuthRoutes(adminRoutes, gatewayCtx, userId)
    return result ?? apiMethodNotAllowed()
  })
}
