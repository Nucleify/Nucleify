import { bytesToB64url } from './bytes_to_b64url'
import { DEFAULT_TTL_SEC, encoder } from './constants'
import { hmacSha256 } from './hmac_sha256'
import { resolveSecret } from './resolve_secret'
import type { PreviewTokenPayload } from './types'

/** Create a short-lived HMAC-SHA256 preview token (Web Crypto — CF Workers + Node). */
export async function signPreviewToken(
  payload: Omit<PreviewTokenPayload, 'exp'> & {
    ttlSec?: number
    secret?: string
  }
): Promise<string> {
  const exp =
    Math.floor(Date.now() / 1000) + (payload.ttlSec ?? DEFAULT_TTL_SEC)
  const body = bytesToB64url(
    encoder.encode(
      JSON.stringify({
        slug: payload.slug,
        locale: payload.locale,
        collection: payload.collection,
        exp,
      })
    )
  )
  const sig = await hmacSha256(body, resolveSecret(payload.secret))
  return `${body}.${bytesToB64url(sig)}`
}
