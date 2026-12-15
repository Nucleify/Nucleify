const DEFAULT_TTL_SEC = 60 * 30
const encoder = new TextEncoder()
const decoder = new TextDecoder()

function resolveSecret(override?: string): string {
  return (
    override ||
    process.env.CMS_PREVIEW_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NUC_PREVIEW_SECRET ||
    'nucleify-cms-preview-dev'
  )
}

function bytesToB64url(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64urlToBytes(input: string): Uint8Array {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4))
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/') + pad
  const binary = atob(normalized)
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i)
  return out
}

function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) diff |= (a[i] ?? 0) ^ (b[i] ?? 0)
  return diff === 0
}

async function hmacSha256(
  message: string,
  secretKey: string
): Promise<Uint8Array> {
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(secretKey),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await globalThis.crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(message)
  )
  return new Uint8Array(sig)
}

export type PreviewTokenPayload = {
  slug: string
  locale: string
  collection: string
  exp: number
}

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
