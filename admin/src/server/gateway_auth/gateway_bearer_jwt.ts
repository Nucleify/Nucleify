import type { H3Event } from 'h3'
import { getRequestHeader } from 'h3'

export function gatewayBearerJwt(event: H3Event): string | null {
  const raw = getRequestHeader(event, 'authorization')
  return raw?.toLowerCase().startsWith('bearer ') ? raw.slice(7).trim() || null : null
}
