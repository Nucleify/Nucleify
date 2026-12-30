import type { ApiContext, ApiHandlerResult } from '../../../types/context'

export async function dispatchWith<T>(
  routes: ((ctx: ApiContext, arg: T) => Promise<ApiHandlerResult | null>)[],
  ctx: ApiContext,
  arg: T
): Promise<ApiHandlerResult | null> {
  for (const route of routes) {
    const result = await route(ctx, arg)
    if (result) return result
  }
  return null
}
