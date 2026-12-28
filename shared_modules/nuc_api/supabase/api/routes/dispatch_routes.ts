import type { ApiRoute } from './types'
import { type ApiHandlerResult } from '../response'

import type { ApiContext } from '../../../types/context'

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
