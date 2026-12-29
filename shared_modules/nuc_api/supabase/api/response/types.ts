import type { ApiContext, ApiHandlerResult } from '../../../types/context'
import type { SupabaseErrorLike } from '../../../utils/humanize_supabase_error'

export type { ApiHandlerResult }

export type ApiStatusInput =
  | 405
  | { kind: 'deleted' }
  | { kind: 'ok'; ctx: Pick<ApiContext, 'ok'>; data: unknown; status?: number }
  | { kind: 'error'; error: string; status: number }
  | { kind: 'body'; body: unknown; status?: number }
  | { kind: 'supabase'; supabase: SupabaseErrorLike; status?: number }
  | { kind: 'scope'; scope: { error: string; status: number } }
