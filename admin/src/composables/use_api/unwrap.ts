import type { ApiEnvelope } from './types'

export function unwrap<T>(res: unknown): T {
  return res && typeof res === 'object' && 'data' in res
    ? ((res as ApiEnvelope<T>).data as T)
    : (res as T)
}
