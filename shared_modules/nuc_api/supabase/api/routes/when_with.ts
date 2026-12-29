import { match } from './match'
import type { RouteMatch } from './types'
import { type ApiHandlerResult } from '../response'

import type { ApiContext } from '../../../types/context'

export function whenWith<T>(
  spec: RouteMatch,
  run: (ctx: ApiContext, arg: T) => Promise<ApiHandlerResult | null>
): (ctx: ApiContext, arg: T) => Promise<ApiHandlerResult | null> {
  return async (ctx, arg) => (match(ctx, spec) ? run(ctx, arg) : null)
}
