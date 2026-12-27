import {
  appendResponseHeader,
  defineEventHandler,
  getRequestHeader,
  setHeader,
  setResponseStatus,
} from 'h3'

import { collectAllowedOrigins } from '../cors/collect_allowed_origins'
import { LOCAL_ORIGIN_RE } from '../cors/constants'
import { normalizeOrigin } from '../cors/normalize_origin'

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
