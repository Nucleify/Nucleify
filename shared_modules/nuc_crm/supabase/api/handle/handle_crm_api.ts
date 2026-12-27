import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiNotHandled, dispatchAuthRoutes, withGatewayUser } from 'nuc_api'

import { crmRoutes } from './constants'
import { handleCrmKnowledgePublic } from '../crm_settings_handlers'

/** `/api/admin/crm/*` (session auth) and `/api/crm-knowledge` (bearer token). */
export async function handleCrmApi(ctx: ApiContext): Promise<ApiHandlerResult> {
  if (ctx.segments[0] === 'crm-knowledge') return handleCrmKnowledgePublic(ctx)
  if (ctx.segments[0] !== 'admin' || ctx.segments[1] !== 'crm') {
    return apiNotHandled()
  }
  return withGatewayUser(ctx, async (gatewayCtx, userId) => {
    const result = await dispatchAuthRoutes(crmRoutes, gatewayCtx, userId)
    return result ?? apiNotHandled()
  })
}
