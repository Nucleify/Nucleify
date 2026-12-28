import type { SupabaseClient } from '@supabase/supabase-js'

export type NuxtPublicConfig = {
  supabaseUrl?: string
  supabaseKey?: string
}

export type SupabasePublicConfig = {
  supabaseUrl: string
  supabaseKey: string
}

export type BrowserSupabaseSlot = {
  client: SupabaseClient
  supabaseUrl: string
  supabaseKey: string
}

export type AuthLockFn = <R>(
  name: string,
  acquireTimeout: number,
  fn: () => Promise<R>
) => Promise<R>
