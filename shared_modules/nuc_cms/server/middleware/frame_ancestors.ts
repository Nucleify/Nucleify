import {
  defineEventHandler,
  getRequestURL,
  removeResponseHeader,
  setHeader,
} from 'h3'

import { useRuntimeConfig } from 'nitropack/runtime'

/**
 * Allow the admin app to embed draft preview (and local marketing pages)
 * in an iframe. Clears legacy X-Frame-Options so CSP frame-ancestors wins.
 */
export default defineEventHandler((event) => {
  const path = getRequestURL(event).pathname
  const isPreview = /\/preview\//.test(path)
  const config = useRuntimeConfig(event)
  const appEnv = String(
    (config.public as { appEnv?: string })?.appEnv || process.env.APP_ENV || ''
  )
  const isLocal = appEnv === 'local'
  if (!isPreview && !isLocal) return

  const adminOrigin = String(
    (config.public as { adminOrigin?: string })?.adminOrigin ||
      process.env.NUXT_PUBLIC_ADMIN_URL ||
      'https://admin.nucleify.io'
  ).replace(/\/$/, '')

  // Local ports drift when WEB_PORT/ADMIN_PORT are already taken (e.g. by the IDE).
  const allowed = Array.from(
    new Set([
      adminOrigin,
      'https://admin.nucleify.io',
      'https://www.admin.nucleify.io',
    ])
  ).join(' ')
  const ancestors = isLocal ? '*' : `'self' ${allowed}`

  removeResponseHeader(event, 'x-frame-options')
  setHeader(event, 'content-security-policy', `frame-ancestors ${ancestors}`)
})
