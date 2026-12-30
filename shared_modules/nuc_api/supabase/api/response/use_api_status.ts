import type { ApiStatusInput } from './types'

import type { ApiHandlerResult } from '../../../types/context'
import { humanizeSupabaseError } from '../../../utils/humanize_supabase_error'

export function useApiStatus(input?: ApiStatusInput): ApiHandlerResult {
  if (input === undefined) return { handled: false }
  if (input === 405) {
    return {
      handled: true,
      status: 405,
      body: { error: 'Method not allowed' },
    }
  }

  switch (input.kind) {
    case 'deleted':
      return { handled: true, body: { deleted: true } }
    case 'supabase':
      return useApiStatus({
        kind: 'error',
        error: humanizeSupabaseError(input.supabase),
        status: input.status ?? 500,
      })
    case 'scope':
      return useApiStatus({
        kind: 'error',
        error: input.scope.error,
        status: input.scope.status,
      })
    case 'error':
      return {
        handled: true,
        status: input.status,
        body: { error: input.error },
      }
    case 'ok': {
      const result: ApiHandlerResult = {
        handled: true,
        body: input.ctx.ok(input.data),
      }
      if (input.status !== undefined) result.status = input.status
      return result
    }
    case 'body': {
      const result: ApiHandlerResult = { handled: true, body: input.body }
      if (input.status !== undefined) result.status = input.status
      return result
    }
  }
}
