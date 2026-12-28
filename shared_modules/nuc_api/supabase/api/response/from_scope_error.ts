import { apiError } from './api_error'
import type { ApiHandlerResult } from './types'

export function fromScopeError(scope: {
  error: string
  status: number
}): ApiHandlerResult {
  return apiError(scope.status, scope.error)
}
