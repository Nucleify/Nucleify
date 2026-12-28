import type { ApiHandlerResult, GatewayOkContext } from './types'

export function apiOk(
  ctx: GatewayOkContext,
  data: unknown,
  status?: number
): ApiHandlerResult {
  const result: ApiHandlerResult = { handled: true, body: ctx.ok(data) }
  if (status !== undefined) result.status = status
  return result
}
