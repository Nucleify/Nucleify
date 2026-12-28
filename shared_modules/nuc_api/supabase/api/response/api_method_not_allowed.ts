import type { ApiHandlerResult } from './types'

export function apiMethodNotAllowed(): ApiHandlerResult {
  return { handled: true, status: 405, body: { error: 'Method not allowed' } }
}
