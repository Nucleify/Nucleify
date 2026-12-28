import type { ApiHandlerResult } from './types'

export function apiNotHandled(): ApiHandlerResult {
  return { handled: false }
}
