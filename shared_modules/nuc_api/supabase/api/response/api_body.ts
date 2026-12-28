import type { ApiHandlerResult } from './types'

export function apiBody(body: unknown, status?: number): ApiHandlerResult {
  const result: ApiHandlerResult = { handled: true, body }
  if (status !== undefined) result.status = status
  return result
}
