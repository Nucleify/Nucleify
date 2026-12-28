import type { ApiHandlerResult } from './types'

export function apiDeleted(): ApiHandlerResult {
  return { handled: true, body: { deleted: true } }
}
