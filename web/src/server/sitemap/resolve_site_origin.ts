import type { H3Event } from 'h3'

import { DEFAULT_ORIGIN } from './constants'

import { useRuntimeConfig } from 'nitropack/runtime'

/** Resolves site origin from runtime config, environment or default. */
export function resolveSiteOrigin(event?: H3Event): string {
  if (event) {
    try {
      const config = useRuntimeConfig(event)
      const origin =
        config.public?.siteUrl ||
        config.public?.appUrl ||
        config.public?.webOrigin
      if (typeof origin === 'string' && origin.trim()) {
        return origin.trim().replace(/\/+$/, '')
      }
    } catch {
      // Standalone test context
    }
  }

  const envOrigin =
    process.env.NUXT_PUBLIC_SITE_URL ||
    process.env.NUXT_PUBLIC_APP_URL ||
    process.env.SITE_URL

  return envOrigin && typeof envOrigin === 'string' && envOrigin.trim()
    ? envOrigin.trim().replace(/\/+$/, '')
    : DEFAULT_ORIGIN
}
