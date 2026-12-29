import { readNuxtPublicSupabaseConfig } from './read_nuxt_public_supabase_config'
import { readPublicEnv } from './read_public_env'
import { supabaseClientState } from './state'
import type { SupabasePublicConfig } from './types'

export function resolveSupabaseConfig(): SupabasePublicConfig {
  const nuxtPublic = readNuxtPublicSupabaseConfig()

  const supabaseUrl = String(
    supabaseClientState.injectedPublicConfig?.supabaseUrl ||
      nuxtPublic.supabaseUrl ||
      readPublicEnv(() => process.env.NEXT_PUBLIC_SUPABASE_URL) ||
      readPublicEnv(() => process.env.SUPABASE_URL) ||
      readPublicEnv(() => process.env.NUXT_PUBLIC_SUPABASE_URL) ||
      ''
  )
  const supabaseKey = String(
    supabaseClientState.injectedPublicConfig?.supabaseKey ||
      nuxtPublic.supabaseKey ||
      readPublicEnv(() => process.env.NEXT_PUBLIC_SUPABASE_KEY) ||
      readPublicEnv(() => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
      readPublicEnv(() => process.env.SUPABASE_KEY) ||
      readPublicEnv(() => process.env.NUXT_PUBLIC_SUPABASE_KEY) ||
      ''
  )

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Missing Supabase config: set SUPABASE_URL and SUPABASE_KEY in .env (Nuxt: runtimeConfig.public), or NEXT_PUBLIC_* in Next.js / Astro vite.define.'
    )
  }

  return { supabaseUrl, supabaseKey }
}
