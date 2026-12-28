import { dispatchWith } from './dispatch_with'
import type { ApiAuthRoute } from './types'
import { type ApiHandlerResult } from '../response'

import type { ApiContext } from '../../../types/context'

export async function dispatchAuthRoutes(
  routes: ApiAuthRoute[],
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  return dispatchWith(routes, ctx, userId)
}
