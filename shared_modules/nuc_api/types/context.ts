import type { SupabaseClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'

/** JSON object body shared by gateway handlers. */
export type Json = Record<string, unknown>

/** Per-request context passed to Supabase API gateway handlers. */
export type ApiContext = {
  event: H3Event
  method: string
  segments: string[]
  supabase: SupabaseClient
  ok: (data: unknown, extra?: Json) => Json
}

export type ApiHandlerResult =
  | { handled: false }
  | { handled: true; status?: number; body: unknown }
