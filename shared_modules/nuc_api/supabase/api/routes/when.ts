import { match } from './match'
import type { ApiRoute, RouteMatch } from './types'
import { type ApiHandlerResult } from '../response'

import type { ApiContext } from '../../../types/context'

export function when(
  spec: RouteMatch,
  run: (ctx: ApiContext) => Promise<ApiHandlerResult | null>
): ApiRoute {
  return async (ctx) => (match(ctx, spec) ? run(ctx) : null)
}
