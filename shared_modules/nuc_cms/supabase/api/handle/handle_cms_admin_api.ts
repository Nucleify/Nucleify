import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiNotHandled, dispatchAuthRoutes, withGatewayUser } from 'nuc_api'

import { cmsAdminRoutes } from './constants'

/** Authenticated CMS admin routes (`/api/admin/...` document surfaces). */
export async function handleCmsAdminApi(
  ctx: ApiContext
): Promise<ApiHandlerResult> {
  if (ctx.segments[0] !== 'admin') return apiNotHandled()
  return withGatewayUser(ctx, async (gatewayCtx, userId) => {
    const result = await dispatchAuthRoutes(cmsAdminRoutes, gatewayCtx, userId)
    // Fall through to nuc_admin (users / roles / settings) when no CMS route matches.
    return result ?? apiNotHandled()
  })
}
