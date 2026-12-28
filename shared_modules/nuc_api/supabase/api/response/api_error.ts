import type { ApiHandlerResult } from './types'

export function apiError(status: number, message: string): ApiHandlerResult {
  return { handled: true, status, body: { error: message } }
}
