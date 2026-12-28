import type { SupabasePublicConfig } from './types'

/** Injected by Nuxt/Next plugins — survives Nuxt 4 clearing `window.__NUXT__` after hydration. */
export const supabaseClientState: {
  injectedPublicConfig: SupabasePublicConfig | null
} = { injectedPublicConfig: null }
