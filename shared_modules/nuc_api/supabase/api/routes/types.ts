import { type ApiHandlerResult } from '../response'

import type { ApiContext } from '../../../types/context'

export type ApiRoute = (ctx: ApiContext) => Promise<ApiHandlerResult | null>

export type ApiAuthRoute = (
  ctx: ApiContext,
  userId: string
) => Promise<ApiHandlerResult | null>

export type RouteMatch = {
  method?: string | readonly string[]
  len?: number
  path?: readonly (string | undefined)[]
}
