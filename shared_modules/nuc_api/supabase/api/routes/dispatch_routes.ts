import type { ApiRoute } from './types'

import type { ApiContext, ApiHandlerResult } from '../../../types/context'

export async function dispatchRoutes(
  routes: ApiRoute[],
  ctx: ApiContext
): Promise<ApiHandlerResult | null> {
  for (const route of routes) {
    const result = await route(ctx)
    if (result) return result
  }
  return null
}
