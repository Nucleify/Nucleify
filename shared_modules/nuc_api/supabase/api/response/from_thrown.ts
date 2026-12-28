import { apiError } from './api_error'
import type { ApiHandlerResult } from './types'

import { humanizeSupabaseError } from '../../../utils/humanize_supabase_error'

export function fromThrown(
  e: unknown,
  status = 500,
  fallback = 'Request failed'
): ApiHandlerResult {
  const message =
    e instanceof Error ? humanizeSupabaseError(e.message) : fallback
  return apiError(status, message)
}
