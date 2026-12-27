import type { PublicSupabase } from './types'

export function publicConfig(): PublicSupabase {
  const config = useRuntimeConfig()
  const supabaseUrl = String(config.public?.supabaseUrl || '')
  const supabaseKey = String(config.public?.supabaseKey || '')
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing NUXT_PUBLIC_SUPABASE_URL / NUXT_PUBLIC_SUPABASE_KEY')
  }
  return { supabaseUrl, supabaseKey }
}
