import { normalizeOrigin } from './normalize_origin'

import { useRuntimeConfig } from 'nitropack/runtime'

export function collectAllowedOrigins(
  event: Parameters<typeof useRuntimeConfig>[0]
) {
  const config = useRuntimeConfig(event)
  const pub = (config.public ?? {}) as Record<string, unknown>
  const rawList = String(
    (config as Record<string, unknown>).allowedOrigins ||
      process.env.NUC_ALLOWED_ORIGINS ||
      ''
  )

  const origins = new Set<string>(
    rawList
      .split(',')
      .map((entry) => normalizeOrigin(entry))
      .filter(Boolean)
  )

  for (const candidate of [
    pub.appUrl,
    pub.webOrigin,
    pub.adminOrigin,
    process.env.NUXT_PUBLIC_APP_URL,
    process.env.NUXT_PUBLIC_ADMIN_URL,
    'https://dev.nucleify.io',
    'https://www.dev.nucleify.io',
    'https://admin.nucleify.io',
    'https://www.admin.nucleify.io',
  ]) {
    const normalized = normalizeOrigin(candidate)
    if (normalized) origins.add(normalized)
  }

  const appEnv = String(pub.appEnv || process.env.APP_ENV || '')
  return { origins, isLocal: appEnv === 'local' }
}
