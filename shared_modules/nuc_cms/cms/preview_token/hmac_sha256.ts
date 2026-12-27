import { encoder } from './constants'

export async function hmacSha256(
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
