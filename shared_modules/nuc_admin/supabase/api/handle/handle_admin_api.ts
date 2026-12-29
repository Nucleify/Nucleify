import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { dispatchWith, useApiStatus, withGatewayUser } from 'nuc_api'

import { adminRoutes } from './constants'

/** Authenticated admin routes for users / roles / settings. */
export async function handleAdminApi(
  ctx: ApiContext
): Promise<ApiHandlerResult> {
  if (ctx.segments[0] !== 'admin') return useApiStatus()
  return withGatewayUser(ctx, async (gatewayCtx, userId) => {
    const result = await dispatchWith(adminRoutes, gatewayCtx, userId)
    return result ?? useApiStatus(405)
  })
}
