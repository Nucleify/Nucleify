import { type ApiHandlerResult } from '../response'

export function apiHandled(status: number, body: unknown): ApiHandlerResult {
  return { handled: true, status, body }
}
