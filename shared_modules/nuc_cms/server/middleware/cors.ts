import {
  appendResponseHeader,
  defineEventHandler,
  getRequestHeader,
  setHeader,
  setResponseStatus,
} from 'h3'

import { useRuntimeConfig } from 'nitropack/runtime'

const LOCAL_ORIGIN_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i

function normalizeOrigin(value: unknown): string {
  return String(value || '')
    .trim()
    .replace(/\/$/, '')
}

function collectAllowedOrigins(event: Parameters<typeof useRuntimeConfig>[0]) {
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

/**
 * Strict allowlist CORS middleware for web and admin Nitro hosts.
 * Never reflects arbitrary foreign origins (required by pentest/checks/cors.py).
 */
export default defineEventHandler((event) => {
  const origin = normalizeOrigin(getRequestHeader(event, 'origin'))
  if (!origin) return

  const { origins, isLocal } = collectAllowedOrigins(event)
  const allowed =
    origins.has(origin) || (isLocal && LOCAL_ORIGIN_RE.test(origin))
  if (!allowed) return

  setHeader(event, 'access-control-allow-origin', origin)
  appendResponseHeader(event, 'vary', 'Origin')
  setHeader(event, 'access-control-allow-credentials', 'true')
  setHeader(
    event,
    'access-control-allow-methods',
    'GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS'
  )
  setHeader(
    event,
    'access-control-allow-headers',
    'Content-Type, Authorization, X-Requested-With'
  )

  if (event.method === 'OPTIONS') {
    setResponseStatus(event, 204)
    return ''
  }
})
