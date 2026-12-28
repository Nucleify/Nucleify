import type { NuxtPublicConfig } from './types'

export function readNuxtPublicSupabaseConfig(): NuxtPublicConfig {
  if (typeof window === 'undefined') return {}

  type NuxtWindow = Window & {
    __NUXT__?: { config?: { public?: NuxtPublicConfig } }
    useNuxtApp?: () => { $config?: { public?: NuxtPublicConfig } }
  }

  const w = window as NuxtWindow

  let fromApp: NuxtPublicConfig | undefined
  try {
    fromApp = w.useNuxtApp?.()?.$config?.public
  } catch {
    // Outside a Nuxt request context.
  }

  const fromPayload = w.__NUXT__?.config?.public
  const pub = fromApp || fromPayload

  return {
    supabaseUrl: pub?.supabaseUrl,
    supabaseKey: pub?.supabaseKey,
  }
}
