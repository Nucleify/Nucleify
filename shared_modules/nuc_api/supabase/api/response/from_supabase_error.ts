import { apiError } from './api_error'
import type { ApiHandlerResult } from './types'

import type { SupabaseErrorLike } from '../../../utils/humanize_supabase_error'
import { humanizeSupabaseError } from '../../../utils/humanize_supabase_error'

export function fromSupabaseError(
  error: SupabaseErrorLike,
  status = 500
): ApiHandlerResult {
  return apiError(status, humanizeSupabaseError(error))
}
