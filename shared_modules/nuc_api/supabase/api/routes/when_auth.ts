import { match } from './match'
import type { ApiAuthRoute, RouteMatch } from './types'
import { type ApiHandlerResult } from '../response'

import type { ApiContext } from '../../../types/context'

export function whenAuth(
  spec: RouteMatch,
  run: (ctx: ApiContext, userId: string) => Promise<ApiHandlerResult | null>
): ApiAuthRoute {
  return async (ctx, userId) => (match(ctx, spec) ? run(ctx, userId) : null)
}
