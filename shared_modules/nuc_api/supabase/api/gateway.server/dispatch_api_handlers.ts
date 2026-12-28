import { apiMethodNotAllowed } from '../response'

import type { ApiContext, ApiHandlerResult } from '../../../types/context'

export async function dispatchApiHandlers(
  ctx: ApiContext,
  handlers: Array<(ctx: ApiContext) => Promise<ApiHandlerResult | null>>
): Promise<ApiHandlerResult> {
  for (const handler of handlers) {
    const result = await handler(ctx)
    if (result) return result
  }
  return apiMethodNotAllowed()
}
