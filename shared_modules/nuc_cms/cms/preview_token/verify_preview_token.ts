import { b64urlToBytes } from './b64url_to_bytes'
import { decoder } from './constants'
import { equalBytes } from './equal_bytes'
import { hmacSha256 } from './hmac_sha256'
import { resolveSecret } from './resolve_secret'
import type { PreviewTokenPayload } from './types'

export async function verifyPreviewToken(
  token: string,
  secret?: string
): Promise<PreviewTokenPayload | null> {
  const [body, sig] = String(token || '').split('.')
  if (!body || !sig) return null
  const expected = await hmacSha256(body, resolveSecret(secret))
  let actual: Uint8Array
  try {
    actual = b64urlToBytes(sig)
  } catch {
    return null
  }
  if (!equalBytes(actual, expected)) return null
  try {
    const parsed = JSON.parse(
      decoder.decode(b64urlToBytes(body))
    ) as PreviewTokenPayload
    if (!parsed?.slug || !parsed?.locale || !parsed?.collection) return null
    if (
      !Number.isFinite(parsed.exp) ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}
